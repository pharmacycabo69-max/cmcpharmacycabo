"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { QUIET_PATHS } from "@/components/WhatsAppFab";
import { ES_CONSULT, ES_IV, langOf } from "@/lib/lang";
import { IV_GROUP } from "@/lib/ivtherapy";
import { PHARMACY_PROMO } from "@/lib/promo";
import { discountLabel } from "@/lib/campaigns";
import { trackOnce } from "@/lib/track";
import { useCampaign } from "@/lib/use-campaign";
import { usePromo } from "@/lib/use-promo";
import { SITE } from "@/lib/site";
import { MEDICAL_PRICES } from "@/lib/team";

/**
 * Offer rail under the header (design B V3): three published offers, one at a time. Prices come from the same
 * configuration the booking uses. It stops on hover or keyboard focus, when the tab is hidden, with the Pause button,
 * and never moves for visitors who ask for reduced motion. Not a live region: changing text is not announced.
 */
const OFFERS = {
  en: [
    { text: `Free pharmacy delivery from $${SITE.freeDeliveryFrom} USD`, href: "/pharmacy-delivery-cabo-san-lucas", icon: "truck" },
    { text: `Group IV · ${IV_GROUP.min}+ people from $${IV_GROUP.perPerson} USD each`, href: "/group-iv-therapy-villa-cabo", icon: "users" },
    { text: `Video consultation · $${MEDICAL_PRICES.video} USD`, href: "/doctor-consultation#book-video", icon: "video" },
  ],
  es: [
    { text: `Envío gratis desde $${SITE.freeDeliveryFrom} USD`, href: "/es", icon: "truck" },
    { text: `Sueros para grupos · desde ${IV_GROUP.min} personas, $${IV_GROUP.perPerson} USD c/u`, href: ES_IV, icon: "users" },
    { text: `Videoconsulta · $${MEDICAL_PRICES.video} USD`, href: `${ES_CONSULT}#book-video`, icon: "video" },
  ],
} as const;
/** Pharmacy promotion (lib/promo): first offer while it runs, gone by itself after the end date. */
const PROMO = {
  en: { text: `${PHARMACY_PROMO.pct}% off pharmacy orders · December only`, href: "/pharmacy-delivery-cabo-san-lucas", icon: "tag" },
  es: { text: `${PHARMACY_PROMO.pct}% de descuento en farmacia · solo diciembre`, href: "/es", icon: "tag" },
} as const;

const ICON: Record<string, string> = {
  truck: "M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14M7 18a2 2 0 1 0 0 .01M17 18a2 2 0 1 0 0 .01",
  users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
  star: "M12 2.5c.6 4.8 1.7 5.9 6.5 6.5-4.8.6-5.9 1.7-6.5 6.5-.6-4.8-1.7-5.9-6.5-6.5 4.8-.6 5.9-1.7 6.5-6.5ZM19 15.5c.25 1.9.6 2.25 2.5 2.5-1.9.25-2.25.6-2.5 2.5-.25-1.9-.6-2.25-2.5-2.5 1.9-.25 2.25-.6 2.5-2.5Z",
  tag: "M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.41l8.83 8.83a2 2 0 0 0 2.83 0l7.17-7.17a2 2 0 0 0 0-2.83zM7.5 7.5h.01",
  video: "m16 13 5.22 3.48a.5.5 0 0 0 .78-.42V7.87a.5.5 0 0 0-.75-.43L16 10.5M4 6h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2",
};

