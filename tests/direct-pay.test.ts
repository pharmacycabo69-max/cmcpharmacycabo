// Booking → Stripe Checkout → webhook, simulated against the real route handlers (no network, no real Stripe):
// the Stripe client is replaced by a fake that records the session it is asked to create, and fetch records the
// team emails (Resend) and any QuickTurno call.
import { test, mock, before } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";

type Call = { url: string; body: Record<string, unknown> };
const sessions: Record<string, unknown>[] = [];
const calls: Call[] = [];
const WHSEC = "whsec_test_simulation";

before(() => {
  Object.assign(process.env, { RESEND_API_KEY: "re_test", NOTIFY_EMAIL: "team@example.com", STRIPE_WEBHOOK_SECRET: WHSEC });
  for (const k of ["TURNO_WEBHOOK_URL", "WEB_PAYMENT_SECRET", "TURNO_ORG_SLUG", "TURNO_ALLOW_TEST"]) delete process.env[k];
  mock.module("@/lib/stripe", {
    namedExports: {
      getStripe: () => ({
        checkout: { sessions: { create: async (p: Record<string, unknown>) => { sessions.push(p); return { id: "cs_test_1", url: "https://checkout.stripe.com/c/pay/cs_test_1" }; } } },
        paymentIntents: { retrieve: async () => null },
      }),
    },
  });
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    calls.push({ url: String(url), body: JSON.parse(String(init?.body ?? "{}")) });
    return new Response("{}", { status: 200 });
  }) as typeof fetch;
});

const form = (o: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(o)) fd.set(k, v);
  return new Request("https://www.cmcpharmacycabo.com/api/book/request", { method: "POST", body: fd });
};
const base = { date: "2026-12-20", time: "11:00", name: "Test Guest", phone: "+1 555 000 0000", email: "guest@example.com", notes: "", nonce: "simulation-nonce-0001" };

test("hotel visit: email to the team, then Stripe Checkout for $189 with no clinical data", async () => {
  const { POST } = await import("@/app/api/book/request/route");
  sessions.length = 0; calls.length = 0;
  const r = await POST(form({ ...base, service: "home-visit", from: "/hotel-doctor-cabo", zone: "sjd", place: "hotel", loc: "Hotel X, room 101", notes: "sore throat" }));
  assert.equal(r.status, 303);
  assert.equal(r.headers.get("location"), "https://checkout.stripe.com/c/pay/cs_test_1");
  assert.equal(calls.length, 1);
  assert.match(String(calls[0].body.subject), /^CMC booking CMC-[0-9A-F]{8}: home-visit — 2026-12-20 — pending payment$/);
  const s = sessions[0] as { line_items: { price_data: { unit_amount: number } }[]; metadata: Record<string, string>; success_url: string; cancel_url: string };
  assert.equal(s.line_items.length, 1);
  assert.equal(s.line_items[0].price_data.unit_amount, 18900);
  assert.deepEqual(Object.keys(s.metadata).sort(), ["appt", "brand", "direct", "folio", "kind", "service", "service_usd", "tip_usd", "zone"]);
  assert.equal(s.metadata.kind, "doctor");
  assert.equal(s.metadata.direct, "1");
  assert.doesNotMatch(JSON.stringify(s), /sore throat|Hotel X|Test Guest|555/);
  assert.match(s.success_url, /\/book\/paid\?session_id=\{CHECKOUT_SESSION_ID\}$/);
  assert.match(s.cancel_url, /\/hotel-doctor-cabo\?cancelled=1#book-home-visit$/);
});

test("clinic visit $99 and IV in clinic (list price) are paid at booking; video stays a request", async () => {
  const { POST } = await import("@/app/api/book/request/route");
  const { IV_DRIPS, ivPrice } = await import("@/lib/ivtherapy");
  sessions.length = 0;
  await POST(form({ ...base, service: "clinic-visit", from: "/doctor-consultation", nonce: "simulation-nonce-0002" }));
  const d = IV_DRIPS[0];
  await POST(form({ ...base, service: "iv-clinic", drip: d.id, from: "/iv-therapy", nonce: "simulation-nonce-0003" }));
  const amounts = sessions.map((x) => (x as { line_items: { price_data: { unit_amount: number } }[] }).line_items[0].price_data.unit_amount);
  assert.deepEqual(amounts, [9900, ivPrice(d, "clinic") * 100]);
  assert.equal((sessions[1] as { metadata: Record<string, string> }).metadata.kind, "iv");

  sessions.length = 0;
  const v = await POST(form({ ...base, service: "video", from: "/doctor-consultation", nonce: "simulation-nonce-0004" }));
  assert.equal(sessions.length, 0);
  assert.match(String(v.headers.get("location")), /\/book\/received\?f=CMC-[0-9A-F]{8}&s=video$/);
});

test("bad input or a quoted service is never charged at booking", async () => {
  const { POST } = await import("@/app/api/book/request/route");
  sessions.length = 0;
  const bad = await POST(form({ ...base, service: "home-visit", from: "/hotel-doctor-cabo", zone: "sjd", place: "hotel", loc: "" }));
  assert.match(String(bad.headers.get("location")), /error=invalid#book-home-visit$/);
  const odd = await POST(form({ ...base, service: "lab", from: "/doctor-consultation" }));
  assert.match(String(odd.headers.get("location")), /error=invalid/);
  assert.equal(sessions.length, 0);
});

test("webhook: the paid session sends one team email and nothing to QuickTurno while its variables are unset", async () => {
  const { POST } = await import("@/app/api/stripe-webhook/route");
  calls.length = 0;
  const event = { id: "evt_1", type: "checkout.session.completed", data: { object: { id: "cs_test_1", payment_status: "paid", amount_total: 18900, currency: "usd", payment_intent: "pi_1", livemode: false, metadata: { folio: "CMC-ABCD1234", brand: "cmc", kind: "doctor", service: "home-visit", direct: "1", zone: "sjd", appt: "2026-12-20 11:00", service_usd: "189.00", tip_usd: "0.00" } } } };
  const raw = JSON.stringify(event);
  const t = Math.floor(Date.now() / 1000);
  const sig = crypto.createHmac("sha256", WHSEC).update(`${t}.${raw}`).digest("hex");
  const r = await POST(new Request("https://www.cmcpharmacycabo.com/api/stripe-webhook", { method: "POST", body: raw, headers: { "stripe-signature": `t=${t},v1=${sig}` } }));
  assert.equal(r.status, 200);
  assert.equal(calls.length, 1);
  assert.ok(calls[0].url.startsWith("https://api.resend.com/"));
  assert.equal(calls[0].body.subject, "CMC paid CMC-ABCD1234: $189.00 USD");
  assert.match(String(calls[0].body.text), /confirm doctor and exact time/);

  const bad = await POST(new Request("https://www.cmcpharmacycabo.com/api/stripe-webhook", { method: "POST", body: raw, headers: { "stripe-signature": `t=${t},v1=${"0".repeat(64)}` } }));
  assert.equal(bad.status, 400);
});
