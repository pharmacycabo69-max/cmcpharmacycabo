"use client";

import type { ReactNode } from "react";
import { useT } from "@/lib/use-t";

// Shared look of the booking wizards. Inputs use 16px text so iPhone Safari does not zoom in on focus.
const btn = "rounded-full px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40";
export const primary = `${btn} bg-brand text-white hover:bg-brand-dark`;
export const ghost = `${btn} border border-slate-300 bg-white text-slate-700 hover:border-brand`;
export const field = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-base outline-none focus:border-brand";

export function WizardHeader({ eyebrow, title, step, total, onClose }: { eyebrow: string; title: string; step: number; total: number; onClose?: () => void }) {
  const { t } = useT();
  return (
    <div className="relative bg-brand px-6 pb-5 pt-6 text-white">
      <p className="pr-10 text-xs font-semibold uppercase tracking-[0.14em] text-teal-100">{eyebrow}</p>
      <h2 id="wiz-h" className="mt-1 text-2xl font-bold">{title}</h2>
      {onClose && <button type="button" onClick={onClose} aria-label={t("Close")} className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-xl leading-none hover:bg-white/25">×</button>}
      <div className="mt-4 flex gap-2" role="progressbar" aria-label={t("Booking progress")} aria-valuemin={1} aria-valuemax={total} aria-valuenow={Math.max(1, step)}>
        {Array.from({ length: total }, (_, i) => <span key={i} className={`h-1 flex-1 rounded-full ${step >= i + 1 ? "bg-white" : "bg-white/25"}`} />)}
      </div>
    </div>
  );
}

/** Large selectable card (aria-pressed). */
export function Choice({ pressed, onClick, title, sub, right }: { pressed: boolean; onClick: () => void; title: ReactNode; sub?: ReactNode; right?: ReactNode }) {
  return (
    <button type="button" aria-pressed={pressed} onClick={onClick}
      className={`flex w-full items-center justify-between gap-3 rounded-xl border-2 p-3.5 text-left transition ${pressed ? "border-brand bg-brand-soft" : "border-line hover:border-slate-300"}`}>
      <span><b className="block text-[0.95rem]">{title}</b>{sub && <span className="mt-0.5 block text-xs text-slate-500">{sub}</span>}</span>
      {right && <span className="whitespace-nowrap font-bold text-brand">{right}</span>}
    </button>
  );
}

/** Action bar that stays visible at the bottom of the dialog on small screens. */
export function StickyActions({ children }: { children: ReactNode }) {
  return <div className="sticky bottom-0 z-10 -mx-6 -mb-6 mt-6 flex gap-3 border-t border-line bg-white/95 px-6 py-4 backdrop-blur">{children}</div>;
}

/** Summary lines. A row with a third element gets an Edit button (changes that part without starting again). */
export function Rows({ rows }: { rows: [string, ReactNode, (() => void)?][] }) {
  const { t } = useT();
  return (
    <dl className="rounded-xl bg-surface p-4 text-sm">
      {rows.map(([a, b, edit]) => (
        <div key={a} className="flex items-baseline justify-between gap-3 py-1">
          <dt className="shrink-0 text-slate-500">{a}</dt>
          <dd className="text-right font-semibold">{b}{edit && <button type="button" onClick={edit} aria-label={`${t("Edit")}: ${a}`} className="-my-2 ml-2 inline-flex min-h-9 items-center font-semibold text-brand underline">{t("Edit")}</button>}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="mt-5 first:mt-0">
      <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</legend>
      {children}
    </fieldset>
  );
}

export const ERRORS: Record<string, string> = {
  invalid: "Something in your booking didn’t validate. Please check it and try again.",
  config: "Online booking is temporarily unavailable. Please send your request on WhatsApp.",
  stripe: "We couldn’t start the payment, so nothing was charged. Please try again.",
  notify: "We couldn’t register your booking, so nothing was charged. Please try again.",
  cancelled: "The payment was not completed, so nothing was charged. Your details are saved: you can pay below.",
};
