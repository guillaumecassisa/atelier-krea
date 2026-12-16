import type { MetadataRoute } from "next";
import { catalog } from "@/lib/catalog-data";
import { LANDINGS } from "@/lib/seo/landings";
import { CITIES } from "@/lib/seo/zone";
import { SITE_URL } from "@/lib/seo/jsonld";

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({ url: `${SITE_URL}${path}`, changeFrequency: "weekly", priority });
  return [
    page("/", 1),
    page("/gravure-en-direct", 0.9),
    page("/catalogue", 0.9),
    ...LANDINGS.map((l) => page(`/${l.slug}`, 0.8)),
    ...catalog.map((p) => page(`/catalogue/${p.slug}`, 0.8)),
    ...CITIES.map((c) => page(`/gravure-en-direct/${c.slug}`, 0.7)),
    page("/reserver", 0.6),
    page("/contact", 0.5),
  ];
}
