import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

/** Pages des lots suivants : contenu de cadrage en attendant leur développement. */
const PAGES: Record<string, { title: string; text: string; legal?: boolean }> = {
  mariages: { title: "Mariages", text: "Gravure en direct pendant votre cocktail, et décoration gravée assortie : bienvenue, plan de table, marque-places. L'espace « Mon mariage » regroupera vos produits, designs, listes d'invités, devis et paiements." },
  evenements: { title: "Événements", text: "Anniversaires, baptêmes, naissances, baby showers, EVJF, événements d'entreprise, cérémonies privées et fêtes de fin d'année : chaque univers aura ses objets, ses designs et ses options." },
  designs: { title: "Nos designs", text: "Minimaliste, chic, romantique, bohème, champêtre, floral, art déco, monogramme, calligraphie : choisissez un style et appliquez-le à l'objet gravé en direct comme à toute votre décoration." },
  "sur-mesure": { title: "Création sur mesure", text: "Envoyez vos inspirations, votre logo ou un dessin : l'atelier crée un design original, vous commentez chaque version et validez le bon à tirer avant toute gravure." },
  realisations: { title: "Nos réalisations", text: "Le portfolio présentera uniquement des réalisations dont les photos ont été autorisées par les clients." },
  devis: { title: "Préparer mon devis", text: "Le devis réunira la gravure en direct et les objets du catalogue, calculé et vérifié par le serveur, téléchargeable en PDF et payable en ligne." },
  "a-propos": { title: "À propos", text: "L'Atelier Kréa grave des souvenirs personnalisés, en direct pendant vos événements comme à l'atelier." },
  "espace-client": { title: "Mon espace client", text: "Votre événement, votre date, vos designs à valider, vos devis, paiements, factures, messages et le suivi de votre prestation, avec le compte à rebours jusqu'au jour J. Accès partagé avec votre partenaire." },
  "mentions-legales": { title: "Mentions légales", text: "", legal: true },
  cgv: { title: "Conditions générales de vente", text: "", legal: true },
  confidentialite: { title: "Politique de confidentialité", text: "", legal: true },
  cookies: { title: "Gestion des cookies", text: "", legal: true },
  "conditions-reservation": { title: "Conditions de réservation", text: "", legal: true },
  "conditions-annulation": { title: "Conditions d'annulation", text: "", legal: true },
  "modalites-paiement": { title: "Modalités de paiement", text: "", legal: true },
  "conditions-livraison": { title: "Conditions de livraison", text: "", legal: true },
  "conditions-personnalisation": { title: "Conditions de personnalisation", text: "", legal: true },
};

export function generateStaticParams() {
  return Object.keys(PAGES).map((page) => ({ page }));
}

export async function generateMetadata({ params }: PageProps<"/[page]">): Promise<Metadata> {
  const p = PAGES[(await params).page];
  return p ? { title: p.title, robots: p.legal ? { index: false } : undefined } : {};
}

export default async function Page({ params }: PageProps<"/[page]">) {
  const p = PAGES[(await params).page];
  if (!p) notFound();
  return (
    <section className="wrap py-16">
      <h1 className="text-[clamp(40px,5.6vw,64px)] font-normal">{p.title}</h1>
      <p className="mt-4 max-w-[64ch] text-lg text-muted">
        {p.legal ? "Texte à rédiger et à valider dans l'administration avant la mise en ligne, avec les informations réelles de l'entreprise." : p.text}
      </p>
      {!p.legal && <span className="demo-tag mt-4">Page en cours de construction</span>}
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/gravure-en-direct" className="btn btn-f">Gravure en direct</Link>
        <Link href="/reserver" className="btn">Réserver ma date</Link>
      </div>
    </section>
  );
}
