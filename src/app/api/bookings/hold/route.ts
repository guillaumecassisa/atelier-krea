import { NextResponse } from "next/server";
import { holdSchema } from "@/lib/schemas";
import { hasSupabase } from "@/lib/server/env";
import { currentUser } from "@/lib/server/supabase";

/**
 * Pré-réserve une date pendant le paiement de l'acompte.
 * La vérification de capacité est faite en base sous verrou (hold_booking) ;
 * la date n'est jamais présentée comme réservée avant confirm_booking().
 */
export async function POST(req: Request) {
  if (!hasSupabase()) return NextResponse.json({ error: "Réservation indisponible : base de données non configurée" }, { status: 503 });
  const parsed = holdSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Demande invalide" }, { status: 400 });

  const { db, user } = await currentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise" }, { status: 401 });

  const { data: quote } = await db.from("quotes").select("id, project_id, status, pricing_snapshot").eq("id", parsed.data.quoteId).maybeSingle();
  if (!quote || quote.project_id !== parsed.data.projectId) return NextResponse.json({ error: "Devis introuvable" }, { status: 404 });
  if (quote.status !== "accepte") return NextResponse.json({ error: "Le devis doit être accepté avant la réservation" }, { status: 409 });

  const hasOnSite = !!quote.pricing_snapshot?.result?.onSite;
  const units = hasOnSite ? 1 : Math.max(1, quote.pricing_snapshot?.result?.workloadUnits ?? 1);
  const { data, error } = await db.rpc("hold_booking", {
    p_project: quote.project_id, p_quote: quote.id, p_kind: hasOnSite ? "sur_site" : "commande", p_date: parsed.data.date, p_units: units,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 409 });
  return NextResponse.json({ bookingId: data, status: "pre_reservation" });
}
