"use client";

import { useState } from "react";
import { discountLabel, validUntil, type Campaign } from "@/lib/campaigns";
import { trackOnce } from "@/lib/track";

/** Copies text; falls back to a hidden field for older in-app browsers. */
async function copy(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* fallback below */ }
  try {
    const t = document.createElement("textarea");
    t.value = text; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select();
    const ok = document.execCommand("copy");
    t.remove();
    return ok;
  } catch { return false; }
}

/**
 * Digital coupon: ticket with side notches and a perforated line, the discount first, the code large and a working
 * Copy Code button ("Code Copied!"). The code is applied by the pharmacist to the confirmed total; nothing here
 * changes a price or a payment.
 */
export function Coupon({ c, placement, termsId, className = "" }: { c: Campaign; placement: string; termsId: string; className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");
  const onCopy = async () => {
    const ok = await copy(c.couponCode);
    setState(ok ? "copied" : "manual");
    if (ok) trackOnce(`coupon-${c.id}-${placement}`, "coupon_copy", { campaign: c.id, placement });
    setTimeout(() => setState("idle"), 2400);
  };
  return (
    <div className={`[filter:drop-shadow(0_16px_22px_rgba(0,0,0,.32))] ${className}`}>
    <div className="ticket relative flex items-stretch bg-white text-navy">
      <div className="flex w-[38%] min-w-[6.5rem] flex-col items-center justify-center px-3 py-4 text-center">
        <span className="font-display text-[2rem] font-extrabold leading-none tracking-tight sm:text-[2.35rem]">{c.discountType === "percent" ? `${c.discountValue}%` : `$${c.discountValue}`}</span>
        <span className="mt-1 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#8a6a2b]">OFF</span>
        <span className="mt-1.5 text-[11px] leading-tight text-slate-600 first-letter:uppercase">{c.offer}</span>
      </div>
      <div aria-hidden className="my-3 border-l-2 border-dashed border-[#d9cfb8]" />
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 px-4 py-4">
        <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-slate-500">{c.couponCode ? "Coupon code" : "How it works"}</p>
        {!c.couponCode ? (
          <>
            <span className="self-start rounded-lg border-2 border-dashed border-[#c9a85d] bg-[#fbf7ee] px-3 py-1.5 font-display text-base font-extrabold tracking-wide text-navy">No code needed</span>
            <p className="text-[12.5px] leading-snug text-slate-700">Your pharmacist applies it to the total confirmed with you.</p>
          </>
        ) : (
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg border-2 border-dashed border-[#c9a85d] bg-[#fbf7ee] px-3 py-1.5 font-display text-lg font-extrabold tracking-[0.16em] text-navy">{c.couponCode}</span>
          <button type="button" onClick={onCopy} aria-label={`Copy code ${c.couponCode}`}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-bold transition duration-200 active:scale-95 ${state === "copied" ? "bg-emerald-600 text-white" : "bg-navy text-white hover:bg-navy-deep"}`}>
            {state === "copied"
              ? <><svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m5 12 5 5 9-10" /></svg>Code Copied!</>
              : <><svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg>Copy Code</>}
          </button>
        </div>
        )}
        <p className="text-[11.5px] leading-snug text-slate-600">
          Valid until {validUntil(c)} · <a href={`#${termsId}`} className="font-semibold text-navy underline underline-offset-2" onClick={() => { const d = document.getElementById(termsId); if (d instanceof HTMLDetailsElement) d.open = true; }}>Terms &amp; conditions</a>
        </p>
        <p aria-live="polite" className="sr-only">{state === "copied" ? "Code copied" : state === "manual" ? `Copy failed. The code is ${c.couponCode}` : ""}</p>
        {state === "manual" && <p className="text-[11.5px] font-semibold text-amber-800">Couldn&apos;t copy: please write down {c.couponCode}.</p>}
      </div>
      <span className="sr-only">{discountLabel(c)}</span>
    </div>
    </div>
  );
}
