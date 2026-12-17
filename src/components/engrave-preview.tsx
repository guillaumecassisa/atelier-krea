import type { EngraveZone } from "@/lib/catalog-data";
import { MotifSvg, motifBox } from "@/lib/motifs";

export const FONTS = [
  { id: "capitales", label: "CAPITALES", css: "var(--font-cormorant), serif", scale: 0.85, upper: true },
  { id: "calligraphie", label: "Calligraphie", css: "var(--font-vibes), cursive", scale: 1.25, upper: false },
  { id: "classique", label: "Classique", css: "var(--font-cormorant), serif", scale: 1, upper: false },
  { id: "moderne", label: "Moderne", css: "var(--font-manrope), sans-serif", scale: 0.8, upper: false },
] as const;
export type FontId = (typeof FONTS)[number]["id"];

export type EngraveDesign = { text: string; line2: string; font: string; motif: string; logoUrl?: string | null };

/** Exemple affiché par défaut sur les produits. */
export const DEFAULT_DESIGN = { text: "C & T", line2: "15-06-2027", font: "calligraphie", motif: "maries" } as const;

/** Gravure superposée à la photo, positionnée sur la zone gravable (en % de l'image). */
export type EngraveAdjust = { dx: number; dy: number; scale: number };
export const NO_ADJUST: EngraveAdjust = { dx: 0, dy: 0, scale: 1 };

export function EngraveOverlay({ zone, design, adjust = NO_ADJUST }: { zone: EngraveZone; design: EngraveDesign; adjust?: EngraveAdjust }) {
  const f = FONTS.find((x) => x.id === design.font) ?? FONTS[0];
  const { text, line2, motif, logoUrl } = design;
  const hasMark = !!logoUrl || (motif && motif !== "aucun");
  return (
    <div
      className="pointer-events-none absolute flex flex-col items-center justify-center gap-[4%] text-center [container-type:size]"
      style={{ left: `${zone.x + adjust.dx}%`, top: `${zone.y + adjust.dy}%`, width: `${zone.w}%`, height: `${zone.h}%`, transform: `rotate(${zone.rotate ?? 0}deg) scale(${adjust.scale})`, color: zone.ink }}
      aria-hidden
    >
      {!logoUrl && <MotifSvg id={motif} className={`${motifBox(motif).h > motifBox(motif).w ? "h-[50%] max-w-[86%]" : "h-[44%] max-w-[58%]"} min-h-0 flex-shrink opacity-90`} />}
      {logoUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- aperçu local du fichier choisi
        <img src={logoUrl} alt="" className="max-h-[62%] max-w-[90%] object-contain opacity-80 mix-blend-multiply [filter:grayscale(1)_sepia(1)_brightness(.35)_contrast(1.6)]" />
      )}
      {text && (
        <span
          className="block max-w-full whitespace-nowrap leading-none opacity-90 [text-shadow:0_1px_0_rgba(255,255,255,.15)]"
          style={{
            fontFamily: f.css,
            fontWeight: f.upper ? 600 : 400,
            letterSpacing: f.upper ? ".06em" : undefined,
            textTransform: f.upper ? "uppercase" : undefined,
            fontSize: `min(${(hasMark ? 38 : 48) * f.scale}cqw, ${(152 / Math.max(text.length, 4)) * f.scale}cqw, ${(hasMark ? 30 : 52) * Math.min(f.scale, 1.1)}cqh)`,
          }}
        >
          {text}
        </span>
      )}
      {line2 && (
        <span className="block whitespace-nowrap font-serif leading-none opacity-80" style={{ fontSize: `min(16cqw, ${150 / Math.max(line2.length, 6)}cqw, ${hasMark ? 10 : 16}cqh)`, letterSpacing: ".08em" }}>
          {line2}
        </span>
      )}
    </div>
  );
}
