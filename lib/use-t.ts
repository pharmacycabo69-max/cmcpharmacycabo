"use client";

import { usePathname } from "next/navigation";
import { langOf, tr } from "@/lib/lang";

/** Language of the current page (/es… is Spanish) and its interface texts. */
export function useT() {
  const lang = langOf(usePathname());
  return { lang, es: lang === "es", t: (s: string, v?: Record<string, string | number>) => tr(lang, s, v) };
}
