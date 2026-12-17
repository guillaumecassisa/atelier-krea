import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { LiveDuration } from "@/components/live-duration";
import { CONTACT_EMAIL } from "@/lib/contact";

export const metadata: Metadata = { title: "Demande de devis", description: "Demandez votre devis en quelques secondes : lieu, date et nombre de personnes suffisent." };

export default function Page() {
  return (
    <section className="wrap py-16">
      <h1 className="text-[clamp(40px,5.6vw,64px)] font-normal">Demande de devis</h1>
      <p className="mb-10 mt-3 max-w-[56ch] text-muted">
        Le lieu, la date et le nombre de personnes suffisent : nous vous répondons avec un devis. Vous pouvez aussi écrire à{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="link text-white">{CONTACT_EMAIL}</a>.
      </p>
      <ContactForm />
      <LiveDuration className="mt-14 max-w-xl" />
    </section>
  );
}
