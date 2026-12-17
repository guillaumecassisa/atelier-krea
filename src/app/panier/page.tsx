import type { Metadata } from "next";
import { Cart } from "@/components/cart";
import { catalog } from "@/lib/catalog-data";

export const metadata: Metadata = {
  title: "Mon panier",
  robots: { index: false },
  alternates: { canonical: "/panier" },
};

export default function Page() {
  return (
    <section className="wrap py-14">
      <h1 className="mb-10 text-[clamp(40px,5.6vw,64px)] font-normal">Mon panier</h1>
      <Cart products={catalog} />
    </section>
  );
}
