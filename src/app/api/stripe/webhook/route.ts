import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { env, hasStripe, hasSupabase } from "@/lib/server/env";
import { adminDb } from "@/lib/server/supabase";
import { stripe } from "@/lib/server/stripe";

/**
 * Webhook Stripe signé : seule source de vérité pour l'état des paiements.
 * Idempotent (table stripe_events). Événements à activer dans Stripe :
 * checkout.session.completed, checkout.session.async_payment_succeeded,
 * checkout.session.async_payment_failed, checkout.session.expired, charge.refunded.
 */
export async function POST(req: Request) {
  if (!hasStripe() || !hasSupabase()) return NextResponse.json({ error: "Non configuré" }, { status: 503 });
  const sig = req.headers.get("stripe-signature");
  const raw = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(raw, sig ?? "", env.stripeWebhookSecret);
  } catch {
    return NextResponse.json({ error: "Signature invalide" }, { status: 400 });
  }

  const db = adminDb();
  const { error: dup } = await db.from("stripe_events").insert({ id: event.id, type: event.type });
  if (dup) return NextResponse.json({ received: true, duplicate: true }); // déjà traité

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const s = event.data.object as Stripe.Checkout.Session;
        if (s.payment_status !== "paid") break; // virement en attente : on attend async_payment_succeeded
        await markPaid(s);
        break;
      }
      case "checkout.session.async_payment_failed":
        await setStatus((event.data.object as Stripe.Checkout.Session).metadata?.payment_id, "echoue");
        break;
      case "checkout.session.expired": {
        const s = event.data.object as Stripe.Checkout.Session;
        await setStatus(s.metadata?.payment_id, "annule");
        if (s.metadata?.booking_id)
          await db.from("bookings").update({ status: "expiree" }).eq("id", s.metadata.booking_id).eq("status", "pre_reservation");
        break;
      }
      case "charge.refunded": {
        const c = event.data.object as Stripe.Charge;
        const pi = typeof c.payment_intent === "string" ? c.payment_intent : c.payment_intent?.id;
        if (pi) await db.from("payments").update({ status: c.amount_refunded >= c.amount ? "rembourse" : "partiellement_rembourse" }).eq("stripe_payment_intent", pi);
        break;
      }
    }
  } catch (e) {
    // Permet à Stripe de renvoyer l'événement
    await db.from("stripe_events").delete().eq("id", event.id);
    throw e;
  }
  return NextResponse.json({ received: true });

  async function setStatus(paymentId: string | undefined, status: string) {
    if (paymentId) await db.from("payments").update({ status }).eq("id", paymentId).eq("status", "en_attente");
  }

  async function markPaid(s: Stripe.Checkout.Session) {
    const m = s.metadata ?? {};
    const { data: payment } = await db.from("payments").select("*").eq("id", m.payment_id ?? "").maybeSingle();
    if (!payment || payment.status === "reussi") return;
    if (s.amount_total !== payment.amount_cents) throw new Error("Montant Stripe différent du paiement attendu");
    const pi = typeof s.payment_intent === "string" ? s.payment_intent : s.payment_intent?.id;
    await db.from("payments").update({ status: "reussi", paid_at: new Date().toISOString(), stripe_payment_intent: pi }).eq("id", payment.id);

    const { data: quote } = await db.from("quotes").select("project_id,total_ttc_cents").eq("id", payment.quote_id).single();
    if (payment.kind === "acompte" && payment.booking_id) {
      const { data: ok } = await db.rpc("confirm_booking", { p_booking: payment.booking_id });
      if (!ok) {
        // Date reprise pendant un paiement trop long : signalée à l'atelier pour proposer une autre date ou rembourser
        await db.from("messages").insert({ project_id: quote?.project_id, body: "Acompte reçu mais la date n'a pas pu être confirmée (capacité atteinte). L'atelier vous recontacte." });
      }
    }
    const { data: all } = await db.from("payments").select("amount_cents").eq("quote_id", payment.quote_id).eq("status", "reussi");
    const paid = (all ?? []).reduce((t, p) => t + p.amount_cents, 0);
    if (quote && paid >= quote.total_ttc_cents) await db.from("project_stages").upsert({ project_id: quote.project_id, stage: "solde_regle" });
    // E-mails de confirmation et justificatif : voir src/lib/server/mail.ts (lot suivant)
  }
}
