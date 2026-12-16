import { NextResponse } from "next/server";
import { checkoutSchema } from "@/lib/schemas";
import { env, hasStripe, hasSupabase } from "@/lib/server/env";
import { adminDb, currentUser } from "@/lib/server/supabase";
import { stripe } from "@/lib/server/stripe";

/**
 * Crée une session Stripe Checkout pour l'acompte, le solde ou la totalité.
 * Le montant vient uniquement du devis accepté en base ; un paiement n'est marqué réussi que par le webhook.
 */
export async function POST(req: Request) {
  if (!hasSupabase() || !hasStripe())
    return NextResponse.json({ error: "Paiement indisponible : Stripe ou la base de données n'est pas configuré" }, { status: 503 });
  const parsed = checkoutSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Demande invalide" }, { status: 400 });

  const { db, user } = await currentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise" }, { status: 401 });
  const { data: quote } = await db.from("quotes").select("*").eq("id", parsed.data.quoteId).maybeSingle();
  if (!quote) return NextResponse.json({ error: "Devis introuvable" }, { status: 404 });
  if (quote.status !== "accepte" || !quote.terms_accepted_at)
    return NextResponse.json({ error: "Acceptez le devis et les conditions avant de payer" }, { status: 409 });

  const admin = adminDb();
  const { data: paid } = await admin.from("payments").select("amount_cents").eq("quote_id", quote.id).eq("status", "reussi");
  const alreadyPaid = (paid ?? []).reduce((s, p) => s + p.amount_cents, 0);
  const remaining = quote.total_ttc_cents - alreadyPaid;
  const kind = parsed.data.kind;

  let amount: number;
  let bookingId: string | null = null;
  if (kind === "acompte") {
    if (alreadyPaid > 0) return NextResponse.json({ error: "L'acompte est déjà réglé" }, { status: 409 });
    // L'acompte exige une pré-réservation valide de la date
    const { data: booking } = await admin.from("bookings").select("id,status,hold_expires_at").eq("id", parsed.data.bookingId ?? "").eq("quote_id", quote.id).maybeSingle();
    if (!booking || booking.status !== "pre_reservation" || new Date(booking.hold_expires_at) <= new Date())
      return NextResponse.json({ error: "Pré-réservation expirée : choisissez à nouveau votre date" }, { status: 409 });
    bookingId = booking.id;
    amount = quote.deposit_cents;
  } else {
    amount = remaining;
  }
  if (amount <= 0) return NextResponse.json({ error: "Rien à régler" }, { status: 409 });

  const { data: settings } = await admin.from("settings").select("bank_transfer_enabled").single();
  const { data: payment, error } = await admin
    .from("payments")
    .insert({ quote_id: quote.id, booking_id: bookingId, kind, amount_cents: amount })
    .select("id")
    .single();
  if (error) return NextResponse.json({ error: "Paiement impossible" }, { status: 500 });

  const label = { acompte: "Acompte", solde: "Solde", total: "Règlement" }[kind];
  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    customer_email: user.email,
    // Carte bancaire (Apple Pay et Google Pay inclus selon l'appareil) ; virement si autorisé
    payment_method_types: settings?.bank_transfer_enabled ? ["card", "customer_balance"] : ["card"],
    ...(settings?.bank_transfer_enabled && {
      payment_method_options: { customer_balance: { funding_type: "bank_transfer", bank_transfer: { type: "eu_bank_transfer", eu_bank_transfer: { country: "FR" } } } },
      customer_creation: "always" as const,
    }),
    line_items: [{ quantity: 1, price_data: { currency: "eur", unit_amount: amount, product_data: { name: `${label}, devis ${quote.number}` } } }],
    metadata: { payment_id: payment.id, quote_id: quote.id, booking_id: bookingId ?? "", kind },
    payment_intent_data: { metadata: { payment_id: payment.id } },
    ...(kind === "acompte" && { expires_at: Math.floor(Date.now() / 1000) + 31 * 60 }),
    success_url: `${env.siteUrl}/espace-client?paiement=en-cours`,
    cancel_url: `${env.siteUrl}/espace-client?paiement=annule`,
  });
  await admin.from("payments").update({ stripe_checkout_id: session.id }).eq("id", payment.id);
  return NextResponse.json({ url: session.url });
}
