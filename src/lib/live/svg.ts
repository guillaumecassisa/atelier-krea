import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import * as opentype from "opentype.js";
import { findMotif, motifBox } from "../motifs";

/**
 * Fichier SVG prêt pour le laser (LightBurn, xTool Creative Space…) :
 * dimensions réelles en mm, texte vectorisé (aucune police à installer), noir = gravure,
 * rouge = contour de la zone (calque repère, à ne pas graver).
 */
const FONT_FILES: Record<string, { file: string; upper: boolean; spacing: number }> = {
  capitales: { file: "cormorant-garamond-latin-600-normal.woff", upper: true, spacing: 0.06 },
  calligraphie: { file: "great-vibes-latin-400-normal.woff", upper: false, spacing: 0 },
  classique: { file: "cormorant-garamond-latin-500-normal.woff", upper: false, spacing: 0 },
  moderne: { file: "manrope-latin-500-normal.woff", upper: false, spacing: 0 },
};
const LINE2_FONT = "cormorant-garamond-latin-500-normal.woff";

const cache = new Map<string, Promise<opentype.Font>>();
function loadFont(file: string) {
  if (!cache.has(file)) {
    cache.set(file, readFile(path.join(process.cwd(), "src/fonts/woff", file)).then((buf) => opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength))));
  }
  return cache.get(file)!;
}

/** Chemin vectoriel d'une ligne de texte, centrée sur cx, dont la largeur ne dépasse pas maxW (mm). */
function textPath(font: opentype.Font, text: string, cx: number, baseline: number, size: number, maxW: number, spacing: number) {
  const width = (s: number) => font.getAdvanceWidth(text, s, { letterSpacing: spacing }) ;
  let s = size;
  if (width(s) > maxW) s = (s * maxW) / width(s);
  const w = width(s);
  const p = font.getPath(text, cx - w / 2, baseline, s, { letterSpacing: spacing });
  return { d: p.toPathData(3), size: s };
}

export async function buildEngraveSvg(opts: { text: string; line2: string; font: string; motif: string; mm: { w: number; h: number } }) {
  const { w, h } = opts.mm;
  const cfg = FONT_FILES[opts.font] ?? FONT_FILES.capitales;
  const main = await loadFont(cfg.file);
  const small = await loadFont(LINE2_FONT);
  const text = cfg.upper ? opts.text.toLocaleUpperCase("fr-FR") : opts.text;
  const motif = findMotif(opts.motif);
  const hasMotif = !!motif?.markup;

  // Mise en page verticale : motif, texte, seconde ligne, centrés dans la zone avec 8 % de marge
  const pad = Math.min(w, h) * 0.08;
  const innerW = w - 2 * pad;
  const blocks = [hasMotif ? 0.42 : 0, 0.34, opts.line2 ? 0.14 : 0];
  const gap = h * 0.05;
  const used = blocks.reduce((a, b) => a + b, 0) * (h - 2 * pad) + gap * (blocks.filter(Boolean).length - 1);
  let y = (h - used) / 2;
  const parts: string[] = [];

  if (hasMotif) {
    const mh = blocks[0] * (h - 2 * pad);
    const box = motifBox(opts.motif);
    const mw = Math.min(innerW * 0.6, (mh * box.w) / box.h);
    const mhh = (mw * box.h) / box.w;
    parts.push(`<g transform="translate(${(w - mw) / 2} ${y + (mh - mhh) / 2}) scale(${mw / box.w}) translate(${-box.x} ${-box.y})">${motif!.markup.replaceAll("currentColor", "#000")}</g>`);
    y += mh + gap;
  }
  const textH = blocks[1] * (h - 2 * pad);
  const t = textPath(main, text, w / 2, y + textH * 0.8, textH * (cfg.upper ? 1.05 : 1.25), innerW, cfg.spacing);
  parts.push(`<path d="${t.d}" fill="#000"/>`);
  y += textH + gap;
  if (opts.line2) {
    const lh = blocks[2] * (h - 2 * pad);
    const l = textPath(small, opts.line2, w / 2, y + lh * 0.82, lh * 1.1, innerW * 0.9, 0.08);
    parts.push(`<path d="${l.d}" fill="#000"/>`);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}mm" height="${h}mm" viewBox="0 0 ${w} ${h}">
  <title>L'Atelier Kréa - ${opts.text}</title>
  <rect x="0" y="0" width="${w}" height="${h}" fill="none" stroke="#ff0000" stroke-width="0.1"/>
  ${parts.join("\n  ")}
</svg>`;
}
