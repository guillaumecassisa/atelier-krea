import type { Metadata } from "next";
import { demoProducts } from "@/lib/demo-data";
import { formatEur } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Catalogue de créations gravées personnalisées",
  description: "Panneaux de bienvenue, plans de table, marque-places, cake toppers, cadeaux invités et créations professionnelles gravés et personnalisés.",
};

export default function Page() {
  const cats = [...new Set(demoProducts.map((p) => p.category))];
  return (
    <section className="wrap py-16">
      <h1 className="text-[clamp(40px,5.6vw,64px)] font-normal">Catalogue</h1>
      <p className="mt-3 max-w-[64ch] text-muted">
        Des objets gravés à commander pour votre événement, livrés ou remis avant le jour J. <span className="demo-tag">Produits et prix de démonstration</span>
      </p>
      {cats.map((c) => (
        <div key={c} className="mt-12">
          <h2 className="text-[clamp(28px,3.6vw,40px)]">{c}</h2>
          <ul className="mt-4 border-t border-anthracite">
            {demoProducts.filter((p) => p.category === c).map((p) => (
              <li key={p.id} className="grid gap-1 border-b border-anthracite py-5 sm:grid-cols-[1fr_2fr_auto] sm:gap-8">
                <h3 className="text-[26px]">{p.name}</h3>
                <p className="max-w-[52ch] text-muted">
                  {p.description} Fabrication en {p.leadDays} jours{p.minQuantity > 1 ? `, à partir de ${p.minQuantity} pièces` : ""}.
                </p>
                <span className="tabular-nums sm:text-right">{p.priceIsFinal ? `dès ${formatEur(Math.round(p.basePriceCents * 1.2))} TTC` : "Sur devis"}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
