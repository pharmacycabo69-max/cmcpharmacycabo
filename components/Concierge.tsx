"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { QUIET_PATHS } from "@/components/WhatsAppFab";
import { actions, faq, intentFromPath, message, placeMessage, route, timeNote, type Found, type Intent } from "@/lib/concierge";
import type { Service } from "@/lib/stays";
import { saveStay } from "@/lib/stay";
import { langOf } from "@/lib/lang";
import { waHref, waTextFor } from "@/lib/whatsapp";

/** Any element can open the guide: window.dispatchEvent(new Event(CONCIERGE_EVENT)). */
export const CONCIERGE_EVENT = "cmc:concierge";
/** Pages where people choose and pay for a service: on phones the round button would sit on their own bar. */
const SERVICE = /^\/(iv-therapy|hotel-doctor-cabo|doctor-consultation|pharmacy-delivery-cabo-san-lucas|es\/.+)(\/|$)/;

/**
 * CMC Concierge (design B V3): a virtual guide that opens the right service, with verified answers.
 * Navigation help only. What the visitor types is matched in the browser and discarded: never stored, sent, put in a
 * URL or measured. Medical questions go to a physician, emergencies to 911. "Talk to our team" opens WhatsApp with
 * the page's generic first message, never with what was typed.
 */
