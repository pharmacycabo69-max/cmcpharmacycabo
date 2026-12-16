"use client";

import { PHARMACY_PROMO } from "@/lib/promo";
import { usePromo } from "@/lib/use-promo";
import { useCampaign } from "@/lib/use-campaign";

/**
 * "10% off pharmacy this month" (lib/promo). Rendered only in the browser while the promotion runs, so cached
 * pages never show it after Dec 31 and search snippets never index a finished offer.
 */
export function PromoBanner({ es = false, className = "" }: { es?: boolean; className?: string }) {
  const on = usePromo();
  const campaign = useCampaign();
  // English pages: the seasonal banner presents the offer; Spanish pages keep this banner (the campaign is in English)
  if (!on || (campaign && !es)) return null;
  return (
    <p className={`flex items-center gap-3 rounded-[14px] bg-navy px-4 py-3 text-sm text-white ${className}`}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand font-display text-base font-extrabold">{PHARMACY_PROMO.pct}%</span>
      <span className="leading-snug">
        <b className="block text-[15px]">{es ? `${PHARMACY_PROMO.pct}% de descuento en farmacia este mes` : `${PHARMACY_PROMO.pct}% off pharmacy orders this month`}</b>
        <span className="text-white/80">{es ? "Hasta el 31 de diciembre. Se aplica al total que te confirma el farmacéutico." : "Until December 31. Applied to the total the pharmacist confirms with you."}</span>
      </span>
    </p>
  );
}
