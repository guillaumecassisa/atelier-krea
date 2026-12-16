import { CITIES } from "./zone";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://atelier-krea.vercel.app").replace(/\/$/, "");

/** Données structurées sérialisées sans risque d'injection HTML. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export const organization = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": `${SITE_URL}/#atelier`,
  name: "L'Atelier Kréa",
  slogan: "Vos moments. Nos créations.",
  description: "Gravure laser en direct pendant les mariages et événements, et objets personnalisés gravés à commander.",
  url: SITE_URL,
  areaServed: [
    ...["Bouches-du-Rhône", "Vaucluse", "Alpes-de-Haute-Provence"].map((name) => ({ "@type": "AdministrativeArea", name })),
    ...CITIES.map((c) => ({ "@type": "City", name: c.name })),
  ],
  knowsAbout: ["gravure laser", "cadeaux d'invités de mariage", "objets personnalisés", "animation de mariage", "animation de séminaire"],
};

export const breadcrumb = (items: [string, string][]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE_URL}${path}` })),
});

export const faqPage = (faq: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});
