import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { catalog } from "@/lib/catalog-data";
import { cleanEngraveText, decodeToken, encodeToken, eventSchema } from "@/lib/live/token";

const body = z.object({ event: z.string().max(1000), text: z.string().max(60) });

/** Enregistre la personnalisation d'un invité : renvoie son code de gravure signé. */
export async function POST(req: Request) {
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Demande invalide." }, { status: 400 });
  const ev = decodeToken(parsed.data.event, eventSchema);
  if (!ev) return NextResponse.json({ error: "Ce code d'événement n'est pas valide." }, { status: 400 });
  const product = catalog.find((p) => p.id === ev.p);
  const text = cleanEngraveText(parsed.data.text, product?.personalization.textMax ?? 20);
  if (!text) return NextResponse.json({ error: "Écrivez le texte à graver (lettres et chiffres)." }, { status: 422 });
  return NextResponse.json({ token: encodeToken({ e: { p: ev.p, m: ev.m, f: ev.f, l2: ev.l2 }, t: text, id: randomBytes(3).toString("hex") }) });
}
