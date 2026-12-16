/**
 * Tarifs de la gravure en direct, utilisés tant que Supabase n'est pas configuré.
 */
import type { OnSiteService } from "./pricing";
import { catalog } from "./catalog-data";

export const DEMO = true;

export const demoOnSite: OnSiteService[] = [
  {
    id: "gravure-live",
    name: "Gravure en direct",
    // Calé sur le marché PACA (déc. 2026) : forfait par événement, heure supplémentaire et déplacement
    forfaitCents: 74000,
    includedHours: 3,
    extraHourCents: 10000,
    minGuests: 1,
    travelBaseCents: 3000,
    freeKm: 30,
    perKmCents: 50,
    // Objets gravés sur place : uniquement des produits du catalogue marqués « gravable sur site », au prix catalogue
    items: catalog.filter((p) => p.onSite).map((p) => ({ id: p.id, name: p.name, unitCents: p.basePriceCents })),
  },
];
