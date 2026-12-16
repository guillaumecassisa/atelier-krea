import { NextResponse } from "next/server";
import { z } from "zod";
import { catalog } from "@/lib/catalog-data";
import { findMotif } from "@/lib/motifs";
import { cleanEngraveText, encodeToken, type LiveEvent } from "@/lib/live/token";

const body = z.object({
  name: z.string().min(1).max(80),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  productId: z.string(),
  motif: z.string(),
  font: z.enum(["capitales", "calligraphie", "classique", "moderne"]),
  line2: z.string().max(30),
});

/** Crée le code de l'événement : le design choisi par l'organisateur, signé. */
export async function POST(req: Request) {
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Vérifiez les champs du formulaire." }, { status: 400 });
  const b = parsed.data;
  const product = catalog.find((p) => p.id === b.productId && p.onSite);
  if (!product) return NextResponse.json({ error: "Cet objet n'est pas proposé en gravure sur place." }, { status: 400 });
  if (!findMotif(b.motif)) return NextResponse.json({ error: "Motif inconnu." }, { status: 400 });
  const ev: LiveEvent = { v: 1, n: b.name.trim().slice(0, 80), d: b.date || undefined, p: product.id, m: b.motif, f: b.font, l2: cleanEngraveText(b.line2, 30) };
  return NextResponse.json({ token: encodeToken(ev) });
}
