import Link from "next/link";
import { IconStethoscope } from "@/components/Icons";
import { MEDICAL_PRICES } from "@/lib/team";
import { WA, waHref } from "@/lib/whatsapp";

/**
 * Pharmacy → doctor: for the guest who needs a consultation or a prescription before ordering medicine.
 * Hotel visit first (it is booked and paid online), video second, WhatsApp third. No health questions here.
 */
export function DoctorFirst({ title = "Need to see a doctor first?", text = "If you are not sure what you need, or your medicine needs a Mexican prescription, an English-speaking doctor can see you. Afterwards our pharmacy can deliver what the doctor prescribes.", newTab = false, className = "" }: {
  title?: string; text?: string; newTab?: boolean; className?: string;
}) {
  const tab = newTab ? { target: "_blank", rel: "opener" } : {}; // own pages: "opener" lets the new tab keep how the visit started
  return (
    <aside aria-label={title} className={`rounded-2xl border border-teal-200 bg-brand-soft p-5 ${className}`}>
      <div className="flex items-start gap-4">
        <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand sm:flex"><IconStethoscope className="h-5 w-5" /></span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-navy">{title}</p>
          <p className="mt-1 text-sm leading-relaxed text-slate-700">{text}</p>
          <div className="mt-3 grid gap-2 sm:flex sm:flex-wrap">
            <Link href="/hotel-doctor-cabo#book-home-visit" {...tab} className="btn btn-primary justify-center !px-4 !py-2.5 text-sm">Doctor at your hotel · ${MEDICAL_PRICES.hotel}</Link>
            <Link href="/doctor-consultation#book-video" {...tab} className="btn btn-outline justify-center !px-4 !py-2.5 text-sm">Video visit · ${MEDICAL_PRICES.video}</Link>
            <a href={waHref(WA.doctor)} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center justify-center px-2 text-sm font-semibold text-brand underline">Ask on WhatsApp</a>
          </div>
          <p className="mt-2 text-xs text-slate-500">USD, taxes included. By appointment, not for emergencies: call 911.</p>
        </div>
      </div>
    </aside>
  );
}
