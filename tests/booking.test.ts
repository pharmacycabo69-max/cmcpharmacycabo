import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { readFileSync } from "node:fs";
import { getDrip, ivPrice } from "@/lib/ivtherapy";
import { DOCTOR_SERVICES, PAYABLE, payableAmountOk, payKind } from "@/lib/booking";
import { createPayToken, readPayToken } from "@/lib/paylink";
import { bookingPriceCents, digest, folioFromNonce } from "@/lib/pay";
import { cleanParams } from "@/lib/track";
import { compose, verify } from "@/lib/stripe-events";
import { MEDICAL_PRICES } from "@/lib/team";

const src = (p: string) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const SECRET = "test-secret-not-real";
const link = { f: "CMC-1A2B3C4D", s: "home-visit" as const, a: 18900, d: "2026-12-20", t: "15:00", e: Math.floor(Date.now() / 1000) + 3600 };

test("IV price by modality: mobile = catalog, clinic = owner clinic list", () => {
  const iv = getDrip("hydration-boost")!, myers = getDrip("myers-cocktail-classic")!, nad = getDrip("nad-performance")!;
  assert.deepEqual([ivPrice(iv, "mobile"), ivPrice(myers, "mobile"), ivPrice(nad, "mobile")], [159, 189, 279]);
  assert.deepEqual([ivPrice(iv, "clinic"), ivPrice(myers, "clinic"), ivPrice(nad, "clinic")], [129, 154, 279]);
  assert.equal(bookingPriceCents({ drip: "hydration-boost", mod: "mobile" }), 15900);
  assert.equal(bookingPriceCents({ drip: "nope", mod: "mobile" }), 0);
});

test("doctor prices come from the approved list", () => {
  assert.equal(DOCTOR_SERVICES["home-visit"].priceUsd, MEDICAL_PRICES.hotel);
  assert.equal(DOCTOR_SERVICES.video.priceUsd, 59);
  assert.equal(DOCTOR_SERVICES["clinic-visit"].priceUsd, 99);
});

test("folio: same nonce → same folio (double tap books once); bad nonce → random", () => {
  const n = "a".repeat(32);
  assert.equal(folioFromNonce(n), folioFromNonce(n));
  assert.match(folioFromNonce(n), /^CMC-[0-9A-F]{8}$/);
  assert.notEqual(folioFromNonce("b".repeat(32)), folioFromNonce(n));
  assert.notEqual(folioFromNonce("x"), folioFromNonce("x"));
  assert.equal(digest(1, "a"), digest(1, "a"));
  assert.notEqual(digest(1, "a"), digest(1, "b"));
});

test("payable amounts: fixed services exact, IV clinic list only, quotes bounded", () => {
  assert.ok(payableAmountOk("home-visit", 18900));
  assert.ok(!payableAmountOk("home-visit", 100));
  assert.ok(payableAmountOk("iv-clinic", 12900) && payableAmountOk("iv-clinic", 15400) && !payableAmountOk("iv-clinic", 15900));
  assert.ok(payableAmountOk("lab", 4550) && !payableAmountOk("lab", 50) && !payableAmountOk("lab", 600000));
  assert.equal(payKind("lab"), "quote");
  assert.equal(payKind("iv-clinic"), "iv");
  assert.equal(payKind("video"), "doctor");
  assert.ok(Object.keys(PAYABLE).every((k) => !/name|phone|diagnos/i.test(k)));
});

test("pay link: signed, tamper-proof, expires, validates price", () => {
  const t = createPayToken(link, SECRET)!;
  assert.ok(t);
  const r = readPayToken(t, SECRET);
  assert.ok(r.ok && r.link.a === 18900);
  const [body, sig] = t.split(".");
  const forged = Buffer.from(JSON.stringify({ ...link, a: 100 })).toString("base64url");
  assert.deepEqual(readPayToken(`${forged}.${sig}`, SECRET), { ok: false, reason: "invalid" });
  assert.deepEqual(readPayToken(`${body}.${sig}`, "other"), { ok: false, reason: "invalid" });
  assert.deepEqual(readPayToken(t, SECRET, Date.now() + 2 * 3600 * 1000), { ok: false, reason: "expired" });
  assert.deepEqual(readPayToken(t, undefined), { ok: false, reason: "config" });
  assert.equal(createPayToken({ ...link, a: 5000 }, SECRET), null, "home visit must be $189");
  assert.equal(createPayToken({ ...link, f: "nope" }, SECRET), null);
  assert.equal(createPayToken(link, ""), null);
});

