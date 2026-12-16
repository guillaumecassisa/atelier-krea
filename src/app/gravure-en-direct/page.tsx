import type { Metadata } from "next";
import { Suspense } from "react";
import { LiveSimulator } from "@/components/live-simulator";
import { loadPricingContext } from "@/lib/server/catalog";
import { CityLinks } from "@/components/landing-view";

export const metadata: Metadata = {
  title: "Gravure laser en direct pour mariages et événements en Provence",
  alternates: { canonical: "/gravure-en-direct" },
  description: "L'atelier s'installe sur le lieu de votre mariage ou événement et grave en direct un objet personnalisé pour chaque invité. Estimation instantanée et réservation en ligne.",
};

async function Simulator() {
  const ctx = await loadPricingContext();
  return <LiveSimulator services={[...ctx.services.values()]} settings={ctx.settings} />;
}

export default function Page() {
  return (
    <>
      <section className="wrap py-16">
        <h1 className="max-w-[18ch] text-[clamp(40px,5.6vw,72px)] font-normal">La gravure en direct, le souvenir que vos invités emportent.</h1>
        <p className="mt-4 max-w-[62ch] text-lg text-muted">
          Pendant le cocktail ou la soirée, l&apos;atelier grave sous les yeux de vos invités un porte-clés, un dessous de verre ou un décapsuleur à leur prénom, avec le design de votre événement.
        </p>
      </section>
      <section className="bg-anthracite py-16">
        <div className="wrap">
          <h2 className="mb-8 text-[clamp(32px,5vw,48px)]">Estimez votre prestation</h2>
          <Suspense fallback={<p className="text-muted">Chargement des tarifs…</p>}>
            <Simulator />
          </Suspense>
        </div>
      </section>
      <section className="wrap grid gap-8 py-16 md:grid-cols-3">
        {[
          ["Avant l'événement", "Nous préparons avec vous le gabarit : prénoms des mariés, date, motif. Vous validez le bon à tirer en ligne."],
          ["Le jour J", "Installation discrète sur une table, une prise électrique suffit. Chaque invité choisit son prénom ou son message."],
          ["Après", "Le solde est réglé selon les conditions convenues ; vos photos peuvent rejoindre nos réalisations avec votre accord."],
        ].map(([t, d]) => (
          <div key={t}><h3 className="text-2xl">{t}</h3><p className="mt-2 text-muted">{d}</p></div>
        ))}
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
