import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { catalog } from "@/lib/catalog-data";
import { formatEur } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Catalogue d'objets personnalisés",
  description: "Objets gravés et personnalisés pour mariages, anniversaires, baptêmes et événements d'entreprise : à commander à l'avance ou à graver en direct pendant l'événement.",
};

export default function Page() {
  const cats = [...new Set(catalog.map((p) => p.category))];
  return (
    <section className="wrap py-16">
      <h1 className="text-[clamp(40px,5.6vw,64px)] font-normal">Catalogue</h1>
      <p className="mt-3 max-w-[64ch] text-muted">
        Commandez vos objets personnalisés à l&apos;avance, à partir d&apos;une pièce, pour les offrir pendant votre événement. Certains peuvent aussi être gravés en direct, devant vos invités.
      </p>
      {cats.map((c) => (
        <div key={c} className="mt-12">
          <h2 className="text-[clamp(28px,3.6vw,40px)]">{c}</h2>
          <ul className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {catalog.filter((p) => p.category === c).map((p) => {
              const from = p.unitTiers?.at(-1)?.unitCents ?? p.basePriceCents;
              return (
                <li key={p.id}>
                  <Link href={`/catalogue/${p.slug}`} className="group block">
                    <div className="overflow-hidden rounded-md" style={{ background: p.images[0].bg }}>
                      <Image src={p.images[0].src} alt={p.images[0].alt} width={p.images[0].width} height={p.images[0].height} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="mx-auto aspect-[4/5] h-auto w-full object-contain p-6" />
                    </div>
                    <h3 className="mt-4 text-[26px] group-hover:text-neon">{p.name}</h3>
                    <p className="mt-1 text-muted">Dès {formatEur(from)} la pièce{p.onSite ? ", aussi gravé sur place" : ""}</p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}
