/**
 * Moteur de chiffrage — exécuté côté serveur pour tout montant enregistré ou payé.
 * Montants en centimes, taux en points de base (1 % = 100 bp).
 * Le client peut appeler la même fonction pour un affichage indicatif, jamais pour payer.
 */

export type ProductPricing = {
  id: string;
  name: string;
  basePriceCents: number; // prix net (TVA non applicable tant que vatRateBp = 0)
  priceIsFinal: boolean;
  minQuantity: number;
  workloadUnits: number;
  sizes: { id: string; label: string; surchargeCents: number }[];
  materials: { id: string; name: string; surchargeBp: number }[];
  finishes: { id: string; label: string; surchargeCents: number }[];
  tiers: { minQuantity: number; discountBp: number }[];
  /** Grille de prix unitaires par quantité (prioritaire sur les remises en %). */
  unitTiers?: { minQuantity: number; unitCents: number }[];
  /** À partir de cette quantité, le prix est fixé sur devis. */
  quoteFromQuantity?: number;
};

export type LineInput = {
  productId: string;
  quantity: number;
  sizeId?: string;
  materialId?: string;
  finishId?: string;
  personalization?: Record<string, unknown>;
};

export type PricingSettings = {
  vatRateBp: number;
  depositMode: "percent" | "fixed";
  depositValue: number;
  designFeeCents: number;
};

/** Prestation de gravure en direct sur le lieu de l'événement (cœur de l'activité). */
export type OnSiteService = {
  id: string;
  name: string;
  forfaitCents: number; // présence atelier + machine, prix net
  includedHours: number;
  extraHourCents: number;
  minGuests: number;
  travelBaseCents?: number; // forfait de déplacement minimum (couvre la zone incluse)
  freeKm: number; // zone de déplacement incluse (aller)
  perKmCents: number; // facturé aller-retour au-delà de la zone
  items: { id: string; name: string; unitCents: number }[]; // objets gravés pour chaque convive
};

export type OnSiteInput = {
  serviceId: string;
  hours: number;
  guests: number; // nombre d'objets gravés sur place
  itemId: string;
  distanceKm: number; // distance aller depuis l'atelier
};

export type PricedOnSite = {
  serviceId: string;
  label: string;
  forfaitCents: number;
  extraHoursCents: number;
  itemsCents: number;
  travelCents: number;
  totalHtCents: number;
  input: OnSiteInput;
};

export function priceOnSite(service: OnSiteService, input: OnSiteInput): PricedOnSite {
  if (!(input.hours > 0) || input.hours > 24) throw new PricingError("Durée de prestation invalide");
  if (!Number.isInteger(input.guests) || input.guests < service.minGuests)
    throw new PricingError(`Minimum ${service.minGuests} objets gravés sur place`);
  if (!(input.distanceKm >= 0)) throw new PricingError("Distance invalide");
  const item = service.items.find((i) => i.id === input.itemId);
  if (!item) throw new PricingError("Objet indisponible pour cette prestation");

  const extraHours = Math.max(0, Math.ceil((input.hours - service.includedHours) * 2) / 2); // par demi-heure
  const extraHoursCents = Math.round(extraHours * service.extraHourCents);
  const itemsCents = item.unitCents * input.guests;
  const travelCents = (service.travelBaseCents ?? 0) + Math.round(Math.max(0, input.distanceKm - service.freeKm) * 2 * service.perKmCents);
  return {
    serviceId: service.id,
    label: `${service.name}, ${input.hours} h, ${input.guests} ${item.name.toLowerCase()}`,
    forfaitCents: service.forfaitCents,
    extraHoursCents,
    itemsCents,
    travelCents,
    totalHtCents: service.forfaitCents + extraHoursCents + itemsCents + travelCents,
    input,
  };
}

export type QuoteInput = {
  onSite?: { service: OnSiteService; input: OnSiteInput } | null;
  lines: LineInput[];
  customDesign?: boolean;
  delivery?: { baseCents: number; perKgCents?: number; weightKg?: number; perKmCents?: number; distanceKm?: number };
  installationCents?: number;
  promo?: { discountBp?: number; discountCents?: number } | null;
};

export type PricedLine = {
  productId: string;
  label: string;
  quantity: number;
  unitHtCents: number;
  discountBp: number;
  totalHtCents: number;
  workloadUnits: number;
  onQuote: boolean;
  options: Omit<LineInput, "productId" | "quantity">;
};

export type QuoteResult = {
  onSite: PricedOnSite | null;
  lines: PricedLine[];
  linesHtCents: number;
  designFeeCents: number;
  deliveryCents: number;
  installationCents: number;
  promoCents: number;
  subtotalHtCents: number;
  vatCents: number;
  totalTtcCents: number;
  depositCents: number;
  balanceCents: number;
  workloadUnits: number;
  needsCustomPricing: boolean;
};

