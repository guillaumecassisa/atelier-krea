import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import "./globals.css";
import { JsonLd, SITE_URL, organization } from "@/lib/seo/jsonld";
import { CITIES } from "@/lib/seo/zone";
import { LANDINGS } from "@/lib/seo/landings";

// Polices hébergées sur le site (aucun appel à Google Fonts : RGPD)
const cormorant = localFont({
  variable: "--font-cormorant",
  src: [
    { path: "../fonts/cormorant-garamond-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/cormorant-garamond-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/cormorant-garamond-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../fonts/cormorant-garamond-latin-400-italic.woff2", weight: "400", style: "italic" },
    { path: "../fonts/cormorant-garamond-latin-500-italic.woff2", weight: "500", style: "italic" },
  ],
});
const manrope = localFont({
  variable: "--font-manrope",
  src: [
    { path: "../fonts/manrope-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/manrope-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/manrope-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../fonts/manrope-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
});
const vibes = localFont({ variable: "--font-vibes", src: "../fonts/great-vibes-latin-400-normal.woff2" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "./" },
  title: { default: "L'Atelier Kréa, personnalisation d'objet pour vos événements", template: "%s | L'Atelier Kréa" },
  description: "Objets personnalisés gravés pour mariages, baptêmes, anniversaires et entreprises, et gravure laser en direct pendant vos événements en Provence.",
  openGraph: { siteName: "L'Atelier Kréa", locale: "fr_FR", type: "website" },
};

const NAV = [
  ["/gravure-en-direct", "Gravure en direct"],
  ["/mariages", "Mariages"],
  ["/evenements", "Événements"],
  ["/catalogue", "Catalogue"],
  ["/realisations", "Réalisations"],
  ["/contact", "Demande de devis"],
] as const;

const MORE = [
  ["/designs", "Nos designs"],
  ["/sur-mesure", "Création sur mesure"],
  ["/devis", "Préparer mon devis"],
  ["/reserver", "Réserver une date"],
  ["/a-propos", "À propos"],
  ["/espace-client", "Mon espace client"],
] as const;

const LEGAL = [
  ["/mentions-legales", "Mentions légales"],
  ["/cgv", "CGV"],
  ["/confidentialite", "Confidentialité"],
  ["/cookies", "Cookies"],
  ["/conditions-reservation", "Réservation"],
  ["/conditions-annulation", "Annulation"],
  ["/modalites-paiement", "Paiement"],
  ["/conditions-livraison", "Livraison"],
  ["/conditions-personnalisation", "Personnalisation"],
] as const;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${cormorant.variable} ${manrope.variable} ${vibes.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <JsonLd data={organization} />
        <header className="sticky top-0 z-20 border-b border-anthracite bg-noir/90 backdrop-blur">
          <div className="wrap flex min-h-[68px] flex-wrap items-center gap-4 py-2 lg:flex-nowrap">
            <Link href="/" className="whitespace-nowrap font-serif text-[26px]">L&apos;Atelier <em>Kréa</em></Link>
            <nav className="order-3 flex w-full gap-1 overflow-x-auto lg:order-none lg:w-auto lg:flex-1" aria-label="Navigation principale">
              {NAV.map(([href, label]) => (
                <Link key={href} href={href} className="flex-none rounded-lg px-3 py-2.5 text-sm text-muted hover:text-white">{label}</Link>
              ))}
            </nav>
            <div className="ml-auto flex gap-2">
              <Link href="/espace-client" className="hidden min-h-10 items-center px-2 text-sm text-muted hover:text-white xl:inline-flex">Mon espace</Link>
              <Link href="/sur-mesure" className="btn hidden min-h-10 px-4 text-sm sm:inline-flex">Créer mon projet</Link>
              <Link href="/reserver" className="btn btn-f min-h-10 px-4 text-sm">Réserver ma date</Link>
            </div>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-anthracite py-10 text-sm text-muted">
          <div className="wrap flex flex-wrap justify-between gap-6">
            <div>
              <div className="font-serif text-[22px] text-white">L&apos;Atelier <em>Kréa</em></div>
              <p>Vos moments. Nos créations.</p>
              <p className="mt-2 text-[13px]">Tous les prix sont nets. TVA non applicable, art. 293 B du CGI.</p>
            </div>
            <nav className="flex flex-col gap-2" aria-label="Plan du site">
              {MORE.map(([href, label]) => <Link key={href} href={href} className="hover:text-white">{label}</Link>)}
            </nav>
            <nav className="flex flex-col gap-2" aria-label="Idées cadeaux">
              {LANDINGS.map((l) => <Link key={l.slug} href={`/${l.slug}`} className="hover:text-white">{l.h1.replace(/,.*$/, "")}</Link>)}
            </nav>
            <nav className="flex max-w-md flex-wrap gap-x-5 gap-y-2" aria-label="Informations légales">
              {LEGAL.map(([href, label]) => <Link key={href} href={href} className="hover:text-white">{label}</Link>)}
            </nav>
          </div>
          <nav className="wrap mt-8 flex flex-wrap gap-x-4 gap-y-1 text-[13px]" aria-label="Secteur d'intervention">
            <span>Gravure en direct :</span>
            {CITIES.map((c) => <Link key={c.slug} href={`/gravure-en-direct/${c.slug}`} className="hover:text-white">{c.name}</Link>)}
          </nav>
        </footer>
      </body>
    </html>
  );
}
