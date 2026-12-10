"use client";

import { IV_GROUP, IV_ONLINE_PEOPLE } from "@/lib/ivtherapy";
import { useT } from "@/lib/use-t";

const chip = (on: boolean) => `rounded-lg border-2 px-2 py-2.5 text-sm font-semibold ${on ? "border-brand bg-brand-soft" : "border-line bg-white"}`;

/** 1 · 2 · 3 or more (with a stepper). Up to 2 people book and pay online; groups are confirmed on WhatsApp. */
export function PeoplePicker({ people, onChange }: { people: number; onChange: (n: number) => void }) {
  const { t } = useT();
  const group = people >= IV_GROUP.min;
  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: IV_ONLINE_PEOPLE }, (_, i) => i + 1).map((n) => (
          <button key={n} type="button" aria-pressed={people === n} onClick={() => onChange(n)} className={chip(people === n)}>{n === 1 ? t("1 person") : t("{n} people", { n })}</button>
        ))}
        <button type="button" aria-pressed={group} onClick={() => onChange(group ? people : IV_GROUP.min)} className={chip(group)}>{t("{n} or more", { n: IV_GROUP.min })}</button>
      </div>
      {group && (
        <div className="mt-3 flex items-center justify-between rounded-xl bg-surface px-4 py-2.5 text-sm">
          <span className="font-semibold">{t("People in your group")}</span>
          <span className="flex items-center gap-3">
            <button type="button" aria-label={t("One person less")} disabled={people <= IV_GROUP.min} onClick={() => onChange(people - 1)} className="h-11 w-11 rounded-lg border border-line bg-white text-lg disabled:opacity-40">−</button>
            <b className="w-6 text-center" aria-live="polite">{people}</b>
            <button type="button" aria-label={t("One person more")} disabled={people >= IV_GROUP.max} onClick={() => onChange(people + 1)} className="h-11 w-11 rounded-lg border border-line bg-white text-lg disabled:opacity-40">+</button>
          </span>
        </div>
      )}
    </>
  );
}

/** Group price: per person, total and what is paid today. `quoted`: the group rate of this drip is not set, so we quote it. */
export function GroupQuote({ people, quoted = false }: { people: number; quoted?: boolean }) {
  const { t } = useT();
  if (quoted) return <p className="rounded-xl bg-surface p-4 text-sm text-slate-700" aria-live="polite">{t("We quote this drip for groups. You pay $0 today: ask us on WhatsApp and we confirm the total, nurses, time and access before you pay.")}</p>;
  return (
    <div className="rounded-xl bg-surface p-4 text-sm" aria-live="polite">
      <dl className="space-y-1">
        <div className="flex justify-between"><dt>{t("Price per person")}</dt><dd className="font-semibold">${IV_GROUP.perPerson}</dd></div>
        <div className="flex justify-between"><dt>{t("Total for {n} people", { n: people })}</dt><dd className="font-semibold">${IV_GROUP.perPerson * people} USD</dd></div>
        <div className="flex justify-between border-t border-line pt-2 text-base"><dt className="font-bold">{t("Pay today")}</dt><dd className="font-bold text-brand">$0</dd></div>
      </dl>
      <p className="mt-2 text-xs leading-relaxed text-slate-600">{t("Taxes included. Groups are confirmed on WhatsApp: we check nurses, time and access to your hotel or villa before you pay. Ask us about NAD+ and Total Wellness IV for your group.")}</p>
    </div>
  );
}
