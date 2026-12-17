import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/schemas";
import { hasSupabase } from "@/lib/server/env";
import { adminDb } from "@/lib/server/supabase";

export async function POST(req: Request) {
  const parsed = contactSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Indiquez le lieu, la date, le nombre de personnes et un e-mail ou un téléphone." }, { status: 400 });
  if (!hasSupabase()) return NextResponse.json({ error: "Envoi indisponible : base de données non configurée" }, { status: 503 });
  const d = parsed.data;
  const isEmail = d.contact.includes("@");
  const { error } = await adminDb().from("contact_requests").insert({
    venue: d.venue, event_date: d.eventDate, guests: d.guests, message: d.message, products: d.products,
    email: isEmail ? d.contact : null, phone: isEmail ? null : d.contact,
  });
  if (error) return NextResponse.json({ error: "Envoi impossible" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
