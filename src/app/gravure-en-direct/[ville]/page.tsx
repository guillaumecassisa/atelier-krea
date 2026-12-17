import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CityLinks, Faq, ProductStrip } from "@/components/landing-view";
import { LIVE_DURATION_TEXT, LiveDuration } from "@/components/live-duration";
import { demoOnSite } from "@/lib/demo-data";
import { formatEur, priceOnSite } from "@/lib/pricing";
import { CITIES, findCity, roadKm } from "@/lib/seo/zone";
import { JsonLd, SITE_URL, breadcrumb, faqPage } from "@/lib/seo/jsonld";

export function generateStaticParams() {
  return CITIES.map((c) => ({ ville: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/gravure-en-direct/[ville]">): Promise<Metadata> {
  const c = findCity((await params).ville);
  if (!c) return {};
  const title = `Gravure laser en direct pour mariage et événement à ${c.name}`;
  const description = `Animation de gravure en direct à ${c.name} (${c.dept}) : chaque invité repart avec un porte-clés ou un décapsuleur gravé à son prénom. Prix et déplacement calculés en ligne.`;
  return { title, description, alternates: { canonical: `/gravure-en-direct/${c.slug}` }, openGraph: { title, description } };
}

export default async function Page({ params }: PageProps<"/gravure-en-direct/[ville]">) {
  const c = findCity((await params).ville);
  if (!c) notFound();
  const svc = demoOnSite[0];
  const km = roadKm(c);
  const travel = priceOnSite(svc, { serviceId: svc.id, hours: svc.includedHours, guests: 1, itemId: svc.items[0].id, distanceKm: km }).travelCents;
  const faq = [
    { q: `Vous déplacez-vous à ${c.name} ?`, a: `Oui. ${c.name} est à environ ${km} km de l'atelier : le déplacement est estimé à ${formatEur(travel)} et confirmé dans votre devis.` },
    { q: "Combien de temps dure la prestation ?", a: LIVE_DURATION_TEXT },
    { q: "De quoi avez-vous besoin sur place ?", a: "Un emplacement abrité, une table et une prise électrique. Nous confirmons les détails avec vous et le lieu de réception avant l'événement." },
    { q: "Comment le prix est-il calculé ?", a: `Un forfait de présence de ${formatEur(svc.forfaitCents)} pour ${svc.includedHours} heures, ${formatEur(svc.extraHourCents)} par heure supplémentaire, le prix des objets gravés et le déplacement. La page de demande de devis donne le total immédiatement, déplacement compris.` },
    { q: "Quand ma date est-elle réservée ?", a: "Après acceptation du devis et encaissement de l'acompte. Avant cela, la date est seulement pré-réservée pendant le paiement." },
  ];

  return (
    <>
      <JsonLd data={breadcrumb([["Accueil", "/"], ["Gravure en direct", "/gravure-en-direct"], [c.name, `/gravure-en-direct/${c.slug}`]])} />
      <JsonLd data={faqPage(faq)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: `Gravure laser en direct à ${c.name}`,
          serviceType: "Animation de gravure laser en direct",
          provider: { "@id": `${SITE_URL}/#atelier` },
          areaServed: { "@type": "City", name: c.name },
          offers: { "@type": "Offer", priceCurrency: "EUR", price: (svc.forfaitCents / 100).toFixed(2), description: `Forfait ${svc.includedHours} h de présence, hors objets et déplacement` },
        }}
      />
      <section className="wrap pb-12 pt-14">
        <nav className="mb-6 text-sm text-muted" aria-label="Fil d'Ariane">
          <Link href="/gravure-en-direct" className="link">Gravure en direct</Link> <span aria-hidden>/</span> {c.name}
        </nav>
        <h1 className="max-w-[20ch] text-[clamp(40px,5.6vw,72px)] font-normal">Gravure en direct pour votre événement à {c.name}</h1>
        <p className="mt-5 max-w-[62ch] text-lg text-muted">
          {c.local} Pendant le cocktail ou la soirée, chaque invité donne son prénom et repart avec un objet gravé devant lui, sur le design que vous avez choisi.
        </p>
        <dl className="mt-8 grid max-w-2xl gap-x-8 sm:grid-cols-3">
          {[
            ["Forfait de présence", `${formatEur(svc.forfaitCents)} pour ${svc.includedHours} h`],
            ["Distance de l'atelier", `environ ${km} km`],
            ["Déplacement estimé", formatEur(travel)],
          ].map(([k, v]) => (
            <div key={k} className="border-t border-gris py-3"><dt className="text-sm text-muted">{k}</dt><dd className="m-0 mt-1 font-serif text-[26px]">{v}</dd></div>
          ))}
        </dl>
        <LiveDuration className="mt-8 max-w-xl" />
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/devis?type=prestation" className="btn btn-f">Demander mon devis</Link>
          <Link href="/gravure-en-direct" className="btn">Comment ça se passe</Link>
        </div>
      </section>
      <section className="border-t border-anthracite py-16">
        <div className="wrap">
          <h2 className="mb-8 text-[clamp(32px,4.4vw,48px)]">Les objets gravés sur place</h2>
          <ProductStrip ids={svc.items.map((i) => i.id)} />
        </div>
      </section>
      <section className="bg-anthracite py-16">
        <div className="wrap grid gap-10 md:grid-cols-3">
          {[
            ["Mariages", `Un souvenir au prénom de chaque invité, assorti à la décoration de votre mariage à ${c.name}.`],
            ["Baptêmes et anniversaires", "Le prénom de l'enfant, l'âge ou la date de la fête, gravés pendant le repas ou l'apéritif."],
            ["Entreprises", "Votre logo et le prénom de chaque participant, pour un séminaire, une soirée ou un salon."],
          ].map(([t, d]) => <div key={t}><h2 className="text-[28px]">{t}</h2><p className="mt-3 text-muted">{d}</p></div>)}
        </div>
      </section>
      <section className="py-16">
        <div className="wrap grid gap-12 md:grid-cols-[1fr_2fr]">
          <h2 className="text-[clamp(32px,4.4vw,48px)]">Questions fréquentes</h2>
          <Faq faq={faq} />
        </div>
      </section>
      <section className="border-t border-anthracite py-12">
        <div className="wrap"><CityLinks /></div>
      </section>
    </>
  );
}
