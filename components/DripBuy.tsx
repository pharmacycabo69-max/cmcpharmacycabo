"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookDripButton } from "@/components/BookDripButton";
import { PeoplePicker } from "@/components/IvPeople";
import { StickyBar } from "@/components/StickyBar";
import { readIvStart, saveIvStart } from "@/lib/ivstart";
import { IV_GROUP, groupQuoted, ivPrice, type IvDrip, type IvModality } from "@/lib/ivtherapy";
import { groupWaHref } from "@/lib/ivgroup";
import { ES_IV } from "@/lib/lang";
import { trackOnce } from "@/lib/track";
import { useT } from "@/lib/use-t";
import { WA, WA_ES, waHref } from "@/lib/whatsapp";

const seg = (on: boolean) => `rounded-lg border-2 px-3 py-2.5 text-sm font-semibold leading-tight ${on ? "border-brand bg-brand-soft" : "border-line bg-white"}`;

/** Price box of a drip's page: price, where, people, the total and what is paid today, then the booking with this drip already chosen. */
export function DripBuy({ d }: { d: IvDrip }) {
  const { t, es } = useT();
  const [mod, setMod] = useState<IvModality>("mobile");
  const [people, setPeople] = useState(1);
  const [at, setAt] = useState({ place: "", zone: "" }); // hotel/villa and area chosen before, for the group message
  useEffect(() => {
    trackOnce(`drip-${d.id}`, "iv_view", { item: d.id });
    const id = setTimeout(() => { const s = readIvStart(); if (s) { setMod(s.mod); setPeople(s.people); setAt({ place: s.place, zone: s.zone }); } }, 0);
    return () => clearTimeout(id);
  }, [d.id]);
  const set = (x: { mod?: IvModality; people?: number }) => {
    const s = { mod: x.mod ?? mod, people: x.people ?? people };
    setMod(s.mod); setPeople(s.people); saveIvStart(s);
  };
  const n = mod === "mobile" ? people : 1, group = n >= IV_GROUP.min, ask = group && groupQuoted(d);
  const each = group ? IV_GROUP.perPerson : ivPrice(d, mod);
  const groupHref = groupWaHref(people, at.place, at.zone, es, d.short);
  const book = t("Book {x}", { x: d.short });
  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-5">
      <p className="text-navy" aria-live="polite">
        {ask ? <span className="text-xl font-bold">{t("Group price on request")}</span>
          : <><span className="text-3xl font-extrabold text-brand">${each}</span> <span className="text-sm text-slate-600">{t("USD per person")}, {t("taxes included")}</span></>}
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label={t("Where")}>
        <button type="button" aria-pressed={mod === "mobile"} onClick={() => set({ mod: "mobile" })} className={seg(mod === "mobile")}>{t("At your hotel, villa or home")}</button>
        <button type="button" aria-pressed={mod === "clinic"} onClick={() => set({ mod: "clinic" })} className={seg(mod === "clinic")}>{t("In clinic · Cabo San Lucas")}</button>
      </div>
      {mod === "mobile" && <div className="mt-2" role="group" aria-label={t("People")}><PeoplePicker people={people} onChange={(x) => set({ people: x })} /></div>}
      <dl className="mt-3 space-y-1 border-t border-line pt-3 text-sm" aria-live="polite">
        {n > 1 && <div className="flex justify-between gap-3"><dt className="text-slate-600">{t("Price per person")}</dt><dd className="font-semibold">{ask ? t("quoted") : `$${each} USD`}</dd></div>}
        <div className="flex justify-between gap-3"><dt className="text-slate-600">{n > 1 ? t("Total for {n} people", { n }) : t("Total for 1 person")}</dt><dd className="font-semibold">{ask ? t("We quote it") : `$${each * n} USD`}</dd></div>
        <div className="flex justify-between gap-3 text-base"><dt className="font-bold">{t("You pay today")}</dt><dd className="font-bold text-brand">{group ? "$0" : `$${each * n} USD`}</dd></div>
      </dl>
      <div id="drip-cta" className="mt-3">
        {group
          ? <a href={groupHref} target="_blank" rel="noopener" className="btn btn-primary w-full justify-center !py-3.5">{t("Request group booking")}</a>
          : <BookDripButton id={d.id} label={book} className="btn btn-primary w-full !py-3.5" />}
      </div>
      <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
        {t(group ? "You pay $0 today: we confirm the total, nurses, time and access on WhatsApp first." : "Pay by card when you book (tip optional). Then we confirm the nurse and your time on WhatsApp; if we cannot attend you, we refund 100%.")}
        {group && <> <Link href={`${es ? ES_IV : "/iv-therapy"}#group-iv`} className="font-semibold text-brand underline">{t("Choose a different drip for each person")}</Link></>}
      </p>
      <StickyBar hideFor="#drip-cta" wa={group ? undefined : waHref(es ? WA_ES.iv : WA.iv)} waLabel={t("Ask on WhatsApp")}>
        <p className="shrink-0 text-sm leading-tight"><b className="block text-lg text-navy">{ask ? t("quoted") : `$${each * n}`}</b><span className="text-xs text-slate-600">{n > 1 ? t("{n} people", { n }) : t(mod === "clinic" ? "In clinic" : "Hotel or villa")}</span></p>
        <a href={group ? groupHref : `#book-${d.id}`} {...(group ? { target: "_blank", rel: "noopener" } : {})} className="btn btn-primary min-w-0 flex-1 !px-3 text-center">{group ? t("Request group booking") : book}</a>
      </StickyBar>
    </div>
  );
}
