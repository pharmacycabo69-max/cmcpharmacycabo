"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BookDripButton } from "@/components/BookDripButton";
import { PeoplePicker } from "@/components/IvPeople";
import { groupMixHref } from "@/lib/ivgroup";
import { NEEDS, dripHref, hasGlutathione } from "@/lib/ivpages";
import { readIvStart, saveIvStart } from "@/lib/ivstart";
import { IV_GROUP, groupQuoted, ivPrice, type IvDrip, type IvModality } from "@/lib/ivtherapy";
import { ES_DOCTOR } from "@/lib/lang";
import { trackOnce } from "@/lib/track";
import { useT } from "@/lib/use-t";

/**
 * IV catalog: what you need + where + how many people on top, then one card per drip with the price for that choice.
 * Each card books the drip in place ("Book …") or opens its page ("View details"). What is chosen here is kept in this
 * tab (lib/ivstart.ts): it is still there after visiting a drip's page, and already filled in when the booking opens.
 * Every card is in the initial HTML; filters and comparison run in the browser.
 */
const MAX_COMPARE = 3;
const seg = (on: boolean) => `rounded-lg border-2 px-3 py-2.5 text-sm font-semibold leading-tight ${on ? "border-brand bg-brand-soft" : "border-line bg-white"}`;
const step = "h-11 w-11 rounded-lg border border-line bg-white text-lg disabled:opacity-40";

