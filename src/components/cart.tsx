"use client";
import { NumberField } from "@/components/number-field";
import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import type { CatalogProduct } from "@/lib/catalog-data";
import { formatEur, priceLine, VAT_EXEMPT_MENTION } from "@/lib/pricing";
import { CART_EVENT, readQuote, writeQuote, type CartItem } from "@/lib/quote-cart";
import { CONTACT_EMAIL, FORM_ENDPOINT } from "@/lib/contact";

const subscribe = (cb: () => void) => {
  window.addEventListener(CART_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(CART_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
};
let cache: { raw: string; items: CartItem[] } = { raw: "", items: [] };
const snapshot = () => {
  const items = readQuote();
  const raw = JSON.stringify(items);
  if (raw !== cache.raw) cache = { raw, items };
  return cache.items;
};
const EMPTY: CartItem[] = [];
const SHIPPING_CENTS = 790; // Colissimo, tarif de départ
type Delivery = "colissimo" | "retrait";

const describe = (i: CartItem) =>
  [i.personalization.text, i.personalization.line2].filter(Boolean).join(" / ") +
  (i.personalization.motif && i.personalization.motif !== "aucun" ? `, motif ${i.personalization.motif}` : "") +
  (i.personalization.logoName ? `, logo ${i.personalization.logoName}` : "") +
  (i.personalization.size && i.personalization.size !== 100 ? `, taille ${i.personalization.size} %` : "") +
  (i.personalization.moved ? ", position ajustée" : "");

export function Cart({ products }: { products: CatalogProduct[] }) {
  const items = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  const [client, setClient] = useState({ nom: "", prenom: "", tel: "", email: "", adresse: "", date: "", message: "" });
  const setC = (k: keyof typeof client) => (e: { target: { value: string } }) => setClient((c) => ({ ...c, [k]: e.target.value }));
  const [delivery, setDelivery] = useState<Delivery>("colissimo");
  const shipping = delivery === "colissimo" ? SHIPPING_CENTS : 0;
  const [state, setState] = useState<{ ok?: boolean; msg?: string; busy?: boolean }>({});

  // Le prix dégressif se calcule sur la quantité totale d'un même objet dans le panier
  const priced = useMemo(() => {
    const qtyByProduct = new Map<string, number>();
    for (const i of items) qtyByProduct.set(i.productId, (qtyByProduct.get(i.productId) ?? 0) + i.quantity);
    const rows = items.map((i) => {
      const p = products.find((x) => x.id === i.productId);
      if (!p) return null;
      const tier = priceLine(p, { productId: p.id, quantity: Math.max(qtyByProduct.get(p.id) ?? 1, p.minQuantity) });
      return { i, p, onQuote: tier.onQuote, unit: tier.unitHtCents, total: tier.unitHtCents * i.quantity };
    });
    const ok = rows.filter((r) => !!r);
    return { rows: ok, total: ok.reduce((s, r) => s + (r.onQuote ? 0 : r.total), 0), anyQuote: ok.some((r) => r.onQuote) };
  }, [items, products]);

  const setQty = (k: number, q: number) => writeQuote(items.map((x, j) => (j === k ? { ...x, quantity: Math.max(1, Math.min(5000, Math.floor(q) || 1)) } : x)));
  const remove = (k: number) => writeQuote(items.filter((_, j) => j !== k));

  async function order(e: React.FormEvent) {
    e.preventDefault();
    if (!priced.rows.length) return;
    setState({ busy: true });
    const payload = {
      _subject: `Commande catalogue : ${client.prenom} ${client.nom}, ${priced.anyQuote ? "à chiffrer" : formatEur(priced.total)}`,
      _template: "table",
      _captcha: "false",
      _replyto: client.email,
      Demande: "Commande catalogue (panier)",
      Objets: priced.rows.map((r) => `${r.i.quantity} × ${r.p.name}${describe(r.i) ? ` (${describe(r.i)})` : ""} : ${r.onQuote ? "sur devis" : formatEur(r.total)}`).join(" ; "),
      Livraison: delivery === "colissimo" ? `Colissimo, à partir de ${formatEur(SHIPPING_CENTS)}` : "Retrait sur place à Mallemort",
      Total: `${formatEur(priced.total + shipping)}${priced.anyQuote ? " + lignes sur devis" : ""}`,
      "Date de l'événement": client.date ? new Date(client.date + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "non précisée",
      Client: `${client.prenom} ${client.nom}`,
      Téléphone: client.tel,
      "E-mail": client.email,
      Adresse: client.adresse,
      Message: client.message || "(aucun)",
      _honey: "",
    };
    const r = await fetch(FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(payload) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (r?.ok && String(j.success) === "true") {
      writeQuote([]);
      setState({ ok: true, msg: "Merci, votre commande est bien reçue. Vous recevez par e-mail la validation du visuel et le lien de paiement." });
    } else setState({ msg: `L’envoi n’a pas abouti. Écrivez-nous directement à ${CONTACT_EMAIL}.` });
  }

  if (state.ok) return <p role="status" className="max-w-[60ch] font-serif text-[28px] text-neon">{state.msg}</p>;

  if (!items.length)
    return (
      <div className="max-w-[60ch]">
        <p className="text-lg text-muted">Votre panier est vide. Choisissez un objet dans le catalogue, personnalisez-le et ajoutez-le au panier.</p>
        <Link href="/catalogue" className="btn btn-f mt-6">Voir le catalogue</Link>
      </div>
    );

  const label = "mb-1.5 block text-sm text-muted";
  return (
    <form onSubmit={order} className="grid items-start gap-10 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="grid gap-8">
        <ul className="grid gap-3">
          {priced.rows.map((r, k) => (
            <li key={k} className="grid grid-cols-[minmax(0,1fr)_6rem_auto] items-center gap-3 border-b border-gris pb-3">
              <div className="min-w-0">
                <Link href={`/catalogue/${r.p.slug}`} className="font-serif text-[22px] leading-tight hover:text-neon">{r.p.name}</Link>
                {describe(r.i) && <p className="truncate text-sm text-muted">{describe(r.i)}</p>}
                <p className="text-sm text-muted">{r.onQuote ? "Prix sur devis" : `${formatEur(r.unit)} pièce, soit ${formatEur(r.total)}`}</p>
              </div>
              <NumberField aria-label={`Quantité, ${r.p.name}`} value={r.i.quantity} max={5000} onChange={(n) => setQty(k, n)} />
              <button type="button" className="size-11 rounded-md border border-gris text-muted" aria-label={`Retirer ${r.p.name}`} onClick={() => remove(k)}>×</button>
            </li>
          ))}
        </ul>
        <Link href="/catalogue" className="link text-sm text-muted">Ajouter un autre objet</Link>

        <fieldset>
          <legend className="mb-3 font-serif text-[24px]">Livraison</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {([["colissimo", "Colissimo", `À partir de ${formatEur(SHIPPING_CENTS)}, à domicile`], ["retrait", "Retrait sur place", "Gratuit, à l'atelier de Mallemort"]] as const).map(([v, t, d]) => (
              <button key={v} type="button" onClick={() => setDelivery(v)} aria-pressed={delivery === v} className={`rounded-md border p-4 text-left ${delivery === v ? "border-neon bg-white/5" : "border-gris"}`}>
                <span className="block font-serif text-[22px] leading-tight">{t}</span>
                <span className="mt-1 block text-[13px] text-muted">{d}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="grid gap-4">
          <legend className="mb-3 font-serif text-[24px]">Vos coordonnées</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <label><span className={label}>Nom</span><input className="field" value={client.nom} maxLength={80} onChange={setC("nom")} required autoComplete="family-name" /></label>
            <label><span className={label}>Prénom</span><input className="field" value={client.prenom} maxLength={80} onChange={setC("prenom")} required autoComplete="given-name" /></label>
            <label><span className={label}>Téléphone</span><input className="field" type="tel" value={client.tel} maxLength={20} onChange={setC("tel")} required autoComplete="tel" /></label>
            <label><span className={label}>E-mail</span><input className="field" type="email" value={client.email} maxLength={120} onChange={setC("email")} required autoComplete="email" /></label>
          </div>
          <label><span className={label}>{delivery === "colissimo" ? "Adresse de livraison et de facturation" : "Adresse de facturation"}</span><textarea className="field" rows={2} value={client.adresse} maxLength={240} onChange={setC("adresse")} required autoComplete="street-address" placeholder="Numéro, rue, code postal, ville" /></label>
          <label><span className={label}>Date de l&apos;événement (facultatif)</span><input className="field" type="date" value={client.date} onChange={setC("date")} /></label>
          <label><span className={label}>Message (facultatif)</span><textarea className="field" rows={3} value={client.message} maxLength={1000} onChange={setC("message")} /></label>
        </fieldset>
      </div>

      <div className="panel md:sticky md:top-24" aria-live="polite">
        <h2 className="mb-3 text-[28px]">Récapitulatif</h2>
        {priced.rows.map((r, k) => (
          <div key={k} className="flex justify-between gap-4 py-1 text-muted"><span>{r.i.quantity} × {r.p.name}</span><b className="text-right font-semibold text-white">{r.onQuote ? "sur devis" : formatEur(r.total)}</b></div>
        ))}
        <div className="flex justify-between gap-4 py-1 text-muted"><span>{delivery === "colissimo" ? "Livraison Colissimo" : "Retrait sur place"}</span><b className="text-right font-semibold text-white">{delivery === "colissimo" ? `dès ${formatEur(SHIPPING_CENTS)}` : "gratuit"}</b></div>
        <div className="mt-2 flex items-baseline justify-between border-t border-gris pt-3"><span className="text-muted">Total</span><span className="font-serif text-[40px]">{formatEur(priced.total + shipping)}</span></div>
        {delivery === "colissimo" && <p className="text-[13px] text-muted">Frais de port à partir de {formatEur(SHIPPING_CENTS)}, confirmés selon le poids du colis.</p>}
        {priced.anyQuote && <p className="text-sm">À partir de 50 pièces d&apos;un même objet, le prix est établi sur devis.</p>}
        <p className="mt-2 text-[13px] text-muted">Prix nets. {VAT_EXEMPT_MENTION}. Le visuel de gravure vous est envoyé pour validation avant fabrication ; le paiement se fait ensuite par le lien reçu par e-mail.</p>
        <button className="btn btn-f mt-5 w-full" disabled={state.busy}>{state.busy ? "Envoi…" : "Passer la commande"}</button>
        {state.msg && <p role="status" className="mt-3 text-muted">{state.msg}</p>}
      </div>
    </form>
  );
}
