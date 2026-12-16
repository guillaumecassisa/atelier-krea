"use client";
import { useState } from "react";
import type { CatalogProduct } from "@/lib/catalog-data";
import { MOTIFS, MotifSvg } from "@/lib/motifs";
import { FONTS, type FontId } from "@/components/engrave-preview";
import { ProductPhoto } from "./product-photo";
import { Qr, QrDownload } from "./qr";
import { eventUrl } from "@/lib/live/shared";

/** L'organisateur fixe l'objet et le design ; il obtient le QR code à afficher sur les tables. */
export function OrganizerForm({ products }: { products: CatalogProduct[] }) {
  const [name, setName] = useState("Mariage de Léa et Hugo");
  const [date, setDate] = useState("");
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [motif, setMotif] = useState("montagne");
  const [font, setFont] = useState<FontId>("capitales");
  const [line2, setLine2] = useState("12.06.2027");
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const product = products.find((p) => p.id === productId)!;

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const r = await fetch("/api/live/event", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, date, productId, motif, font, line2 }) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (!r?.ok) return setError(j.error ?? "Création impossible, réessayez.");
    setLink(eventUrl(location.origin, j.token));
  }

  return (
    <div className="grid items-start gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="md:sticky md:top-24">
        <ProductPhoto product={product} design={{ text: "Prénom", line2, font, motif }} />
        <p className="mt-2 text-[13px] text-muted">Chaque invité remplacera « Prénom » par le sien.</p>
      </div>
      <div>
        {!link ? (
          <form onSubmit={create} className="grid gap-5">
            <label><span className="mb-1.5 block text-sm text-muted">Nom de l&apos;événement</span><input className="field" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} required /></label>
            <label><span className="mb-1.5 block text-sm text-muted">Date</span><input className="field" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
            <label>
              <span className="mb-1.5 block text-sm text-muted">Objet gravé pour les invités</span>
              <select className="field" value={productId} onChange={(e) => setProductId(e.target.value)}>
                {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            <fieldset>
              <legend className="mb-1.5 text-sm text-muted">Motif</legend>
              <div className="flex flex-wrap gap-2">
                {MOTIFS.map((m) => (
                  <button key={m.id} type="button" onClick={() => setMotif(m.id)} aria-pressed={motif === m.id} className={`flex min-h-11 items-center gap-2 rounded-md border px-3 text-sm ${motif === m.id ? "border-neon text-white" : "border-gris text-muted"}`}>
                    <MotifSvg id={m.id} className="h-5 w-8" />{m.label}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-1.5 text-sm text-muted">Écriture des prénoms</legend>
              <div className="flex flex-wrap gap-2">
                {FONTS.map((x) => (
                  <button key={x.id} type="button" onClick={() => setFont(x.id)} aria-pressed={font === x.id} className={`min-h-11 rounded-md border px-4 text-lg ${font === x.id ? "border-neon text-white" : "border-gris text-muted"}`} style={{ fontFamily: x.css }}>{x.label}</button>
                ))}
              </div>
            </fieldset>
            <label><span className="mb-1.5 block text-sm text-muted">Ligne commune à tous (date, prénoms des mariés…)</span><input className="field" value={line2} maxLength={30} onChange={(e) => setLine2(e.target.value)} /></label>
            <button className="btn btn-f" type="submit">Créer le QR code de l&apos;événement</button>
            {error && <p role="alert" className="text-neon">{error}</p>}
          </form>
        ) : (
          <div className="grid gap-5">
            <h2 className="text-[clamp(28px,3.6vw,40px)]">Le QR code de votre événement</h2>
            <p className="text-muted">Imprimez-le sur les tables ou près de l&apos;atelier. Vos invités le scannent avec l&apos;appareil photo de leur téléphone, sans application, et personnalisent leur objet.</p>
            <Qr value={link} label={`QR code de l'événement ${name}`} />
            <div className="flex flex-wrap gap-3">
              <QrDownload value={link} filename="qr-evenement-atelier-krea.png" />
              <a href={link} className="btn" target="_blank" rel="noreferrer">Ouvrir la page invité</a>
              <button type="button" className="btn" onClick={() => navigator.clipboard?.writeText(link).catch(() => {})}>Copier le lien</button>
            </div>
            <button type="button" className="link w-fit text-sm text-muted" onClick={() => setLink("")}>Modifier le design</button>
          </div>
        )}
      </div>
    </div>
  );
}
