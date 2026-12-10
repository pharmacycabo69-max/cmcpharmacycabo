import { test, mock, before } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";

// The real route handlers against a fake Stripe (records sessions, keeps PaymentIntent metadata) and a fake network.
const sessions: Record<string, unknown>[] = [];
const turno: string[] = [];
const emails: Record<string, string>[] = [];
const pi: Record<string, Record<string, string>> = {};
const WHSEC = "whsec_test_simulation";
const VARS = { RESEND_API_KEY: "re_test", NOTIFY_EMAIL: "team@example.com", STRIPE_WEBHOOK_SECRET: WHSEC, TURNO_WEBHOOK_URL: "https://turno.test/hook", WEB_PAYMENT_SECRET: "x", TURNO_ORG_SLUG: "cmc", TURNO_ALLOW_TEST: "1" };

before(() => {
  Object.assign(process.env, VARS);
  mock.module("@/lib/stripe", {
    namedExports: {
      getStripe: () => ({
        checkout: { sessions: { create: async (p: Record<string, unknown>) => { sessions.push(p); return { url: "https://checkout.stripe.com/c/pay/cs_test_1" }; } } },
        paymentIntents: {
          retrieve: async (id: string) => ({ metadata: pi[id] ?? {} }),
          update: async (id: string, o: { metadata: Record<string, string> }) => { pi[id] = { ...pi[id], ...o.metadata }; },
        },
      }),
    },
  });
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body ?? "{}"));
    if (String(url).startsWith("https://turno.test")) turno.push(body.folio); else emails.push(body);
    return new Response("{}", { status: 200 });
  }) as typeof fetch;
});
const post = (path: string, o: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(o)) fd.set(k, v);
  return new Request(`https://www.cmcpharmacycabo.com${path}`, { method: "POST", body: fd });
};
const guest = { mod: "mobile", zone: "sjd", place: "hotel", date: "2026-12-20", time: "11:00", name: "Test Guest", phone: "+1 555 000 0000", email: "guest@example.com", loc: "Hotel X, 101", notes: "", tip: "0" };
type S = { line_items: { quantity: number; price_data: { unit_amount: number; product_data: { name: string } } }[]; metadata: Record<string, string>; cancel_url: string };

test("drip pages: one per active drip, in both languages, paired and unique", async () => {
  const { IV_PAGES, NEEDS, hasGlutathione, dripHref } = await import("@/lib/ivpages");
  const { IV_SLUGS } = await import("@/lib/ivslugs");
  const { IV_DRIPS } = await import("@/lib/ivtherapy");
  const { languages } = await import("@/lib/lang");
  assert.deepEqual(IV_PAGES.map((p) => p.slug), [...IV_SLUGS]);
  assert.deepEqual(IV_PAGES.map((p) => p.id).sort(), IV_DRIPS.map((d) => d.id).sort(), "every drip sold has a page, and only those");
  for (const p of IV_PAGES) assert.deepEqual(languages(dripHref(p.id)), { en: dripHref(p.id), es: dripHref(p.id, true), "x-default": dripHref(p.id) });
  for (const l of ["en", "es"] as const) for (const k of ["title", "desc", "h1"] as const) assert.equal(new Set(IV_PAGES.map((p) => p[l][k])).size, IV_PAGES.length, `${l} ${k}`);
  for (const p of IV_PAGES) for (const l of ["en", "es"] as const) {
    assert.ok(p[l].title.length <= 66, p[l].title); assert.ok(p[l].desc.length <= 160, `${p[l].desc.length} ${p[l].desc}`);
    assert.doesNotMatch(JSON.stringify(p[l]), /\bcures?\b|\bcura\b|guarantee|garantiza|\d+ ?min|24\/7|instant|immedia|inmediat|\$\d/i, p.id);
  }
  for (const n of NEEDS) for (const id of n.ids) assert.ok(IV_DRIPS.some((d) => d.id === id), `${n.id}: ${id}`);
  assert.deepEqual([...NEEDS.find((n) => n.id === "glutathione")!.ids].sort(), IV_DRIPS.filter(hasGlutathione).map((d) => d.id).sort());
});

test("catalog: the nine drips by their commercial name, each in a filter's reach, none cut out of the first load", async () => {
  const { IV_DRIPS, IV_DRIPS_ES } = await import("@/lib/ivtherapy");
  const { dripImage } = await import("@/lib/ivphotos");
  const { existsSync, readFileSync } = await import("node:fs");
  const names = ["Hydration Boost", "Jet Lag Recovery", "Hangover Recovery", "Muscle & Athletic Recovery", "B-Complex Energy", "Total Wellness (Myers)", "Beauty Glow", "Detox & Reset", "NAD+"];
  for (const list of [IV_DRIPS, IV_DRIPS_ES]) assert.deepEqual(list.map((d) => d.short).sort(), [...names].sort());
  for (const d of IV_DRIPS) for (const es of [false, true]) {
    const img = dripImage(d, es);
    assert.ok(img.alt && existsSync(new URL("../public" + img.src, import.meta.url)), img.src);
  }
  const wizard = readFileSync(new URL("../components/BookingWizard.tsx", import.meta.url), "utf8");
  assert.ok(wizard.includes("d?.tip ?? 0"), "the tip starts at 0%: the client adds it");
});

