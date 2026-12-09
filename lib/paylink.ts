// Signed payment links (server only). The team creates one after confirming the doctor, the time or a quote;
// the client opens /pay?t=<token> and pays 100% by card. The token carries no personal or clinical data:
// folio, service id, amount, confirmed date/time and expiry, signed with PAY_LINK_SECRET (HMAC-SHA256).
import crypto from "node:crypto";
import { isPayable, payableAmountOk, type PayableId } from "@/lib/booking";

export type PayLink = { f: string; s: PayableId; a: number; d: string; t: string; e: number };

const b64 = (s: string) => Buffer.from(s).toString("base64url");
const sign = (body: string, secret: string) => crypto.createHmac("sha256", secret).update(body).digest("base64url");

export const FOLIO_RE = /^CMC-[A-Z0-9]{6,12}$/;

export function createPayToken(p: PayLink, secret = process.env.PAY_LINK_SECRET): string | null {
  if (!secret || !valid(p)) return null;
  const body = b64(JSON.stringify(p));
  return `${body}.${sign(body, secret)}`;
}

/** Returns the link if the signature is right; `expired` tells the page to ask the team for a new one. */
export function readPayToken(token: string | null | undefined, secret = process.env.PAY_LINK_SECRET, now = Date.now()):
  { ok: true; link: PayLink } | { ok: false; reason: "invalid" | "expired" | "config" } {
  if (!secret) return { ok: false, reason: "config" };
  const [body, sig] = String(token ?? "").split(".");
  if (!body || !sig) return { ok: false, reason: "invalid" };
  const want = Buffer.from(sign(body, secret)), got = Buffer.from(sig);
  if (want.length !== got.length || !crypto.timingSafeEqual(want, got)) return { ok: false, reason: "invalid" };
  let p: PayLink;
  try { p = JSON.parse(Buffer.from(body, "base64url").toString("utf8")); } catch { return { ok: false, reason: "invalid" }; }
  if (!valid(p)) return { ok: false, reason: "invalid" };
  if (p.e * 1000 < now) return { ok: false, reason: "expired" };
  return { ok: true, link: p };
}

function valid(p: PayLink): boolean {
  return !!p && FOLIO_RE.test(p.f) && isPayable(p.s) && Number.isInteger(p.a) && payableAmountOk(p.s, p.a)
    && /^\d{4}-\d{2}-\d{2}$/.test(p.d) && /^\d{2}:\d{2}$/.test(p.t) && Number.isInteger(p.e);
}
