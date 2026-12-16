import type { Metadata } from "next";
import { AtelierScanner } from "@/components/live/atelier-scanner";

export const metadata: Metadata = { title: "Poste de gravure", robots: { index: false } };

export default function Page() {
  return (
    <section className="wrap py-12">
      <h1 className="text-[clamp(36px,5vw,56px)] font-normal">Poste de gravure</h1>
      <p className="mb-8 mt-3 max-w-[62ch] text-muted">Scannez le code de chaque invité : le fichier SVG s&apos;enregistre aussitôt, prêt à ouvrir dans le logiciel du laser.</p>
      <AtelierScanner />
    </section>
  );
}
