import type { Metadata } from "next";
import { CustomRequest } from "@/components/custom-request";

export const metadata: Metadata = {
  title: "Votre produit sur mesure",
  description: "Un objet gravé qui n'est pas dans le catalogue ? Parlez-nous de votre projet : matériau, gravure, quantité. L'atelier vous fait une proposition.",
  alternates: { canonical: "/sur-mesure" },
};

export default function Page() {
  return (
    <section className="wrap py-14">
      <h1 className="text-[clamp(40px,5.6vw,64px)] font-normal">Votre produit sur mesure</h1>
      <p className="mt-3 mb-10 max-w-[60ch] text-lg text-muted">
        Un objet qui n&apos;est pas dans le catalogue, une gravure particulière, un cadeau d&apos;entreprise ? Parlez-nous de votre projet : nous vous répondons avec une proposition et un prix.
      </p>
      <CustomRequest />
    </section>
  );
}
