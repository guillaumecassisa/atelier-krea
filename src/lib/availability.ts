/**
 * Statut d'une date dans le calendrier public, à partir de la capacité réelle.
 * La vérification qui fait foi est faite en base par hold_booking() sous verrou.
 */

export type DayLoad = { day: string; capacity: number; used: number; pending: number };

export type DayStatus = "disponible" | "limitee" | "en_attente" | "complet" | "indisponible";

export const STATUS_LABEL: Record<DayStatus, string> = {
  disponible: "Disponible",
  limitee: "Disponibilité limitée",
  en_attente: "En attente de confirmation",
  complet: "Complet",
  indisponible: "Indisponible",
};

/** Ajoute n jours à une date ISO (AAAA-MM-JJ) sans passer par UTC. */
export function addDays(iso: string, n: number) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d + n);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

export function dayStatus(load: DayLoad, opts: { today: string; minLeadDays: number; requestedUnits?: number; limitedRatio?: number }): DayStatus {
  const earliest = addDays(opts.today, opts.minLeadDays);
  if (load.day < earliest || load.capacity <= 0) return "indisponible";
  const free = load.capacity - load.used;
  const need = opts.requestedUnits ?? 1;
  if (free < need) return load.pending > 0 ? "en_attente" : "complet";
  if (load.pending > 0) return "en_attente";
  if (free / load.capacity <= (opts.limitedRatio ?? 0.3)) return "limitee";
  return "disponible";
}

export const canBook = (s: DayStatus) => s === "disponible" || s === "limitee" || s === "en_attente";
