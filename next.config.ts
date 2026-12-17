import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Une seule page pour la demande de devis et la réservation de date
  async redirects() {
    return [
      { source: "/devis", has: [{ type: "query", key: "type", value: "catalogue" }], destination: "/panier", permanent: false },
      { source: "/reserver", destination: "/devis?type=prestation", permanent: true },
      { source: "/contact", destination: "/devis", permanent: true },
      { source: "/evenements", destination: "/gravure-en-direct", permanent: true },
      { source: "/mariages", destination: "/gravure-en-direct", permanent: true },
      { source: "/realisations", destination: "/", permanent: true },
      { source: "/designs", destination: "/catalogue", permanent: false },
      { source: "/sur-mesure", destination: "/devis", permanent: false },
      { source: "/a-propos", destination: "/", permanent: false },
      { source: "/espace-client", destination: "/", permanent: false },
      { source: "/conditions-:sujet", destination: "/cgv", permanent: false },
      { source: "/modalites-paiement", destination: "/cgv", permanent: false },
    ];
  },
  // Polices lues par le générateur de fichiers SVG de gravure
  outputFileTracingIncludes: { "/api/live/svg/[token]": ["./src/fonts/woff/**"] },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
