import type { Metadata } from "next";
import { OrganizerForm } from "@/components/live/organizer-form";
import { catalog } from "@/lib/catalog-data";

export const metadata: Metadata = { title: "Créer le QR code de mon événement", robots: { index: false } };

export default function Page() {
  return (
    <section className="wrap py-14">
      <h1 className="text-[clamp(36px,5vw,60px)] font-normal">Le QR code de votre événement</h1>
      <p className="mb-10 mt-3 max-w-[62ch] text-muted">Choisissez l&apos;objet et le design gravés pour tous vos invités. Vous obtenez un QR code à afficher : chaque invité y personnalise son objet avec son prénom.</p>
      <OrganizerForm products={catalog.filter((p) => p.onSite)} />
    </section>
  );
}
