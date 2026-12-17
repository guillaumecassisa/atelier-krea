"use client";
import { NumberField } from "@/components/number-field";
import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatEur, priceLine, PricingError, VAT_EXEMPT_MENTION } from "@/lib/pricing";
import type { CatalogProduct, EngraveZone, ProductImage } from "@/lib/catalog-data";
import { addToQuote } from "@/lib/quote-cart";
import { MOTIFS, MotifSvg, type MotifId } from "@/lib/motifs";
import { DEFAULT_DESIGN, EngraveOverlay, FONTS, NO_ADJUST, type EngraveAdjust, type FontId } from "@/components/engrave-preview";


type Props = { product: CatalogProduct; rows: { label: string; unitCents: number | null }[] };

export function ProductConfigurator({ product, rows }: Props) {
  const [text, setText] = useState<string>(DEFAULT_DESIGN.text);
  const [line2, setLine2] = useState<string>(DEFAULT_DESIGN.line2);
  const [font, setFont] = useState<FontId>(DEFAULT_DESIGN.font);
  const [motif, setMotif] = useState<MotifId>(DEFAULT_DESIGN.motif);
  const [logo, setLogo] = useState<{ url: string; name: string } | null>(null);
  const [qty, setQty] = useState(product.minQuantity);
  const [slide, setSlide] = useState(0);
  const [msg, setMsg] = useState("");
  const [adjust, setAdjust] = useState<EngraveAdjust>(NO_ADJUST);
  const drag = useRef<{ mode: "move" | "size"; x: number; y: number; start: EngraveAdjust; w: number; h: number } | null>(null);
  const track = useRef<HTMLDivElement>(null);
  const gallery = useRef<HTMLDivElement>(null);
  const [galleryVisible, setGalleryVisible] = useState(true);

  // Sur téléphone : dès que la photo sort de l'écran, une barre en bas garde l'aperçu de la gravure visible
  useEffect(() => {
    const el = gallery.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setGalleryVisible(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => () => { if (logo) URL.revokeObjectURL(logo.url); }, [logo]);

  const price = useMemo(() => {
    try {
      return priceLine(product, { productId: product.id, quantity: qty });
    } catch (e) {
      return e instanceof PricingError ? e.message : null;
    }
  }, [product, qty]);

  const zoomImg = product.images.find((im) => im.zone);
  const engraving = (zone: EngraveZone) => <EngraveOverlay zone={zone} design={{ text, line2, font, motif, logoUrl: logo?.url }} adjust={adjust} />;
  const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

  // Déplacer la gravure à la souris ou au doigt, l'agrandir par la poignée
  function startDrag(e: React.PointerEvent, mode: "move" | "size") {
    const box = (e.currentTarget as HTMLElement).closest("[data-photo]")?.getBoundingClientRect();
    if (!box) return;
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { mode, x: e.clientX, y: e.clientY, start: adjust, w: box.width, h: box.height };
  }
  function onDrag(e: React.PointerEvent, zone: EngraveZone) {
    const d = drag.current;
    if (!d) return;
    const mx = ((e.clientX - d.x) / d.w) * 100;
    const my = ((e.clientY - d.y) / d.h) * 100;
    if (d.mode === "move") setAdjust({ ...d.start, dx: clamp(d.start.dx + mx, -zone.x - zone.w / 3, 100 - zone.x - (zone.w * 2) / 3), dy: clamp(d.start.dy + my, -zone.y - zone.h / 3, 100 - zone.y - (zone.h * 2) / 3) });
    else setAdjust({ ...d.start, scale: clamp(d.start.scale + (mx / zone.w + my / zone.h), 0.5, 2) });
  }
  const handles = (zone: EngraveZone) => (
    <div
      className="absolute cursor-move touch-none rounded-sm outline-1 outline-dashed outline-neon/0 hover:outline-neon/70"
      style={{ left: `${zone.x + adjust.dx}%`, top: `${zone.y + adjust.dy}%`, width: `${zone.w}%`, height: `${zone.h}%`, transform: `scale(${adjust.scale})` }}
      onPointerDown={(e) => startDrag(e, "move")}
      onPointerMove={(e) => onDrag(e, zone)}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      role="application"
      aria-label="Gravure : faites-la glisser pour la placer"
    >
      <span
        className="absolute -right-3 -bottom-3 size-6 cursor-nwse-resize touch-none rounded-full border-2 border-noir bg-neon shadow"
        style={{ transform: `scale(${1 / adjust.scale})` }}
        onPointerDown={(e) => startDrag(e, "size")}
        onPointerMove={(e) => onDrag(e, zone)}
        onPointerUp={() => (drag.current = null)}
        aria-hidden
      />
    </div>
  );

  const go = (i: number) => {
    const n = Math.max(0, Math.min(product.images.length - 1, i));
    track.current?.children[n]?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
  };

  function onLogo(file?: File) {
    if (!file) return;
    if (!/^image\/(png|jpeg|svg\+xml|webp)$/.test(file.type)) return setMsg("Logo : choisissez une image PNG, JPG, SVG ou WebP.");
    if (logo) URL.revokeObjectURL(logo.url);
    setLogo({ url: URL.createObjectURL(file), name: file.name });
    setMsg("");
  }

  function add() {
    if (typeof price === "string" || !price) return;
    addToQuote({ productId: product.id, name: product.name, quantity: qty, personalization: { text, line2, font, motif, logoName: logo?.name ?? null, size: Math.round(adjust.scale * 100), moved: adjust.dx !== 0 || adjust.dy !== 0 } });
    setMsg("Ajouté au panier.");
  }

  return (
    <div className="grid items-start gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {/* Photos qui défilent, gravure affichée en direct */}
      <div ref={gallery} className="md:sticky md:top-24">
        <div
          ref={track}
          onScroll={(e) => setSlide(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          className="flex snap-x snap-mandatory overflow-x-auto rounded-md [scrollbar-width:none]"
          style={{ background: product.images[slide]?.bg }}
          aria-label="Photos du produit"
        >
          {product.images.map((img, i) => (
            <figure key={img.src} className="m-0 flex w-full min-w-0 flex-none snap-start justify-center">
              <div className="relative w-fit" data-photo>
              <Image src={img.src} alt={img.alt} width={img.width} height={img.height} priority={i === 0} sizes="(min-width: 768px) 50vw, 100vw" className="block h-auto max-h-[62svh] w-auto md:max-h-[78svh]" />
              {img.zone && engraving(img.zone)}
              {img.zone && handles(img.zone)}
              </div>
            </figure>
          ))}
        </div>
        {product.images.length > 1 && (
          <div className="mt-3 flex items-center justify-center gap-3">
            <button className="size-11 rounded-full border border-gris" onClick={() => go(slide - 1)} aria-label="Photo précédente">‹</button>
            <span className="text-sm text-muted">{slide + 1} / {product.images.length}</span>
            <button className="size-11 rounded-full border border-gris" onClick={() => go(slide + 1)} aria-label="Photo suivante">›</button>
          </div>
        )}
        <p className="mt-2 text-[13px] text-muted">Aperçu indicatif. Le rendu définitif vous est envoyé pour validation avant la gravure.</p>
      </div>

      {/* Personnalisation et prix */}
      <div>
        <h1 className="text-[clamp(36px,4.6vw,56px)] font-normal">{product.name}</h1>
        <p className="mt-3 text-lg text-muted">{product.summary}</p>

        <table className="mt-6 w-full text-left">
          <caption className="mb-2 text-left text-sm text-muted">Prix à la pièce</caption>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-b border-anthracite">
                <td className="py-2.5">{r.label}</td>
                <td className="py-2.5 text-right tabular-nums">{r.unitCents === null ? "Sur devis" : formatEur(r.unitCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-[13px] text-muted">Prix nets. {VAT_EXEMPT_MENTION}.</p>

        <form className="mt-8 grid gap-5" onSubmit={(e) => { e.preventDefault(); add(); }}>
          {product.personalization.text && (
            <>
              <label>
                <span className="mb-1.5 block text-sm text-muted">Texte gravé</span>
                <input className="field" value={text} maxLength={product.personalization.textMax} onChange={(e) => setText(e.target.value)} placeholder="Prénom, initiales…" />
              </label>
              <label>
                <span className="mb-1.5 block text-sm text-muted">Date ou seconde ligne (facultatif)</span>
                <input className="field" value={line2} maxLength={30} onChange={(e) => setLine2(e.target.value)} placeholder="15-06-2027" />
              </label>
              <fieldset>
                <legend className="mb-1.5 text-sm text-muted">Écriture</legend>
                <div className="flex flex-wrap gap-2">
                  {FONTS.map((x) => (
                    <button
                      key={x.id}
                      type="button"
                      onClick={() => setFont(x.id)}
                      aria-pressed={font === x.id}
                      className={`min-h-11 rounded-md border px-4 text-lg ${font === x.id ? "border-neon text-white" : "border-gris text-muted"}`}
                      style={{ fontFamily: x.css }}
                    >
                      {x.label}
                    </button>
                  ))}
                </div>
              </fieldset>
            </>
          )}
          <fieldset>
            <legend className="mb-1.5 text-sm text-muted">Motif</legend>
            <div className="flex flex-wrap gap-2">
              {MOTIFS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => { setMotif(m.id); setLogo(null); }}
                  aria-pressed={motif === m.id && !logo}
                  className={`flex min-h-11 items-center gap-2 rounded-md border px-3 text-sm ${motif === m.id && !logo ? "border-neon text-white" : "border-gris text-muted"}`}
                >
                  <MotifSvg id={m.id} className="h-5 w-8" />
                  {m.label}
                </button>
              ))}
            </div>
          </fieldset>
          {product.personalization.logo && (
            <div>
              <span className="mb-1.5 block text-sm text-muted">Ou votre logo, votre dessin (remplace le motif)</span>
              <div className="flex flex-wrap items-center gap-3">
                <label className="btn cursor-pointer">
                  {logo ? "Changer le fichier" : "Ajouter un logo"}
                  <input type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" className="sr-only" onChange={(e) => onLogo(e.target.files?.[0])} />
                </label>
                {logo && <button type="button" className="link text-sm" onClick={() => setLogo(null)}>Retirer {logo.name}</button>}
              </div>
            </div>
          )}
          <div>
            <div className="mb-1.5 flex items-baseline justify-between gap-4">
              <span className="text-sm text-muted">Taille de la gravure : {Math.round(adjust.scale * 100)} %</span>
              {(adjust.dx !== 0 || adjust.dy !== 0 || adjust.scale !== 1) && <button type="button" className="link text-sm" onClick={() => setAdjust(NO_ADJUST)}>Recentrer</button>}
            </div>
            <input type="range" min={50} max={200} step={5} value={Math.round(adjust.scale * 100)} onChange={(e) => setAdjust((a) => ({ ...a, scale: +e.target.value / 100 }))} className="w-full accent-[#E5F0FF]" aria-label="Taille de la gravure" />
            <p className="mt-1 text-[13px] text-muted">Faites glisser la gravure sur la photo pour la placer, et tirez le point rond pour l&apos;agrandir.</p>
          </div>
          <label>
            <span className="mb-1.5 block text-sm text-muted">Quantité</span>
            <NumberField className="field max-w-40" min={product.minQuantity} max={5000} value={qty} onChange={setQty} />
          </label>

          <div className="flex items-baseline justify-between border-t border-gris pt-4" aria-live="polite">
            {typeof price === "string" || !price ? (
              <span className="text-neon">{price ?? "Quantité invalide"}</span>
            ) : price.onQuote ? (
              <span>À partir de {product.quoteFromQuantity} pièces, nous vous faisons un prix sur devis.</span>
            ) : (
              <>
                <span className="text-muted">{qty} × {formatEur(price.unitHtCents)}</span>
                <span className="font-serif text-[40px]">{formatEur(price.totalHtCents)}</span>
              </>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="btn btn-f" type="submit">Ajouter au panier</button>
            <Link href="/panier" className="btn">Voir mon panier</Link>
          </div>
          {msg && <p role="status" className="text-neon">{msg}</p>}
        </form>
      </div>
      {/* Barre mobile : zoom sur la gravure, prix et ajout au panier */}
      {!galleryVisible && zoomImg?.zone && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gris bg-noir/95 px-4 py-3 backdrop-blur md:hidden" style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}>
          <div className="flex items-center gap-3">
            <MiniPreview img={zoomImg} zone={zoomImg.zone}>{engraving(zoomImg.zone)}</MiniPreview>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-muted">{qty} × {product.name}</p>
              <p className="font-serif text-2xl">{typeof price === "object" && price ? (price.onQuote ? "Sur devis" : formatEur(price.totalHtCents)) : "…"}</p>
            </div>
            <button type="button" onClick={add} className="btn btn-f min-h-11 px-4 text-sm">Ajouter</button>
          </div>
        </div>
      )}
    </div>
  );
}


/** Vignette zoomée sur la zone de gravure (largeur et hauteur en px). */
function MiniPreview({ img, zone, children, w = 132, h = 88 }: { img: ProductImage; zone: EngraveZone; children: React.ReactNode; w?: number; h?: number }) {
  const ratio = img.height / img.width;
  const innerW = Math.min(w / (zone.w / 100), h / ((zone.h / 100) * ratio)) / 1.35;
  const innerH = innerW * ratio;
  const left = w / 2 - ((zone.x + zone.w / 2) / 100) * innerW;
  const top = h / 2 - ((zone.y + zone.h / 2) / 100) * innerH;
  return (
    <div className="relative flex-none overflow-hidden rounded-md" style={{ width: w, height: h, background: img.bg }} aria-hidden>
      <div className="absolute" style={{ left, top, width: innerW, height: innerH }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- même fichier que la photo principale, déjà en cache */}
        <img src={img.src} alt="" className="block h-full w-full" />
        {children}
      </div>
    </div>
  );
}
