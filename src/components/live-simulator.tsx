"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { LiveDuration } from "./live-duration";
import { formatEur, priceQuote, PricingError, VAT_EXEMPT_MENTION, type OnSiteService, type PricingSettings } from "@/lib/pricing";

type Props = { services: OnSiteService[]; settings: PricingSettings };

/** Estimation instantanée de la prestation de gravure en direct. Le montant définitif est recalculé par le serveur. */
export function LiveSimulator({ services, settings }: Props) {
  const svc = services[0];
  const [itemId, setItemId] = useState(svc?.items[0]?.id ?? "");
  const [guests, setGuests] = useState(Math.max(svc?.minGuests ?? 1, 80));
  const [hours, setHours] = useState(svc?.includedHours ?? 3);
  const [km, setKm] = useState(20);

  const r = useMemo(() => {
    if (!svc) return null;
    try {
      return priceQuote(new Map(), settings, { onSite: { service: svc, input: { serviceId: svc.id, hours, guests, itemId, distanceKm: km } }, lines: [] });
    } catch (e) {
      return e instanceof PricingError ? e.message : null;
    }
  }, [svc, settings, hours, guests, itemId, km]);

  if (!svc) return <p className="text-muted">La prestation sera bientôt disponible à la réservation.</p>;
  const row = (label: string, v: number) => (
    <div className="flex justify-between py-1 text-muted"><span>{label}</span><b className="font-semibold text-white">{formatEur(v)}</b></div>
  );

  return (
    <div className="grid items-start gap-8 md:grid-cols-[1.2fr_1fr]">
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
        <label className="sm:col-span-2">
          <span className="mb-1.5 block text-sm text-muted">Objet gravé pour chaque invité</span>
          <select className="field" value={itemId} onChange={(e) => setItemId(e.target.value)}>
            {svc.items.map((i) => <option key={i.id} value={i.id}>{i.name}, {formatEur(i.unitCents)} pièce</option>)}
          </select>
        </label>
        <label>
          <span className="mb-1.5 block text-sm text-muted">Nombre d&apos;invités</span>
          <input className="field" type="number" min={svc.minGuests} value={guests} onChange={(e) => setGuests(Math.floor(+e.target.value || 0))} />
        </label>
        <label>
          <span className="mb-1.5 block text-sm text-muted">Durée de présence (heures)</span>
          <input className="field" type="number" min={1} max={12} step={0.5} value={hours} onChange={(e) => setHours(+e.target.value || 0)} />
        </label>
        <label className="sm:col-span-2">
          <span className="mb-1.5 block text-sm text-muted">Distance du lieu depuis l&apos;atelier (km, aller)</span>
          <input className="field" type="number" min={0} value={km} onChange={(e) => setKm(+e.target.value || 0)} />
        </label>
        <LiveDuration className="sm:col-span-2" />
        <p className="text-sm text-muted sm:col-span-2">
          Forfait {svc.includedHours} h de présence, puis {formatEur(svc.extraHourCents)} l&apos;heure. Déplacement {formatEur(svc.travelBaseCents ?? 0)} jusqu&apos;à {svc.freeKm} km, puis {formatEur(svc.perKmCents)} par km aller-retour.
        </p>
      </form>
      <div className="panel" aria-live="polite">
        {typeof r === "string" || !r ? (
          <p className="text-neon">{r ?? "Vérifiez les valeurs saisies."}</p>
        ) : (
          <>
            {row("Forfait présence et machine", r.onSite!.forfaitCents)}
            {r.onSite!.extraHoursCents > 0 && row("Heures supplémentaires", r.onSite!.extraHoursCents)}
            {row(`${guests} objets gravés`, r.onSite!.itemsCents)}
            {row("Déplacement", r.onSite!.travelCents)}
            {settings.vatRateBp > 0 && row("Total HT", r.subtotalHtCents)}
            {settings.vatRateBp > 0 && row(`TVA ${settings.vatRateBp / 100} %`, r.vatCents)}
            <div className="mt-2 flex items-baseline justify-between border-t border-gris pt-3">
              <span className="text-muted">{settings.vatRateBp > 0 ? "Total TTC" : "Total"}</span>
              <span className="font-serif text-[40px]">{formatEur(r.totalTtcCents)}</span>
            </div>
            {row("Acompte à la réservation", r.depositCents)}
            {row("Solde", r.balanceCents)}
          </>
        )}
        <Link href="/reserver" className="btn btn-f mt-5 w-full">Vérifier ma date</Link>
        <p className="mt-3 text-[13px] text-muted">
          {settings.vatRateBp === 0 && <>{VAT_EXEMPT_MENTION}. </>}Estimation : le montant définitif est recalculé et vérifié par le serveur au moment du devis.
        </p>
      </div>
    </div>
  );
}
