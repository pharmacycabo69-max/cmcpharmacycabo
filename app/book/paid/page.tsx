import type { Metadata } from "next";
import { PaidSummary } from "@/components/PaidSummary";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ lang?: string }> }): Promise<Metadata> {
  return { title: (await searchParams).lang === "es" ? "Reserva recibida" : "Booking received", robots: { index: false, follow: false } };
}

/** Return page after a doctor or in-clinic IV booking paid at /api/book/request (Stripe Checkout). */
export default async function Paid({ searchParams }: { searchParams: Promise<{ session_id?: string; lang?: string }> }) {
  const { session_id, lang } = await searchParams;
  return <PaidSummary sessionId={session_id} es={lang === "es"} />;
}
