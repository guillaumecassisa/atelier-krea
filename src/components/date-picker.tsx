"use client";
import { useEffect, useState } from "react";
import { canBook, STATUS_LABEL, type DayStatus } from "@/lib/availability";

const COLORS: Record<DayStatus, string> = {
  disponible: "#7be0a0",
  forte_demande: "#f2a24a",
  limitee: "#f2c66d",
  en_attente: "#E5F0FF",
  complet: "#e5484d",
  indisponible: "#414141",
};
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Calendrier des disponibilités de l'atelier, intégré à la demande de devis. */
export function DatePicker({ value, onChange }: { value: string; onChange: (d: string, s: DayStatus) => void }) {
  const [month, setMonth] = useState(() => {
    if (value) { const [y, m] = value.split("-").map(Number); return new Date(y, m - 1, 1); }
    const t = new Date();
    return new Date(t.getFullYear(), t.getMonth() + 1, 1);
  });
  const [data, setData] = useState<{ key: string; days: Record<string, DayStatus>; error?: boolean }>({ key: "", days: {} });
  const key = iso(month);

  useEffect(() => {
    const to = iso(new Date(month.getFullYear(), month.getMonth() + 1, 0));
    let live = true;
    fetch(`/api/availability?from=${key}&to=${to}`)
      .then((r) => r.json())
      .then((j) => live && setData({ key, days: Object.fromEntries((j.days ?? []).map((d: { day: string; status: DayStatus }) => [d.day, d.status])) }))
      .catch(() => live && setData({ key, days: {}, error: true }));
    return () => { live = false; };
  }, [key, month]);

  const days = data.key === key ? data.days : {};
  const first = (month.getDay() + 6) % 7;
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const shift = (n: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));
  const shown: DayStatus[] = ["disponible", "forte_demande", "complet"];

  return (
    <div className="rounded-md border border-gris p-3 sm:p-4">
      <div className="mb-2 flex items-center justify-between">
        <button type="button" className="size-11 rounded-full border border-gris" onClick={() => shift(-1)} aria-label="Mois précédent">‹</button>
        <b className="font-serif text-[24px] font-medium capitalize">{month.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}</b>
        <button type="button" className="size-11 rounded-full border border-gris" onClick={() => shift(1)} aria-label="Mois suivant">›</button>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => <div key={i} className="py-1 text-center text-[13px] text-muted">{d}</div>)}
        {Array.from({ length: first }, (_, i) => <div key={"e" + i} />)}
        {Array.from({ length: count }, (_, i) => {
          const d = iso(new Date(month.getFullYear(), month.getMonth(), i + 1));
          // Une demande en cours n'est pas affichée : la date reste proposée tant qu'aucun acompte n'est encaissé
          const raw = days[d] ?? "indisponible";
          const st: DayStatus = raw === "en_attente" || raw === "limitee" ? "disponible" : raw;
          const full = st === "complet";
          return (
            <button
              key={d}
              type="button"
              disabled={!canBook(st)}
              onClick={() => onChange(d, st)}
              aria-pressed={value === d}
              aria-label={st === "indisponible" ? `${i + 1}, non réservable` : `${i + 1}, ${STATUS_LABEL[st]}`}
              className={`relative min-h-11 rounded-md border text-[15px] font-semibold disabled:cursor-not-allowed ${value === d ? "border-neon bg-white/10" : "border-transparent bg-anthracite"} ${full ? "text-[#e5484d] line-through decoration-1" : st === "indisponible" ? "opacity-30" : ""}`}
            >
              {i + 1}
              {st !== "indisponible" && <span className="absolute bottom-1 left-1/2 size-1.5 -translate-x-1/2 rounded-full" style={{ background: COLORS[st] }} />}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
        {shown.map((s) => <span key={s}><i className="mr-1.5 inline-block size-2.5 rounded-full" style={{ background: COLORS[s] }} />{STATUS_LABEL[s]}</span>)}
      </div>
      {data.error && <p className="mt-2 text-sm text-muted">Calendrier momentanément indisponible : indiquez votre date dans le message.</p>}
    </div>
  );
}
