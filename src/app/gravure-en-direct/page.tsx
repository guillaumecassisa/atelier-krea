import type { Metadata } from "next";
import { LiveDuration } from "@/components/live-duration";
import { CityLinks } from "@/components/landing-view";
import Link from "next/link";

const STAGES = [
  {
    title: "Avant l'événement",
    steps: [
      "Nous choisissons ensemble l'objet gravé, le motif, l'écriture et la ligne commune à tous (date, prénoms des mariés, logo).",
      "Vous validez l'aperçu du design sur la photo de l'objet.",
      "Vous recevez le QR code de votre événement, à afficher sur les tables, le plan de table ou près de l'atelier.",
    ],
  },
  {
    title: "Pendant la soirée",
    steps: [
      "L'invité scanne le QR code avec son téléphone et tape son prénom : il voit aussitôt le rendu sur l'objet.",
      "Il valide et obtient son propre code de gravure, qu'il présente à l'atelier.",
      "Le code est scanné, le fichier de gravure est prêt sans rien ressaisir, et l'objet est gravé sous ses yeux en quelques instants.",
    ],
  },
  {
    title: "Après",
    steps: [
      "Chaque invité repart avec son objet, gravé à son prénom et au design de l'événement.",
      "Le solde est réglé selon les conditions de votre devis.",
      "Avec votre accord, quelques photos peuvent rejoindre nos réalisations.",
    ],
  },
];

export const metadata: Metadata = {
  title: "Gravure laser en direct pour mariages et événements en Provence",
  alternates: { canonical: "/gravure-en-direct" },
  description: "L'atelier s'installe sur le lieu de votre mariage ou événement et grave en direct un objet personnalisé pour chaque invité. Estimation instantanée et réservation en ligne.",
};

export default function Page() {
  return (
    <>
      <section className="wrap py-16">
        <h1 className="max-w-[18ch] text-[clamp(40px,5.6vw,72px)] font-normal">La gravure en direct, le souvenir que vos invités emportent.</h1>
        <p className="mt-4 max-w-[62ch] text-lg text-muted">
          Pendant le cocktail ou la soirée, l&apos;atelier grave sous les yeux de vos invités un porte-clés en bois ou un décapsuleur en cuir à leur prénom, avec le design de votre événement.
        </p>
      </section>
      <section className="bg-anthracite py-16">
        <div className="wrap grid items-center gap-8 md:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 className="text-[clamp(32px,5vw,48px)]">Votre devis en une minute</h2>
            <p className="mt-3 max-w-[56ch] text-muted">Indiquez la date, le code postal du lieu et le nombre d&apos;invités : le forfait et le prix des objets s&apos;affichent aussitôt, le déplacement est précisé dans le devis.</p>
            <Link href="/devis?type=prestation" className="btn btn-f mt-6">Demander mon devis</Link>
          </div>
          <LiveDuration />
        </div>
      </section>
      <section className="wrap py-16">
        <h2 className="text-[clamp(32px,4.4vw,48px)]">Comment se passe la gravure en direct</h2>
        <div className="mt-10 grid gap-12 md:grid-cols-3">
          {STAGES.map((st) => (
            <div key={st.title}>
              <h3 className="text-[28px]">{st.title}</h3>
              <ol className="mt-4 divide-y divide-anthracite border-t border-anthracite">
                {st.steps.map((x, i) => (
                  <li key={x} className="grid grid-cols-[2rem_1fr] gap-2 py-3">
                    <span className="font-serif text-xl text-muted">{i + 1}</span>
                    <span className="text-muted">{x}</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/organisateur" className="btn">Préparer le QR code de mon événement</Link>
          <Link href="/devis?type=prestation" className="btn btn-f">Demander mon devis</Link>
        </div>
      </section>
      <section className="bg-anthracite py-16">
        <div className="wrap grid gap-10 md:grid-cols-3">
          {[
            ["Sans application", "Vos invités utilisent simplement l'appareil photo de leur téléphone. Ceux qui n'en ont pas donnent leur prénom directement à l'atelier."],
            ["Sans file d'attente", "Chacun personnalise son objet quand il veut pendant la soirée ; l'atelier grave dans l'ordre d'arrivée des codes, sans ressaisie ni faute de frappe."],
            ["Ce qu'il faut sur place", "Un emplacement abrité, une table et une prise électrique. L'atelier apporte la machine, les objets et tout le matériel, et s'occupe de l'installation."],
          ].map(([t, d]) => <div key={t}><h3 className="text-[28px]">{t}</h3><p className="mt-3 text-muted">{d}</p></div>)}
        </div>
      </section>
      <section className="border-t border-anthracite py-12">
        <div className="wrap">
          <h2 className="mb-4 text-[clamp(28px,3.6vw,40px)]">Notre secteur</h2>
          <CityLinks />
        </div>
      </section>
    </>
  );
}
