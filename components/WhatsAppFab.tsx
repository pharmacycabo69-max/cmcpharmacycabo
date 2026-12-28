"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconChat } from "@/components/Icons";
import { ES_CONSULT, ES_IV, langOf } from "@/lib/lang";
import { SITE } from "@/lib/site";
import { waHref, waTextFor } from "@/lib/whatsapp";

/**
 * Contact shortcuts. Mobile: a slim action bar (Order, Book, WhatsApp) that sits below the content
 * (the footer reserves room for it), so it never covers text or navigation. Desktop: one WhatsApp pill.
 */
/** Payment, booking-status and staff pages keep the screen for the payment itself. */
export const QUIET_PATHS = /^\/(pay|book|staff)(\/|$)/;
/** Sales pages (IV catalog and drips, doctors): on phones their own bar (StickyBar) takes the place of this one. */
const SALES = /^(\/iv-therapy(\/(?!success)[a-z-]+)?|\/hotel-doctor-cabo|\/pharmacy-delivery-cabo-san-lucas|\/doctor-consultation|\/es\/(medico-a-domicilio|consulta-medica|sueros-a-domicilio(\/[a-z-]+)?))$/;

export function WhatsAppFab() {
  const path = usePathname() ?? "";
  const es = langOf(path) === "es";
  if (QUIET_PATHS.test(path)) return null;
  const href = waHref(waTextFor(path));
  return (
    <>
      {!SALES.test(path) && <nav aria-label={es ? "Acciones rápidas" : "Quick actions"} className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-4 gap-1 px-2 py-2">
          <Link href={es ? ES_IV : "/iv-therapy"} className="flex h-12 flex-col items-center justify-center rounded-xl text-[11px] font-semibold text-navy hover:bg-surface">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M8 3h8v8a4 4 0 0 1-8 0zM12 15v6M8 7h8M10 3V2M14 3V2" /></svg>
            {es ? "Suero IV" : "Book IV"}
          </Link>
          <Link href="/shop" className="flex h-12 flex-col items-center justify-center rounded-xl text-[11px] font-semibold text-navy hover:bg-surface">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M10.5 20.5a4.95 4.95 0 0 1-7-7l10-10a4.95 4.95 0 0 1 7 7l-10 10zM8.5 8.5l7 7" /></svg>
            {es ? "Medicinas" : "Medicine"}
          </Link>
          <Link href={es ? ES_CONSULT : "/doctor-consultation"} className="flex h-12 flex-col items-center justify-center rounded-xl text-[11px] font-semibold text-navy hover:bg-surface">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16M12 13v4M10 15h4" /></svg>
            {es ? "Médico" : "Doctor"}
          </Link>
          <a href={href} target="_blank" rel="noopener" className="flex h-12 flex-col items-center justify-center rounded-xl bg-[#25d366] text-[11px] font-bold text-[#05301b]">
            <IconChat className="h-5 w-5" />
            WhatsApp
          </a>
        </div>
      </nav>}
      <a href={href} target="_blank" rel="noopener" aria-label={es ? "Escríbenos por WhatsApp" : "Message us on WhatsApp"}
        className={`fixed bottom-6 lg:[@media(max-height:760px)]:bottom-4 right-6 z-40 hidden items-center gap-3 rounded-full bg-[#25d366] ${SALES.test(path) ? "p-3.5" : "py-3 pl-4 pr-5 lg:[@media(max-height:760px)]:py-1.5"} text-[#05301b] shadow-xl shadow-emerald-900/20 transition hover:-translate-y-0.5 hover:bg-[#2ee170] lg:flex`}>
        <IconChat className="h-6 w-6" />
        {/* Sales pages: only the icon, so it never lies over a "Book" button */}
        <span className={SALES.test(path) ? "sr-only" : "leading-tight"}>
          <span className="block text-sm font-bold">{es ? "Escríbenos" : "WhatsApp us"}</span>
          <span className="block text-[11px] font-medium opacity-80">{es ? "Español e inglés" : "English & Spanish"} · {SITE.whatsappDisplay}</span>
        </span>
      </a>
    </>
  );
}
