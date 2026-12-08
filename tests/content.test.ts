import { test } from "node:test";
import assert from "node:assert/strict";
import { allPages } from "@/lib/content";

// Imported WordPress copy is rewritten at load time (deClaim). These guard the owner's content rules on every page.
const pages = allPages();

test("imported pages exist", () => assert.ok(pages.length > 50, String(pages.length)));

test("no 24/7 or 'any hour' care/delivery claims", () => {
  for (const p of pages) assert.doesNotMatch(p.html + p.title + p.description, /\b24\/7\b|around[- ]the[- ]clock|\bat any hour\b/i, p.slug);
});

test("no unsupported medical claims", () => {
  for (const p of pages) assert.doesNotMatch(p.html, /medical director|free 10-minute/i, p.slug);
});

test("no public email addresses (WhatsApp only)", () => {
  for (const p of pages) assert.doesNotMatch(p.html, /mailto:|[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.(com|mx|net|org)\b/, p.slug);
});

test("no delivery fee or threshold other than $99", () => {
  for (const p of pages) {
    for (const m of p.html.matchAll(/free (?:delivery )?(?:on orders )?(?:of|over|from) \$(\d+)/gi)) assert.equal(m[1], "99", p.slug);
  }
});

test("hotel pages: no 2 am, promised minutes, room-delivery promise, endorsements or keyword lists", async () => {
  const { deliveryAreas } = await import("@/lib/content");
  const hotels = deliveryAreas();
  assert.equal(hotels.length, 28);
  for (const p of hotels) {
    const t = p.html.replace(/<[^>]+>/g, " ") + " " + p.description;
    assert.doesNotMatch(t, /\b2\s?AM\b|after midnight/i, p.slug);
    assert.doesNotMatch(t, /\b\d+\s*(?:[–-]\s*\d+\s*)?minutes\b|record time/i, p.slug);
    assert.doesNotMatch(t, /(?:straight|directly|right) to (?:your )?(?:hotel )?(?:room|suite|casita)|to your (?:room|suite)\b/i, p.slug);
    assert.doesNotMatch(t, /concierges?\b[^.]*\brecommend|pharmacy partner|Keywords:|Playacar|pharmacy-grade IV/i, p.slug);
  }
});

test("every hotel page has an area for city filters and bookings", async () => {
  const { deliveryAreas } = await import("@/lib/content");
  const { hotelZone } = await import("@/lib/hotels");
  for (const p of deliveryAreas()) assert.ok(hotelZone(p.slug), p.slug);
});
