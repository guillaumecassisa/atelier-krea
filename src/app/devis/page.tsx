import type { Metadata } from "next";
import { QuoteCartView } from "@/components/quote-cart-view";
import { LiveDuration } from "@/components/live-duration";
import Link from "next/link";

export const metadata: Metadata = { title: "Mon devis", robots: { index: false } };

export default function Page() {
  return (
    <section className="wrap py-16">
      <h1 className="mb-8 text-[clamp(40px,5.6vw,64px)] font-normal">Mon devis</h1>
      <QuoteCartView />
      <div className="mt-14 border-t border-anthracite pt-10">
        <h2 className="mb-4 text-[clamp(28px,3.6vw,40px)]">Vous souhaitez aussi la gravure en direct ?</h2>
        <LiveDuration className="max-w-xl" />
        <Link href="/gravure-en-direct" className="btn mt-6">Estimer la gravure en direct</Link>
      </div>
    </section>
  );
}
