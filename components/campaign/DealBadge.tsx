"use client";

import { useEffect, useRef } from "react";
import { badgeFor, isEligible } from "@/lib/campaigns";
import { trackOnce } from "@/lib/track";
import { useCampaign } from "@/lib/use-campaign";

/**
 * Discreet "Holiday Deal" label on participating products only (campaign list, OTC). No old or sale price unless
 * the campaign has showSalePrice (real prices + owner authorization). A click on the product counts holiday_deal_click
 * with the campaign id only: never the product.
 */
export function DealBadge({ id, placement = "shop" }: { id: number; placement?: "shop" | "product" }) {
  const c = useCampaign();
  const ref = useRef<HTMLSpanElement>(null);
  const on = !!c && isEligible(c, id);
  useEffect(() => {
    const card = ref.current?.closest("article");
    if (!on || !c || !card) return;
    const fn = () => trackOnce(`deal-${c.id}-${placement}`, "holiday_deal_click", { campaign: c.id, placement });
    card.addEventListener("click", fn);
    return () => card.removeEventListener("click", fn);
  }, [on, c, placement]);
  if (!on || !c) return null;
  return (
    <span ref={ref} className="pointer-events-none absolute left-2 top-2 z-10 inline-flex items-center gap-1 rounded-full bg-navy-deep px-2.5 py-1 text-[11px] font-bold tracking-wide text-white shadow-sm ring-1 ring-[#d4b26a]/70">
      <svg viewBox="-10 -10 20 20" className="h-2.5 w-2.5" aria-hidden><path d="M0-9C1-2 2-1 9 0 2 1 1 2 0 9-1 2-2 1-9 0-2-1-1-2 0-9Z" fill={c.accentColor} /></svg>
      {badgeFor(c, id)}
    </span>
  );
}