test("analytics: only allow-listed generic parameters leave the browser", () => {
  const p = cleanParams({ service: "home-visit", zone: "sjd", value: 189, transaction_id: "CMC-1A2B3C4D", name: "Jane", phone: "555", drip: "nad-performance", notes: "fever" });
  assert.deepEqual(p, { service: "home-visit", zone: "sjd", value: 189, currency: "USD", transaction_id: "CMC-1A2B3C4D" });
  assert.deepEqual(cleanParams({ service: "ibuprofen 400mg", zone: "Hotel Riu room 12" }), {});
});

test("webhook: signature check, CMC only, one key per paid session", () => {
  const raw = JSON.stringify({ id: "evt_1" });
  const t = Math.floor(Date.now() / 1000);
  const sig = crypto.createHmac("sha256", "whsec_x").update(`${t}.${raw}`).digest("hex");
  assert.ok(verify(raw, `t=${t},v1=${sig}`, "whsec_x"));
  assert.ok(!verify(raw, `t=${t},v1=${sig}`, "whsec_y"));
  assert.ok(!verify(raw, `t=${t - 1000},v1=${sig}`, "whsec_x"));
  const s = { id: "cs_test_1", metadata: { brand: "cmc", folio: "CMC-1A2B3C4D", kind: "doctor", service: "home-visit", service_usd: "189.00" }, amount_total: 18900, payment_status: "paid" };
  const a = compose("checkout.session.completed", s)!, b = compose("checkout.session.async_payment_succeeded", s)!;
  assert.equal(a.key, b.key, "completed + async succeeded for one session = one email");
  assert.match(a.text, /payment received/);
  assert.equal(compose("checkout.session.completed", { ...s, metadata: { brand: "rmc" } }), null);
  assert.equal(compose("checkout.session.completed", { ...s, payment_status: "unpaid" }), null);
});

test("no health data in any Stripe metadata; video payments gated; pharmacy cart never opens a medical checkout", () => {
  for (const f of ["app/api/pay/checkout/route.ts", "app/api/iv-therapy/checkout/route.ts"]) {
    const r = src(f);
    for (const m of r.match(/metadata: \{[^\n]*/g) ?? []) assert.doesNotMatch(m, /name|phone|email|notes|drip|loc\b|symptom/i, `${f}: ${m}`);
  }
  assert.match(src("app/api/pay/checkout/route.ts"), /l\.s === "video" && !videoPaymentsEnabled\(\)/);
  assert.match(src("app/api/staff/pay-link/route.ts"), /s === "video" && !videoPaymentsEnabled\(\)/);
  for (const f of ["components/RequestView.tsx", "lib/request.ts"]) assert.doesNotMatch(src(f), /checkout|stripe|\/pay\b/i, f);
});

test("private pages are noindex and disallowed", () => {
  for (const f of ["app/pay/page.tsx", "app/pay/success/page.tsx", "app/book/received/page.tsx", "app/staff/pay-link/page.tsx"])
    assert.match(src(f), /robots: \{ index: false/, f);
  assert.match(src("app/robots.ts"), /"\/staff\/".*"\/pay\?".*"\/book\/"/);
});

test("catalog search: accents, presentation and EN/ES equivalents widen results without inventing products", async () => {
  const { search, products } = await import("@/lib/products");
  const { fold } = await import("@/lib/search-terms");
  assert.equal(fold("Ibuprofeno 400 MG Cápsulas"), "ibuprofeno 400mg capsulas");
  const a = search({ q: "acetaminophen" }).total, b = search({ q: "paracetamol" }).total;
  assert.equal(a, b, "acetaminophen and paracetamol find the same products");
  assert.ok(a > 0 && a <= products.length);
  assert.equal(search({ q: "ibuprofeno 400mg" }).total, search({ q: "ibuprofeno 400 mg" }).total);
  assert.equal(search({ q: "zzzz-no-such-medicine" }).total, 0);
});
