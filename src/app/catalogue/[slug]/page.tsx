import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ProductConfigurator } from "@/components/product-configurator";
import { catalog, findProduct, priceRows } from "@/lib/catalog-data";
import { formatEur } from "@/lib/pricing";

export function generateStaticParams() {
  return catalog.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/catalogue/[slug]">): Promise<Metadata> {
  const p = findProduct((await params).slug);
  if (!p) return {};
  return {
    title: `${p.name} personnalisé`,
    description: `${p.summary} Dès ${formatEur(p.unitTiers?.at(-1)?.unitCents ?? p.basePriceCents)} la pièce.`,
    openGraph: { images: p.images.slice(0, 1).map((i) => ({ url: i.src, width: i.width, height: i.height, alt: i.alt })) },
  };
}

export default async function Page({ params }: PageProps<"/catalogue/[slug]">) {
  const p = findProduct((await params).slug);
  if (!p) notFound();
  return (
    <>
      <section className="wrap pb-16 pt-8">
        <nav className="mb-6 text-sm text-muted" aria-label="Fil d'Ariane">
          <Link href="/catalogue" className="link">Catalogue</Link> <span aria-hidden>/</span> {p.category}
        </nav>
        <ProductConfigurator product={p} rows={priceRows(p)} />
      </section>
      <section className="border-t border-anthracite py-16">
        <div className="wrap grid gap-12 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div>
            <h2 className="text-[clamp(28px,3.6vw,40px)]">Le produit</h2>
            {p.description.map((d) => <p key={d} className="mt-4 max-w-[62ch] text-muted">{d}</p>)}
          </div>
          <dl className="self-start">
            {p.details.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[9rem_1fr] gap-4 border-b border-anthracite py-3">
                <dt className="text-muted">{k}</dt><dd className="m-0">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
