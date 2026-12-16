"use client";
import { useEffect, useState } from "react";
import type { CatalogProduct } from "@/lib/catalog-data";
import { ProductPhoto } from "./product-photo";
import { Qr } from "./qr";
import { guestUrl } from "@/lib/live/shared";

type Ev = { n: string; m: string; f: string; l2: string };

/** Page invité : il tape son prénom, voit le rendu, valide et obtient son code de gravure. */
export function GuestForm({ product, event, eventToken }: { product: CatalogProduct; event: Ev; eventToken: string }) {
  const key = `krea-ticket-${eventToken.slice(-12)}`;
  const [text, setText] = useState("");
  const [ticket, setTicket] = useState<{ token: string; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reprise du code déjà généré sur ce téléphone
      if (saved) setTicket(JSON.parse(saved));
    } catch {}
  }, [key]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const r = await fetch("/api/live/guest", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ event: eventToken, text }) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    setBusy(false);
    if (!r?.ok) return setError(j.error ?? "Envoi impossible, réessayez.");
    const t = { token: j.token as string, text };
    setTicket(t);
    try { localStorage.setItem(key, JSON.stringify(t)); } catch {}
  }

  function restart() {
    setTicket(null);
    setText("");
    try { localStorage.removeItem(key); } catch {}
  }

  const design = { text: (ticket?.text ?? text) || "Prénom", line2: event.l2, font: event.f, motif: event.m };

  if (ticket) {
    const url = guestUrl(location.origin, ticket.token);
    return (
      <div className="grid justify-items-center gap-5 text-center">
        <h1 className="text-[clamp(32px,8vw,48px)] font-normal">Votre code de gravure</h1>
        <p className="max-w-[36ch] text-muted">Présentez ce code à l&apos;atelier : votre {product.name.toLowerCase()} sera gravé sous vos yeux.</p>
        <Qr value={url} size={280} level="L" label={`Code de gravure pour ${ticket.text}`} />
        <div className="w-40"><ProductPhoto product={product} design={design} maxH="30svh" /></div>
        <button type="button" className="link text-sm text-muted" onClick={restart}>Changer de prénom</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-5">
      <p className="text-sm text-muted">{event.n}</p>
      <h1 className="text-[clamp(32px,8vw,48px)] font-normal">Personnalisez votre {product.name.toLowerCase()}</h1>
      <ProductPhoto product={product} design={design} maxH="46svh" />
      <label>
        <span className="mb-1.5 block text-sm text-muted">Texte à graver</span>
        <input className="field" value={text} maxLength={product.personalization.textMax} onChange={(e) => setText(e.target.value)} placeholder="Votre prénom" autoComplete="given-name" required />
      </label>
      <button className="btn btn-f" type="submit" disabled={busy || !text.trim()}>{busy ? "Validation…" : "Valider et obtenir mon code"}</button>
      {error && <p role="alert" className="text-neon">{error}</p>}
    </form>
  );
}
