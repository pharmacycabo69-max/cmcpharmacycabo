"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/track";

/** Submit button that blocks a double tap and records begin_checkout (generic ids and price only). */
export function PayButton({ label, service, value, folio, zone }: { label: string; service: string; value: number; folio?: string; zone?: string }) {
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const form = ref.current?.form;
    if (!form) return;
    const onSubmit = (e: SubmitEvent) => {
      if (form.dataset.busy) { e.preventDefault(); return; } // one tap = one payment
      form.dataset.busy = "1"; setBusy(true);
      track("begin_checkout", { service, value, zone, transaction_id: folio });
    };
    const reset = () => { delete form.dataset.busy; setBusy(false); }; // back from Stripe (page cache)
    form.addEventListener("submit", onSubmit);
    window.addEventListener("pageshow", reset);
    return () => { form.removeEventListener("submit", onSubmit); window.removeEventListener("pageshow", reset); };
  }, [service, value, folio, zone]);
  return (
    <button ref={ref} type="submit" disabled={busy} aria-busy={busy} className="btn btn-primary w-full !py-4 text-base">
      {busy ? "Opening secure payment…" : label}
    </button>
  );
}
