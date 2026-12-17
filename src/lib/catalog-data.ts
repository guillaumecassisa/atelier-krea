/**
 * Catalogue réel de L'Atelier Kréa (prix nets : micro-entreprise, TVA non applicable).
 * Tant que Supabase n'est pas branché, c'est la source du catalogue et du chiffrage.
 */
import type { ProductPricing } from "./pricing";

/** Zone gravable sur une photo, en % de l'image (gauche, haut, largeur, hauteur). */
export type EngraveZone = { x: number; y: number; w: number; h: number; rotate?: number; ink: string };

export type ProductImage = { src: string; alt: string; width: number; height: number; bg: string; zone?: EngraveZone };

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
  /** Taille réelle de la zone gravée, en mm, pour le fichier SVG de gravure. À mesurer sur la pièce. */
  engraveMm: { w: number; h: number };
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
        bg: "#f1f2f3",
        zone: { x: 29, y: 35, w: 38, h: 26, ink: "#1d120b" },
      },
    ],
    onSite: true,
    personalization: { text: true, textMax: 24, logo: true },
    engraveMm: { w: 40, h: 28 },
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
  {
    id: "porte-cles-bois",
    slug: "porte-cles-bois",
    name: "Porte-clés en bois",
    category: "Cadeaux invités",
    summary: "Un porte-clés en hêtre aux angles arrondis, gravé à votre prénom, votre date, votre motif ou votre logo.",
    description: [
      "Un classique indémodable : une plaque de hêtre clair aux bords adoucis, montée sur un anneau métallique argenté.",
      "La gravure laser brûle légèrement le bois et laisse un marquage brun, net et durable : prénom et date pour un mariage ou un baptême, logo pour un séminaire, motif de votre choix pour un anniversaire.",
      "Commandez-le à l'avance pour vos invités, ou réservez la gravure en direct : chacun donne son prénom et repart avec son porte-clés gravé devant lui, sur le design choisi par l'organisateur.",
    ],
    details: [
      ["Matières", "Bois de hêtre, anneau en métal argenté"],
      ["Dimensions", "Plaque 80 × 30 mm, anneau Ø 32 mm"],
      ["Personnalisation", "Prénom, texte, date, logo ou dessin"],
      ["Gravure", "Laser, sur la face avant"],
      ["Gravure sur place", "Disponible pendant votre événement"],
    ],
    images: [
      {
        src: "/produits/porte-cles-bois-1.webp",
        alt: "Porte-clés rectangulaire en bois de hêtre clair aux angles arrondis, avec anneau métallique",
        width: 842,
        height: 1465,
        bg: "#f7f7f7",
        zone: { x: 32, y: 47, w: 41, h: 40, ink: "#3b2412" },
      },
    ],
    onSite: true,
    personalization: { text: true, textMax: 20, logo: true },
    engraveMm: { w: 26, h: 36 },
    leadDays: 10,
    basePriceCents: 350,
    unitTiers: [
      { minQuantity: 10, unitCents: 320 },
      { minQuantity: 30, unitCents: 290 },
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
  {
    id: "porte-cles-bois-languette",
    slug: "porte-cles-bois-languette",
    name: "Porte-clés en bois à languette",
    category: "Cadeaux invités",
    summary: "Une plaque de bois allongée, une languette marron rivetée et un anneau couleur bronze : un porte-clés au style vintage, gravé à votre image.",
    description: [
      "Un porte-clés au charme rétro : une plaque de bois naturel au format allongé, reliée à un anneau couleur bronze par une languette marron fixée d'un rivet doré.",
      "Son format vertical se prête aux prénoms, aux dates et aux petits motifs : la gravure laser laisse un marquage brun et net dans le bois, pour un mariage, un baptême, un anniversaire ou le logo d'une entreprise.",
      "À commander à l'avance pour vos invités, ou à faire graver en direct pendant votre événement, sur le design choisi par l'organisateur.",
    ],
    details: [
      ["Matières", "Bois naturel, languette marron, rivet et anneau couleur bronze"],
      ["Dimensions", "Plaque 65 × 28 mm, longueur totale 110 mm"],
      ["Personnalisation", "Prénom, texte, date, logo ou dessin"],
      ["Gravure", "Laser, sur la face avant"],
      ["Gravure sur place", "Disponible pendant votre événement"],
    ],
    images: [
      {
        src: "/produits/porte-cles-bois-cuir-1.webp",
        alt: "Porte-clés en bois rectangulaire allongé avec languette marron rivetée et anneau couleur bronze",
        width: 596,
        height: 1646,
        bg: "#fcfcfc",
        zone: { x: 37.5, y: 59, w: 26, h: 33, ink: "#3b2412" },
      },
    ],
    onSite: true,
    personalization: { text: true, textMax: 16, logo: true },
    engraveMm: { w: 24, h: 42 },
    leadDays: 10,
    basePriceCents: 390,
    unitTiers: [
      { minQuantity: 10, unitCents: 350 },
      { minQuantity: 30, unitCents: 320 },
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
