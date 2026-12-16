"use client";
import { useState } from "react";

const FIELDS: [string, string, string, boolean?][] = [
  ["lastName", "Nom", "text", true], ["firstName", "Prénom", "text", true], ["email", "E-mail", "email", true], ["phone", "Téléphone", "tel"],
  ["eventType", "Type d'événement", "text"], ["eventDate", "Date de l'événement", "date"], ["venue", "Lieu", "text"], ["guests", "Nombre d'invités", "number"],
  ["budget", "Budget indicatif", "text"], ["products", "Prestations ou produits souhaités", "text"],
];

export function ContactForm() {
  const [state, setState] = useState<{ ok?: boolean; msg?: string; busy?: boolean }>({});
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState({ busy: true });
    const data = Object.fromEntries([...new FormData(e.currentTarget)].filter(([, v]) => v !== ""));
    const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (r?.ok) { setState({ ok: true, msg: "Merci, votre demande est bien reçue. Nous revenons vers vous rapidement." }); e.currentTarget.reset(); }
    else setState({ msg: j.error ?? "Envoi impossible, merci de réessayer." });
  }
  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      {FIELDS.map(([name, label, type, req]) => (
        <label key={name}><span className="mb-1.5 block text-sm text-muted">{label}{req && " *"}</span><input className="field" name={name} type={type} required={req} /></label>
      ))}
      <label className="sm:col-span-2"><span className="mb-1.5 block text-sm text-muted">Message</span><textarea className="field" name="message" rows={5} /></label>
      <div className="sm:col-span-2"><button className="btn btn-f" disabled={state.busy}>{state.busy ? "Envoi…" : "Envoyer ma demande"}</button></div>
      {state.msg && <p role="status" className={`sm:col-span-2 ${state.ok ? "text-neon" : "text-muted"}`}>{state.msg}</p>}
    </form>
  );
}
