/**
 * Catalogue réel de L'Atelier Kréa (prix nets : micro-entreprise, TVA non applicable).
 * Tant que Supabase n'est pas branché, c'est la source du catalogue et du chiffrage.
 */
import type { ProductPricing } from "./pricing";

/** Zone gravable sur une photo, en % de l'image (gauche, haut, largeur, hauteur). */
export type EngraveZone = { x: number; y: number; w: number; h: number; rotate?: number; ink: string };

export type ProductImage = { src: string; alt: string; width: number; height: number; zone?: EngraveZone };

export type CatalogProduct = ProductPricing & {
  slug: string;
  category: string;
  summary: string;
  description: string[];
  details: [string, string][];
  images: ProductImage[];
  /** Gravable en direct pendant l'événement. Tout produit gravable sur site est aussi vendu au catalogue. */
  onSite: boolean;
  personalization: { text: boolean; textMax: number; logo: boolean };
  leadDays: number;
};

export const catalog: CatalogProduct[] = [
  {
    id: "decapsuleur-cuir",
    slug: "decapsuleur-cuir",
    name: "Porte-clés décapsuleur en cuir",
    category: "Cadeaux invités",
    summary: "Un décapsuleur en acier inoxydable habillé de cuir, gravé à votre prénom, votre logo ou votre dessin.",
    description: [
      "Un porte-clés utile et élégant : le décapsuleur en acier inoxydable est serti dans un étui en cuir grainé couleur cognac, cousu d'une surpiqûre blanche et fini d'un cordon tressé.",
      "La gravure se fait au laser sur le cuir et se personnalise entièrement : un prénom et une date pour un mariage, le logo de l'entreprise pour un séminaire, un dessin ou un motif pour un anniversaire.",
      "Commandez-le à l'avance pour l'offrir à vos invités, ou réservez la gravure en direct : chaque invité choisit son prénom et repart avec son porte-clés gravé devant lui, sur le design choisi par l'organisateur.",
    ],
    details: [
      ["Matières", "Acier inoxydable, cuir grainé, cordon tressé"],
      ["Personnalisation", "Prénom, texte, date, logo ou dessin"],
      ["Gravure", "Laser, sur la face cuir"],
      ["Dimensions", "Communiquées prochainement"],
      ["Gravure sur place", "Disponible pendant votre événement"],
    ],
    images: [
      {
        src: "/produits/decapsuleur-cuir-1.webp",
        alt: "Porte-clés décapsuleur en cuir cognac grainé avec surpiqûre blanche et cordon tressé",
        width: 900,
        height: 1620,
        zone: { x: 14, y: 35, w: 60, h: 30, ink: "#1d120b" },
      },
    ],
    onSite: true,
    personalization: { text: true, textMax: 24, logo: true },
    leadDays: 10,
    basePriceCents: 550,
    unitTiers: [
      { minQuantity: 10, unitCents: 500 },
      { minQuantity: 30, unitCents: 450 },
    ],
    quoteFromQuantity: 50,
    priceIsFinal: true,
    minQuantity: 1,
    workloadUnits: 1,
    sizes: [],
    materials: [],
    finishes: [],
    tiers: [],
  },
];

export const findProduct = (slug: string) => catalog.find((p) => p.slug === slug);

/** Paliers affichés sur la fiche produit. */
export function priceRows(p: CatalogProduct) {
  const steps = [{ minQuantity: p.minQuantity, unitCents: p.basePriceCents }, ...(p.unitTiers ?? [])].sort((a, b) => a.minQuantity - b.minQuantity);
  const rows = steps.map((s, i) => {
    const next = steps[i + 1]?.minQuantity ?? p.quoteFromQuantity;
    return { label: next ? `${s.minQuantity} à ${next - 1} pièces` : `${s.minQuantity} pièces et plus`, unitCents: s.unitCents as number | null };
  });
  if (p.quoteFromQuantity) rows.push({ label: `${p.quoteFromQuantity} pièces et plus`, unitCents: null });
  return rows;
}
