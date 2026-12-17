"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { CART_EVENT, readQuote } from "@/lib/quote-cart";

const subscribe = (cb: () => void) => {
  window.addEventListener(CART_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(CART_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
};
const count = () => readQuote().reduce((s, i) => s + i.quantity, 0);

/** Lien vers le panier, avec le nombre d'objets. */
export function CartLink({ className = "" }: { className?: string }) {
  const n = useSyncExternalStore(subscribe, count, () => 0);
  return (
    <Link href="/panier" className={className} aria-label={`Panier, ${n} objet${n > 1 ? "s" : ""}`}>
      Panier{n > 0 && <span className="ml-1.5 rounded-full bg-neon px-1.5 text-xs font-semibold text-noir">{n}</span>}
    </Link>
  );
}
