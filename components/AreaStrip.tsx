import { IconBuilding } from "@/components/Icons";
import { StayLink } from "@/components/StayLink";
import { hotelZone } from "@/lib/hotels";
import { SITE } from "@/lib/site";

/**
 * Header for the hotel delivery pages. The main button opens the catalog with this hotel remembered as the delivery
 * place (the request form is pre-filled); WhatsApp stays as the secondary way to ask.
 */
export function AreaStrip({ name, slug }: { name: string; slug: string }) {
  const href = `${SITE.whatsapp}?text=${encodeURIComponent(`Hi! I need a pharmacy delivery to ${name} in Cabo.`)}`;
  return (
    <section className="bg-gradient-to-r from-brand-dark via-brand to-teal-500 text-white" aria-label={`Pharmacy delivery to ${name}`}>
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-6 gap-y-4 px-4 py-5">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25"><IconBuilding className="h-5 w-5" /></span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-teal-100">Pharmacy delivery to</p>
            <p className="font-semibold leading-tight">{name}</p>
          </div>
        </div>
        <ul className="flex flex-wrap gap-2 text-xs font-medium">
          {[`8 am – 11:30 pm · every day`, `Free from $${SITE.freeDeliveryFrom}`, "English & Spanish"].map((c) => (
            <li key={c} className="rounded-full bg-white/15 px-3 py-1.5 ring-1 ring-white/25">{c}</li>
          ))}
        </ul>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <StayLink stay={{ name, zone: hotelZone(slug), slug }} href="/shop" className="btn flex-1 !bg-white !py-2.5 text-brand-dark shadow-md shadow-black/20 hover:!bg-teal-50 sm:flex-none">Order pharmacy for this hotel</StayLink>
          <a href={href} target="_blank" rel="noopener" className="btn !bg-[#25d366] !py-2.5 text-[#05301b] hover:!bg-[#2ee170]">WhatsApp</a>
        </div>
      </div>
    </section>
  );
}