test("an ingredient is never charged apart: Beauty Glow is one line at the list price", async () => {
  const { POST } = await import("@/app/api/iv-therapy/checkout/route");
  sessions.length = 0;
  await POST(post("/api/iv-therapy/checkout", { ...guest, drip: "beauty-glow", people: "1", nonce: "catalog-nonce-0000001", from: "/iv-therapy/beauty-glow", open: "book-beauty-glow" }));
  const s = sessions[0] as S;
  assert.deepEqual(s.line_items.map((l) => [l.price_data.unit_amount, l.quantity]), [[15900, 1]]);
  assert.ok(s.cancel_url.endsWith("/iv-therapy?cancelled=1#resume"));
  assert.doesNotMatch(JSON.stringify(s), /glow|glutathione/i, "Stripe never gets the treatment");
});

test("two people, two drips: one booking, each at its price; a bad second drip or a third person is refused", async () => {
  const { POST } = await import("@/app/api/iv-therapy/checkout/route");
  sessions.length = 0; emails.length = 0;
  await POST(post("/api/iv-therapy/checkout", { ...guest, drip: "jet-lag-recovery", drip2: "nad-performance", people: "2", tip: "10", nonce: "catalog-nonce-0000002", lang: "es", from: "/es/sueros-a-domicilio", open: "book-jet-lag-recovery" }));
  const s = sessions[0] as S;
  assert.deepEqual(s.line_items.map((l) => l.price_data.unit_amount * l.quantity), [15900, 27900, 4380]);
  assert.equal(s.metadata.people, "2"); assert.equal(s.metadata.service_usd, "438.00");
  assert.match(emails[0].text, /Jet Lag Recovery \(\$159 USD\) \+ NAD\+ Performance \(\$279 USD\)/);
  assert.ok(s.cancel_url.endsWith("/es/sueros-a-domicilio?cancelled=1#resume"));
  sessions.length = 0;
  for (const bad of [{ drip2: "immune-boost", people: "2" }, { drip2: "nad-performance", people: "1" }, { people: "3" }] as Record<string, string>[]) {
    const r = await POST(post("/api/iv-therapy/checkout", { ...guest, drip: "jet-lag-recovery", nonce: "catalog-nonce-0000003", ...bad }));
    assert.match(String(r.headers.get("location")), /error=invalid/, JSON.stringify(bad));
  }
  assert.equal(sessions.length, 0);
});

test("the return page after checkout is always one of our own IV pages", async () => {
  const { ivReturn } = await import("@/lib/ivreturn");
  assert.deepEqual(ivReturn("https://evil.test/", "x", "hydration-boost", "en"), { page: "/iv-therapy", hash: "#book-hydration-boost" });
  assert.deepEqual(ivReturn("/iv-therapy/nope", "book-<script>", undefined, "es"), { page: "/es/sueros-a-domicilio", hash: "#drips" });
  assert.equal(ivReturn("/es/sueros-a-domicilio/total-wellness-iv", "", "myers-cocktail-classic", "es").page, "/es/sueros-a-domicilio/total-wellness-iv");
});

test("video: a request while its payments are off; $59 paid at booking once they are on", async () => {
  const { POST } = await import("@/app/api/book/request/route");
  const video = { ...guest, service: "video", from: "/es/consulta-medica", lang: "es", zone: "", place: "", loc: "" };
  sessions.length = 0;
  const off = await POST(post("/api/book/request", { ...video, nonce: "catalog-nonce-0000004" }));
  assert.match(String(off.headers.get("location")), /\/book\/received\?/); assert.equal(sessions.length, 0);
  process.env.CMC_PAY_VIDEO = "1";
  try {
    await POST(post("/api/book/request", { ...video, nonce: "catalog-nonce-0000005" }));
    const s = sessions[0] as S;
    assert.equal(s.line_items[0].price_data.unit_amount, 5900);
    assert.equal(s.metadata.service, "video"); assert.equal(s.metadata.lang, "es");
    assert.ok(s.cancel_url.endsWith("/es/consulta-medica?cancelled=1#book-video"));
  } finally { delete process.env.CMC_PAY_VIDEO; }
});

test("the same payment delivered twice by Stripe is filed once in QuickTurno", async () => {
  const { POST } = await import("@/app/api/stripe-webhook/route");
  turno.length = 0;
  const raw = JSON.stringify({ id: "evt_1", type: "checkout.session.completed", data: { object: { id: "cs_test_1", payment_status: "paid", amount_total: 15900, currency: "usd", payment_intent: "pi_once", livemode: false, metadata: { folio: "CMC-ABCD1234", brand: "cmc", kind: "iv", service: "iv", zone: "sjd", appt: "2026-12-20 11:00", service_usd: "159.00", tip_usd: "0.00", people: "1" } } } });
  const t = Math.floor(Date.now() / 1000);
  const sig = crypto.createHmac("sha256", WHSEC).update(`${t}.${raw}`).digest("hex");
  for (let i = 0; i < 3; i++) {
    const r = await POST(new Request("https://www.cmcpharmacycabo.com/api/stripe-webhook", { method: "POST", body: raw, headers: { "stripe-signature": `t=${t},v1=${sig}` } }));
    assert.equal(r.status, 200);
  }
  assert.deepEqual(turno, ["CMC-ABCD1234"]);
});
