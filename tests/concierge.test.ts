import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { actions, faq, intentFromPath, message, placeMessage, route } from "@/lib/concierge";
import { IV_GROUP } from "@/lib/ivtherapy";
import { MEDICAL_PRICES } from "@/lib/team";

const src = (p: string) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const ALL = ["start", "pharm", "photo", "doctor", "video", "iv", "group", "hotel", "insurance", "lab", "medical", "emergency", "help"] as const;

test("concierge: medical and emergency questions never get a recommendation", () => {
  for (const q of ["what dose of ibuprofen", "dolor de cabeza", "fever since yesterday", "is it safe while pregnant"]) assert.equal(route(q).intent, "medical", q);
  for (const q of ["chest pain", "emergencia"]) assert.equal(route(q).intent, "emergency", q);
  assert.deepEqual(actions("emergency", "en").map((a) => a.href), ["tel:911"]);
  assert.match(message("medical", "en"), /physician/);
});

test("concierge: group IV uses the configured price and clamps the people count", () => {
  const r = route("IV for a group of 5 friends");
  assert.equal(r.intent, "group");
  assert.equal(r.people, 5);
  assert.ok(message("group", "en", 5).includes(`$${(5 * IV_GROUP.perPerson).toLocaleString("en-US")}`));
  assert.ok(route("group of 19").people <= IV_GROUP.max);
  assert.notEqual(route("no encuentro nada").intent, "iv"); // "nada" is not NAD+
});

test("concierge: prices come from the site configuration", () => {
  assert.ok(message("video", "en").includes(`$${MEDICAL_PRICES.video}`));
  assert.ok(actions("doctor", "es").some((a) => a.label.includes(`$${MEDICAL_PRICES.hotel}`)));
});

