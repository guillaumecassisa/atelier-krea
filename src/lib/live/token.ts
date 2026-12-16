import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

/**
 * Jetons signés de la gravure en direct, sans base de données :
 * - jeton « événement » : design fixé par l'organisateur (produit, motif, écriture, seconde ligne) ;
 * - jeton « invité » : le design de l'événement + le texte saisi par l'invité.
 * La signature HMAC empêche de modifier le design ou de fabriquer un faux code.
 */
const SECRET = process.env.KREA_SIGNING_SECRET || "krea-dev-secret-a-remplacer";

export const eventSchema = z.object({
  v: z.literal(1),
  n: z.string().min(1).max(80), // nom de l'événement
  d: z.string().max(10).optional(), // date AAAA-MM-JJ
  p: z.string().min(1).max(60), // produit
  m: z.string().max(20), // motif
  f: z.string().max(20), // écriture
  l2: z.string().max(30), // seconde ligne fixée par l'organisateur
});
export type LiveEvent = z.infer<typeof eventSchema>;

/** Le code invité ne garde que le nécessaire à la gravure, pour un QR code plus simple à lire. */
export const guestSchema = z.object({ e: eventSchema.pick({ p: true, m: true, f: true, l2: true }), t: z.string().min(1).max(24), id: z.string().max(12) });
export type LiveGuest = z.infer<typeof guestSchema>;

const b64 = (s: string | Buffer) => Buffer.from(s).toString("base64url");
const sign = (body: string) => createHmac("sha256", SECRET).update(body).digest("base64url").slice(0, 16);

export function encodeToken(payload: object) {
  const body = b64(JSON.stringify(payload));
  return `${body}.${sign(body)}`;
}

export function decodeToken<T>(token: string, schema: z.ZodType<T>): T | null {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = sign(body);
  if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const parsed = schema.safeParse(JSON.parse(Buffer.from(body, "base64url").toString("utf8")));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** Texte gravable : lettres (accents compris), chiffres, espace, apostrophe, tiret, point, esperluette. */
export const cleanEngraveText = (s: string, max: number) =>
  s.normalize("NFC").replace(/[^\p{L}\p{N} '’.&-]/gu, "").replace(/\s+/g, " ").trim().slice(0, max);
