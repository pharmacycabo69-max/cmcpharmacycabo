"use client";

import { useEffect, useState, type ReactNode } from "react";
import { IconChat } from "@/components/Icons";

/**
 * Phones: the one bottom bar of a sales page. It shows up only while the page's own button is off screen, so it never
 * covers it. `hideFor`: selector of the buttons (or sections) that make the bar unnecessary while they are in view.
 * `onlyIn`: selector of the only section where the bar makes sense. The footer already leaves room for it, and the
 * booking window opens on top of it, so it never meets the keyboard or the total.
 */
export function StickyBar({ hideFor, onlyIn, wa, waLabel, children }: { hideFor: string; onlyIn?: string; wa?: string; waLabel?: string; children: ReactNode }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const seen = new Map<Element, boolean>();
    const own = [...document.querySelectorAll(hideFor)], zone = onlyIn ? document.querySelector(onlyIn) : null;
    if (!own.length) return;
    const io = new IntersectionObserver((list) => {
      list.forEach((e) => seen.set(e.target, e.isIntersecting));
      setShow(!own.some((x) => seen.get(x)) && (!zone || !!seen.get(zone)));
    }, { rootMargin: "-64px 0px 0px 0px" }); // 64px: the fixed header
    [...own, ...(zone ? [zone] : [])].forEach((x) => io.observe(x));
    return () => io.disconnect();
  }, [hideFor, onlyIn]);
  if (!show) return null;
  return (
    <div data-sticky-bar className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_20px_-12px_rgb(18_62_85/.35)] backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-lg items-center gap-2.5 px-4 py-2.5">
        {children}
        {wa && <a href={wa} target="_blank" rel="noopener" aria-label={waLabel} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-line text-[#0f7a43]"><IconChat className="h-6 w-6" /></a>}
      </div>
    </div>
  );
}
