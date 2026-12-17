"use client";
import { useEffect, useMemo, useState } from "react";
import type { CatalogProduct } from "@/lib/catalog-data";
import { formatEur, priceLine, priceOnSite, VAT_EXEMPT_MENTION, type OnSiteService, type PricingSettings } from "@/lib/pricing";
import { communesFor, formatDuration, roadDistanceKm, travelMinutes, type Commune } from "@/lib/geo";
import type { DayStatus } from "@/lib/availability";
import { CONTACT_EMAIL, FORM_ENDPOINT } from "@/lib/contact";
import { LiveDuration } from "./live-duration";
import { DatePicker } from "./date-picker";


/** Prix d'un objet selon la quantité, avec la grille dégressive du catalogue. */
function tierLine(p: CatalogProduct, qty: number, ignoreQuote: boolean) {
  const line = priceLine(ignoreQuote ? { ...p, quoteFromQuantity: undefined } : p, { productId: p.id, quantity: Math.max(qty, p.minQuantity) });
  return line;
}

export function QuoteRequest({ products, service, settings }: { products: CatalogProduct[]; service: OnSiteService; settings: PricingSettings }) {
  const onSite = products.filter((p) => p.onSite);

  // Commun
  const [date, setDate] = useState("");
  const [message, setMessage] = useState("");
  const [client, setClient] = useState({ nom: "", prenom: "", tel: "", email: "", adresse: "" });
  const setC = (k: keyof typeof client) => (e: { target: { value: string } }) => setClient((c) => ({ ...c, [k]: e.target.value }));
  const [state, setState] = useState<{ ok?: boolean; msg?: string; busy?: boolean }>({});

  // Prestation
  const [cp, setCp] = useState("");
  const [geo, setGeo] = useState<{ cp: string; list: Commune[]; err?: boolean }>({ cp: "", list: [] });
  const [communeName, setCommuneName] = useState("");
  const [guests, setGuests] = useState(80);
  const [itemId, setItemId] = useState(onSite[0]?.id ?? "");
  const hours = service.includedHours;
  const [venue, setVenue] = useState("");
  const [day, setDay] = useState<{ date: string; status: DayStatus | null }>({ date: "", status: null });

  // Code postal → commune → distance (états dérivés : rien à remettre à zéro)
  useEffect(() => {
    if (!/^\d{5}$/.test(cp)) return;
    let live = true;
    communesFor(cp)
      .then((list) => live && setGeo({ cp, list }))
      .catch(() => live && setGeo({ cp, list: [], err: true }));
    return () => { live = false; };
  }, [cp]);
  const communes = geo.cp === cp ? geo.list : [];
  const commune = communes.find((c) => c.nom === communeName) ?? communes[0] ?? null;
  const geoMsg = geo.cp !== cp || !/^\d{5}$/.test(cp) ? "" : geo.err ? "Calcul de distance indisponible : le déplacement sera chiffré dans le devis." : communes.length ? "" : "Code postal inconnu.";

  // Disponibilité de la date choisie
  useEffect(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
    let live = true;
    fetch(`/api/availability?from=${date}&to=${date}`).then((r) => r.json()).then((j) => live && setDay({ date, status: j.days?.[0]?.status ?? null })).catch(() => {});
    return () => { live = false; };
  }, [date]);
  const dayStatus = day.date === date ? day.status : null;

  const km = commune ? roadDistanceKm(commune.lat, commune.lng) : null;

  const prestation = useMemo(() => {
    const p = onSite.find((x) => x.id === itemId);
    if (!p || guests < 1) return null;
    const items = tierLine(p, guests, true);
    const base = priceOnSite({ ...service, items: [{ id: p.id, name: p.name, unitCents: items.unitHtCents }] }, { serviceId: service.id, hours, guests, itemId: p.id, distanceKm: km ?? 0 });
    // Le déplacement n'est pas affiché au client : il est chiffré dans le devis
    const total = base.forfaitCents + items.totalHtCents;
    return { p, items, base, total };
  }, [onSite, itemId, guests, service, hours, km]);

  const deposit = (total: number) => (settings.depositMode === "percent" ? Math.round((total * settings.depositValue) / 10000) : settings.depositValue);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!date) return setState({ msg: "Choisissez une date dans le calendrier." });
    setState({ busy: true });
    const dateFr = date ? new Date(date + "T12:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "non précisée";
    const lieu = commune ? `${venue ? venue + ", " : ""}${commune.nom} (${commune.codePostal})` : venue || cp;
    const details =
      prestation
        ? {
            Demande: "Gravure en direct",
            Date: dateFr,
            "Lieu de réception": lieu,
            Distance: km !== null ? `${km} km de Mallemort, environ ${formatDuration(travelMinutes(km))} de route` : "à calculer",
            "Nombre d'invités": String(guests),
            "Objet gravé": `${prestation.p.name} à ${formatEur(prestation.items.unitHtCents)} pièce`,
            "Estimation affichée (hors déplacement)": `${formatEur(prestation.total)} (forfait ${formatEur(prestation.base.forfaitCents)}, objets ${formatEur(prestation.items.totalHtCents)})`,
            "Déplacement (non affiché au client)": km !== null ? `${formatEur(prestation.base.travelCents)} (${km * 2} km aller-retour)` : "à calculer",
          }
        : { Demande: "Gravure en direct" };
    const payload = {
      _subject: `Devis gravure en direct : ${guests} invités, ${dateFr}, ${commune?.nom ?? cp}`,
      _template: "table",
      _captcha: "false",
      _replyto: client.email,
      ...details,
      Client: `${client.prenom} ${client.nom}`,
      Téléphone: client.tel,
      "E-mail": client.email,
      "Adresse de facturation": client.adresse,
      Message: message || "(aucun)",
      _honey: "",
    };
    const r = await fetch(FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(payload) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (r?.ok && String(j.success) === "true") setState({ ok: true, msg: "Merci, votre demande est bien reçue. Nous revenons vers vous rapidement avec votre devis." });
    else setState({ msg: `L’envoi n’a pas abouti. Écrivez-nous directement à ${CONTACT_EMAIL}.` });
  }

  const label = "mb-1.5 block text-sm text-muted";
  const row = (k: string, v: string) => <div className="flex justify-between gap-4 py-1 text-muted"><span>{k}</span><b className="text-right font-semibold text-white">{v}</b></div>;

  return (
    <form onSubmit={submit} className="grid items-start gap-10 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="grid gap-6">
          <div>
            <span className={label}>Choisissez votre date</span>
            <DatePicker value={date} onChange={(d) => setDate(d)} />
            <p className={`mt-2 text-sm ${date ? "text-white" : "text-muted"}`}>
              {date
                ? <>Date choisie : <b>{new Date(date + "T12:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</b>{dayStatus === "forte_demande" ? " (forte demande : réservez vite)" : ""}</>
                : "Sélectionnez un jour dans le calendrier."}
            </p>
          </div>

          <>
            <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
              <label>
                <span className={label}>Code postal du lieu</span>
                <input className="field" inputMode="numeric" pattern="\d{5}" maxLength={5} value={cp} onChange={(e) => setCp(e.target.value.replace(/\D/g, ""))} required placeholder="13100" />
              </label>
              <label>
                <span className={label}>Commune</span>
                {communes.length > 1 ? (
                  <select className="field" value={commune?.nom ?? ""} onChange={(e) => setCommuneName(e.target.value)}>
                    {communes.map((c) => <option key={c.nom}>{c.nom}</option>)}
                  </select>
                ) : (
                  <input className="field" value={commune?.nom ?? ""} readOnly placeholder="Renseignée d'après le code postal" />
                )}
              </label>
            </div>
            {geoMsg && <p className="-mt-3 text-sm text-muted">{geoMsg}</p>}
            <label><span className={label}>Lieu de réception</span><input className="field" value={venue} maxLength={120} onChange={(e) => setVenue(e.target.value)} required placeholder="Nom du domaine, de la salle…" /></label>
            <label><span className={label}>Nombre d&apos;invités</span><input className="field" type="number" min={1} max={2000} value={guests} onChange={(e) => setGuests(Math.max(1, Math.floor(+e.target.value || 1)))} required /></label>
            <label>
              <span className={label}>Objet gravé pour chaque invité</span>
              <select className="field" value={itemId} onChange={(e) => setItemId(e.target.value)}>
                {onSite.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            <LiveDuration />
          </>

        <label><span className={label}>Message</span><textarea className="field" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Thème, prénoms des mariés, questions…" /></label>
        <fieldset className="grid gap-4">
          <legend className="mb-3 font-serif text-[24px]">Vos coordonnées</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <label><span className={label}>Nom</span><input className="field" value={client.nom} maxLength={80} onChange={setC("nom")} required autoComplete="family-name" /></label>
            <label><span className={label}>Prénom</span><input className="field" value={client.prenom} maxLength={80} onChange={setC("prenom")} required autoComplete="given-name" /></label>
            <label><span className={label}>Téléphone</span><input className="field" type="tel" value={client.tel} maxLength={20} onChange={setC("tel")} required autoComplete="tel" /></label>
            <label><span className={label}>E-mail</span><input className="field" type="email" value={client.email} maxLength={120} onChange={setC("email")} required autoComplete="email" /></label>
          </div>
          <label><span className={label}>Adresse de facturation</span><textarea className="field" rows={2} value={client.adresse} maxLength={240} onChange={setC("adresse")} required autoComplete="street-address" placeholder="Numéro, rue, code postal, ville" /></label>
        </fieldset>
      </div>

      {/* Estimation */}
      <div className="panel md:sticky md:top-24" aria-live="polite">
        <h2 className="mb-3 text-[28px]">Estimation</h2>
        {prestation ? (
          <>
            {row(`Forfait ${service.includedHours} h de présence`, formatEur(prestation.base.forfaitCents))}
            {row(`${guests} × ${prestation.p.name.toLowerCase()} à ${formatEur(prestation.items.unitHtCents)}`, formatEur(prestation.items.totalHtCents))}
            {row("Déplacement", "dans le devis")}
            <div className="mt-2 flex items-baseline justify-between border-t border-gris pt-3"><span className="text-muted">Total hors déplacement</span><span className="font-serif text-[40px]">{formatEur(prestation.total)}</span></div>
            {row("Acompte à la réservation", formatEur(deposit(prestation.total)))}
            <p className="mt-2 text-[13px] text-muted">Prix dégressif des objets selon le nombre d&apos;invités. Le déplacement est précisé dans le devis.</p>
          </>
        ) : null}
        <p className="mt-2 text-[13px] text-muted">{VAT_EXEMPT_MENTION}. Estimation indicative, confirmée dans votre devis. La date n&apos;est réservée qu&apos;après acompte.</p>
        <button className="btn btn-f mt-5 w-full" disabled={state.busy}>{state.busy ? "Envoi…" : "Demander mon devis et réserver la date"}</button>
        {state.msg && <p role="status" className={`mt-3 ${state.ok ? "text-neon" : "text-muted"}`}>{state.msg}</p>}
      </div>
    </form>
  );
}
