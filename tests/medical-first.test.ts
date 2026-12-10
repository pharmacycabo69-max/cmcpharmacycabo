import { test, mock, before } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const src = (p: string) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const sessions: Record<string, unknown>[] = [];
const emails: string[] = [];

before(() => {
  Object.assign(process.env, { RESEND_API_KEY: "re_test", NOTIFY_EMAIL: "team@example.com" });
  mock.module("@/lib/stripe", { namedExports: { getStripe: () => ({ checkout: { sessions: { create: async (p: Record<string, unknown>) => { sessions.push(p); return { url: "https://checkout.stripe.com/c/pay/cs_test_1" }; } } } }) } });
  globalThis.fetch = (async (_u: string, init?: RequestInit) => { emails.push(String(JSON.parse(String(init?.body ?? "{}")).text ?? "")); return new Response("{}", { status: 200 }); }) as typeof fetch;
});
const post = (path: string, o: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(o)) fd.set(k, v);
  return new Request(`https://www.cmcpharmacycabo.com${path}`, { method: "POST", body: fd });
};
const guest = { date: "2026-12-20", time: "11:00", name: "Prueba", phone: "+52 624 000 0000", email: "guest@example.com", loc: "Hotel X, 101", notes: "nota privada", zone: "sjd", place: "hotel", src: "organic/google", entry: "pharmacy", lang: "es" };

