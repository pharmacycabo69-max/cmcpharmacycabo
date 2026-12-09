import crypto from "node:crypto";
import { isPayable, payableAmountOk, PAYABLE, videoPaymentsEnabled } from "@/lib/booking";
import { createPayToken, FOLIO_RE } from "@/lib/paylink";

/**
 * POST /api/staff/pay-link — the team creates a signed payment link after confirming the time (or approving a quote).
 * Protected by STAFF_KEY (set by the owner in Vercel). Returns { url }. Nothing is stored and nothing is charged here.
 * Amounts must match the price list (fixed services) or the IV-in-clinic list; quotes take the approved amount.
 */
const same = (a: string, b: string) => {
  const x = crypto.createHash("sha256").update(a).digest(), y = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(x, y);
};

export async function POST(req: Request) {
  const staff = process.env.STAFF_KEY;
  if (!staff || !process.env.PAY_LINK_SECRET) return Response.json({ error: "Not configured: set STAFF_KEY and PAY_LINK_SECRET." }, { status: 503 });
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return Response.json({ error: "Bad request" }, { status: 400 }); }
  if (!same(String(b.key ?? ""), staff)) return Response.json({ error: "Wrong staff key" }, { status: 401 });

  const f = String(b.folio ?? "").trim().toUpperCase(), s = String(b.service ?? ""), d = String(b.date ?? ""), t = String(b.time ?? "");
  const a = Math.round(Number(b.amount) * 100);
  const hours = Math.min(Math.max(Number(b.hours) || 24, 1), 168);
  if (!FOLIO_RE.test(f)) return Response.json({ error: "Folio must look like CMC-1A2B3C4D" }, { status: 400 });
  if (!isPayable(s)) return Response.json({ error: "Unknown service" }, { status: 400 });
  if (s === "video" && !videoPaymentsEnabled()) return Response.json({ error: "Video consultations cannot be paid online yet (pending Stripe approval)." }, { status: 400 });
  if (!payableAmountOk(s, a)) {
    const p: { fixedUsd: number; allowedUsd?: readonly number[] } = PAYABLE[s];
    return Response.json({ error: p.fixedUsd ? `This service costs $${p.fixedUsd}` : p.allowedUsd ? `Allowed amounts: $${p.allowedUsd.join(", $")}` : "Amount must be between $1 and $5,000" }, { status: 400 });
  }
  const token = createPayToken({ f, s, a, d, t, e: Math.floor(Date.now() / 1000) + hours * 3600 });
  if (!token) return Response.json({ error: "Check the date (YYYY-MM-DD) and time (HH:MM)" }, { status: 400 });
  return Response.json({ url: `${new URL(req.url).origin}/pay?t=${token}`, expiresInHours: hours });
}
