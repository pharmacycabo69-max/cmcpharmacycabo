// English/Spanish pairs of the site. Client-safe.
import { ES_UI } from "@/lib/es-ui";
import { IV_SLUGS } from "@/lib/ivslugs";

export type Lang = "en" | "es";
export const langOf = (path: string | null | undefined): Lang => (path === "/es" || path?.startsWith("/es/") ? "es" : "en");
export const asLang = (v: unknown): Lang => (v === "es" ? "es" : "en");

export const ES_DOCTOR = "/es/medico-a-domicilio";
export const ES_CONSULT = "/es/consulta-medica";
export const ES_IV = "/es/sueros-a-domicilio";

/** Pages that are translations of each other: hreflang, sitemap and the EN/ES switch all read this list. */
export const PAIRS: readonly (readonly [en: string, es: string])[] = [
  ["/", "/es"],
  ["/hotel-doctor-cabo", ES_DOCTOR],
  ["/doctor-consultation", ES_CONSULT],
  ["/iv-therapy", ES_IV],
  ...IV_SLUGS.map((s) => [`/iv-therapy/${s}`, `${ES_IV}/${s}`] as const),
];

/** hreflang block for a page that has a translation (metadata.alternates.languages). */
export function languages(path: string): Record<string, string> | undefined {
  const p = PAIRS.find((x) => x.includes(path));
  return p && { en: p[0], es: p[1], "x-default": p[0] };
}

/** Where the EN/ES switch goes: the same page in the other language, or the closest one. */
export function otherLang(path: string): string {
  if (langOf(path) === "es") return PAIRS.find((p) => p[1] === path)?.[0] ?? "/";
  return PAIRS.find((p) => p[0] === path)?.[1] ?? "/es";
}

/** Interface text: English is the key; anything without a translation stays in English. */
export function tr(lang: Lang, s: string, v: Record<string, string | number> = {}): string {
  let out = lang === "es" ? ES_UI[s] ?? s : s;
  for (const [k, x] of Object.entries(v)) out = out.replaceAll(`{${k}}`, String(x));
  return out;
}
