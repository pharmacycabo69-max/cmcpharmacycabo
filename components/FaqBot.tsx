"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { QUIET_PATHS } from "@/components/WhatsAppFab";

const SERVICE = /^\/(iv-therapy|hotel-doctor-cabo|doctor-consultation|pharmacy-delivery-cabo-san-lucas|es\/.+)(\/|$)/;

declare global {
  interface Window { FaqBotApi?: { refresh: () => void } }
}

/**
 * FAQ → WhatsApp widget: predesigned questions with the booking/ordering link first and WhatsApp second.
 * Not AI. No network calls, cookies, storage or text input; it collects no personal or health data.
 * The script is built from business-core-ai/components/faq-whatsapp-widget (sites/cmcpharmacycabo.json):
 * edit the answers there and rebuild public/faqbot.vN.js (bump N when the content changes).
 */
export function FaqBot() {
  const pathname = usePathname();
  // Client-side navigation: switch EN/ES (/es) and hide on checkout pages
  useEffect(() => { window.FaqBotApi?.refresh(); }, [pathname]);
  // Phones, pages where people choose and pay for a service: no round button over the cards (see globals.css)
  useEffect(() => { document.documentElement.toggleAttribute("data-service", SERVICE.test(pathname ?? "")); }, [pathname]);
  // Phones: the round button steps aside while reading (see globals.css) and comes back on scrolling up
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 12) return;
      document.documentElement.dataset.scroll = y > last && y > 80 ? "down" : "up";
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (QUIET_PATHS.test(pathname ?? "")) return null; // these pages open with a full page load, so the widget never starts there
  return <Script src="/faqbot.v1.js" strategy="lazyOnload" />;
}
