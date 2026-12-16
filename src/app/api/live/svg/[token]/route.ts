import { catalog } from "@/lib/catalog-data";
import { buildEngraveSvg } from "@/lib/live/svg";
import { decodeToken, guestSchema } from "@/lib/live/token";

/** Fichier SVG de gravure d'un invité (scanné par l'atelier le jour J). */
export async function GET(_req: Request, ctx: RouteContext<"/api/live/svg/[token]">) {
  const { token } = await ctx.params;
  const g = decodeToken(token, guestSchema);
  if (!g) return new Response("Code invalide", { status: 400 });
  const product = catalog.find((p) => p.id === g.e.p);
  if (!product) return new Response("Objet inconnu", { status: 404 });
  const svg = await buildEngraveSvg({ text: g.t, line2: g.e.l2, font: g.e.f, motif: g.e.m, mm: product.engraveMm });
  const slug = g.t.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "-").toLowerCase();
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Content-Disposition": `attachment; filename="${product.id}-${slug}-${g.id}.svg"`,
      "Cache-Control": "private, max-age=86400",
    },
  });
}
