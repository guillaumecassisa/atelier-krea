"use client";
import { useEffect, useState } from "react";
import { readQuote } from "@/lib/quote-cart";
import { CONTACT_EMAIL, FORM_ENDPOINT } from "@/lib/contact";

/** Demande de devis en quatre informations, plus un moyen de répondre. */
export function ContactForm() {
  const [state, setState] = useState<{ ok?: boolean; msg?: string; busy?: boolean }>({});
  const [selection, setSelection] = useState("");

  // Joint automatiquement les objets ajoutés au devis
  useEffect(() => {
    const items = readQuote();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture du devis enregistré dans ce navigateur
    if (items.length) setSelection(items.map((i) => `${i.quantity} × ${i.name}${i.personalization.text ? ` (« ${i.personalization.text} »)` : ""}`).join(" ; "));
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState({ busy: true });
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const date = f.eventDate ? new Date(f.eventDate + "T12:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "";
    const payload = {
      _subject: `Demande de devis : ${f.guests} pers., ${date}, ${f.venue}`,
      _template: "table",
      _captcha: "false",
      ...(f.contact.includes("@") && { _replyto: f.contact }),
      Lieu: f.venue,
      Date: date,
      "Nombre de personnes": f.guests,
      Contact: f.contact,
      Message: f.message || "(aucun)",
      ...(selection && { "Sélection du devis": selection }),
      _honey: f._honey ?? "",
    };
    const r = await fetch(FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(payload) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    const ok = r?.ok && String(j.success) === "true";
    if (ok) { setState({ ok: true, msg: "Merci, votre demande est bien reçue. Nous revenons vers vous rapidement avec votre devis." }); form.reset(); }
    else setState({ msg: `L’envoi n’a pas abouti. Écrivez-nous directement à ${CONTACT_EMAIL}.` });
  }

  const field = "mb-1.5 block text-sm text-muted";
  return (
    <form onSubmit={submit} className="grid max-w-2xl gap-4 sm:grid-cols-2">
      <label className="sm:col-span-2"><span className={field}>Lieu de l&apos;événement</span><input className="field" name="venue" required maxLength={200} placeholder="Ville ou nom du domaine" /></label>
      <label><span className={field}>Date</span><input className="field" name="eventDate" type="date" required /></label>
      <label><span className={field}>Nombre de personnes</span><input className="field" name="guests" type="number" min={1} inputMode="numeric" required /></label>
      <label className="sm:col-span-2"><span className={field}>Message</span><textarea className="field" name="message" rows={4} placeholder="Gravure en direct, objets souhaités, questions…" /></label>
      <label className="sm:col-span-2"><span className={field}>Votre e-mail ou téléphone, pour vous répondre</span><input className="field" name="contact" required maxLength={120} autoComplete="email" /></label>
      <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {selection && <p className="text-sm text-muted sm:col-span-2">Votre sélection sera jointe : {selection}.</p>}
      <div className="sm:col-span-2"><button className="btn btn-f" disabled={state.busy}>{state.busy ? "Envoi…" : "Demander mon devis"}</button></div>
      {state.msg && <p role="status" className={`sm:col-span-2 ${state.ok ? "text-neon" : "text-muted"}`}>{state.msg}</p>}
    </form>
  );
}
