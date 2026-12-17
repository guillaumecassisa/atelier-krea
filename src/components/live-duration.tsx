/** Durée type d'une prestation de gravure en direct, rappelée partout où l'on prépare un devis. */
export const LIVE_DURATION_TEXT =
  "Une prestation dure en général 3 heures de présence : environ 1 heure de préparation (installation de la machine, réglages, essais) puis 2 heures de gravure en direct pour vos invités.";

export function LiveDuration({ className = "" }: { className?: string }) {
  return (
    <div className={`border-l-2 border-neon pl-4 ${className}`}>
      <p className="font-serif text-[22px] leading-tight">3 h de présence en général</p>
      <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
        <div className="flex gap-1.5"><dt>Préparation</dt><dd className="m-0 text-white">1 h</dd></div>
        <div className="flex gap-1.5"><dt>Gravure en direct</dt><dd className="m-0 text-white">2 h</dd></div>
      </dl>
      <p className="mt-2 text-sm text-muted">Installation, réglages et essais, puis gravure pour vos invités. La durée s&apos;ajuste ensuite avec vous selon votre événement.</p>
    </div>
  );
}
