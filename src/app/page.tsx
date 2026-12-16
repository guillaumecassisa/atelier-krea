import Link from "next/link";
import { demoOnSite } from "@/lib/demo-data";
import { formatEur } from "@/lib/pricing";

const OCCASIONS = ["Mariage", "Fiançailles", "Anniversaire", "Baptême", "Naissance", "Baby shower", "Enterrement de vie de jeune fille", "Anniversaire de mariage", "Séminaire et soirée d'entreprise", "Cérémonie privée", "Fête de fin d'année"];

const STEPS = [
  ["Vous réservez la date", "Le calendrier montre les jours où l'atelier est libre. La date est à vous dès que l'acompte est encaissé."],
  ["On prépare le gabarit", "Vos prénoms, la date, un motif : vous validez le visuel en ligne avant l'événement."],
  ["L'atelier s'installe", "Une table et une prise électrique suffisent. La machine arrive avec les objets à graver."],
  ["Chaque invité repart avec le sien", "Il donne son prénom, on le grave devant lui, il l'emporte."],
];

const FAQ = [
  ["De quoi avez-vous besoin sur place ?", "Un emplacement abrité, une table et une prise électrique. On confirme les détails avec vous et le lieu avant l'événement."],
  ["Combien de temps prend une gravure ?", "Cela dépend de l'objet et du motif. La durée de présence est calculée avec vous selon le nombre d'invités."],
  ["Quand ma date est-elle confirmée ?", "Après acceptation du devis et des conditions, puis encaissement de l'acompte. Avant cela, elle est seulement pré-réservée pendant le paiement."],
  ["Peut-on commander des objets à l'avance ?", "Oui. Panneau de bienvenue, plan de table, marque-places et cadeaux se commandent dans le catalogue et sont remis avant le jour J."],
];

export default function Home() {
  const items = demoOnSite[0].items;
  return (
    <>
      <section className="wrap pb-20 pt-14 md:pt-24">
        <h1 className="max-w-[14ch] text-[clamp(52px,8.4vw,120px)] font-normal leading-[0.98]">Chaque événement mérite sa création.</h1>
        <div className="mt-10 grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
          <p className="max-w-[48ch] text-lg text-muted">
            Mariage, anniversaire, baptême, séminaire ou événement d&apos;entreprise : l&apos;atelier vient avec sa machine et grave sur place un objet personnalisé pour chacun de vos invités.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/reserver" className="btn btn-f">Voir les dates libres</Link>
            <Link href="/gravure-en-direct" className="btn">Estimer ma prestation</Link>
          </div>
        </div>
      </section>

      <section className="border-y border-anthracite py-20">
        <div className="wrap grid gap-12 md:grid-cols-[1fr_2fr]">
          <h2 className="text-[clamp(32px,4.4vw,48px)]">Le jour J, comment ça se passe</h2>
          <ol className="divide-y divide-anthracite">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[3rem_1fr] gap-2 py-5 first:pt-0">
                <span className="font-serif text-3xl text-muted">{i + 1}</span>
                <div><h3 className="text-2xl">{t}</h3><p className="mt-1 max-w-[56ch] text-muted">{d}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-20">
        <div className="wrap grid gap-12 md:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="text-[clamp(32px,4.4vw,48px)]">Ce que vos invités emportent</h2>
            <p className="mt-3 text-muted">Prix par objet gravé, hors forfait de présence de l&apos;atelier.</p>
          </div>
          <ul>
            {items.map((it) => (
              <li key={it.id} className="flex items-baseline gap-4 border-b border-anthracite py-4">
                <Link href={`/catalogue/${it.id}`} className="font-serif text-[28px] hover:text-neon">{it.name}</Link>
                <span className="flex-1 border-b border-dotted border-gris" aria-hidden />
                <span className="tabular-nums text-muted">dès {formatEur(it.unitCents)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-anthracite py-20">
        <div className="wrap">
          <h2 className="text-[clamp(32px,4.4vw,48px)]">On vient aussi pour</h2>
          <p className="mt-8 max-w-[60ch] font-serif text-[clamp(26px,3.2vw,40px)] leading-[1.3] text-white/90">
            {OCCASIONS.map((o, i) => (
              <span key={o}>
                <Link href="/evenements" className="hover:text-neon">{o}</Link>
                {i < OCCASIONS.length - 1 && <span className="text-gris">, </span>}
              </span>
            ))}
            <span className="text-gris">.</span>
          </p>
        </div>
      </section>

      <section className="py-20">
        <div className="wrap grid gap-12 md:grid-cols-2">
          <div>
            <h2 className="text-[clamp(32px,4.4vw,48px)]">Le catalogue</h2>
            <p className="mt-3 max-w-[50ch] text-muted">
              Pour ce qui se prépare à l&apos;atelier : panneau de bienvenue, plan de table, marque-places, numéros de table, cake topper, cadeaux. Remis ou livrés avant l&apos;événement.
            </p>
            <Link href="/catalogue" className="link mt-5 inline-block">Voir le catalogue</Link>
          </div>
          <div>
            <h2 className="text-[clamp(32px,4.4vw,48px)]">Avis</h2>
            <p className="mt-3 max-w-[50ch] text-muted">Les avis des clients seront publiés ici après leurs événements, uniquement s&apos;ils sont vérifiés.</p>
          </div>
        </div>
      </section>

      <section className="border-t border-anthracite py-20">
        <div className="wrap grid gap-12 md:grid-cols-[1fr_2fr]">
          <h2 className="text-[clamp(32px,4.4vw,48px)]">Questions fréquentes</h2>
          <div>
            {FAQ.map(([q, a]) => (
              <details key={q} className="border-b border-anthracite py-4">
                <summary className="min-h-11 cursor-pointer font-serif text-[24px]">{q}</summary>
                <p className="mt-2 max-w-[60ch] text-muted">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
