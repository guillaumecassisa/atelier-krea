import type { Metadata } from "next";
import { QuoteCartView } from "@/components/quote-cart-view";

export const metadata: Metadata = { title: "Mon devis", robots: { index: false } };

export default function Page() {
  return (
    <section className="wrap py-16">
      <h1 className="mb-8 text-[clamp(40px,5.6vw,64px)] font-normal">Mon devis</h1>
      <QuoteCartView />
    </section>
  );
}
