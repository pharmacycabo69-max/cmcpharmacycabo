import type { Metadata } from "next";
import { PAYABLE, payKind, videoPaymentsEnabled } from "@/lib/booking";
import { readPayToken } from "@/lib/paylink";
import { dlabel, hlabel } from "@/lib/cabotime";
import { SITE } from "@/lib/site";
import { PayButton } from "@/components/PayButton";

export const metadata: Metadata = { title: "Secure payment", robots: { index: false, follow: false } };

const ERR: Record<string, string> = {
  cancelled: "The payment was not completed, so nothing was charged. You can try again below.",
  stripe: "We couldn’t start the payment. Please try again.",
  config: "Online payment is temporarily unavailable. Please write to us on WhatsApp.",
};

/** Payment page for a confirmed appointment or an approved quote (link created by the team at /staff/pay-link). */
export default async function Pay({ searchParams }: { searchParams: Promise<{ t?: string; cancelled?: string; error?: string }> }) {
  const q = await searchParams;
  const r = readPayToken(q.t);
  const wa = SITE.whatsapp;
  if (!r.ok || (r.link.s === "video" && !videoPaymentsEnabled())) {
    const msg = !r.ok && r.reason === "expired" ? "This payment link has expired." : "This payment link is not valid.";
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-navy">{msg}</h1>
        <p className="mt-4 text-slate-600">Nothing has been charged. Ask our team for a new link on WhatsApp.</p>
        <a href={wa} className="btn btn-wa mt-8">WhatsApp {SITE.whatsappDisplay}</a>
      </div>
    );
  }
  const l = r.link;
  const usd = l.a / 100;
  const quote = payKind(l.s) === "quote";
  const notice = q.cancelled ? ERR.cancelled : q.error ? (ERR[q.error] ?? ERR.stripe) : "";
  return (
    <div className="mx-auto max-w-xl px-4 py-14">
      <p className="eyebrow">CMC Pharmacy Cabo · Secure payment</p>
      <h1 className="mt-1 font-display text-3xl font-bold text-navy">Pay and confirm your {quote ? "service" : "appointment"}</h1>
      {notice && <p role="status" className="mt-6 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{notice}</p>}
      <dl className="card mt-6 p-6 text-sm">
        {([
          ["Folio", l.f],
          ["Service", PAYABLE[l.s].name],
          ["Date", dlabel(l.d)],
          ["Time", `${hlabel(+l.t.slice(0, 2)).replace(":00", `:${l.t.slice(3)}`)} (Los Cabos time)`],
        ] as const).map(([a, b]) => (
          <div key={a} className="flex justify-between gap-4 py-1.5"><dt className="text-slate-500">{a}</dt><dd className="text-right font-semibold">{b}</dd></div>
        ))}
        <div className="mt-2 flex justify-between border-t border-line pt-3 text-base"><dt className="font-bold">Total</dt><dd className="font-bold text-brand">${usd.toFixed(2)} USD</dd></div>
      </dl>
      <form method="post" action="/api/pay/checkout" className="mt-6">
        <input type="hidden" name="t" value={q.t} />
        <PayButton label={`Pay $${usd.toFixed(2)} USD`} service={l.s} value={usd} folio={l.f} />
      </form>
      <h2 className="mt-8 font-semibold text-navy">What happens after you pay</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
        <li>Your {quote ? "service" : "appointment"} for the date and time above is confirmed as soon as the payment is received.</li>
        <li>Stripe emails you the receipt (useful for travel-insurance claims; we do not guarantee reimbursement).</li>
        <li>If we cannot attend you, we refund 100%.</li>
      </ul>
      <p className="mt-6 text-xs text-slate-500">Card payment processed by Stripe. We never see your card number. Not for emergencies — call 911.</p>
      <a href={wa} target="_blank" rel="noopener" className="btn btn-outline mt-6">Questions? WhatsApp</a>
    </div>
  );
}
