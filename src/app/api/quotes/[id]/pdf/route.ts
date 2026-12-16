import { NextResponse } from "next/server";
import { hasSupabase } from "@/lib/server/env";
import { adminDb, currentUser } from "@/lib/server/supabase";
import { renderQuotePdf } from "@/lib/server/quote-pdf";

const fr = (d?: string | null) => (d ? new Date(d.length === 10 ? d + "T12:00" : d).toLocaleDateString("fr-FR") : "");

/** Devis PDF généré côté serveur ; accessible uniquement aux membres du projet et à l'atelier. */
export async function GET(_req: Request, ctx: RouteContext<"/api/quotes/[id]/pdf">) {
  if (!hasSupabase()) return NextResponse.json({ error: "Base de données non configurée" }, { status: 503 });
  const { id } = await ctx.params;
  const { db, user } = await currentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise" }, { status: 401 });
  // Lecture via la RLS : renvoie null si l'utilisateur n'a pas accès
  const { data: q } = await db.from("quotes").select("*, quote_lines(*), projects(partner1,partner2,event_date,venue)").eq("id", id).maybeSingle();
  if (!q) return NextResponse.json({ error: "Devis introuvable" }, { status: 404 });

  const { data: st } = await adminDb().from("settings").select("company_name,legal_info,contact,terms,vat_rate_bp,validated_for_launch").single();
  const legal = (st?.legal_info ?? {}) as Record<string, string>;
  const contact = (st?.contact ?? {}) as Record<string, string>;
  const p = q.projects as { partner1?: string; partner2?: string; event_date?: string; venue?: string } | null;

  const pdf = await renderQuotePdf({
    number: q.number,
    createdAt: fr(q.created_at),
    validUntil: fr(q.valid_until),
    eventDate: fr(p?.event_date),
    company: { name: st?.company_name ?? "L'Atelier Kréa", lines: [legal.address, contact.email, contact.phone, legal.siret && `SIRET ${legal.siret}`].filter(Boolean) as string[] },
    client: { name: [p?.partner1, p?.partner2].filter(Boolean).join(" & ") || (user.email ?? ""), email: user.email, venue: p?.venue },
    lines: (q.quote_lines as { label: string; quantity: number; unit_ht_cents: number; discount_bp: number; total_ht_cents: number }[]).map((l) => ({
      label: l.label, quantity: l.quantity, unitHtCents: l.unit_ht_cents, discountBp: l.discount_bp, totalHtCents: l.total_ht_cents,
    })),
    totals: { subtotalHt: q.subtotal_ht_cents, vat: q.vat_cents, vatRateBp: q.pricing_snapshot?.settings?.vatRateBp ?? st?.vat_rate_bp ?? 2000, totalTtc: q.total_ttc_cents, deposit: q.deposit_cents, balance: q.balance_cents },
    terms: (st?.terms as Record<string, string>)?.quote ?? "Conditions commerciales à renseigner dans l'administration avant la mise en ligne.",
    demo: !st?.validated_for_launch,
  });
  return new NextResponse(new Uint8Array(pdf), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="devis-${q.number}.pdf"`, "Cache-Control": "private, no-store" },
  });
}
