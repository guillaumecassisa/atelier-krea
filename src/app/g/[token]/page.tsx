import { Suspense } from "react";
import type { Metadata } from "next";
import { ProductPhoto } from "@/components/live/product-photo";
import { catalog } from "@/lib/catalog-data";
import { decodeToken, guestSchema } from "@/lib/live/token";

export const metadata: Metadata = { title: "Code de gravure", robots: { index: false } };

/** Ouverte en scannant le code d'un invité : aperçu et fichier SVG pour le laser. */
export default function Page({ params }: PageProps<"/g/[token]">) {
  return (
    <Suspense fallback={<section className="wrap py-16 text-muted">Chargement…</section>}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: PageProps<"/g/[token]">["params"] }) {
  const { token } = await params;
  const g = decodeToken(token, guestSchema);
  const product = g && catalog.find((p) => p.id === g.e.p);
  if (!g || !product)
    return <section className="wrap py-16"><h1 className="text-4xl">Code non reconnu</h1><p className="mt-3 text-muted">Ce code de gravure n&apos;est pas valide.</p></section>;
  return (
    <section className="wrap grid max-w-xl justify-items-center gap-5 py-10 text-center">
      <h1 className="text-[clamp(36px,8vw,56px)] font-normal">{g.t}</h1>
      <div className="w-56"><ProductPhoto product={product} design={{ text: g.t, line2: g.e.l2, font: g.e.f, motif: g.e.m }} maxH="40svh" /></div>
      <a href={`/api/live/svg/${token}`} className="btn btn-f">Télécharger le fichier SVG de gravure</a>
      <p className="text-[13px] text-muted">{product.name}, zone {product.engraveMm.w} × {product.engraveMm.h} mm. Texte vectorisé, contour rouge à ne pas graver.</p>
    </section>
  );
}
