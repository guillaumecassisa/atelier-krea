import { describe, expect, it } from "vitest";
import { priceOnSite, priceQuote, PricingError, type OnSiteService, type ProductPricing } from "../pricing";
import { addDays, dayStatus } from "../availability";

const service: OnSiteService = {
  id: "live", name: "Gravure en direct", forfaitCents: 30000, includedHours: 3, extraHourCents: 6000,
  minGuests: 30, freeKm: 30, perKmCents: 50,
  items: [{ id: "pc", name: "Porte-clés bois", unitCents: 300 }],
};
const sign: ProductPricing = {
  id: "bienvenue", name: "Panneau de bienvenue", basePriceCents: 8000, priceIsFinal: true, minQuantity: 1, workloadUnits: 2,
  sizes: [{ id: "l", label: "60 × 90 cm", surchargeCents: 4000 }],
  materials: [{ id: "noyer", name: "Noyer", surchargeBp: 2500 }],
  finishes: [{ id: "led", label: "LED", surchargeCents: 1500 }],
  tiers: [],
};
const tag: ProductPricing = { ...sign, id: "mp", name: "Marque-places", basePriceCents: 200, minQuantity: 20, workloadUnits: 1, sizes: [], materials: [], finishes: [], tiers: [{ minQuantity: 50, discountBp: 1000 }, { minQuantity: 100, discountBp: 1500 }] };
const settings = { vatRateBp: 2000, depositMode: "percent" as const, depositValue: 3000, designFeeCents: 0 };
const catalog = new Map([[sign.id, sign], [tag.id, tag]]);

describe("gravure sur site", () => {
  it("additionne forfait, heures en plus, objets et déplacement aller-retour", () => {
    const r = priceOnSite(service, { serviceId: "live", hours: 4.2, guests: 120, itemId: "pc", distanceKm: 80 });
    expect(r.extraHoursCents).toBe(9000); // 1,5 h arrondie à la demi-heure
    expect(r.itemsCents).toBe(36000);
    expect(r.travelCents).toBe(5000); // (80 − 30) × 2 × 0,50 € sans forfait de base
    expect(r.totalHtCents).toBe(30000 + 9000 + 36000 + 5000);
  });
  it("refuse sous le minimum de convives", () => {
    expect(() => priceOnSite(service, { serviceId: "live", hours: 3, guests: 10, itemId: "pc", distanceKm: 0 })).toThrow(PricingError);
  });
});

describe("devis", () => {
  it("calcule options, remise dégressive, TVA, acompte et solde", () => {
    const r = priceQuote(catalog, settings, {
      onSite: { service, input: { serviceId: "live", hours: 3, guests: 100, itemId: "pc", distanceKm: 10 } },
      lines: [
        { productId: "bienvenue", quantity: 1, sizeId: "l", materialId: "noyer", finishId: "led" },
        { productId: "mp", quantity: 120 },
      ],
    });
    expect(r.lines[0].unitHtCents).toBe(12000 + 3000 + 1500);
    expect(r.lines[1].totalHtCents).toBe(24000 - 3600); // −15 % dès 100
    expect(r.subtotalHtCents).toBe(60000 + 16500 + 20400);
    expect(r.vatCents).toBe(19380);
    expect(r.depositCents + r.balanceCents).toBe(r.totalTtcCents);
    expect(r.depositCents).toBe(Math.round(r.totalTtcCents * 0.3));
    expect(r.needsCustomPricing).toBe(false);
  });
  it("refuse une option qui n'existe pas et une quantité sous le minimum", () => {
    expect(() => priceQuote(catalog, settings, { lines: [{ productId: "bienvenue", quantity: 1, materialId: "or" }] })).toThrow(PricingError);
    expect(() => priceQuote(catalog, settings, { lines: [{ productId: "mp", quantity: 5 }] })).toThrow(/minimale/);
  });
  it("bascule en devis personnalisé si un prix n'est pas définitif", () => {
    const c = new Map(catalog); c.set("x", { ...sign, id: "x", priceIsFinal: false });
    expect(priceQuote(c, settings, { lines: [{ productId: "x", quantity: 1 }] }).needsCustomPricing).toBe(true);
  });
  it("ne remise jamais les déplacements", () => {
    const r = priceQuote(catalog, settings, { onSite: { service, input: { serviceId: "live", hours: 3, guests: 30, itemId: "pc", distanceKm: 130 } }, lines: [], promo: { discountBp: 10000 } });
    expect(r.subtotalHtCents).toBe(10000); // seul le déplacement reste
  });
});

describe("disponibilités", () => {
  const today = "2026-12-16";
  it("ajoute des jours sans décalage de fuseau", () => expect(addDays("2026-12-30", 3)).toBe("2027-01-02"));
  it("bloque les dates trop proches et les jours fermés", () => {
    expect(dayStatus({ day: "2026-12-20", capacity: 1, used: 0, pending: 0 }, { today, minLeadDays: 14 })).toBe("indisponible");
    expect(dayStatus({ day: "2027-06-12", capacity: 0, used: 0, pending: 0 }, { today, minLeadDays: 14 })).toBe("indisponible");
  });
  it("distingue disponible, en attente et complet", () => {
    expect(dayStatus({ day: "2027-06-12", capacity: 1, used: 0, pending: 0 }, { today, minLeadDays: 14 })).toBe("forte_demande");
    expect(dayStatus({ day: "2027-06-11", capacity: 1, used: 0, pending: 0 }, { today, minLeadDays: 14 })).toBe("forte_demande");
    expect(dayStatus({ day: "2027-06-13", capacity: 1, used: 0, pending: 0 }, { today, minLeadDays: 14 })).toBe("disponible");
    expect(dayStatus({ day: "2027-02-12", capacity: 1, used: 0, pending: 0 }, { today, minLeadDays: 14 })).toBe("disponible");
    expect(dayStatus({ day: "2027-06-12", capacity: 1, used: 1, pending: 1 }, { today, minLeadDays: 14 })).toBe("en_attente");
    expect(dayStatus({ day: "2027-06-12", capacity: 1, used: 1, pending: 0 }, { today, minLeadDays: 14 })).toBe("complet");
    expect(dayStatus({ day: "2027-06-12", capacity: 10, used: 8, pending: 0 }, { today, minLeadDays: 14 })).toBe("limitee");
  });
});

describe("grille de prix unitaires", () => {
  const deca: ProductPricing = {
    id: "deca", name: "Décapsuleur cuir", basePriceCents: 550, priceIsFinal: true, minQuantity: 1, workloadUnits: 1,
    sizes: [], materials: [], finishes: [], tiers: [],
    unitTiers: [{ minQuantity: 10, unitCents: 500 }, { minQuantity: 30, unitCents: 450 }], quoteFromQuantity: 50,
  };
  const net = { vatRateBp: 0, depositMode: "percent" as const, depositValue: 3000, designFeeCents: 0 };
  const run = (q: number) => priceQuote(new Map([["deca", deca]]), net, { lines: [{ productId: "deca", quantity: q }] });
  it("applique le bon palier et aucune TVA", () => {
    expect(run(9).lines[0].unitHtCents).toBe(550);
    expect(run(10).lines[0].unitHtCents).toBe(500);
    expect(run(30).totalTtcCents).toBe(13500);
    expect(run(30).vatCents).toBe(0);
  });
  it("passe sur devis à partir de 50", () => {
    expect(run(49).needsCustomPricing).toBe(false);
    expect(run(50).needsCustomPricing).toBe(true);
  });
});
