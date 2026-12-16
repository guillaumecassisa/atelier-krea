/**
 * DONNÉES DE DÉMONSTRATION — prix, durées et produits fictifs.
 * Utilisées uniquement tant que Supabase n'est pas configuré ; chaque écran les signale.
 * Ne jamais les présenter comme les tarifs réels de L'Atelier Kréa.
 */
import type { OnSiteService, ProductPricing } from "./pricing";

export const DEMO = true;

export const demoOnSite: OnSiteService[] = [
  {
    id: "gravure-live",
    name: "Gravure en direct",
    forfaitCents: 35000,
    includedHours: 3,
    extraHourCents: 7000,
    minGuests: 30,
    freeKm: 30,
    perKmCents: 60,
    items: [
      { id: "porte-cle-bois", name: "Porte-clés en bois", unitCents: 350 },
      { id: "dessous-verre", name: "Dessous de verre", unitCents: 450 },
      { id: "decapsuleur", name: "Décapsuleur", unitCents: 550 },
      { id: "magnet", name: "Magnet", unitCents: 300 },
      { id: "miroir-poche", name: "Miroir de poche", unitCents: 600 },
    ],
  },
];

export type DemoProduct = ProductPricing & {
  slug: string;
  category: string;
  description: string;
  leadDays: number;
  supportsNameList: boolean;
};

const MATS = [
  { id: "tilleul", name: "Tilleul", surchargeBp: 0 },
  { id: "noyer", name: "Noyer", surchargeBp: 2500 },
  { id: "acrylique-transparent", name: "Acrylique transparent", surchargeBp: 1500 },
  { id: "acrylique-noir", name: "Acrylique noir", surchargeBp: 1500 },
  { id: "miroir-dore", name: "Acrylique miroir doré", surchargeBp: 3500 },
];
const FIN = [
  { id: "simple", label: "Gravure simple", surchargeCents: 0 },
  { id: "peinte", label: "Gravure + peinture", surchargeCents: 800 },
];

const p = (o: Partial<DemoProduct> & Pick<DemoProduct, "id" | "name" | "category" | "basePriceCents" | "description">): DemoProduct => ({
  slug: o.id, priceIsFinal: true, minQuantity: 1, workloadUnits: 1, leadDays: 14, supportsNameList: false,
  sizes: [], materials: MATS, finishes: FIN, tiers: [], ...o,
});

export const demoProducts: DemoProduct[] = [
  p({ id: "panneau-bienvenue", name: "Panneau de bienvenue", category: "Décoration de mariage", basePriceCents: 7500, workloadUnits: 3, description: "Grand panneau gravé pour accueillir vos invités.", sizes: [{ id: "40x60", label: "40 × 60 cm", surchargeCents: 0 }, { id: "50x70", label: "50 × 70 cm", surchargeCents: 2000 }, { id: "60x90", label: "60 × 90 cm", surchargeCents: 4500 }], finishes: [...FIN, { id: "led", label: "Éclairage LED", surchargeCents: 3500 }] }),
  p({ id: "plan-de-table", name: "Plan de table", category: "Décoration de mariage", basePriceCents: 11000, workloadUnits: 4, description: "Plan de table gravé à partir de votre liste d'invités.", supportsNameList: true, sizes: [{ id: "50x70", label: "50 × 70 cm", surchargeCents: 0 }, { id: "60x90", label: "60 × 90 cm", surchargeCents: 3500 }] }),
  p({ id: "marque-places", name: "Marque-places", category: "Décoration de mariage", basePriceCents: 200, minQuantity: 20, description: "Un prénom gravé par invité, liste importable en CSV ou Excel.", supportsNameList: true, tiers: [{ minQuantity: 50, discountBp: 500 }, { minQuantity: 100, discountBp: 1000 }] }),
  p({ id: "numeros-de-table", name: "Numéros de table", category: "Décoration de mariage", basePriceCents: 750, minQuantity: 5, description: "Numéros sur socle, assortis à votre design." }),
  p({ id: "cake-topper", name: "Cake topper", category: "Décoration de mariage", basePriceCents: 2000, description: "Prénoms ou initiales découpés, pique inclus." }),
  p({ id: "porte-cles", name: "Porte-clés gravés", category: "Cadeaux invités", basePriceCents: 320, minQuantity: 20, supportsNameList: true, description: "Gravés à l'avance au prénom de chaque invité.", tiers: [{ minQuantity: 100, discountBp: 1000 }] }),
  p({ id: "dessous-de-verre", name: "Dessous de verre", category: "Cadeaux invités", basePriceCents: 380, minQuantity: 10, description: "Bois ou acrylique, gravés à vos initiales." }),
  p({ id: "livre-or", name: "Livre d'or personnalisé", category: "Papeterie", basePriceCents: 4000, description: "Couverture gravée." }),
  p({ id: "prenoms-lumineux", name: "Prénoms lumineux", category: "Décorations lumineuses", basePriceCents: 12500, priceIsFinal: false, workloadUnits: 5, description: "Prénoms en acrylique rétroéclairé, sur devis." }),
  p({ id: "trophees", name: "Trophées personnalisés", category: "Créations professionnelles", basePriceCents: 2900, description: "Trophées gravés au logo de votre entreprise." }),
];
