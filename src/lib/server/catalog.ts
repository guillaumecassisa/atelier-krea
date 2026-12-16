/* eslint-disable @typescript-eslint/no-explicit-any -- lignes Supabase non typées tant que les types ne sont pas générés */
import "server-only";
import type { OnSiteService, PricingSettings, ProductPricing } from "../pricing";
import { demoOnSite } from "../demo-data";
import { catalog as realCatalog } from "../catalog-data";
import { hasSupabase } from "./env";
import { adminDb } from "./supabase";

export type PricingContext = {
  demo: boolean;
  catalog: Map<string, ProductPricing>;
  services: Map<string, OnSiteService>;
  settings: PricingSettings & { holdMinutes: number; minLeadDays: number; quoteValidityDays: number; bankTransfer: boolean };
};

// Micro-entreprise : prix nets, TVA non applicable (art. 293 B du CGI)
const DEMO_SETTINGS = { vatRateBp: 0, depositMode: "percent" as const, depositValue: 3000, designFeeCents: 6000, holdMinutes: 30, minLeadDays: 14, quoteValidityDays: 30, bankTransfer: false };

/** Tarifs à jour, lus en base à chaque calcul : le serveur ne fait jamais confiance aux prix envoyés par le navigateur. */
export async function loadPricingContext(): Promise<PricingContext> {
  if (!hasSupabase()) {
    return {
      demo: true,
      catalog: new Map(realCatalog.map((p) => [p.id, p])),
      services: new Map(demoOnSite.map((s) => [s.id, s])),
      settings: DEMO_SETTINGS,
    };
  }
  const db = adminDb();
  const [s, prods, svc] = await Promise.all([
    db.from("settings").select("*").single(),
    db.from("products").select("id,name,base_price_cents,price_is_final,min_quantity,workload_units, product_sizes(id,label,surcharge_cents), product_materials(materials(id,name,surcharge_bp,active)), product_finishes(id,label,surcharge_cents), quantity_tiers(min_quantity,discount_bp), product_unit_tiers(min_quantity,unit_cents), quote_from_quantity").eq("active", true),
    db.from("onsite_services").select("*, onsite_items(id,name,unit_cents,active)").eq("active", true),
  ]);
  if (s.error || prods.error || svc.error) throw new Error("Lecture des tarifs impossible");

  const catalog = new Map<string, ProductPricing>(
    (prods.data as any[]).map((r) => [
      r.id,
      {
        id: r.id, name: r.name, basePriceCents: r.base_price_cents, priceIsFinal: r.price_is_final,
        minQuantity: r.min_quantity, workloadUnits: r.workload_units,
        sizes: r.product_sizes.map((x: any) => ({ id: x.id, label: x.label, surchargeCents: x.surcharge_cents })),
        materials: r.product_materials.map((x: any) => x.materials).filter((m: any) => m?.active).map((m: any) => ({ id: m.id, name: m.name, surchargeBp: m.surcharge_bp })),
        finishes: r.product_finishes.map((x: any) => ({ id: x.id, label: x.label, surchargeCents: x.surcharge_cents })),
        tiers: r.quantity_tiers.map((x: any) => ({ minQuantity: x.min_quantity, discountBp: x.discount_bp })),
        unitTiers: r.product_unit_tiers.map((x: any) => ({ minQuantity: x.min_quantity, unitCents: x.unit_cents })),
        quoteFromQuantity: r.quote_from_quantity ?? undefined,
      },
    ]),
  );
  const services = new Map<string, OnSiteService>(
    (svc.data as any[]).map((r) => [
      r.id,
      {
        id: r.id, name: r.name, forfaitCents: r.forfait_cents, includedHours: Number(r.included_hours),
        extraHourCents: r.extra_hour_cents, minGuests: r.min_guests, travelBaseCents: r.travel_base_cents, freeKm: r.free_km, perKmCents: r.per_km_cents,
        items: r.onsite_items.filter((i: any) => i.active).map((i: any) => ({ id: i.id, name: i.name, unitCents: i.unit_cents })),
      },
    ]),
  );
  const d = s.data;
  return {
    demo: false,
    catalog,
    services,
    settings: {
      vatRateBp: d.vat_rate_bp, depositMode: d.deposit_mode, depositValue: d.deposit_value, designFeeCents: d.design_fee_cents,
      holdMinutes: d.hold_minutes, minLeadDays: d.min_lead_days, quoteValidityDays: d.quote_validity_days, bankTransfer: d.bank_transfer_enabled,
    },
  };
}