test("concierge: typed text never reaches a link, storage or analytics", () => {
  for (const l of ["en", "es"] as const)
    for (const i of ALL)
      for (const a of actions(i, l)) assert.ok(!/zz-secret/.test(a.href), a.href);
  const ui = src("components/Concierge.tsx") + src("lib/concierge.ts");
  assert.doesNotMatch(ui, /track\(|gtag|localStorage|fetch\(/);
  assert.equal(faq("en").length, faq("es").length);
});

test("concierge: page context picks the right starting intent", () => {
  assert.equal(intentFromPath("/group-iv-therapy-villa-cabo"), "group");
  assert.equal(intentFromPath("/iv-therapy/hydration-boost"), "iv");
  assert.equal(intentFromPath("/hotel-doctor-cabo"), "doctor");
  assert.equal(intentFromPath("/shop"), "pharm");
  assert.equal(intentFromPath("/locations"), "start");
});

test("design B V3: home keeps H1 and request flow; locations keep GBP names, no near-me", () => {
  const home = src("app/page.tsx");
  assert.match(home, /Pharmacy delivery to your hotel in Cabo San Lucas<\/h1>/);
  assert.ok(home.includes("<BookAnything videoPay={videoPaymentsEnabled()}"));
  // the engine's pharmacy step sends only what the client typed, to our WhatsApp, and never charges
  const engine = src("components/BookAnything.tsx");
  assert.match(engine, /SITE\.whatsapp/);
  assert.doesNotMatch(engine, /fetch\(|localStorage|track\("/);
  assert.match(home, /BookDoctorButton service="home-visit"/);
  assert.match(home, /BookDripButton/);
  assert.match(src("lib/locations.ts"), /locationSeoTitle = \(l: Location\) =>\s*`\$\{l\.gbpName\}/);
  assert.doesNotMatch(src("app/locations/page.tsx"), /title: \{ absolute: "[^"]*near me|<h1[^>]*>[^<]*near me/i);
});

test("concierge: product questions open our catalog search; medical ones never do", () => {
  assert.deepEqual([route("do you have pedialyte?").intent, route("do you have pedialyte?").term], ["search", "pedialyte"]);
  assert.equal(route("sunscreen").term, "sunscreen");
  assert.equal(route("ibuprofen dose").term, "");
  assert.equal(route("hello").intent, "start");
  assert.equal(route("no encuentro nada").term, "");
  assert.equal(route("are you open now").intent, "hours");
  assert.equal(route("do I need a prescription for amoxicillin").intent, "rx");
  assert.equal(route("how do I pay").intent, "book");
  const search = actions("search", "en", "pedialyte")[0];
  assert.equal(search.href, "/search?q=pedialyte");
  assert.ok(actions("book", "es").some((a) => a.href === "/es#book"));
});

test("concierge: service, place, people and time are read separately (V2)", () => {
  // Delivery at 5 pm is a pharmacy request with a preferred time, not a group of 5
  const d = route("delivery at 5 pm");
  assert.notEqual(d.intent, "group");
  assert.equal(d.time, "5 pm");
  assert.equal(route("entrega a las 17:00").time, "17:00");
  // Doctor in La Paz: a doctor request outside the area, never a pharmacy order or a booking
  const lp = route("Doctor in La Paz");
  assert.equal(lp.intent, "place");
  assert.equal(lp.service, "doctor");
  assert.match(placeMessage(lp.found!, "en", lp.service), /doctor visit there needs our team to confirm/i);
  const a = actions(lp.intent, "en", "", lp.found, lp.service);
  assert.deepEqual(a.map((x) => x.key), ["ask", "edit"]);
  assert.ok(!a.some((x) => x.href === "/shop" || x.href.includes("#book")));
  // A hotel for a wedding is not an IV or a group
  for (const q of ["hotel for a wedding", "we are in Cabo for a wedding, which hotel do you deliver to"]) {
    const r = route(q);
    assert.notEqual(r.intent, "group", q);
    assert.notEqual(r.intent, "iv", q);
  }
  // Groups still work when IVs are asked for
  assert.equal(route("IVs for our wedding party of 8").intent, "group");
  assert.equal(route("IVs for our wedding party of 8").people, 8);
  // Doctor at a hotel in the area: the doctor booking goes first
  const nobu = route("doctor at nobu");
  assert.equal(nobu.intent, "place");
  assert.equal(actions(nobu.intent, "en", "", nobu.found, nobu.service)[0].key, "stay-doctor");
  // IV in Todos Santos: confirm first
  const ts = route("IV drip in Todos Santos");
  assert.equal(ts.service, "iv");
  assert.deepEqual(actions(ts.intent, "en", "", ts.found, ts.service).map((x) => x.key), ["ask", "edit"]);
});

test("concierge: emergencies and clinical questions come first; a person is always reachable", () => {
  assert.equal(route("emergency at Plaza Gali").intent, "emergency");
  assert.equal(route("chest pain, need a doctor at nobu").intent, "emergency");
  assert.equal(route("fever discount").intent, "medical");
  assert.equal(route("fever at la paz").found, null);
  for (const i of ["start", "pharm", "doctor", "iv", "group", "hotel", "help", "medical"] as const) assert.ok(actions(i, "en").some((a) => a.key === "human"), i);
  assert.ok(!actions("emergency", "en").some((a) => a.key === "human"));
  assert.equal(actions("emergency", "en")[0].key, "call911");
  // Spanish copy for the human option
  assert.equal(actions("help", "es").find((a) => a.key === "human")?.label, "Hablar con el equipo");
});

test("concierge: VNext examples open the right action", () => {
  assert.equal(route("I need a doctor at my hotel").intent, "doctor");
  for (const q of ["Can I book IV therapy for four people?", "¿Puedo reservar sueros para cuatro personas?"]) {
    assert.equal(route(q).intent, "group", q);
    assert.equal(route(q).people, 4, q);
  }
  assert.equal(route("Do you deliver to my resort?").intent, "hotel");
  for (const q of ["Where is the closest pharmacy?", "¿Dónde está la farmacia más cercana?"]) assert.equal(route(q).intent, "stores", q);
  assert.equal(route("Can I request a video consultation?").intent, "video");
  assert.notEqual(route("doctor near me").intent, "stores");
  assert.notEqual(route("IV once I arrive").intent, "group");
  assert.equal(route("what time do you close").intent, "hours");
});
