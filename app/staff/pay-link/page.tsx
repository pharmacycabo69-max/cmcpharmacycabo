import type { Metadata } from "next";
import { PAYABLE } from "@/lib/booking";
import { StaffPayLink } from "@/components/StaffPayLink";

export const metadata: Metadata = { title: "Staff · Payment link", robots: { index: false, follow: false } };

/** Internal page (not linked, noindex, disallowed in robots). Needs the STAFF_KEY to create a link. */
export default function Page() {
  const services = Object.entries(PAYABLE).map(([id, p]) => {
    const q: { name: string; fixedUsd: number; allowedUsd?: readonly number[] } = p;
    return { id, name: q.name, fixedUsd: q.fixedUsd, allowedUsd: q.allowedUsd ? [...q.allowedUsd] : undefined };
  });
  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <h1 className="font-display text-2xl font-bold text-navy">Create a payment link</h1>
      <p className="mt-2 text-sm text-slate-600">Only after confirming the time with the client (or approving a quote). Send the link by WhatsApp. The appointment is confirmed when the &ldquo;CMC paid&rdquo; email arrives.</p>
      <StaffPayLink services={services} />
    </div>
  );
}
