import { NextResponse } from "next/server";
import { priceQuote, PricingError } from "@/lib/pricing";
import { quoteRequestSchema } from "@/lib/schemas";
import { loadPricingContext } from "@/lib/server/catalog";
import { adminDb, currentUser } from "@/lib/server/supabase";
import { addDays } from "@/lib/availability";

/**
 * Calcule un devis côté serveur à partir des tarifs en base.
 * Avec save=true et un projet du client connecté, enregistre le devis avec un instantané du tarif.
 */
export async function POST(req: Request) {
  const parsed = quoteRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Demande invalide" }, { status: 400 });
  const body = parsed.data;

  const ctx = await loadPricingContext();
  const service = body.onSite ? ctx.services.get(body.onSite.serviceId) : undefined;
  if (body.onSite && !service) return NextResponse.json({ error: "Prestation indisponible" }, { status: 400 });

  let promo = null;
  if (body.promoCode && !ctx.demo) {
    const { data } = await adminDb().from("promo_codes").select("*").eq("code", body.promoCode.toUpperCase()).eq("active", true).maybeSingle();
    const today = new Date().toLocaleDateString("sv-SE");
    if (data && (!data.valid_until || data.valid_until >= today) && (!data.max_uses || data.uses < data.max_uses))
      promo = { discountBp: data.discount_bp ?? 0, discountCents: data.discount_cents ?? 0 };
  }

  let delivery;
  if (body.deliveryOptionId && !ctx.demo) {
    const { data } = await adminDb().from("delivery_options").select("*").eq("id", body.deliveryOptionId).eq("active", true).maybeSingle();
    if (data) delivery = { baseCents: data.base_cents };
  }

  let result;
  try {
    result = priceQuote(ctx.catalog, ctx.settings, {
      onSite: service && body.onSite ? { service, input: body.onSite } : null,
      lines: body.lines,
      customDesign: body.customDesign,
      delivery,
      promo,
    });
  } catch (e) {
    if (e instanceof PricingError) return NextResponse.json({ error: e.message }, { status: 422 });
    throw e;
  }

  if (!body.save) return NextResponse.json({ demo: ctx.demo, result });
  if (ctx.demo) return NextResponse.json({ error: "Enregistrement indisponible : base de données non configurée", demo: true, result }, { status: 503 });

  const { db, user } = await currentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise" }, { status: 401 });
  if (!body.projectId) return NextResponse.json({ error: "Projet manquant" }, { status: 400 });
  // La RLS ne renvoie le projet que si l'utilisateur y a accès
  const { data: project } = await db.from("projects").select("id").eq("id", body.projectId).maybeSingle();
  if (!project) return NextResponse.json({ error: "Projet introuvable" }, { status: 404 });

  const admin = adminDb();
  const today = new Date().toLocaleDateString("sv-SE");
  const { data: quote, error } = await admin
    .from("quotes")
    .insert({
      project_id: project.id,
      status: result.needsCustomPricing ? "a_chiffrer" : "brouillon",
      needs_custom_pricing: result.needsCustomPricing,
      pricing_snapshot: { input: body, result, settings: ctx.settings, at: new Date().toISOString() },
      subtotal_ht_cents: result.subtotalHtCents,
      vat_cents: result.vatCents,
      total_ttc_cents: result.totalTtcCents,
      deposit_cents: result.depositCents,
      balance_cents: result.balanceCents,
      delivery_option_id: body.deliveryOptionId ?? null,
      promo_code: promo ? body.promoCode!.toUpperCase() : null,
      valid_until: addDays(today, ctx.settings.quoteValidityDays),
    })
    .select("id, number")
    .single();
  if (error) return NextResponse.json({ error: "Enregistrement impossible" }, { status: 500 });

  const lines = [
    ...(result.onSite ? [{ quote_id: quote.id, product_id: null, label: result.onSite.label, options: { onSite: result.onSite }, quantity: 1, unit_ht_cents: result.onSite.totalHtCents, total_ht_cents: result.onSite.totalHtCents }] : []),
    ...result.lines.map((l) => ({ quote_id: quote.id, product_id: l.productId, label: l.label, options: l.options, quantity: l.quantity, unit_ht_cents: l.unitHtCents, discount_bp: l.discountBp, total_ht_cents: l.totalHtCents })),
  ];
  await admin.from("quote_lines").insert(lines);
  await admin.from("project_stages").upsert({ project_id: project.id, stage: "devis_prepare" });
  return NextResponse.json({ demo: false, quote, result });
}
