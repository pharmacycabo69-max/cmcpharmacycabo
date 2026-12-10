import Stripe from "stripe";

let client: Stripe | null = null;

/** Stripe client, or null when it is not set up. A Vercel preview never uses a live key: there, only test payments. */
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  if (process.env.VERCEL_ENV === "preview" && /^(sk|rk)_live_/.test(key)) return null;
  return (client ??= new Stripe(key));
}
