"use client";

import { useEffect, useState } from "react";
import { BookingWizard } from "@/components/BookingWizard";
import { GroupQuote, PeoplePicker } from "@/components/IvPeople";
import { HashDialog } from "@/components/HashDialog";
import { PLACES, ZONES, type PlaceId, type ZoneId } from "@/lib/booking";
import { groupWaHref } from "@/lib/ivgroup";
import { saveIvStart } from "@/lib/ivstart";
import { IV_GROUP } from "@/lib/ivtherapy";
import { useT } from "@/lib/use-t";

const chip = (on: boolean) => `rounded-lg border-2 px-2 py-2.5 text-sm font-semibold ${on ? "border-brand bg-brand-soft" : "border-line bg-white"}`;
const legend = "mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500";

/**
 * First step of the IV booking on /iv-therapy: area, place and people, with the price for that choice.
 * Everything chosen here is already filled in when the booking (drip, date, details, payment) opens.
 */
export function IvStart({ price }: { price: number }) {
  const { t, es } = useT();
  const [zone, setZone] = useState<ZoneId | "">("");
  const [place, setPlace] = useState<PlaceId | "">("");
  const [people, setPeople] = useState(1);
  const pick = (n: { zone?: ZoneId; place?: PlaceId; people?: number }) => {
    const s = { zone: n.zone ?? zone, place: n.place ?? place, people: n.people ?? people };
    setZone(s.zone); setPlace(s.place); setPeople(s.people);
    saveIvStart(s);
  };
  const group = people >= IV_GROUP.min;

  // Link from the group guide (/iv-therapy#group-iv): opens on a group of 3
  useEffect(() => {
    const on = () => { if (location.hash === "#group-iv") setPeople((n) => Math.max(n, IV_GROUP.min)); };
    const id = setTimeout(on, 0);
    window.addEventListener("hashchange", on);
    return () => { clearTimeout(id); window.removeEventListener("hashchange", on); };
  }, []);

  return (
    <section id="book" className="scroll-mt-20 rounded-2xl border border-line bg-white p-5 shadow-sm" aria-labelledby="iv-start">
      <span id="group-iv" className="block scroll-mt-24" />
      <h2 id="iv-start" className="text-lg font-bold">{t("Where should the nurse go?")}</h2>
      <fieldset className="mt-4">
        <legend className={legend}>{t("Area")}</legend>
        <div className="grid grid-cols-3 gap-2">{ZONES.map((z) => <button key={z.id} type="button" aria-pressed={zone === z.id} onClick={() => pick({ zone: z.id })} className={chip(zone === z.id)}>{t(z.label)}</button>)}</div>
      </fieldset>
      <fieldset className="mt-4">
        <legend className={legend}>{t("Place")}</legend>
        <div className="grid grid-cols-3 gap-2">{PLACES.map((p) => <button key={p.id} type="button" aria-pressed={place === p.id} onClick={() => pick({ place: p.id })} className={chip(place === p.id)}>{t(p.label)}</button>)}</div>
      </fieldset>
      <fieldset className="mt-4">
        <legend className={legend}>{t("People")}</legend>
        <PeoplePicker people={people} onChange={(n) => pick({ people: n })} />
      </fieldset>
      <div className="mt-4">
        {group ? <GroupQuote people={people} /> : (
          <div className="rounded-xl bg-surface p-4 text-sm" aria-live="polite">
            <div className="flex justify-between text-base"><span className="font-bold">{t("Standard IV")}{people > 1 ? ` × ${people}` : ""}</span><span className="font-bold text-brand">${price * people} USD</span></div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{t("${p} per person, taxes included, paid by card when you book (tip optional). A medical assessment comes first. Then our team confirms the nurse, your time and hotel access on WhatsApp. If we cannot attend you, we refund 100%.", { p: price })}</p>
          </div>
        )}
      </div>
      <div className="mt-4 flex flex-col gap-2">
        {group
          ? <a href={groupWaHref(people, place, zone, es)} target="_blank" rel="noopener" className="btn btn-primary w-full">{t("Request group IV on WhatsApp")}</a>
          : <HashDialog hashId="book-iv" label={t("Choose drip & time")} className="btn btn-primary w-full" ariaLabel={t("Book IV therapy online")} track={{ service: "iv", modality: "mobile" }}>{(close) => <BookingWizard drip="" onClose={close} />}</HashDialog>}
      </div>
    </section>
  );
}
