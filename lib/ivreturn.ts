import { IV_SLUGS } from "@/lib/ivslugs";
import { ES_IV, type Lang } from "@/lib/lang";

/** Where an IV booking goes back after an error or a cancelled payment: only our own IV pages, at the booking that was open. */
export function ivReturn(from: unknown, open: unknown, dripId: string | undefined, lang: Lang): { page: string; hash: string } {
  const m = /^(\/iv-therapy|\/es\/sueros-a-domicilio)(?:\/([a-z-]{1,40}))?$/.exec(String(from ?? ""));
  const page = m && (!m[2] || (IV_SLUGS as readonly string[]).includes(m[2])) ? m[0] : lang === "es" ? ES_IV : "/iv-therapy";
  const o = String(open ?? "");
  const hash = /^book-[a-z-]{1,40}$/.test(o) ? `#${o}` : dripId ? `#book-${dripId}` : "#drips";
  return { page, hash };
}

/** Cancel address given to Stripe: generic, so Stripe never sees which drip it was. components/BookingError.tsx resumes the booking. */
export const ivCancelUrl = (origin: string, lang: Lang) => `${origin}${lang === "es" ? ES_IV : "/iv-therapy"}?cancelled=1#resume`;
