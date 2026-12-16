import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { LiveDuration } from "@/components/live-duration";

export const metadata: Metadata = { title: "Contact", description: "Parlez-nous de votre événement : gravure en direct, créations gravées, devis." };

export default function Page() {
  return (
    <section className="wrap py-16">
      <h1 className="text-[clamp(40px,5.6vw,64px)] font-normal">Contact</h1>
      <p className="mb-8 mt-3 max-w-[64ch] text-muted">
        Téléphone, WhatsApp, Instagram et Facebook s&apos;afficheront ici dès que les coordonnées réelles seront renseignées.
      </p>
      <LiveDuration className="mb-10 max-w-xl" />
      <ContactForm />
    </section>
  );
}
