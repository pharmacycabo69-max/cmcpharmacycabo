"use client";

import { IV_GROUP, IV_ONLINE_PEOPLE } from "@/lib/ivtherapy";

const chip = (on: boolean) => `rounded-lg border-2 px-2 py-2.5 text-sm font-semibold ${on ? "border-brand bg-brand-soft" : "border-line bg-white"}`;

/** 1 · 2 · 3 or more (with a stepper). Up to 2 people book and pay online; groups are confirmed on WhatsApp. */
export function PeoplePicker({ people, onChange }: { people: number; onChange: (n: number) => void }) {
  const group = people >= IV_GROUP.min;
  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: IV_ONLINE_PEOPLE }, (_, i) => i + 1).map((n) => (
          <button key={n} type="button" aria-pressed={people === n} onClick={() => onChange(n)} className={chip(people === n)}>{n === 1 ? "1 person" : `${n} people`}</button>
        ))}
        <button type="button" aria-pressed={group} onClick={() => onChange(group ? people : IV_GROUP.min)} className={chip(group)}>{IV_GROUP.min} or more</button>
      </div>
      {group && (
        <div className="mt-3 flex items-center justify-between rounded-xl bg-surface px-4 py-2.5 text-sm">
          <span className="font-semibold">People in your group</span>
          <span className="flex items-center gap-3">
            <button type="button" aria-label="One person less" disabled={people <= IV_GROUP.min} onClick={() => onChange(people - 1)} className="h-11 w-11 rounded-lg border border-line bg-white text-lg disabled:opacity-40">−</button>
            <b className="w-6 text-center" aria-live="polite">{people}</b>
            <button type="button" aria-label="One person more" disabled={people >= IV_GROUP.max} onClick={() => onChange(people + 1)} className="h-11 w-11 rounded-lg border border-line bg-white text-lg disabled:opacity-40">+</button>
          </span>
        </div>
      )}
    </>
  );
}

/** Group price: per person, total and what is paid today. `quoted`: the group rate of this drip is not set, so we quote it. */
export function GroupQuote({ people, quoted = false }: { people: number; quoted?: boolean }) {
  if (quoted) return <p className="rounded-xl bg-surface p-4 text-sm text-slate-700" aria-live="polite">We quote this drip for groups. Pay <b>$0</b> today: ask us on WhatsApp and we confirm the total, nurses, time and access before you pay.</p>;
  return (
    <div className="rounded-xl bg-surface p-4 text-sm" aria-live="polite">
      <dl className="space-y-1">
        <div className="flex justify-between"><dt>Price per person</dt><dd className="font-semibold">${IV_GROUP.perPerson}</dd></div>
        <div className="flex justify-between"><dt>Total for {people} people</dt><dd className="font-semibold">${IV_GROUP.perPerson * people} USD</dd></div>
        <div className="flex justify-between border-t border-line pt-2 text-base"><dt className="font-bold">Pay today</dt><dd className="font-bold text-brand">$0</dd></div>
      </dl>
      <p className="mt-2 text-xs leading-relaxed text-slate-600">Taxes included. Groups are confirmed on WhatsApp: we check nurses, time and access to your hotel or villa before you pay. Ask us about NAD+ and Multivitamin for your group.</p>
    </div>
  );
}
