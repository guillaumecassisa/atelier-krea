"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { formatEur, VAT_EXEMPT_MENTION, type QuoteResult } from "@/lib/pricing";
import { CART_EVENT, readQuote, writeQuote, type CartItem } from "@/lib/quote-cart";

/** Devis en préparation : les montants viennent toujours du serveur (POST /api/quotes). */
export function QuoteCartView() {
  const [items, setItems] = useState<CartItem[] | null>(null);
  const [result, setResult] = useState<QuoteResult | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = () => setItems(readQuote());
    load();
    window.addEventListener(CART_EVENT, load);
    return () => window.removeEventListener(CART_EVENT, load);
  }, []);

  useEffect(() => {
    if (!items?.length) return;
    let live = true;
    fetch("/api/quotes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lines: items.map((i) => ({ productId: i.productId, quantity: i.quantity, personalization: i.personalization })) }),
    })
      .then((r) => r.json())
      .then((j) => { if (!live) return; if (j.error) { setError(j.error); setResult(null); } else { setError(""); setResult(j.result); } })
      .catch(() => live && setError("Calcul indisponible pour le moment."));
    return () => { live = false; };
  }, [items]);

  if (items === null) return null;
  if (!items.length)
    return (
      <p className="text-muted">
        Votre devis est vide. <Link href="/catalogue" className="link text-white">Choisissez un objet dans le catalogue</Link> ou{" "}
        <Link href="/gravure-en-direct" className="link text-white">estimez une gravure en direct</Link>.
      </p>
    );

  const setQty = (i: number, q: number) => writeQuote(items.map((it, k) => (k === i ? { ...it, quantity: Math.max(1, q) } : it)));
  const remove = (i: number) => writeQuote(items.filter((_, k) => k !== i));

  return (
    <div className="grid items-start gap-10 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <ul className="border-t border-anthracite">
        {items.map((it, i) => {
          const line = result?.lines[i];
          const p = it.personalization;
          return (
            <li key={i} className="grid gap-3 border-b border-anthracite py-5 sm:grid-cols-[1fr_auto_auto] sm:items-center">
              <div>
                <h3 className="text-2xl">{it.name}</h3>
                <p className="text-sm text-muted">
                  {[p.text && `« ${p.text} »`, p.line2, p.logoName ? `logo ${p.logoName}` : p.motif && p.motif !== "aucun" ? `motif ${p.motif}` : null].filter(Boolean).join(", ")}
                </p>
                <button className="link mt-1 text-sm text-muted" onClick={() => remove(i)}>Retirer</button>
              </div>
              <label className="flex items-center gap-2 text-sm text-muted">
                Qté
                <input className="field w-24" type="number" min={1} value={it.quantity} onChange={(e) => setQty(i, Math.floor(+e.target.value || 1))} />
              </label>
              <span className="min-w-24 text-right tabular-nums">{line ? (line.onQuote ? "Sur devis" : formatEur(line.totalHtCents)) : "…"}</span>
            </li>
          );
        })}
      </ul>
      <div className="panel">
        {error && <p className="text-neon">{error}</p>}
        {result && (
          <>
            <div className="flex items-baseline justify-between">
              <span className="text-muted">Total</span>
              <span className="font-serif text-[40px]">{formatEur(result.totalTtcCents)}</span>
            </div>
            {result.vatCents === 0 && <p className="text-[13px] text-muted">{VAT_EXEMPT_MENTION}.</p>}
            {result.needsCustomPricing && <p className="mt-3 text-sm">Une partie de votre demande est chiffrée sur devis : l&apos;atelier vous envoie un prix sous 48 h.</p>}
          </>
        )}
        <Link href="/contact" className="btn btn-f mt-5 w-full">Envoyer ma demande</Link>
        <p className="mt-3 text-[13px] text-muted">Le paiement en ligne et l&apos;acompte seront disponibles dès l&apos;ouverture des comptes clients.</p>
      </div>
    </div>
  );
}