export function OfferRail() {
  const path = usePathname() ?? "/";
  const es = langOf(path) === "es";
  const promo = usePromo();
  const seasonal = useCampaign();
  const campaign = es ? null : seasonal; // the seasonal texts are in English
  const base = OFFERS[es ? "es" : "en"];
  // Seasonal campaign first (its own look), then the monthly promo, then the standing offers
  const offers: { text: string; href: string; icon: string; code?: string }[] = [
    ...(campaign ? [{ text: campaign.bar, href: campaign.ctaUrl, icon: "star", code: campaign.couponCode }] : []),
    ...(promo && !campaign?.pharmacyPromo ? [PROMO[es ? "es" : "en"]] : []), // same offer: announced once
    ...base,
  ];
  const [i, setI] = useState(0);
  // Reduced motion: paused from the start (the visitor can still press Play)
  const reduced = useSyncExternalStore((cb) => { const m = matchMedia("(prefers-reduced-motion: reduce)"); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
    () => matchMedia("(prefers-reduced-motion: reduce)").matches, () => false);
  const [choice, setChoice] = useState<boolean | null>(null);
  const paused = choice ?? reduced;
  const [hold, setHold] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (paused || hold) return;
    const id = setInterval(() => { if (!document.hidden) setI((n) => (n + 1) % offers.length); }, 6500);
    return () => clearInterval(id);
  }, [paused, hold, offers.length]);
  // The seasonal announcement is first in the rotation: count it once per tab when it is on screen
  const showingCampaign = !!campaign && i % offers.length === 0;
  useEffect(() => {
    if (showingCampaign && campaign && !QUIET_PATHS.test(path)) trackOnce(`sb-view-${campaign.id}-bar`, "seasonal_banner_view", { campaign: campaign.id, placement: "bar" });
  }, [showingCampaign, campaign, path]);

  if (QUIET_PATHS.test(path) || /\/(success|paid)(\/|$)/.test(path)) return null; // no offers while paying or right after paying
  const o = offers[i % offers.length];
  return (
    <div ref={box} role="region" aria-label={es ? "Ofertas" : "Offers"} className="bg-navy-deep text-white"
      onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)} onBlur={(e) => { if (!box.current?.contains(e.relatedTarget as Node)) setHold(false); }}>
      <div className="relative mx-auto flex h-10 max-w-[73.75rem] items-center justify-center pl-3 pr-11 sm:px-12">
        {o.icon === "star" && campaign ? (
          // Seasonal announcement: gold on the same navy bar, so the header keeps its height and look
          <Link key={o.href} href={o.href} onClick={() => trackOnce(`sb-click-${campaign.id}-bar`, "seasonal_banner_click", { campaign: campaign.id, placement: "bar" })}
            className="rail-in flex min-h-10 items-center gap-2 whitespace-nowrap text-[13px] font-semibold hover:text-[#f3dfa6] max-[359px]:gap-1.5 max-[359px]:text-[12px]">
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill={campaign.accentColor} aria-hidden><path d={ICON.star} /></svg>
            <span className="hidden font-bold sm:inline" style={{ color: campaign.accentColor }}>{campaign.campaignName}</span>
            <span aria-hidden className="hidden text-white/40 sm:inline">|</span>
            <span><span className="hidden sm:inline">Get </span>{discountLabel(campaign)} {campaign.offer}</span>
            {o.code && <><span aria-hidden className="text-white/40">|</span>
            <span className="rounded-md border border-dashed px-1.5 py-px font-display text-[12px] font-bold tracking-wider" style={{ borderColor: campaign.accentColor, color: "#f3dfa6" }}><span className="hidden sm:inline">Code </span>{o.code}</span></>}
          </Link>
        ) : (
          <Link key={o.href} href={o.href} className="rail-in flex min-h-10 items-center gap-2 whitespace-nowrap text-[13px] font-semibold hover:text-teal-200 max-[359px]:text-[12px]">
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-teal-200" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={ICON[o.icon]} /></svg>
            {o.text}
          </Link>
        )}
        <button type="button" onClick={() => setChoice(!paused)} aria-pressed={paused}
          aria-label={paused ? (es ? "Reanudar ofertas" : "Play offers") : (es ? "Pausar ofertas" : "Pause offers")}
          className="absolute right-1 flex h-10 w-10 items-center justify-center rounded-full text-teal-200 hover:bg-white/10">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>{paused ? <path d="M7 5v14l12-7z" /> : <path d="M6 4h4v16H6zM14 4h4v16h-4z" />}</svg>
        </button>
      </div>
    </div>
  );
}
