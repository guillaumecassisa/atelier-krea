import type { Metadata } from "next";
import { Suspense } from "react";
import { QuoteRequest } from "@/components/quote-request";
import { catalog } from "@/lib/catalog-data";
import { loadPricingContext } from "@/lib/server/catalog";
import { CONTACT_EMAIL } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Demande de devis et réservation de date",
  description: "Gravure laser en direct pendant votre événement : choisissez votre date, estimation immédiate et devis rapide.",
  alternates: { canonical: "/devis" },
};

async function Form() {
  const ctx = await loadPricingContext();
  return <QuoteRequest products={catalog} service={[...ctx.services.values()][0]} settings={ctx.settings} />;
}

export default function Page() {
  return (
    <section className="wrap py-14">
      <h1 className="text-[clamp(40px,5.6vw,64px)] font-normal">Demande de devis</h1>
      <p className="mb-10 mt-3 max-w-[60ch] text-muted">
        Choisissez votre date et indiquez le lieu et le nombre d&apos;invités : l&apos;estimation se calcule au fur et à mesure, et nous vous répondons avec un devis. Pour commander des objets, passez par le catalogue et le panier. Vous pouvez aussi écrire à{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="link text-white">{CONTACT_EMAIL}</a>.
      </p>
      <Suspense fallback={<p className="text-muted">Chargement…</p>}>
        <Form />
      </Suspense>
    </section>
  );
}