test("Spanish booking: every interface text has its Spanish", async () => {
  const { ES_UI } = await import("@/lib/es-ui");
  const { DOCTOR_SERVICES, PLACES, ZONES } = await import("@/lib/booking");
  const { NEEDS } = await import("@/lib/ivpages");
  const { VISIT_POLICY } = await import("@/lib/policy");
  const missing = new Set<string>();
  const need = (s: string) => { if (!(s in ES_UI)) missing.add(s); };
  for (const f of ["DoctorWizard", "BookingWizard", "DateTimePicker", "WizardParts", "IvPeople", "IvMenu", "DripBuy", "BookDripButton", "BookDoctorButton", "BookingError"]) {
    const s = src(`components/${f}.tsx`);
    for (const call of s.matchAll(/\bt\(((?:[^()"]|"(?:[^"\\]|\\.)*")*)\)/g))
      for (const m of call[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)) if (!/^(home-visit|video|mobile|clinic|hotel)$/.test(m[1]) && /^[A-Za-z0-9←$¿{]/.test(m[1]) && m[1].length > 1) need(m[1]);
    const titles = s.match(/const titles = \[(.*)\];/)?.[1] ?? "";
    for (const m of titles.matchAll(/"([^"]*)"/g)) if (m[1]) need(m[1]);
    for (const m of s.matchAll(/return "(Please [^"]+)"/g)) need(m[1]);
  }
  for (const k of src("components/WizardParts.tsx").matchAll(/^ {2}\w+: "(.+)",$/gm)) need(k[1]);
  for (const k of src("components/BookingError.tsx").matchAll(/^ {2}\w+: "(.+)",$/gm)) need(k[1]);
  for (const x of [...ZONES, ...PLACES]) need(x.label);
  for (const x of Object.values(DOCTOR_SERVICES)) need(x.short);
  for (const x of NEEDS) need(x.label);
  need(VISIT_POLICY);
  need("Please tell us the hotel and room number."); need("Please tell us the address.");
  assert.deepEqual([...missing], []);
});

test("English/Spanish pairs: pages exist, point at each other and are in the sitemap", async () => {
  const { PAIRS, languages, otherLang } = await import("@/lib/lang");
  for (const [en, es] of PAIRS) {
    const file = es.startsWith("/es/sueros-a-domicilio/") ? "/es/sueros-a-domicilio/[drip]" : es; // one template for every drip page
    assert.ok(existsSync(new URL(`../app${file}/page.tsx`, import.meta.url)), es);
    assert.deepEqual(languages(en), { en, es, "x-default": en });
    assert.deepEqual(languages(es), languages(en));
    assert.equal(otherLang(en), es);
    assert.equal(otherLang(es), en);
  }
  assert.equal(otherLang("/shop"), "/es");
  const sm = src("app/sitemap.ts");
  assert.ok(sm.includes("u(ES_DOCTOR)") && sm.includes("u(ES_IV)") && sm.includes("u(ES_CONSULT)") && sm.includes("dripHref(p.id, true)"));
  for (const f of ["app/hotel-doctor-cabo", "app/iv-therapy"]) assert.match(src(`${f}/page.tsx`), /languages: languages\("/, f);
});

test("medical pages: no arrival times, cures, guarantees, 24/7 service or hotel affiliation", () => {
  for (const f of ["app/es/medico-a-domicilio", "app/es/sueros-a-domicilio", "app/es/consulta-medica", "app/hotel-doctor-cabo", "app/doctor-consultation", "app/iv-therapy"]) {
    const s = src(`${f}/page.tsx`);
    assert.doesNotMatch(s, /\b\d+\s*(?:minutos|minutes|min\b)|24\/7|garantiza|guarantee|\bcura\b|\bcures?\b|atención inmediata|immediate (?:visit|service)|hotel(?:es)? (?:aliad|asociad)|partner hotel|★/i, f);
    assert.match(s, /911/, f);
  }
  for (const f of ["app/es/medico-a-domicilio", "app/es/sueros-a-domicilio"]) assert.doesNotMatch(src(`${f}/page.tsx`), /\$(?:59|99|129|139|154|159|189|279)\b/, `${f}: prices come from the catalog`);
});

test("owner prices: hotel doctor $189, Total Wellness IV $189", async () => {
  const { MEDICAL_PRICES } = await import("@/lib/team");
  const { getDrip, ivPrice } = await import("@/lib/ivtherapy");
  const tw = getDrip("myers-cocktail-classic")!;
  assert.equal(MEDICAL_PRICES.hotel, 189);
  assert.match(tw.name, /^Total Wellness IV/);
  assert.equal(ivPrice(tw, "mobile"), 189);
});

test("WhatsApp: confirmed line, message in the visitor's language, nothing private", async () => {
  const { waHref, waTextFor } = await import("@/lib/whatsapp");
  assert.ok(waHref("x").startsWith("https://wa.me/5216242261023?text="));
  assert.equal(waTextFor("/hotel-doctor-cabo"), "Hi! I'd like to check availability for a doctor at my hotel.");
  assert.match(waTextFor("/iv-therapy-at-your-resort-cabo"), /IV therapy/);
  assert.match(waTextFor("/product/loperamide-2-mg"), /^Hi! I need help with a pharmacy delivery in Cabo\.$/, "never the product name");
  assert.match(waTextFor("/es/medico-a-domicilio"), /médico en mi hotel/);
  assert.match(waTextFor("/es/sueros-a-domicilio"), /suero a domicilio/);
});

test("first page label: a kind of page, never the page", async () => {
  const { classifyEntry, cleanEntry } = await import("@/lib/source");
  const want: Record<string, string> = { "/": "home", "/es": "home", "/shop": "pharmacy", "/product/loperamide-2-mg": "pharmacy", "/pharmacy-delivery-to-your-resort-cabo": "pharmacy", "/hotel-doctor-cabo": "doctor", "/es/medico-a-domicilio": "doctor", "/mobile-iv-therapy-cost-los-cabos": "iv", "/es/sueros-a-domicilio": "iv", "/aesthetic-medicine": "other" };
  for (const [p, e] of Object.entries(want)) assert.equal(classifyEntry(p), e, p);
  assert.equal(cleanEntry("/product/x"), "");
});

test("Spanish doctor booking: same price, Spanish checkout and return pages, team told, nothing clinical in Stripe", async () => {
  const { POST } = await import("@/app/api/book/request/route");
  sessions.length = 0; emails.length = 0;
  await POST(post("/api/book/request", { ...guest, service: "home-visit", from: "/es/medico-a-domicilio", nonce: "medical-first-nonce-01" }));
  const s = sessions[0] as { locale: string; line_items: { price_data: { unit_amount: number } }[]; metadata: Record<string, string>; success_url: string; cancel_url: string };
  assert.equal(s.line_items[0].price_data.unit_amount, 18900);
  assert.equal(s.locale, "es-419");
  assert.match(s.success_url, /&lang=es$/);
  assert.match(s.cancel_url, /\/es\/medico-a-domicilio\?cancelled=1#book-home-visit$/);
  assert.deepEqual([s.metadata.lang, s.metadata.entry, s.metadata.src], ["es", "pharmacy", "organic/google"]);
  assert.doesNotMatch(JSON.stringify(s), /nota privada|Hotel X|Prueba|624 000/);
  assert.match(emails[0], /Language: Spanish/);
  assert.match(emails[0], /First page: pharmacy/);
});

test("Spanish IV booking: $189 Total Wellness IV, back to the Spanish page if it fails", async () => {
  const { POST } = await import("@/app/api/iv-therapy/checkout/route");
  sessions.length = 0;
  await POST(post("/api/iv-therapy/checkout", { ...guest, drip: "myers-cocktail-classic", mod: "mobile", tip: "0", people: "1", nonce: "medical-first-nonce-02" }));
  const s = sessions[0] as { line_items: { price_data: { unit_amount: number } }[]; cancel_url: string };
  assert.equal(s.line_items[0].price_data.unit_amount, 18900);
  assert.match(s.cancel_url, /\/es\/sueros-a-domicilio\?cancelled=1#resume$/);
  const bad = await POST(post("/api/iv-therapy/checkout", { ...guest, loc: "", drip: "hydration-boost", mod: "mobile", nonce: "medical-first-nonce-03" }));
  assert.match(String(bad.headers.get("location")), /\/es\/sueros-a-domicilio\?error=invalid#book-hydration-boost$/);
});

test("pharmacy pages lead to the doctor", () => {
  for (const f of ["app/delivery-areas/page.tsx", "components/RequestView.tsx"]) assert.ok(src(f).includes("<DoctorFirst"), f);
  assert.ok(src("components/DoctorFirst.tsx").includes("/hotel-doctor-cabo#book-home-visit"));
});
