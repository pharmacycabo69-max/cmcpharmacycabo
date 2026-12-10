"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { langOf, otherLang } from "@/lib/lang";

/** EN/ES switch: the same page in the other language when it exists (lib/lang.ts), otherwise the closest one. */
export function LangToggle({ className = "", long = false }: { className?: string; long?: boolean }) {
  const path = usePathname() ?? "/";
  const es = langOf(path) === "es";
  const href = otherLang(path);
  if (long) return <Link href={href} hrefLang={es ? "en" : "es"} className={className}>{es ? "English" : "Español"}</Link>;
  return (
    <Link href={href} hrefLang={es ? "en" : "es"} aria-label={es ? "English version" : "Versión en español"}
      className={`h-10 items-center rounded-xl px-2.5 text-sm font-semibold text-navy/50 hover:text-navy ${className}`}>
      <span className={es ? "" : "text-navy"}>EN</span><span className="mx-1 text-navy/25">/</span><span className={es ? "text-navy" : ""}>ES</span>
    </Link>
  );
}
