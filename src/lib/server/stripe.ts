import "server-only";
import Stripe from "stripe";
import { env } from "./env";

let client: Stripe | null = null;
export function stripe() {
  if (!env.stripeSecret) throw new Error("Stripe non configuré");
  client ??= new Stripe(env.stripeSecret);
  return client;
}
