import { Suspense } from "react";
import type { Metadata } from "next";
import { GuestForm } from "@/components/live/guest-form";
import { catalog } from "@/lib/catalog-data";
import { decodeToken, eventSchema } from "@/lib/live/token";

export const metadata: Metadata = { title: "Personnalisez votre souvenir", robots: { index: false } };

export default function Page({ params }: PageProps<"/e/[token]">) {
  return (
    <Suspense fallback={<section className="wrap py-16 text-muted">Chargement…</section>}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: PageProps<"/e/[token]">["params"] }) {
  const { token } = await params;
  const ev = decodeToken(token, eventSchema);
  const product = ev && catalog.find((p) => p.id === ev.p);
  if (!ev || !product)
    return <section className="wrap py-16"><h1 className="text-4xl">Code non reconnu</h1><p className="mt-3 text-muted">Ce QR code ne correspond à aucun événement. Demandez à l&apos;atelier de vous le présenter à nouveau.</p></section>;
  return (
    <section className="wrap max-w-xl py-8">
      <GuestForm product={product} event={{ n: ev.n, m: ev.m, f: ev.f, l2: ev.l2 }} eventToken={token} />
    </section>
  );
}
