import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo/jsonld";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/devis", "/espace-client", "/organisateur", "/atelier", "/e/", "/g/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