export class PricingError extends Error {}

const pct = (amount: number, bp: number) => Math.round((amount * bp) / 10000);

export function priceLine(product: ProductPricing, input: LineInput): PricedLine {
  if (!Number.isInteger(input.quantity) || input.quantity < 1) throw new PricingError("Quantité invalide");
  if (input.quantity < product.minQuantity)
    throw new PricingError(`${product.name} : quantité minimale ${product.minQuantity}`);

  const pick = <T extends { id: string }>(list: T[], id: string | undefined, what: string) => {
    if (!id) return undefined;
    const found = list.find((x) => x.id === id);
    if (!found) throw new PricingError(`${what} indisponible pour ${product.name}`);
    return found;
  };
  const size = pick(product.sizes, input.sizeId, "Dimension");
  const material = pick(product.materials, input.materialId, "Matière");
  const finish = pick(product.finishes, input.finishId, "Finition");

  const tierUnit = [...(product.unitTiers ?? [])].sort((a, b) => b.minQuantity - a.minQuantity).find((t) => input.quantity >= t.minQuantity);
  const sized = (tierUnit?.unitCents ?? product.basePriceCents) + (size?.surchargeCents ?? 0);
  const unit = sized + pct(sized, material?.surchargeBp ?? 0) + (finish?.surchargeCents ?? 0);
  const tier = tierUnit ? undefined : [...product.tiers].sort((a, b) => b.minQuantity - a.minQuantity).find((t) => input.quantity >= t.minQuantity);
  const discountBp = tier?.discountBp ?? 0;
  const gross = unit * input.quantity;

  const parts = [product.name, material?.name, size?.label, finish?.label].filter(Boolean);
  return {
    productId: product.id,
    label: parts.join(", "),
    quantity: input.quantity,
    unitHtCents: unit,
    discountBp,
    totalHtCents: gross - pct(gross, discountBp),
    workloadUnits: product.workloadUnits * Math.ceil(input.quantity / Math.max(1, product.minQuantity)),
    onQuote: !!product.quoteFromQuantity && input.quantity >= product.quoteFromQuantity,
    options: { sizeId: input.sizeId, materialId: input.materialId, finishId: input.finishId, personalization: input.personalization },
  };
}

export function priceQuote(catalog: Map<string, ProductPricing>, settings: PricingSettings, input: QuoteInput): QuoteResult {
  if (!input.lines.length && !input.onSite) throw new PricingError("Le devis est vide");
  const onSite = input.onSite ? priceOnSite(input.onSite.service, input.onSite.input) : null;
  let needsCustomPricing = !!input.customDesign && settings.designFeeCents === 0;

  const lines = input.lines.map((l) => {
    const p = catalog.get(l.productId);
    if (!p) throw new PricingError("Produit inconnu ou désactivé");
    if (!p.priceIsFinal) needsCustomPricing = true;
    const line = priceLine(p, l);
    if (line.onQuote) needsCustomPricing = true;
    return line;
  });

  const linesHt = lines.reduce((s, l) => s + l.totalHtCents, 0);
  const designFee = input.customDesign ? settings.designFeeCents : 0;
  const d = input.delivery;
  const delivery = d
    ? d.baseCents + Math.round((d.perKgCents ?? 0) * (d.weightKg ?? 0)) + Math.round((d.perKmCents ?? 0) * (d.distanceKm ?? 0))
    : 0;
  const installation = input.installationCents ?? 0;

  // La remise promo s'applique aux produits et à la prestation, jamais aux déplacements ni à la livraison
  const promoBase = linesHt + (onSite ? onSite.totalHtCents - onSite.travelCents : 0);
  const promo = input.promo
    ? Math.min(promoBase, (input.promo.discountCents ?? 0) + pct(promoBase, input.promo.discountBp ?? 0))
    : 0;

  const subtotal = (onSite?.totalHtCents ?? 0) + linesHt + designFee + delivery + installation - promo;
  const vat = pct(subtotal, settings.vatRateBp);
  const total = subtotal + vat;
  const deposit = Math.min(total, settings.depositMode === "percent" ? pct(total, settings.depositValue) : settings.depositValue);

  return {
    onSite,
    lines,
    linesHtCents: linesHt,
    designFeeCents: designFee,
    deliveryCents: delivery,
    installationCents: installation,
    promoCents: promo,
    subtotalHtCents: subtotal,
    vatCents: vat,
    totalTtcCents: total,
    depositCents: deposit,
    balanceCents: total - deposit,
    workloadUnits: lines.reduce((s, l) => s + l.workloadUnits, 0),
    needsCustomPricing,
  };
}

export const formatEur = (cents: number) =>
  (cents / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });

/** Mention obligatoire pour une micro-entreprise en franchise en base de TVA. */
export const VAT_EXEMPT_MENTION = "TVA non applicable, art. 293 B du CGI";