export function IvMenu({ drips }: { drips: IvDrip[] }) {
  const { t, es } = useT();
  const [need, setNeed] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [warn, setWarn] = useState(false);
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
    const on = () => {
      const s = readIvStart(), hash = location.hash.slice(1);
      if (s) { setMod(s.mod); setPeople(s.people); setMix(s.mix); }
      const opened = hash.startsWith("book-") ? hash.slice(5) : ""; // a booking to reopen: its card must be on screen
      const want = /^need-(\w+)$/.exec(hash)?.[1] ?? s?.need ?? "";
      const ok = NEEDS.find((x) => x.id === want);
      if (ok && hash.startsWith("need-")) document.getElementById("drips")?.scrollIntoView();
      setNeed(ok && (!opened || ok.ids.includes(opened)) ? want : "");
      if (hash === "group-iv") { const n = Math.max(s?.people ?? 1, IV_GROUP.min); setMod("mobile"); setPeople(n); saveIvStart({ mod: "mobile", people: n }); }
    };
    const id = setTimeout(on, 0);
    window.addEventListener("hashchange", on);
    return () => { clearTimeout(id); window.removeEventListener("hashchange", on); };
  }, []);

  const shown = useMemo(() => {
    const n = NEEDS.find((x) => x.id === need);
    return n ? n.ids.map((id) => drips.find((d) => d.id === id)).filter((d): d is IvDrip => !!d) : drips;
  }, [drips, need]);

  const toggle = (id: string) => {
    setWarn(false);
    if (picked.includes(id)) setPicked(picked.filter((x) => x !== id));
    else if (picked.length >= MAX_COMPARE) setWarn(true);
    else setPicked([...picked, id]);
  };
  const compared = picked.map((id) => drips.find((d) => d.id === id)).filter((d): d is IvDrip => !!d);
  const n = mod === "mobile" ? people : 1;
  const group = n >= IV_GROUP.min;

  const lines = drips.filter((d) => mix[d.id]).map((d) => ({ d, n: mix[d.id] }));
  const assigned = lines.reduce((s, l) => s + l.n, 0);
  const quoted = lines.some((l) => groupQuoted(l.d));
  const setCount = (id: string, c: number) => {
    const m = Object.fromEntries(Object.entries({ ...mix, [id]: c }).filter(([, x]) => x > 0));
    const total = Object.values(m).reduce((s, x) => s + x, 0);
    setMix(m); if (total > people) setPeople(total);
    saveIvStart({ mix: m, people: Math.max(total, people) });
  };

  return (
    <div>
      <p id="need-h" className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">{t("What do you need?")}</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby="need-h">
        {[{ id: "", label: "Browse all IVs" }, ...NEEDS].map((c) => (
          <button key={c.id} type="button" onClick={() => filter(c.id)} aria-pressed={need === c.id}
            className={`min-h-11 rounded-full border px-4 text-sm font-medium ${need === c.id ? "border-brand bg-brand text-white" : "border-line bg-white"}`}>{t(c.label)}</button>
        ))}
      </div>
      <p className="mt-3 text-sm text-slate-600">{t("Feeling sick?")} <Link href={es ? ES_DOCTOR : "/hotel-doctor-cabo"} className="font-semibold text-brand underline">{t("See a doctor at your hotel first")}</Link></p>

      <span id="group-iv" className="block scroll-mt-24" />
      <div className="mt-4 grid gap-4 rounded-2xl border border-line bg-white p-4 sm:p-5 md:grid-cols-2">
        <fieldset>
          <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{t("Where")}</legend>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" aria-pressed={mod === "mobile"} onClick={() => choose({ mod: "mobile" })} className={seg(mod === "mobile")}>{t("At your hotel, villa or home")}</button>
            <button type="button" aria-pressed={mod === "clinic"} onClick={() => choose({ mod: "clinic" })} className={seg(mod === "clinic")}>{t("In clinic · Cabo San Lucas")}</button>
          </div>
        </fieldset>
        {mod === "mobile" && (
          <fieldset>
            <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{t("People")}</legend>
            <PeoplePicker people={people} onChange={(x) => choose({ people: x >= IV_GROUP.min ? Math.max(x, assigned) : x })} />
          </fieldset>
        )}
        {group && (
          <div className="rounded-xl bg-surface p-4 text-sm md:col-span-2">
            <p className="font-semibold">{t("Your group: {n} people", { n: people })}</p>
            <p className="mt-1 text-slate-600">{t("Standard drips are ${p} USD per person, taxes included. Use + on the drips each person wants; everyone can choose a different one. You pay $0 today: we confirm the total, nurses, time and access on WhatsApp first.", { p: IV_GROUP.perPerson })}</p>
            {lines.length > 0 && <ul className="mt-2">{lines.map((l) => <li key={l.d.id} className="flex justify-between gap-3"><span>{l.n} × {l.d.name}</span><span className="font-semibold">{groupQuoted(l.d) ? t("quoted") : `$${IV_GROUP.perPerson * l.n}`}</span></li>)}</ul>}
            <p className="mt-2 flex justify-between gap-3 border-t border-line pt-2 text-base font-bold" aria-live="polite">
              <span>{t("Total for {n} people", { n: people })}</span>
              <span className="text-brand">{quoted ? t("We quote it") : `$${IV_GROUP.perPerson * people} USD`}</span>
            </p>
            <a href={groupMixHref(people, lines.map((l) => ({ name: l.d.name, n: l.n })), es)} target="_blank" rel="noopener" className="btn btn-primary mt-3 w-full justify-center">{t("Request for {n} on WhatsApp", { n: people })}</a>
          </div>
        )}
      </div>

      {compared.length > 0 && (
        <div className="mt-6 rounded-2xl border border-line bg-white p-5" aria-live="polite">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold">{t("Compare drips")}</h3>
            <button type="button" className="min-h-11 px-2 text-sm underline" onClick={() => { setPicked([]); setWarn(false); }}>{t("Clear")}</button>
          </div>
          {compared.length < 2 ? (
            <p className="mt-2 text-sm text-slate-600">{t("Pick one more drip to compare.")}</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead><tr><th className="py-2 pr-3" scope="col"><span className="sr-only">{t("Detail")}</span></th>{compared.map((d) => <th key={d.id} scope="col" className="py-2 pr-3">{d.name}</th>)}</tr></thead>
                <tbody>
                  <tr className="border-t border-line"><th scope="row" className="py-2 pr-3 font-medium">{t("At your hotel, villa or home")}</th>{compared.map((d) => <td key={d.id} className="py-2 pr-3">${ivPrice(d, "mobile")}</td>)}</tr>
                  <tr className="border-t border-line"><th scope="row" className="py-2 pr-3 font-medium">{t("In clinic · Cabo San Lucas")}</th>{compared.map((d) => <td key={d.id} className="py-2 pr-3">${ivPrice(d, "clinic")}</td>)}</tr>
                  <tr className="border-t border-line"><th scope="row" className="py-2 pr-3 font-medium">{t("Includes")}</th>{compared.map((d) => <td key={d.id} className="py-2 pr-3">{d.includes}</td>)}</tr>
                </tbody>
              </table>
              <p className="mt-3 text-xs text-slate-500">{t("USD, taxes included. Our medical team confirms that a drip suits you before the session.")}</p>
            </div>
          )}
        </div>
      )}
      {warn && <p className="mt-3 text-sm text-red-700" role="alert">{t("You can compare up to {n} drips.", { n: MAX_COMPARE })}</p>}

      <ul className="mt-5 grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
        {shown.map((d) => {
          const unit = ivPrice(d, mod), ask = group && groupQuoted(d), each = group ? IV_GROUP.perPerson : unit, c = mix[d.id] ?? 0;
          return (
            <li key={d.id} className="relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition hover:shadow-lg hover:shadow-navy/10">
              <Image src={d.image} alt={t("{x} illustration", { x: d.name })} width={768} height={768} loading="lazy" sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 112px" className="absolute left-4 top-4 h-24 w-24 rounded-xl object-cover sm:static sm:aspect-[16/10] sm:h-auto sm:w-full sm:rounded-none" />
              <div className="flex flex-1 flex-col p-4 sm:p-5">
                <div className="min-h-24 pl-28 sm:min-h-0 sm:pl-0">
                  <h3 className="text-lg font-bold leading-snug text-navy">{d.name}</h3>
                  <p className="mt-1 text-sm leading-snug text-slate-600">{d.tagline}</p>
                  {hasGlutathione(d) && <p className="mt-1.5 inline-block rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand-dark">{t("Contains glutathione")}</p>}
                </div>
                <p className="mt-3 text-sm text-slate-700"><strong>{t("Includes")}:</strong> {d.includes}</p>
                <p className="mb-3 mt-3 text-navy" aria-live="polite">
                  {ask ? <span className="font-semibold">{t("Group price on request")}</span> : <>
                    <span className="text-2xl font-extrabold">${each}</span> <span className="text-xs text-slate-600">{t(n > 1 ? "USD per person" : mod === "clinic" ? "USD in clinic, taxes included" : "USD at your hotel or villa, taxes included")}{n === 2 ? ` · ${t("{n} people", { n })}: $${each * n}` : ""}</span>
                  </>}
                </p>
                <div className="mt-auto">
                  {group ? (
                    <div className="flex items-center justify-between rounded-xl bg-surface px-3 py-2 text-sm">
                      <span className="font-semibold">{t("How many people?")}</span>
                      <span className="flex items-center gap-3">
                        <button type="button" aria-label={t("One less {x}", { x: d.name })} disabled={!c} onClick={() => setCount(d.id, c - 1)} className={step}>−</button>
                        <b className="w-6 text-center" aria-live="polite">{c}</b>
                        <button type="button" aria-label={t("One more {x}", { x: d.name })} disabled={assigned >= IV_GROUP.max} onClick={() => setCount(d.id, c + 1)} className={step}>+</button>
                      </span>
                    </div>
                  ) : <BookDripButton id={d.id} label={t("Book {x}", { x: d.short })} className="btn btn-primary w-full !px-4" />}
                  <div className="mt-2 flex items-center justify-between gap-3 text-sm">
                    <Link href={dripHref(d.id, es)} className="inline-flex min-h-11 items-center font-semibold text-brand underline">{t("View details")}<span className="sr-only">: {d.name}</span></Link>
                    <label className="flex min-h-11 items-center gap-2">
                      <input type="checkbox" className="h-5 w-5" checked={picked.includes(d.id)} onChange={() => toggle(d.id)} aria-label={t("Compare {x}", { x: d.name })} />
                      {t("Compare")}
                    </label>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {need && <button type="button" onClick={() => filter("")} className="btn btn-outline mt-5 w-full justify-center sm:w-auto">{t("Browse all IVs")}</button>}
      <ul className="mt-6 grid gap-x-6 gap-y-1.5 text-sm text-slate-700 sm:grid-cols-2 lg:flex lg:flex-wrap">
        {["Medical assessment before the session", "Given and monitored by a licensed nurse", "Session length confirmed by the nurse", "100% refund if we cannot attend you"].map((b) => <li key={b} className="flex gap-2"><span aria-hidden className="font-bold text-brand">✓</span>{t(b)}</li>)}
      </ul>
      <p className="mt-3 text-xs text-slate-500">{t("Images are illustrations.")}</p>
    </div>
  );
}
