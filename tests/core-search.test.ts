// Plan V4 punto 1: /search también busca en el catálogo central; si el sistema central falla, la búsqueda sigue.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { coreSearch, sitePath, CORE_STORE } from "@/lib/coreSearch";

const reply = (status: number, body: unknown) => (async (url: string, init?: RequestInit) => {
  assert.equal(String(url), `${CORE_STORE}/suggest`);
  assert.equal(init?.method, "POST");
  assert.equal(JSON.parse(String(init?.body)).q.length > 0, true);
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}) as unknown as typeof fetch;

test("results become paths on this site", async () => {
  const r = await coreSearch("ibuprofeno", 8, reply(200, { total: 31, items: [
    { name: "Advil 200mg", presentation: "C/24", price: "$6.10 USD", rx: false, url: "https://cmcpharmacycabo.com/tienda/p/abc", image: "https://img.example/a.webp" },
    { name: "Amoxicilina", presentation: null, price: "$9.00 USD", rx: true, url: "https://cmcpharmacycabo.com/tienda/p/def", image: null },
    { name: "Off-site", url: "https://evil.example/tienda/p/x" },
  ] }));
  assert.equal(r?.total, 31);
  assert.deepEqual(r?.items.map((i) => [i.path, i.rx]), [["/tienda/p/abc", false], ["/tienda/p/def", true]]);
});

test("a failure or a short term gives null, never an error", async () => {
  assert.equal(await coreSearch("ibuprofeno", 8, reply(503, { error: "unavailable" })), null);
  assert.equal(await coreSearch("ibuprofeno", 8, (async () => { throw new TypeError("fetch failed"); }) as unknown as typeof fetch), null);
  assert.equal(await coreSearch("a"), null);
});

test("only this site's /tienda addresses are linked", () => {
  assert.equal(sitePath("https://www.cmcpharmacycabo.com/tienda/p/1?l=es"), "/tienda/p/1?l=es");
  assert.equal(sitePath("https://cmcpharmacycabo.com/shop"), null);
  assert.equal(sitePath("not a url"), null);
});

test("/search shows the central catalog and stays noindex", () => {
  const s = readFileSync("app/search/page.tsx", "utf8");
  assert.match(s, /coreSearch\(term\)/);
  assert.match(s, /index: false/);
});
