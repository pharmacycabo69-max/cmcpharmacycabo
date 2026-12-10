"use client";

import { useEffect, useState } from "react";
import { loadDraft } from "@/lib/draft";
import { PAIRS } from "@/lib/lang";
import { IV_RETURN } from "@/lib/ivstart";
import { useT } from "@/lib/use-t";
import { WA, WA_ES, waHref } from "@/lib/whatsapp";

const TEXT: Record<string, string> = {
  invalid: "Something in your booking didn’t validate. Please try again.",
  config: "Online payment is temporarily unavailable.",
  stripe: "We couldn’t start the payment. Please try again.",
  notify: "We couldn’t register your booking, so nothing was charged.",
  cancelled: "The payment was not completed, so nothing was charged.",
};

/** Shows the reason when /api/iv-therapy/checkout bounces back with ?error= (keeps the page static). */
export function BookingError() {
  const { t, es } = useT();
  const [code, setCode] = useState("");
  // Stripe's cancel address is generic (#resume): reopen the booking the client left, on the page where it was
  useEffect(() => {
    if (location.hash !== "#resume") return;
    const r = loadDraft<{ from: string; open: string }>(IV_RETURN);
    const ok = !!r && PAIRS.some((p) => /iv-therapy/.test(p[0]) && p.includes(r.from)) && /^book-[a-z-]+$/.test(r.open); // only our own IV pages
    if (ok && r.from !== location.pathname) { location.replace(`${r.from}?cancelled=1#${r.open}`); return; }
    history.replaceState(history.state, "", `${location.pathname}${location.search}#${ok ? r.open : "drips"}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }, []);
  useEffect(() => { const q = new URLSearchParams(location.search); setCode(q.get("error") ?? (q.get("cancelled") ? "cancelled" : "")); }, []);
  if (!code) return null;
  return (
    <p role="alert" className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
      {t(TEXT[code] ?? TEXT.invalid)} {t("Pick your drip and try again, or")} <a className="font-semibold underline" href={waHref(es ? WA_ES.iv : WA.iv)}>{t("send your request on WhatsApp")}</a>.
    </p>
  );
}
