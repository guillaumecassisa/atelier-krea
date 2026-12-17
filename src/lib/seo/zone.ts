/**
 * Secteur d'intervention de la gravure en direct.
 * La distance est estimée à vol d'oiseau × 1,25 depuis l'atelier : c'est une indication, le devis fait foi.
 */
import { ATELIER_COORDS as ATELIER } from "../geo";

export type City = {
  slug: string;
  name: string;
  dept: string;
  lat: number;
  lng: number;
  /** Une phrase propre au lieu, sans promesse invérifiable. */
  local: string;
};

export const CITIES: City[] = [
  { slug: "aix-en-provence", name: "Aix-en-Provence", dept: "Bouches-du-Rhône", lat: 43.5297, lng: 5.4474, local: "Des bastides du pays d'Aix aux domaines au pied de la Sainte-Victoire, l'atelier s'installe là où vous recevez vos invités." },
  { slug: "marseille", name: "Marseille", dept: "Bouches-du-Rhône", lat: 43.2965, lng: 5.3698, local: "Salle de réception, toit-terrasse ou bastide des quartiers est : à Marseille, l'atelier vient graver au cœur de votre événement." },
  { slug: "salon-de-provence", name: "Salon-de-Provence", dept: "Bouches-du-Rhône", lat: 43.6403, lng: 5.0973, local: "À quelques minutes de l'atelier, Salon-de-Provence et ses environs sont au cœur de notre secteur." },
  { slug: "arles", name: "Arles", dept: "Bouches-du-Rhône", lat: 43.6766, lng: 4.6278, local: "Mas de Camargue ou de la Crau, salles du centre ancien : l'atelier se déplace dans tout le pays d'Arles." },
  { slug: "saint-remy-de-provence", name: "Saint-Rémy-de-Provence", dept: "Bouches-du-Rhône", lat: 43.7887, lng: 4.8317, local: "Mariages en mas dans les Alpilles, réceptions en domaine : la gravure en direct trouve naturellement sa place au cocktail." },
  { slug: "martigues", name: "Martigues", dept: "Bouches-du-Rhône", lat: 43.4053, lng: 5.0476, local: "Autour de l'étang de Berre et sur la Côte Bleue, l'atelier se déplace pour vos mariages, baptêmes et soirées d'entreprise." },
  { slug: "istres", name: "Istres", dept: "Bouches-du-Rhône", lat: 43.5151, lng: 4.9894, local: "Istres, Miramas, Fos-sur-Mer : l'ouest de l'étang de Berre fait partie de notre secteur habituel." },
  { slug: "aubagne", name: "Aubagne", dept: "Bouches-du-Rhône", lat: 43.2927, lng: 5.5708, local: "Du pays d'Aubagne à La Ciotat, l'atelier s'installe dans votre salle ou votre domaine pour graver devant vos invités." },
  { slug: "avignon", name: "Avignon", dept: "Vaucluse", lat: 43.9493, lng: 4.8055, local: "Intra-muros ou dans les domaines du Grand Avignon, l'atelier vient graver un souvenir pour chacun de vos invités." },
  { slug: "cavaillon", name: "Cavaillon", dept: "Vaucluse", lat: 43.8375, lng: 5.0381, local: "Entre Alpilles et Luberon, Cavaillon est à deux pas de l'atelier." },
  { slug: "l-isle-sur-la-sorgue", name: "L'Isle-sur-la-Sorgue", dept: "Vaucluse", lat: 43.9196, lng: 5.051, local: "Mas au bord de la Sorgue, domaines des Monts de Vaucluse : la gravure en direct s'invite à votre réception." },
  { slug: "pertuis", name: "Pertuis", dept: "Vaucluse", lat: 43.6942, lng: 5.5019, local: "Pays d'Aigues et sud Luberon : l'atelier se déplace dans vos domaines et vos salles de fête." },
  { slug: "lourmarin", name: "Lourmarin", dept: "Vaucluse", lat: 43.7637, lng: 5.3625, local: "Les villages du Luberon accueillent de nombreux mariages en domaine : l'atelier y vient graver en direct." },
  { slug: "manosque", name: "Manosque", dept: "Alpes-de-Haute-Provence", lat: 43.8343, lng: 5.7839, local: "Manosque et la vallée de la Durance, jusqu'aux portes du Verdon, sont dans notre zone de déplacement." },
];

export const findCity = (slug: string) => CITIES.find((c) => c.slug === slug);

/** Distance routière estimée depuis l'atelier, en km (aller). */
export function roadKm(c: Pick<City, "lat" | "lng">) {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (c.lat - ATELIER.lat) * rad, dLng = (c.lng - ATELIER.lng) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(ATELIER.lat * rad) * Math.cos(c.lat * rad) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)) * 1.25);
}
