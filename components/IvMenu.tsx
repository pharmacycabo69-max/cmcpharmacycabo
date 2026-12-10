"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BookDripButton } from "@/components/BookDripButton";
import { StickyBar } from "@/components/StickyBar";
import { groupMixHref } from "@/lib/ivgroup";
import { NEEDS, dripHref, hasGlutathione } from "@/lib/ivpages";
import { dripImage, hasIllustrations, isPhoto } from "@/lib/ivphotos";
import { markSeen, readIvStart, saveIvStart, seenDrip } from "@/lib/ivstart";
import { IV_GROUP, groupQuoted, ivPrice, type IvDrip, type IvModality } from "@/lib/ivtherapy";
import { ES_DOCTOR } from "@/lib/lang";
import { trackOnce } from "@/lib/track";
import { useT } from "@/lib/use-t";

/**
 * IV catalog: filters, where and how many people in two short rows, then one photo card per drip with the price for that
 * choice. The photo and the name open the drip's page; "Book" books it in place. What is chosen here is kept in this tab
 * (lib/ivstart.ts): it is still there when the client comes back, and already filled in when the booking opens.
 * Every card is in the initial HTML; the filters run in the browser.
 */
const seg = (on: boolean) => `min-h-11 rounded-lg px-3 text-sm font-semibold ${on ? "bg-navy text-white" : "text-navy"}`;
const step = "h-11 w-11 rounded-lg border border-line bg-white text-lg disabled:opacity-40";

// When the browser's "back" button was pressed: only then does the catalog return to the card that was open
let wentBack = 0;
if (typeof window !== "undefined") window.addEventListener("popstate", () => { wentBack = Date.now(); });

