"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Artwork, type ArtProduct } from "@/components/campaign/Artwork";
import { Coupon } from "@/components/campaign/Coupon";
import { discountLabel } from "@/lib/campaigns";
import { trackOnce } from "@/lib/track";
import { useCampaign } from "@/lib/use-campaign";

/**
 * Premium seasonal banner (lib/campaigns). Nothing renders outside the campaign window, so the page keeps its normal
 * look with no empty space. Placed below the first screen; desktop is a horizontal composition, phones get the
 * artwork as a short strip above the copy and a full-width coupon.
 */
export function SeasonalBanner({ placement, art, className = "" }: { placement: "home" | "pharmacy" | "shop"; art: Record<string, ArtProduct[]>; className?: string }) {
  const c = useCampaign();
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!c || !box.current) return;
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { trackOnce(`sb-view-${c.id}-${placement}`, "seasonal_banner_view", { campaign: c.id, placement }); io.disconnect(); }
    }, { threshold: 0.5 });
    io.observe(box.current);
    return () => io.disconnect();
  }, [c, placement]);
  if (!c) return null;
  const terms = `terms-${c.id}-${placement}`;
  const products = art[c.id] ?? [];
  return (
    <section ref={box} aria-labelledby={`h-${terms}`} className={`relative overflow-hidden rounded-[26px] text-white ring-1 ring-[#d4b26a]/40 ${className}`}
      style={{ background: `linear-gradient(118deg, ${c.backgroundColor} 0%, #173b50 58%, #1d4a63 100%)` }}>
      <div className="band-dark pointer-events-none absolute inset-0 !bg-transparent opacity-60" aria-hidden />
      <div className="relative grid md:grid-cols-[1.05fr_1fr]">
        <div className="md:order-2">
          {/* Campaign photography when provided (WebP/AVIF in /public/campaigns), otherwise the vector artwork */}
          <div className="relative md:hidden">{c.mobileImage ? <div className="relative aspect-[16/9]"><Image src={c.mobileImage} alt="" fill sizes="100vw" className="object-cover" /></div> : <Artwork products={products} discount={discountLabel(c)} compact />}</div>
          <div className="relative hidden h-full md:block">{c.desktopImage ? <Image src={c.desktopImage} alt="" fill sizes="(min-width: 1152px) 560px, 50vw" className="object-cover" /> : <Artwork products={products} discount={discountLabel(c)} />}</div>
        </div>
        <div className="px-5 pb-6 pt-1 sm:px-8 md:order-1 md:py-9 md:pl-10 md:pr-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: c.accentColor }}>{c.campaignName} · CMC Pharmacy</p>
          <h2 id={`h-${terms}`} className="mt-2 font-display text-[clamp(1.6rem,1.2rem+1.8vw,2.6rem)] font-extrabold leading-[1.05] tracking-tight">{c.headline}</h2>
          <p className="mt-2 font-display text-[15px] font-bold tracking-wide sm:text-base" style={{ color: c.accentColor }}>{c.slogan}</p>
          <p className="mt-1.5 max-w-md text-[15px] leading-relaxed text-white/80">{c.description} <b className="text-white">{discountLabel(c)} select OTC products.</b></p>
          <Coupon c={c} placement={placement} termsId={terms} className="mt-5 max-w-[30rem]" />
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link href={c.ctaUrl} onClick={() => trackOnce(`sb-click-${c.id}-${placement}`, "seasonal_banner_click", { campaign: c.id, placement })}
              className="btn min-h-12 !px-6 font-bold text-navy-deep shadow-lg shadow-black/25 transition hover:brightness-105" style={{ background: c.accentColor }}>
              {c.ctaText}<span aria-hidden>→</span>
            </Link>
            <span className="text-[13px] text-white/75">A pharmacist confirms the total before you pay.</span>
          </div>
          <details id={terms} className="group mt-4 max-w-xl text-[12.5px] text-white/75">
            <summary className="inline-flex min-h-9 cursor-pointer items-center gap-1 font-semibold text-white/90 underline underline-offset-2">Terms &amp; conditions<span aria-hidden className="transition group-open:rotate-180">⌄</span></summary>
            <ul className="mt-2 list-disc space-y-1 pl-5 leading-relaxed">{c.termsAndConditions.map((t) => <li key={t}>{t}</li>)}</ul>
          </details>
        </div>
      </div>
    </section>
  );
}
