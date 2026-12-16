/** Utilitaires partagés client/serveur de la gravure en direct. */
export const eventUrl = (origin: string, token: string) => `${origin}/e/${token}`;
export const guestUrl = (origin: string, token: string) => `${origin}/g/${token}`;
/** Extrait un jeton invité d'une URL scannée (ou d'un jeton brut). */
export function guestTokenFrom(scan: string) {
  const s = scan.trim();
  const m = s.match(/\/g\/([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)/);
  if (m) return m[1];
  return /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(s) ? s : null;
}