export function IvMenu({ drips }: { drips: IvDrip[] }) {
  const { t, es } = useT();
  const [need, setNeed] = useState("");
  const [mod, setMod] = useState<IvModality>("mobile");
  const [people, setPeople] = useState(1);
  const [mix, setMix] = useState<Record<string, number>>({}); // group of 3+: how many of each drip

  const choose = (n: { mod?: IvModality; people?: number }) => {
    const s = { mod: n.mod ?? mod, people: n.people ?? people };
    setMod(s.mod); setPeople(s.people); saveIvStart(s);
  };
  const filter = (id: string) => {
    setNeed(id); saveIvStart({ need: id });
    if (id) trackOnce(`need-${id}`, "iv_filter", { need: id });
  };

  // Back from a drip's page, from Stripe or from the group guide (#group-iv): show what was already chosen
  useEffect(() => {
    let again: ReturnType<typeof setTimeout> | undefined;
    const on = () => {
      const s = readIvStart(), hash = location.hash.slice(1);
      if (s) { setMod(s.mod); setPeople(s.people); setMix(s.mix); }
      const card = hash.startsWith("iv-") ? hash.slice(3) : !hash && Date.now() - wentBack < 3000 ? seenDrip() : ""; // coming back to a card
      const must = card || (hash.startsWith("book-") ? hash.slice(5) : ""); // this card has to be on screen
      const want = /^need-(\w+)$/.exec(hash)?.[1] ?? s?.need ?? "";
      const ok = NEEDS.find((x) => x.id === want);
      if (ok && hash.startsWith("need-")) document.getElementById("drips")?.scrollIntoView();
      setNeed(ok && (!must || ok.ids.includes(must)) ? want : "");
      if (hash === "group-iv") { const n = Math.max(s?.people ?? 1, IV_GROUP.min); setMod("mobile"); setPeople(n); saveIvStart({ mod: "mobile", people: n }); }
      if (card) again = setTimeout(() => document.getElementById(`iv-${card}`)?.scrollIntoView({ block: "center", behavior: "instant" }), 60);
    };
    const id = setTimeout(on, 0);
    window.addEventListener("hashchange", on);
    return () => { clearTimeout(id); clearTimeout(again); window.removeEventListener("hashchange", on); };
  }, []);

  const shown = useMemo(() => {
    const n = NEEDS.find((x) => x.id === need);
    return n ? n.ids.map((id) => drips.find((d) => d.id === id)).filter((d): d is IvDrip => !!d) : drips;
  }, [drips, need]);

  const n = mod === "mobile" ? people : 1;
  const group = n >= IV_GROUP.min;
  const lines = drips.filter((d) => mix[d.id]).map((d) => ({ d, n: mix[d.id] }));
  const assigned = lines.reduce((s, l) => s + l.n, 0);
  const quoted = lines.some((l) => groupQuoted(l.d));
  const total = quoted ? t("We quote it") : `$${IV_GROUP.perPerson * people} USD`;
  const groupHref = groupMixHref(people, lines.map((l) => ({ name: l.d.short, n: l.n })), es);
  const setCount = (id: string, c: number) => {
    const m = Object.fromEntries(Object.entries({ ...mix, [id]: c }).filter(([, x]) => x > 0));
    const sum = Object.values(m).reduce((s, x) => s + x, 0);
    setMix(m); if (sum > people) setPeople(sum);
    saveIvStart({ mix: m, people: Math.max(sum, people) });
  };

  return (
    <div>
      <div className="mt-3 flex flex-wrap gap-1.5 sm:gap-2" role="group" aria-label={t("Show")}>
        {[{ id: "", label: "All IVs" }, ...NEEDS].map((c) => (
          <button key={c.id} type="button" onClick={() => filter(c.id)} aria-pressed={need === c.id}
            className={`min-h-11 rounded-full border px-3 text-[13px] font-medium sm:px-4 sm:text-sm ${need === c.id ? "border-brand bg-brand text-white" : "border-line bg-white text-navy"}`}>{t(c.label)}</button>
        ))}
      </div>

      <span id="group-iv" className="block scroll-mt-24" />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="flex rounded-xl border border-line bg-white p-0.5" role="group" aria-label={t("Where")}>
          <button type="button" aria-pressed={mod === "mobile"} onClick={() => choose({ mod: "mobile" })} className={seg(mod === "mobile")}>{t("Hotel or villa")}</button>
          <button type="button" aria-pressed={mod === "clinic"} onClick={() => choose({ mod: "clinic" })} className={seg(mod === "clinic")}>{t("In clinic")}</button>
        </div>
        {mod === "mobile" && (
          <select aria-label={t("People")} value={people} onChange={(e) => choose({ people: Math.max(Number(e.target.value), Number(e.target.value) >= IV_GROUP.min ? assigned : 0) })}
            className="h-[3.1rem] rounded-xl border border-line bg-white px-3 text-sm font-semibold text-navy">
            {Array.from({ length: IV_GROUP.max }, (_, i) => i + 1).map((x) => <option key={x} value={x}>{x === 1 ? t("1 person") : t("{n} people", { n: x })}</option>)}
          </select>
        )}
      </div>
      <p className="mt-2 text-xs text-slate-600">{t(mod === "clinic" ? "In clinic in Cabo San Lucas, taxes included." : group ? "Group price at your hotel or villa, taxes included." : "Per person at your hotel or villa, taxes included.")}</p>

      {group && (
        <div className="mt-4 rounded-2xl border border-line bg-white p-4 text-sm sm:p-5">
          <p className="font-semibold">{t("Your group: {n} people", { n: people })}</p>
          <p className="mt-1 text-slate-600">{t("Standard drips are ${p} USD per person, taxes included. Use + on the drips each person wants; everyone can choose a different one. You pay $0 today: we confirm the total, nurses, time and access on WhatsApp first.", { p: IV_GROUP.perPerson })}</p>
          {lines.length > 0 && <ul className="mt-2">{lines.map((l) => <li key={l.d.id} className="flex justify-between gap-3"><span>{l.n} × {l.d.short}</span><span className="font-semibold">{groupQuoted(l.d) ? t("quoted") : `$${IV_GROUP.perPerson * l.n}`}</span></li>)}</ul>}
          <p className="mt-2 flex justify-between gap-3 border-t border-line pt-2 text-base font-bold" aria-live="polite">
            <span>{t("Total for {n} people", { n: people })}</span><span className="text-brand">{total}</span>
          </p>
          <div id="group-cta"><a href={groupHref} target="_blank" rel="noopener" className="btn btn-primary mt-3 w-full justify-center sm:w-auto">{t("Request group booking")}</a></div>
        </div>
      )}
      {group && (
        <StickyBar hideFor="#group-cta" onlyIn="#drips">
          <p className="min-w-0 flex-1 text-sm leading-tight"><b className="block text-base text-navy">{total}</b><span className="text-slate-600">{t("{a} of {n} chosen", { a: assigned, n: people })}</span></p>
          <a href={groupHref} target="_blank" rel="noopener" className="btn btn-primary !px-4">{t("Request group booking")}</a>
        </StickyBar>
      )}

      <ul className="mt-4 grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-7">
        {shown.map((d) => {
          const unit = ivPrice(d, mod), ask = group && groupQuoted(d), each = group ? IV_GROUP.perPerson : unit, c = mix[d.id] ?? 0, href = dripHref(d.id, es), img = dripImage(d, es);
          return (
            <li key={d.id} id={`iv-${d.id}`} className="flex scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition hover:shadow-lg hover:shadow-navy/10">
              <Link href={href} onClick={() => markSeen(d.id)} tabIndex={-1} aria-hidden className="relative block aspect-[4/3] overflow-hidden bg-sand">
                <Image src={img.src} alt={img.alt} fill loading="lazy" sizes="(min-width: 1024px) 380px, 50vw" className={`object-cover ${isPhoto(d.id) ? "" : "object-top"}`} />
              </Link>
              <div className="flex flex-1 flex-col p-3 sm:p-5">
                <h3 className="text-base font-bold leading-tight text-navy sm:text-xl"><Link href={href} onClick={() => markSeen(d.id)} className="hover:text-brand">{d.short}</Link></h3>
                <p className="mt-1.5 text-[13px] leading-snug text-slate-600 sm:text-[15px]">{d.tagline}</p>
                <p className="mt-2.5 text-navy" aria-live="polite">
                  {ask ? <span className="text-sm font-semibold">{t("Group price on request")}</span> : <>
                    <span className="text-xl font-extrabold sm:text-2xl">${each}</span> <span className="text-xs text-slate-600">{t(n > 1 ? "USD per person" : mod === "clinic" ? "USD in clinic" : "USD")}</span>
                    {n === 2 && <span className="block text-xs font-semibold text-slate-700">{t("{n} people", { n })}: ${each * n}</span>}
                  </>}
                </p>
                <div className="mt-auto pt-3">
                  {group ? (
                    <div className="rounded-xl bg-surface p-2 text-sm sm:flex sm:items-center sm:justify-between sm:px-3">
                      <span className="block font-semibold">{t("How many people?")}</span>
                      <span className="mt-1 flex items-center justify-between gap-2 sm:mt-0">
                        <button type="button" aria-label={t("One less {x}", { x: d.short })} disabled={!c} onClick={() => setCount(d.id, c - 1)} className={step}>−</button>
                        <b className="w-6 text-center" aria-live="polite">{c}</b>
                        <button type="button" aria-label={t("One more {x}", { x: d.short })} disabled={assigned >= IV_GROUP.max} onClick={() => setCount(d.id, c + 1)} className={step}>+</button>
                      </span>
                    </div>
                  ) : <BookDripButton id={d.id} label={<><span className="sm:hidden" aria-hidden>{t("Book")}</span><span className="max-sm:sr-only">{t("Book {x}", { x: d.short })}</span></>} className="btn btn-primary w-full !px-2" />}
                  <Link href={href} onClick={() => markSeen(d.id)} className="mt-1 flex min-h-11 items-center justify-center text-sm font-semibold text-brand underline underline-offset-2">{t("View details")}<span className="sr-only">: {d.short}</span></Link>
                </div>
              </div>
            </li>
          );
        })}
        {/* Two columns and an odd number of cards: the empty place tells about groups (three columns fit the nine cards) */}
        {!group && shown.length % 2 === 1 && (
          <li className="hidden flex-col justify-center rounded-2xl bg-navy p-4 text-white min-[360px]:flex lg:hidden">
            <p className="font-display text-base font-bold leading-tight sm:text-xl">{t("3 or more people?")}</p>
            <p className="mt-2 text-[13px] leading-snug text-white/85 sm:text-[15px]">{t("${p} USD per person, and each one can choose a different IV.", { p: IV_GROUP.perPerson })}</p>
            <button type="button" className="btn mt-4 bg-white !px-2 text-navy" onClick={() => { choose({ mod: "mobile", people: IV_GROUP.min }); document.getElementById("group-iv")?.scrollIntoView(); }}>{t("Plan for a group")}</button>
          </li>
        )}
      </ul>
      {need && <button type="button" onClick={() => filter("")} className="btn btn-outline mt-5 w-full justify-center sm:w-auto">{t("All IVs")}</button>}
      {drips.some(hasGlutathione) && (
        <p className="mt-5 text-sm leading-relaxed text-slate-700"><strong>{t("Looking for glutathione?")}</strong> {t("It is an ingredient of these drips, included in the price:")} {drips.filter(hasGlutathione).map((d, i) => <span key={d.id}>{i ? " · " : ""}<Link href={dripHref(d.id, es)} className="font-semibold text-brand underline">{d.short}</Link></span>)}</p>
      )}
      <ul className="mt-5 grid gap-x-6 gap-y-1.5 text-sm text-slate-700 sm:grid-cols-2 lg:flex lg:flex-wrap">
        {["Medical assessment before the session", "Given and monitored by a licensed nurse", "Session length confirmed by the nurse", "100% refund if we cannot attend you"].map((b) => <li key={b} className="flex gap-2"><span aria-hidden className="font-bold text-brand">✓</span>{t(b)}</li>)}
      </ul>
      <p className="mt-3 text-sm text-slate-600">{t("Feeling sick?")} <Link href={es ? ES_DOCTOR : "/hotel-doctor-cabo"} className="font-semibold text-brand underline">{t("See a doctor at your hotel first")}</Link></p>
      {hasIllustrations(drips.map((d) => d.id)) && <p className="mt-2 text-xs text-slate-500">{t("Images are illustrations.")}</p>}
    </div>
  );
}
