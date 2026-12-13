"use client";

import { useMemo, useState } from "react";
import { caboNow, hlabel, iso, pad } from "@/lib/cabotime";
import { useT } from "@/lib/use-t";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WD = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const WD_ES = ["Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sá"];

/**
 * Preferred day and hour in Los Cabos time (shared by the IV and doctor booking wizards).
 * Brief 12 Dec (ref 04): Today / Tomorrow / Other first, and three times plus "More times"; "Other" opens the full calendar.
 */
export function DateTimePicker({ date, time, onDate, onTime, hours, maxDays, asap = true }: {
  date: string; time: string; onDate: (d: string) => void; onTime: (t: string) => void; hours: readonly number[]; maxDays: number; asap?: boolean;
}) {
  const { t, es } = useT();
  const now = useMemo(() => caboNow(), []);
  const start = date ? date.split("-").map(Number) : null;
  const [cy, setCy] = useState(start ? start[0] : now.y);
  const [cm, setCm] = useState(start ? start[1] - 1 : now.m);
  const todayIso = iso(now.y, now.m, now.d);
  const lastD = new Date(now.y, now.m, now.d + maxDays);
  const lastIso = iso(lastD.getFullYear(), lastD.getMonth(), lastD.getDate());
  const isToday = date === todayIso;
  const first = new Date(cy, cm, 1).getDay();
  const days = new Date(cy, cm + 1, 0).getDate();
  const free = hours.filter((h) => !(isToday && h <= now.h + 1)); // at least ~1 h lead time
  const go = (delta: number) => { const d = new Date(cy, cm + delta, 1); setCy(d.getFullYear()); setCm(d.getMonth()); };
  const tm = new Date(now.y, now.m, now.d + 1), tomorrowIso = iso(tm.getFullYear(), tm.getMonth(), tm.getDate());
  const todayOpen = hours.some((h) => h > now.h + 1) || asap;
  const [cal, setCal] = useState(!!date && date !== todayIso && date !== tomorrowIso);
  const [more, setMore] = useState(false);
  const pick = (d: string) => { onDate(d); onTime(""); setMore(false); };
  const chip = (on: boolean) => `min-h-11 rounded-lg border-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${on ? "border-brand bg-brand text-white" : "border-line bg-white text-navy hover:border-slate-300"}`;
  const firstThree = free.slice(0, 3), shownHours = more || free.length <= 4 || (!!time && time !== "ASAP" && !firstThree.some((h) => `${pad(h)}:00` === time)) ? free : firstThree;

  return (
    <>
      <div className="grid grid-cols-3 gap-2" role="group" aria-label={t("Day")}>
        <button type="button" disabled={!todayOpen} aria-pressed={!cal && date === todayIso} onClick={() => { setCal(false); pick(todayIso); }} className={chip(!cal && date === todayIso)}>{t("Today")}</button>
        <button type="button" disabled={tomorrowIso > lastIso} aria-pressed={!cal && date === tomorrowIso} onClick={() => { setCal(false); pick(tomorrowIso); }} className={chip(!cal && date === tomorrowIso)}>{t("Tomorrow")}</button>
        <button type="button" aria-pressed={cal} aria-expanded={cal} onClick={() => setCal(true)} className={chip(cal)}>{t("Other")}</button>
      </div>
      {!todayOpen && !cal && <p className="mt-2 text-xs text-slate-500">{t("No more regular slots today.")} {t("Choose another day.")}</p>}
      {cal && <div className="mt-4 select-none">
        <div className="mb-3 flex items-center justify-between">
          <button type="button" aria-label={t("Previous month")} disabled={cy === now.y && cm === now.m} onClick={() => go(-1)} className="h-11 w-11 rounded-full bg-slate-100 text-lg disabled:opacity-30">‹</button>
          <b aria-live="polite">{(es ? MONTHS_ES : MONTHS)[cm]} {cy}</b>
          <button type="button" aria-label={t("Next month")} disabled={iso(cy, cm + 1, 1) > lastIso} onClick={() => go(1)} className="h-11 w-11 rounded-full bg-slate-100 text-lg disabled:opacity-30">›</button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {(es ? WD_ES : WD).map((w) => <div key={w} aria-hidden className="py-1 text-[11px] font-bold text-slate-400">{w}</div>)}
          {Array.from({ length: first }, (_, i) => <div key={`e${i}`} />)}
          {Array.from({ length: days }, (_, i) => {
            const d = i + 1, s = iso(cy, cm, d), dis = s < todayIso || s > lastIso;
            return (
              <button key={s} type="button" disabled={dis} aria-pressed={date === s} aria-label={es ? new Date(cy, cm, d).toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : new Date(cy, cm, d).toDateString()} onClick={() => pick(s)}
                className={`aspect-square rounded-lg text-sm font-semibold transition disabled:cursor-not-allowed disabled:text-slate-300 ${date === s ? "bg-brand text-white" : "hover:bg-slate-100"} ${s === todayIso && date !== s ? "ring-2 ring-inset ring-brand/40" : ""}`}>{d}</button>
            );
          })}
        </div>
      </div>}
      {date && (
        <fieldset className="mt-5">
          <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{t("Preferred time (Los Cabos time)")}</legend>
          <div className="grid grid-cols-3 gap-2">
            {asap && isToday && <button type="button" aria-pressed={time === "ASAP"} onClick={() => onTime("ASAP")} className={`col-span-3 rounded-lg border-2 py-2.5 text-sm font-bold ${time === "ASAP" ? "border-brand bg-brand-soft" : "border-line"}`}>{t("As soon as possible")}</button>}
            {shownHours.map((h) => { const v = `${pad(h)}:00`; return (
              <button key={v} type="button" aria-pressed={time === v} onClick={() => onTime(v)} className={`rounded-lg border-2 py-2.5 text-sm font-semibold ${time === v ? "border-brand bg-brand-soft" : "border-line hover:border-slate-300"}`}>{hlabel(h)}</button>
            ); })}
            {shownHours.length < free.length && <button type="button" onClick={() => setMore(true)} className="col-span-3 min-h-11 rounded-lg border-2 border-dashed border-line text-sm font-semibold text-brand">{t("More times")}</button>}
            {isToday && free.length === 0 && <p className="col-span-3 text-xs text-slate-500">{t("No more regular slots today.")} {t(asap ? "Choose “As soon as possible” or another day." : "Choose another day.")}</p>}
          </div>
        </fieldset>
      )}
    </>
  );
}
