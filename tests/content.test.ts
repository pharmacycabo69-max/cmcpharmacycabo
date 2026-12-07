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
