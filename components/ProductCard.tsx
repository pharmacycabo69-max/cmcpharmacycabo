import Link from "next/link";
import { DealBadge } from "@/components/campaign/DealBadge";
import { AddToRequest } from "@/components/AddToRequest";
import { hasPrice, isControlled, isRx, money, type ProductSummary } from "@/lib/products";

/** Dosage form read from the product name, for the tile icon only (never shown as a claim). */
const FORMS: [RegExp, string, string][] = [
  [/\b(tabs?|tablets?|tabletas?|comprimidos?|grageas?)\b/i, "Tablets", "M8 20a12 12 0 1 0 24 0 12 12 0 0 0-24 0ZM12 12l16 16"],
  [/\b(caps?|capsules?|c[aá]psulas?|softgels?)\b/i, "Capsules", "M13 27 27 13a7 7 0 0 1 10 10L23 37a7 7 0 0 1-10-10ZM20 20l10 10"],
  [/\b(gel|cream|crema|ointment|pomada|ung[uü]ento|lotion|loci[oó]n)\b/i, "Topical", "M14 8h12v6l4 4v18a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V18l4-4Z M14 22h12"],
  [/\b(drops?|gotas|solution|soluci[oó]n|eye|ophth|oft[aá]lmic)\b/i, "Drops", "M20 6s10 11 10 18a10 10 0 0 1-20 0C10 17 20 6 20 6Z"],
  [/\b(syrup|jarabe|suspension|suspensi[oó]n|ml)\b/i, "Liquid", "M15 6h10v6l5 6v18a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3V18l5-6Z M10 24h20"],
  [/\b(inj|injection|inyectable|ampul|ampolleta|vial|pen|pluma)\b/i, "Injectable", "M8 32 26 14M22 10l8 8M28 4l8 8M6 34l3 3"],
  [/\b(spray|inhal\w*|aerosol)\b/i, "Spray", "M14 16h12v22H14ZM17 10h6v6h-6ZM28 8h2M30 12h2M28 16h2"],
];

/**
 * Tile for products without a photo yet: our own typographic card (name and strength as listed in our catalog),
 * never a made-up package or label.
 */
export function NoPhoto({ className = "h-full w-full", name }: { className?: string; name?: string }) {
  const form = name ? FORMS.find(([re]) => re.test(name)) : undefined;
  const clean = (name ?? "").replace(/\s*\((generic|gen[eé]rico)[^)]*\)?/i, "").replace(/\s+—\s+/, " · ");
  const strength = clean.match(/\d+(?:[.,]\d+)?\s?(?:(?:mg|mcg|g|ml|ui|iu)\b|%)/i)?.[0];
  const title = strength ? clean.slice(0, clean.indexOf(strength)).replace(/[\s·,-]+$/, "").trim() : clean.split(/\s+/).slice(0, 3).join(" ");
  if (!name) return (
    <div role="img" aria-label="Photo coming soon" className={`flex ${className} flex-col items-center justify-center gap-2 rounded-lg bg-surface text-navy/20`}>
      <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true"><rect x="8" y="8" width="48" height="48" rx="12" fill="currentColor" /><path fill="#fff" d="M28 16h8v12h12v8H36v12h-8V36H16v-8h12z" /></svg>
      <span className="text-[11px] font-medium text-navy/45">Photo coming soon</span>
    </div>
  );
  return (
    <div aria-hidden className={`relative flex ${className} flex-col justify-between overflow-hidden rounded-xl bg-gradient-to-br from-brand-soft via-white to-sand p-3 text-left`}>
      <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-brand">
        <svg viewBox="0 0 40 40" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d={form?.[2] ?? "M8 14 20 8l12 6v14l-12 6-12-6ZM8 14l12 6 12-6M20 20v14"} /></svg>
        {form?.[1] ?? "Pharmacy"}
      </span>
      <span className="line-clamp-3 font-display text-[15px] font-extrabold leading-tight text-navy sm:text-base">{title || clean}</span>
      <span className="flex items-end justify-between gap-2">
        {strength ? <span className="rounded-md bg-navy px-1.5 py-0.5 text-[11px] font-bold text-white">{strength}</span> : <span />}
        <span className="text-[10px] font-medium text-slate-500">Photo on request</span>
      </span>
      <svg viewBox="0 0 64 64" className="absolute -right-4 -top-4 h-20 w-20 text-brand/10" aria-hidden="true"><path fill="currentColor" d="M26 6h12v20h20v12H38v20H26V38H6V26h20z" /></svg>
    </div>
  );
}

/**
 * Product tile. The whole card links to the product (stretched link); "Add" puts it in the pharmacy request.
 * No stock claims: availability is confirmed by a pharmacist after the request (V4 §5).
 * Controlled medicines cannot be added: they need the original special prescription at the counter.
 */
export function ProductCard({ p }: { p: ProductSummary }) {
  const rx = isRx(p);
  return (
    <article className="card card-hover group relative flex flex-col overflow-hidden">
      <div className="relative flex aspect-square items-center justify-center bg-white p-4">
        <DealBadge id={p.id} />
        {p.img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.img} alt="" width={300} height={300} loading="lazy" decoding="async" className="h-full w-full object-contain transition duration-300 group-hover:scale-[1.03]" />
        ) : (
          <NoPhoto name={p.name} />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 border-t border-line p-4">
        {rx && <span className="w-fit rounded-md bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900">℞ Prescription required</span>}
        <h3 className="line-clamp-2 text-sm font-medium leading-snug text-navy">
          <Link href={`/product/${p.slug}`} className="after:absolute after:inset-0 group-hover:text-brand">{p.name}</Link>
        </h3>
        <div className="mt-auto flex items-center justify-between gap-2 pt-1">
          <span className="font-semibold text-navy">{hasPrice(p) ? money(p.price) : <span className="text-sm font-medium text-brand">Price on request</span>}</span>
          {!isControlled(p) && <AddToRequest size="sm" item={{ id: p.id, slug: p.slug, name: p.name, price: p.price, img: p.img, rx }} />}
        </div>
      </div>
    </article>
  );
}
