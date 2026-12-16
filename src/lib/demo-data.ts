/**
 * DONNÉES DE DÉMONSTRATION : forfait de présence, heures et déplacement fictifs.
 * Utilisées uniquement tant que Supabase n'est pas configuré ; chaque écran les signale.
 * Ne jamais les présenter comme les tarifs réels de L'Atelier Kréa.
 */
import type { OnSiteService } from "./pricing";
import { catalog } from "./catalog-data";

export const DEMO = true;

export const demoOnSite: OnSiteService[] = [
  {
    id: "gravure-live",
    name: "Gravure en direct",
    forfaitCents: 35000,
    includedHours: 3,
    extraHourCents: 7000,
    minGuests: 30,
    freeKm: 30,
    perKmCents: 60,
    // Objets gravés sur place : uniquement des produits du catalogue marqués « gravable sur site », au prix catalogue
    items: catalog.filter((p) => p.onSite).map((p) => ({ id: p.id, name: p.name, unitCents: p.basePriceCents })),
  },
];