export function Concierge() {
  const path = usePathname() ?? "/";
  const pageLang = langOf(path);
  const ref = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [l, setL] = useState(pageLang);
  const [intent, setIntent] = useState<Intent>("start");
  const [people, setPeople] = useState(3);
  const [term, setTerm] = useState(""); // product asked for (catalog search only); cleared on every page change
  const [found, setFound] = useState<Found | null>(null); // hotel or area from our own lists, never the typed text
  const [svc, setSvc] = useState<Service | null>(null); // service asked for, read apart from the place
  const [time, setTime] = useState(""); // preferred time mentioned ("5 pm"): repeated back, never stored
  const [scroll, setScroll] = useState<"up" | "down">("up");
  const [top, setTop] = useState(true); // first screen: on phones the round button would sit on the home page's own buttons

  const open = () => {
    setL(pageLang); setIntent(intentFromPath(path)); setPeople(3); setTerm(""); setFound(null); setSvc(null); setTime("");
    const el = ref.current;
    if (el && !el.open) { el.showModal(); document.body.style.overflow = "hidden"; }
  };
  const close = () => ref.current?.close();

  useEffect(() => {
    const onOpen = () => open();
    window.addEventListener(CONCIERGE_EVENT, onOpen);
    return () => window.removeEventListener(CONCIERGE_EVENT, onOpen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);
  useEffect(() => { close(); }, [path]); // a link inside the guide navigated: close it
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setTop(y < 300);
      if (Math.abs(y - last) < 12) return;
      setScroll(y > last && y > 80 ? "down" : "up");
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (QUIET_PATHS.test(path)) return null;
  const es = l === "es";
  const t = (en: string, s: string) => (es ? s : en);
  const onService = SERVICE.test(path) || (top && /^\/(es)?$/.test(path));

  return (
    <>
      <button type="button" onClick={open} aria-haspopup="dialog"
        className={`fixed bottom-[5.25rem] left-3 z-40 flex h-12 min-w-12 items-center justify-center gap-2 rounded-full bg-navy text-sm font-semibold text-white shadow-lg shadow-navy/25 transition duration-200 hover:bg-navy-deep lg:pl-3 lg:pr-4 lg:bottom-6 lg:left-6 lg:[@media(max-height:760px)]:bottom-4 ${onService ? "max-lg:hidden" : ""} ${scroll === "down" ? "max-lg:pointer-events-none max-lg:translate-y-24 max-lg:opacity-0" : ""}`}>
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-teal-200" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M11 3a1 1 0 0 1 2 0l1 5.5a2 2 0 0 0 1.6 1.6L21 11a1 1 0 0 1 0 2l-5.4 1a2 2 0 0 0-1.6 1.6L13 21a1 1 0 0 1-2 0l-1-5.4A2 2 0 0 0 8.4 14L3 13a1 1 0 0 1 0-2l5.4-1A2 2 0 0 0 10 8.4z" /></svg>
        <span className="max-lg:sr-only">{pageLang === "es" ? "Guía" : "Concierge"}</span>
      </button>

      <dialog ref={ref} aria-label={t("CMC Concierge, virtual guide", "CMC Concierge, guía virtual")}
        onClose={() => { document.body.style.overflow = ""; }}
        onClick={(e) => { if (e.target === ref.current) close(); }}
        className="concierge m-auto max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-md overflow-y-auto rounded-2xl bg-white p-0 text-navy shadow-2xl backdrop:bg-navy-deep/60 max-sm:mb-0 max-sm:mt-auto max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white px-4 py-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand">{t("Virtual guide", "Guía virtual")}</span>
          <span className="flex items-center gap-1">
            <button type="button" onClick={() => setL(es ? "en" : "es")} className="min-h-11 rounded-full px-3 text-sm font-semibold text-brand hover:bg-surface" lang={es ? "en" : "es"}>{es ? "English" : "Español"}</button>
            <button type="button" onClick={close} aria-label={t("Close", "Cerrar")} className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-navy hover:bg-line">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
          </span>
        </div>

        <div className="px-4 pb-5 pt-4" lang={l}>
          <div className="band-dark rounded-[14px] p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-teal-200">CMC Concierge</p>
            <h2 className="mt-1.5 font-display text-xl font-bold text-white">{t("Hi, I’m your virtual guide.", "Hola, soy tu guía virtual.")}</h2>
            <p aria-live="polite" className="mt-1.5 text-[15px] leading-relaxed text-white/90">{intent === "place" && found ? placeMessage(found, l, svc) : message(intent, l, people)}{intent !== "emergency" && intent !== "medical" ? timeNote(time, l) : ""}</p>
          </div>

          <ul className="mt-4 flex flex-wrap gap-2">
            {actions(intent, l, term, found, svc).map((a, i) => (
              <li key={a.key}>
                {a.external
                  ? <a href={a.href} target={a.href.startsWith("tel:") ? undefined : "_blank"} rel="noopener" className={`chip-action ${i === 0 ? "chip-primary" : ""}`}>{a.label}</a>
                  : <Link href={a.href} onClick={() => {
                    // Remember the place: a stay in the service area, or a pending delivery check (destination kept)
                    if (found && a.key.startsWith("stay") && !found.regional) saveStay({ id: found.id, name: found.name, zone: found.zone, slug: found.slug, place: found.place });
                    if (found && a.key === "check") saveStay({ id: found.id, name: found.name, zone: found.zone, place: found.place, status: "check" });
                    close(); if (a.href.includes("#book")) setTimeout(() => window.dispatchEvent(new HashChangeEvent("hashchange")), 60); }} className={`chip-action ${i === 0 ? "chip-primary" : ""}`}>{a.label}</Link>}
              </li>
            ))}
          </ul>

          <form className="mt-4 flex gap-2" onSubmit={(e) => {
            e.preventDefault();
            const v = input.current?.value ?? "";
            if (!v.trim()) return;
            const r = route(v); setIntent(r.intent); setPeople(r.people); setTerm(r.term); setFound(r.found); setSvc(r.service); setTime(r.time);
            if (input.current) input.current.value = ""; // nothing typed is kept
          }}>
            <label className="sr-only" htmlFor="concierge-q">{t("What do you need?", "¿Qué necesitas?")}</label>
            <input ref={input} id="concierge-q" maxLength={90} autoComplete="off" enterKeyHint="send"
              placeholder={t("Try “IV for a group of 5”", "Prueba “médico en mi hotel”")}
              className="min-h-12 min-w-0 flex-1 rounded-[14px] border border-line px-4 text-base outline-none focus:border-brand" />
            <button type="submit" aria-label={t("Send", "Enviar")} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-brand text-white hover:bg-brand-dark">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M22 12H6M3.1 5.4a1 1 0 0 1 1.3-1.3l17 7a1 1 0 0 1 0 1.8l-17 7a1 1 0 0 1-1.3-1.3l2.5-5.3a3 3 0 0 0 0-2.6z" /></svg>
            </button>
          </form>
          <p className="mt-2 text-xs leading-relaxed text-slate-500">{t("Service questions only. Please don’t type medical or personal information: it isn’t saved or sent. Not for emergencies: call 911.", "Solo preguntas sobre servicios. No escribas datos médicos ni personales: no se guardan ni se envían. No es para emergencias: llama al 911.")}</p>

          <h3 className="mt-5 text-sm font-bold text-navy">{t("Quick answers", "Respuestas rápidas")}</h3>
          <div className="mt-1 divide-y divide-line border-y border-line">
            {faq(l).map((f) => (
              <details key={f.q} className="group py-3">
                <summary className="flex min-h-8 cursor-pointer items-center justify-between gap-3 text-[15px] font-medium">{f.q}<span aria-hidden className="text-lg text-brand transition group-open:rotate-45">+</span></summary>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>

          <a href={waHref(waTextFor(path))} target="_blank" rel="noopener" className="row-link mt-4">
            <span className="flex-1"><span className="block font-semibold">{t("Talk to our team", "Hablar con el equipo")}</span><span className="block text-xs font-normal text-slate-600">{t("WhatsApp · English & Spanish · a generic first message, nothing you typed", "WhatsApp · español e inglés · mensaje inicial genérico, sin lo que escribiste")}</span></span>
            <span aria-hidden className="text-brand">›</span>
          </a>
        </div>
      </dialog>
    </>
  );
}

/** Dismissable suggestion that opens the guide (home and catalog pages). */
export function ConciergeNudge({ text, es = false }: { text: string; es?: boolean }) {
  const [closed, setClosed] = useState(false);
  // Dismissed earlier in this tab (sessionStorage only: no cookie, nothing sent)
  const dismissed = useSyncExternalStore(() => () => {}, () => { try { return sessionStorage.getItem("cmc-nudge") === "off"; } catch { return false; } }, () => false);
  const hidden = closed || dismissed;
  if (hidden) return null;
  return (
    <div className="nudge-in mt-4 flex items-center gap-2 rounded-[14px] bg-teal-50 py-2 pl-3 pr-1 ring-1 ring-teal-100">
      <button type="button" onClick={() => window.dispatchEvent(new Event(CONCIERGE_EVENT))} className="flex min-h-11 flex-1 items-center gap-3 text-left">
        <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M3 16.3a2 2 0 0 1 .1 1.2l-1 3.3a1 1 0 0 0 1.2 1.2l3.4-1a2 2 0 0 1 1.1.1 10 10 0 1 0-4.8-4.8" /></svg>
        <span className="text-sm"><span className="block font-semibold text-navy">CMC Concierge</span><span className="block text-teal-900/80">{text}</span></span>
      </button>
      <button type="button" aria-label={es ? "Ocultar sugerencia" : "Hide suggestion"} onClick={() => { setClosed(true); try { sessionStorage.setItem("cmc-nudge", "off"); } catch { /* private mode */ } }}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-teal-900/70 hover:bg-teal-100">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M18 6 6 18M6 6l12 12" /></svg>
      </button>
    </div>
  );
}
