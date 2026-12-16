import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/schemas";
import { hasSupabase } from "@/lib/server/env";
import { adminDb } from "@/lib/server/supabase";

export async function POST(req: Request) {
  const parsed = contactSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Merci de vérifier les champs obligatoires" }, { status: 400 });
  if (!hasSupabase()) return NextResponse.json({ error: "Envoi indisponible : base de données non configurée" }, { status: 503 });
  const d = parsed.data;
  const { error } = await adminDb().from("contact_requests").insert({
    last_name: d.lastName, first_name: d.firstName, email: d.email, phone: d.phone, event_type: d.eventType,
    event_date: d.eventDate || null, venue: d.venue, guests: d.guests, budget: d.budget, products: d.products, message: d.message,
  });
  if (error) return NextResponse.json({ error: "Envoi impossible" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
