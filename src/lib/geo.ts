/** Distance et temps de trajet depuis l'atelier (Mallemort, 13370). */
export const ATELIER_COORDS = { lat: 43.7311, lng: 5.1795 };

export function roadDistanceKm(lat: number, lng: number) {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (lat - ATELIER_COORDS.lat) * rad, dLng = (lng - ATELIER_COORDS.lng) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(ATELIER_COORDS.lat * rad) * Math.cos(lat * rad) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)) * 1.25); // vol d'oiseau × 1,25 ≈ route
}

/** Temps de route estimé (aller), en minutes : ~70 km/h de moyenne. */
export const travelMinutes = (km: number) => Math.round((km / 70) * 60 / 5) * 5;

export const formatDuration = (min: number) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, "0")}`);

export type Commune = { nom: string; codePostal: string; lat: number; lng: number };

/** Communes d'un code postal (API Géo de l'État, gratuite et sans clé). */
export async function communesFor(cp: string): Promise<Commune[]> {
  if (!/^\d{5}$/.test(cp)) return [];
  const r = await fetch(`https://geo.api.gouv.fr/communes?codePostal=${cp}&fields=nom,centre&format=json`);
  if (!r.ok) throw new Error("geo");
  const list = (await r.json()) as { nom: string; centre?: { coordinates: [number, number] } }[];
  return list.filter((c) => c.centre).map((c) => ({ nom: c.nom, codePostal: cp, lng: c.centre!.coordinates[0], lat: c.centre!.coordinates[1] }));
}
