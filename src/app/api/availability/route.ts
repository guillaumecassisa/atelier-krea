import { NextResponse } from "next/server";
import { addDays, dayStatus, type DayLoad } from "@/lib/availability";
import { BOOKED_DATES } from "@/lib/booked-dates";
import { loadPricingContext } from "@/lib/server/catalog";
import { hasSupabase } from "@/lib/server/env";
import { adminDb } from "@/lib/server/supabase";
import { connection } from "next/server";

/** Disponibilités publiques sur une période (max. 92 jours). Aucune donnée client n'est exposée. */
export async function GET(req: Request) {
  await connection(); // toujours calculé à la demande
  const url = new URL(req.url);
  const from = url.searchParams.get("from") ?? "";
  const to = url.searchParams.get("to") ?? "";
  const kind = url.searchParams.get("kind") === "commande" ? "commande" : "sur_site";
  const iso = /^\d{4}-\d{2}-\d{2}$/;
  if (!iso.test(from) || !iso.test(to) || to < from || addDays(from, 92) < to)
    return NextResponse.json({ error: "Période invalide" }, { status: 400 });

  const ctx = await loadPricingContext();
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });
  let loads: DayLoad[];
  if (hasSupabase()) {
    const { data, error } = await adminDb().rpc("availability", { p_from: from, p_to: to, p_kind: kind });
    if (error) return NextResponse.json({ error: "Calendrier indisponible" }, { status: 500 });
    loads = data as DayLoad[];
  } else {
    // Démonstration : une prestation possible par jour, aucune réservation
    loads = [];
    for (let d = from; d <= to; d = addDays(d, 1)) loads.push({ day: d, capacity: 1, used: 0, pending: 0 });
  }
  return NextResponse.json({
    demo: ctx.demo,
    days: loads.map((l) => ({ day: l.day, status: BOOKED_DATES.includes(l.day) ? "complet" : dayStatus(l, { today, minLeadDays: ctx.settings.minLeadDays }) })),
  });
}
