"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { canBook, STATUS_LABEL, type DayStatus } from "@/lib/availability";

const COLORS: Record<DayStatus, string> = {
  disponible: "#7be0a0", limitee: "#f2c66d", en_attente: "#E5F0FF", complet: "#e87070", indisponible: "#414141",
};
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function BookingCalendar() {
  const [month, setMonth] = useState(() => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth() + 1, 1); });
  const [days, setDays] = useState<Record<string, DayStatus>>({});
  const [demo, setDemo] = useState(false);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    const from = iso(month), to = iso(new Date(month.getFullYear(), month.getMonth() + 1, 0));
    let live = true;
    fetch(`/api/availability?from=${from}&to=${to}`)
      .then((r) => r.json())
      .then((j) => {
        if (!live) return;
        if (j.error) return setError(j.error);
        setError("");
        setDemo(j.demo);
        setDays(Object.fromEntries(j.days.map((d: { day: string; status: DayStatus }) => [d.day, d.status])));
      })
      .catch(() => live && setError("Calendrier momentanément indisponible."));
    return () => { live = false; };
  }, [month]);

  const first = (month.getDay() + 6) % 7;
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const shift = (n: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));
  const sel = selected ? days[selected] : undefined;

  return (
    <div className="grid items-start gap-8 md:grid-cols-[1.3fr_1fr]">
      <div>
        <div className="mb-3 flex items-center justify-between">
          <button className="size-11 rounded-full border border-gris" onClick={() => shift(-1)} aria-label="Mois précédent">‹</button>
          <b className="font-serif text-[28px] font-medium capitalize">{month.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}</b>
          <button className="size-11 rounded-full border border-gris" onClick={() => shift(1)} aria-label="Mois suivant">›</button>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => <div key={i} className="py-1.5 text-center text-[13px] text-muted">{d}</div>)}
          {Array.from({ length: first }, (_, i) => <div key={"e" + i} />)}
          {Array.from({ length: count }, (_, i) => {
            const key = iso(new Date(month.getFullYear(), month.getMonth(), i + 1));
            const st = days[key] ?? "indisponible";
            return (
              <button
                key={key}
                disabled={!canBook(st)}
                onClick={() => setSelected(key)}
                aria-label={`${i + 1}, ${STATUS_LABEL[st]}`}
                className={`relative min-h-[54px] rounded-md border bg-anthracite font-semibold disabled:cursor-not-allowed disabled:opacity-35 ${selected === key ? "border-neon outline outline-1 outline-neon" : "border-gris"}`}
              >
                {i + 1}
                <span className="absolute bottom-1.5 left-1/2 size-1.5 -translate-x-1/2 rounded-full" style={{ background: COLORS[st] }} />
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted">
          {(Object.keys(COLORS) as DayStatus[]).map((s) => <span key={s}><i className="mr-1.5 inline-block size-2.5 rounded-full" style={{ background: COLORS[s] }} />{STATUS_LABEL[s]}</span>)}
        </div>
        {error && <p className="mt-3 text-neon">{error}</p>}
        {demo && <p className="mt-3"><span className="demo-tag">Disponibilités de démonstration : aucune réservation réelle</span></p>}
      </div>
      <div className="panel">
        <h3 className="text-2xl first-letter:uppercase">{selected ? new Date(selected + "T12:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "Choisissez votre date"}</h3>
        <p className="mt-2 text-muted">
          {!selected && "Sélectionnez un jour disponible."}
          {sel === "en_attente" && "Une autre demande est en cours sur cette date. Vous pouvez tout de même poursuivre : la date revient au premier acompte encaissé."}
          {sel === "limitee" && "Il reste peu de disponibilité ce jour-là."}
          {sel === "disponible" && "Date disponible. Elle sera pré-réservée pendant le paiement de l'acompte."}
        </p>
        <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm text-muted">
          <li>Choisir la date</li><li>Compléter le projet</li><li>Recevoir ou préparer le devis</li><li>Accepter le devis et les conditions</li><li>Payer l&apos;acompte</li><li>Recevoir la confirmation</li>
        </ol>
        <Link href={selected ? `/espace-client?date=${selected}` : "#"} aria-disabled={!selected} className={`btn btn-f mt-5 w-full ${selected ? "" : "pointer-events-none opacity-40"}`}>
          Continuer ma réservation
        </Link>
        <p className="mt-3 text-[13px] text-muted">Une date n&apos;est confirmée qu&apos;une fois l&apos;acompte effectivement encaissé.</p>
      </div>
    </div>
  );
}
