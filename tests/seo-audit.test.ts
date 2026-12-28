import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const src = (p: string) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("imported pages: no placeholders, retired numbers or claims nobody can back up", async () => {
  const { allPages } = await import("@/lib/content");
  const own = new Set(["about-us-pharmacy-delivery", "returns-and-refunds"]); // rebuilt in app/, the import is not shown
  for (const p of allPages().filter((x) => !own.has(x.slug))) {
    const s = [p.title, p.seoTitle, p.description, p.html].join(" ");
    assert.doesNotMatch(s, /PLACEHOLDER|\[insert |\{email|\{physical|sample page/i, p.slug);
    assert.doesNotMatch(s, /409 ?5065/, p.slug);
    assert.doesNotMatch(s, /CMC[^.<]*(?:within an hour|real-time tracking|delivery app|loyalty program)|\bnamed Maria\b|92% of repeat/i, p.slug);
    assert.doesNotMatch(s, /(?:deliver|order|prescription)[^.!?<>]*(?:within (?:an|one|1) hour|under two hours|real-time)/i, p.slug);
  }
});

test("the articles show only the current line (26 Dec 2026)", async () => {
  const { allPages } = await import("@/lib/content");
  for (const p of allPages()) assert.doesNotMatch(p.html, /226[ .-]?1023|267[ .-]?3177|267[ .-]?1023|409[ .-]?5065/, p.slug);
});

test("about us: no invented reviews, counters, rankings or old hours", () => {
  const s = src("app/about-us-pharmacy-delivery/page.tsx");
  assert.doesNotMatch(s, /testimonials? from|Sarah Mitchell|#1 trusted|10:00 PM|round-the-clock/i);
});

test("care guides: exist, are in the sitemap and listed on the blog; prices come from the catalog; no 24/7 or guarantees", async () => {
  const { CARE_GUIDES } = await import("@/lib/guides");
  const sm = src("app/sitemap.ts");
  assert.ok(src("app/blog/page.tsx").includes("CARE_GUIDES"));
  for (const { href } of CARE_GUIDES) {
    assert.ok(existsSync(new URL(`../app${href}/page.tsx`, import.meta.url)), href);
    assert.ok(sm.includes(`u("${href}")`), href);
  }
  for (const f of ["healthcare-in-los-cabos-guide", "hotel-doctor-vs-video-consultation-cabo", "arrange-healthcare-before-cabo-trip"]) {
    const s = src(`app/${f}/page.tsx`);
    assert.doesNotMatch(s, /\$(59|99|129|139|154|159|189|279)\b|24\/7|guarantee|\bcure|testimonial/i, f);
    assert.match(s, /911/, f);
  }
});

test("contact: each schedule on its own line, and the phone is not called a WhatsApp", () => {
  const s = src("app/contact-us/page.tsx");
  assert.doesNotMatch(s, /Same number as WhatsApp|Clinic & doctor visits/);
  assert.match(s, /start times 9:00 am – 9:00 pm/);
});

test("old delivery pages redirect to the main page of each town and are not listed anywhere", async () => {
  const { MERGED, allPages, fixLinks } = await import("@/lib/content");
  const old = Object.entries(MERGED).filter(([, to]) => /^pharmacy-delivery-(cabo-san-lucas|san-jose-del-cabo-2)$/.test(to));
  assert.equal(old.length, 7);
  const listed = new Set(allPages().map((p) => p.slug));
  for (const [from, to] of old) {
    assert.ok(!listed.has(from), from);
    assert.ok(existsSync(new URL(`../app/${to}/page.tsx`, import.meta.url)), to);
    assert.ok(!MERGED[to], `${to} must not redirect again`);
    assert.match(fixLinks(`<a href="/${from}/">x</a>`), new RegExp(`/${to}"`), from);
  }
});

test("prescriptions: no page or answer says that only antibiotics and controlled medicines need one", async () => {
  const { allPages } = await import("@/lib/content");
  const only = /only for antibiotics|only antibiotics|solo para antibi|most common medications, you do\W/i;
  for (const f of ["app/page.tsx", "app/es/page.tsx", "app/faq/page.tsx", "app/locations/page.tsx", "app/price-list/page.tsx", "app/pharmacy-delivery-cabo-san-lucas/page.tsx", "lib/concierge.ts"])
    assert.doesNotMatch(src(f), only, f);
  for (const p of allPages()) assert.doesNotMatch(p.html.replace(/<[^>]+>/g, ""), only, p.slug);
});
