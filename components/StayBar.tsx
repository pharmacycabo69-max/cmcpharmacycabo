"use client";

import Link from "next/link";
import { zoneLabel } from "@/lib/booking";
import { saveStay, useStay } from "@/lib/stay";

/** "Delivering to <hotel>" reminder on the catalog, once the guest has chosen where they are staying. */
export function StayBar() {
  const stay = useStay();
  if (!stay) return null;
  return (
    <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-teal-200 bg-brand-soft px-4 py-2.5 text-sm text-slate-700">
      <span>Delivering to <strong className="text-navy">{stay.name}</strong>{stay.zone ? ` · ${zoneLabel(stay.zone)}` : ""}</span>
      <Link href="/delivery-areas#find" className="font-semibold text-brand hover:underline">Change</Link>
      <button type="button" onClick={() => saveStay(null)} className="text-slate-500 hover:text-red-700">Clear</button>
    </p>
  );
}
