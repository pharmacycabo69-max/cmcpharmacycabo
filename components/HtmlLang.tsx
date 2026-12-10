"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** The root layout is shared, so the Spanish home sets its language here (screen readers and browser translation). */
export function HtmlLang() {
  const path = usePathname() ?? "";
  useEffect(() => { document.documentElement.lang = path === "/es" || path.startsWith("/es/") ? "es" : "en"; }, [path]);
  return null;
}
