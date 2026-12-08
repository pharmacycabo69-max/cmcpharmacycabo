import { test } from "node:test";
import assert from "node:assert/strict";
import { forwardToTurno, turnoAccepts, turnoConfigured, turnoPayload } from "@/lib/turno";
import { isPaid } from "@/lib/stripe-events";

const iv = {
  id: "cs_test_1", payment_intent: "pi_1", amount_total: 18285, currency: "usd", payment_status: "paid", livemode: true,
  customer_details: { name: "Test Guest", phone: null, email: "guest@example.com" },
  metadata: { folio: "CMC-261212-AB12", brand: "cmc", kind: "iv", service: "iv", zone: "sjd", appt: "2026-12-12 11:00", service_usd: "159.00", tip_usd: "23.85" },
};

test("QuickTurno needs URL, secret and CMC's own organization (no default org)", () => {
  const keep = { ...process.env };
  process.env.TURNO_WEBHOOK_URL = "https://turno.example/hook"; process.env.WEB_PAYMENT_SECRET = "s";
  delete process.env.TURNO_ORG_SLUG;
  assert.equal(turnoConfigured(), false);
  process.env.TURNO_ORG_SLUG = "cmc";
  assert.equal(turnoConfigured(), true);
  process.env = keep;
});

test("test-mode payments stay out of the real agenda unless TURNO_ALLOW_TEST=1", () => {
  delete process.env.TURNO_ALLOW_TEST;
  assert.equal(turnoAccepts({ ...iv, livemode: false }), false);
  assert.equal(turnoAccepts(iv), true);
  process.env.TURNO_ALLOW_TEST = "1";
  assert.equal(turnoAccepts({ ...iv, livemode: false }), true);
  delete process.env.TURNO_ALLOW_TEST;
});

test("payload: generic service, slot, zone, amounts split service/tip; nothing clinical", () => {
  const p = turnoPayload(iv, "cmc");
  assert.equal(p.org_slug, "cmc");
  assert.equal(p.source, "cmcpharmacycabo");
  assert.equal(p.payment_ref, "pi_1");
  assert.equal(p.service_name, "Mobile IV therapy (at the client's location)");
  assert.deepEqual([p.booking_date, p.booking_time, p.location], ["2026-12-12", "11:00", "San José del Cabo"]);
  assert.deepEqual([p.paid_amount, p.tip_amount, p.total_amount], [159, 23.85, 182.85]);
  assert.equal(p.notes, "CMC folio CMC-261212-AB12");
  const doc = turnoPayload({ ...iv, metadata: { ...iv.metadata, kind: "doctor", service: "home-visit", tip_usd: "0.00" }, amount_total: 18900 }, "cmc");
  assert.match(doc.service_name, /visit/i);
  assert.equal(doc.paid_amount, 189);
});

test("only paid sessions count as paid", () => {
  assert.equal(isPaid("checkout.session.completed", iv), true);
  assert.equal(isPaid("checkout.session.completed", { ...iv, payment_status: "unpaid" }), false);
  assert.equal(isPaid("checkout.session.async_payment_succeeded", { ...iv, payment_status: "unpaid" }), true);
  assert.equal(isPaid("charge.refunded", iv), false);
});

test("forward: signed header, idempotency key per payment, false when refused", async () => {
  const keep = { ...process.env }, realFetch = globalThis.fetch;
  Object.assign(process.env, { TURNO_WEBHOOK_URL: "https://turno.example/hook", WEB_PAYMENT_SECRET: "sek", TURNO_ORG_SLUG: "cmc" });
  const calls: { url: string; init: RequestInit }[] = [];
  let status = 200;
  globalThis.fetch = (async (url: string, init: RequestInit) => { calls.push({ url, init }); return new Response("", { status }); }) as typeof fetch;
  try {
    assert.equal(await forwardToTurno(iv), true);
    const h = calls[0].init.headers as Record<string, string>;
    assert.equal(h["x-webhook-secret"], "sek");
    assert.equal(h["Idempotency-Key"], "cmc-turno-pi_1");
    assert.equal(JSON.parse(String(calls[0].init.body)).org_slug, "cmc");
    status = 500;
    assert.equal(await forwardToTurno(iv), false);
  } finally { globalThis.fetch = realFetch; process.env = keep; }
});
