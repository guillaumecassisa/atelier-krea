"use client";
import { useState } from "react";
import { CONTACT_EMAIL, FORM_ENDPOINT } from "@/lib/contact";

/** Demande de produit sur mesure, envoyée par e-mail à l'atelier. */
export function CustomRequest() {
  const [f, setF] = useState({ nom: "", prenom: "", tel: "", email: "", projet: "", quantite: "", date: "" });
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }));
  const [state, setState] = useState<{ ok?: boolean; msg?: string; busy?: boolean }>({});

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setState({ busy: true });
    const payload = {
      _subject: `Projet sur mesure : ${f.prenom} ${f.nom}`,
      _template: "table",
      _captcha: "false",
      _replyto: f.email,
      Demande: "Produit sur mesure",
      Projet: f.projet,
      "Quantité envisagée": f.quantite || "non précisée",
      "Date souhaitée": f.date ? new Date(f.date + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "non précisée",
      Client: `${f.prenom} ${f.nom}`,
      Téléphone: f.tel,
      "E-mail": f.email,
      _honey: "",
    };
    const r = await fetch(FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(payload) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (r?.ok && String(j.success) === "true") setState({ ok: true, msg: "Merci, votre projet est bien reçu. Nous revenons vers vous rapidement avec une proposition." });
    else setState({ msg: `L’envoi n’a pas abouti. Écrivez-nous directement à ${CONTACT_EMAIL}.` });
  }

  if (state.ok) return <p role="status" className="max-w-[60ch] font-serif text-[28px] text-neon">{state.msg}</p>;
  const label = "mb-1.5 block text-sm text-muted";
  return (
    <form onSubmit={send} className="grid max-w-2xl gap-6">
      <label><span className={label}>Votre projet</span><textarea className="field" rows={6} value={f.projet} maxLength={3000} onChange={set("projet")} required placeholder="L'objet, le matériau, ce que vous voulez graver, l'occasion… Vous pourrez nous envoyer votre logo ou vos visuels en réponse à notre e-mail." /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className={label}>Quantité envisagée (facultatif)</span><input className="field" inputMode="numeric" value={f.quantite} maxLength={20} onChange={set("quantite")} /></label>
        <label><span className={label}>Pour quand ? (facultatif)</span><input className="field" type="date" value={f.date} onChange={set("date")} /></label>
      </div>
      <fieldset className="grid gap-4">
        <legend className="mb-3 font-serif text-[24px]">Vos coordonnées</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <label><span className={label}>Nom</span><input className="field" value={f.nom} maxLength={80} onChange={set("nom")} required autoComplete="family-name" /></label>
          <label><span className={label}>Prénom</span><input className="field" value={f.prenom} maxLength={80} onChange={set("prenom")} required autoComplete="given-name" /></label>
          <label><span className={label}>Téléphone</span><input className="field" type="tel" value={f.tel} maxLength={20} onChange={set("tel")} required autoComplete="tel" /></label>
          <label><span className={label}>E-mail</span><input className="field" type="email" value={f.email} maxLength={120} onChange={set("email")} required autoComplete="email" /></label>
        </div>
      </fieldset>
      <div>
        <button className="btn btn-f" disabled={state.busy}>{state.busy ? "Envoi…" : "Envoyer mon projet"}</button>
        {state.msg && <p role="status" className="mt-3 text-muted">{state.msg}</p>}
      </div>
    </form>
  );
}
