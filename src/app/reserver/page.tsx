import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingCalendar } from "@/components/booking-calendar";

export const metadata: Metadata = {
  title: "Réserver une date",
  description: "Consultez les disponibilités de L'Atelier Kréa pour la gravure en direct à votre mariage ou événement, et pré-réservez votre date.",
};

export default function Page() {
  return (
    <section className="wrap py-16">
      <h1 className="text-[clamp(40px,5.6vw,64px)] font-normal">Réserver une date</h1>
      <p className="mb-10 mt-3 max-w-[64ch] text-muted">
        Les disponibilités tiennent compte de la présence de l&apos;atelier sur les autres événements et du délai de préparation de votre design.
      </p>
      <Suspense fallback={<p className="text-muted">Chargement du calendrier…</p>}>
        <BookingCalendar />
      </Suspense>
    </section>
  );
}
