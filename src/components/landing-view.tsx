import Image from "next/image";
import Link from "next/link";
import { catalog } from "@/lib/catalog-data";
import { formatEur } from "@/lib/pricing";
import { findLanding, type Landing } from "@/lib/seo/landings";
import { CITIES } from "@/lib/seo/zone";
import { JsonLd, breadcrumb, faqPage } from "@/lib/seo/jsonld";

export function ProductStrip({ ids }: { ids: string[] }) {
  const items = ids.map((id) => catalog.find((p) => p.id === id)).filter((p) => !!p);
  return (
    <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((p) => (
        <li key={p.id}>
          <Link href={`/catalogue/${p.slug}`} className="group block">
            <div className="overflow-hidden rounded-md" style={{ background: p.images[0].bg }}>
              <Image src={p.images[0].src} alt={p.images[0].alt} width={p.images[0].width} height={p.images[0].height} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="mx-auto aspect-[4/5] h-auto w-full object-contain p-6" />
            </div>
            <h3 className="mt-4 text-[26px] group-hover:text-neon">{p.name}</h3>
            <p className="mt-1 text-muted">Dès {formatEur(p.unitTiers?.at(-1)?.unitCents ?? p.basePriceCents)} la pièce</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Faq({ faq }: { faq: { q: string; a: string }[] }) {
  return (
    <div>
      {faq.map((f) => (
        <details key={f.q} className="border-b border-anthracite py-4">
          <summary className="min-h-11 cursor-pointer font-serif text-[24px]">{f.q}</summary>
          <p className="mt-2 max-w-[62ch] text-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function CityLinks() {
  return (
    <p className="max-w-[70ch] text-muted">
      Gravure en direct à{" "}
      {CITIES.map((c, i) => (
        <span key={c.slug}>
          <Link href={`/gravure-en-direct/${c.slug}`} className="link">{c.name}</Link>
          {i < CITIES.length - 1 ? ", " : "."}
        </span>
      ))}
    </p>
  );
}

export function LandingView({ l }: { l: Landing }) {
  return (
    <>
      <JsonLd data={breadcrumb([["Accueil", "/"], [l.h1, `/${l.slug}`]])} />
      {l.faq.length > 0 && <JsonLd data={faqPage(l.faq)} />}
      <section className="wrap pb-12 pt-14">
        <h1 className="max-w-[20ch] text-[clamp(40px,5.6vw,72px)] font-normal">{l.h1}</h1>
        <p className="mt-5 max-w-[62ch] text-lg text-muted">{l.intro}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/catalogue" className="btn btn-f">Voir les objets</Link>
          {l.onSite && <Link href="/gravure-en-direct" className="btn">Estimer la gravure en direct</Link>}
        </div>
      </section>
      <section className="border-t border-anthracite py-16">
        <div className="wrap"><ProductStrip ids={l.products} /></div>
      </section>
      <section className="bg-anthracite py-16">
        <div className="wrap grid gap-10 md:grid-cols-3">
          {l.sections.map((s) => (
            <div key={s.h2}><h2 className="text-[28px]">{s.h2}</h2><p className="mt-3 text-muted">{s.text}</p></div>
          ))}
        </div>
      </section>
      {l.faq.length > 0 && (
        <section className="py-16">
          <div className="wrap grid gap-12 md:grid-cols-[1fr_2fr]">
            <h2 className="text-[clamp(32px,4.4vw,48px)]">Questions fréquentes</h2>
            <Faq faq={l.faq} />
          </div>
        </section>
      )}
      <section className="border-t border-anthracite py-12">
        <div className="wrap grid gap-6">
          <nav className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Pages liées">
            {l.related.map((slug) => {
              const r = findLanding(slug);
              return r ? <Link key={slug} href={`/${slug}`} className="link">{r.h1}</Link> : null;
            })}
          </nav>
          {l.onSite && <CityLinks />}
        </div>
      </section>
    </>
  );
}
