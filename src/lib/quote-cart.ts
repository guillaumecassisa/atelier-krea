"use client";
/** Devis en préparation, gardé dans le navigateur du visiteur jusqu'à l'ouverture des comptes clients. */

export type CartItem = {
  productId: string;
  name: string;
  quantity: number;
  personalization: { text: string; line2: string; font: string; motif?: string; logoName: string | null; size?: number; moved?: boolean };
};

const KEY = "krea-devis-v1";
export const CART_EVENT = "krea-devis";

export function readQuote(): CartItem[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function writeQuote(items: CartItem[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* navigation privée : le devis reste valable pour cette page */
  }
  window.dispatchEvent(new Event(CART_EVENT));
}

export const addToQuote = (item: CartItem) => writeQuote([...readQuote(), item]);
