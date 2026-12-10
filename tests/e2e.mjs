// Browser checks against a running site: node tests/e2e.mjs [baseUrl]  (default http://localhost:3000)
// Needs Playwright (pre-installed in cloud sessions). Read-only: never submits a booking or opens Stripe.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const BASE = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const PAGES = ["/", "/iv-therapy", "/iv-therapy/jet-lag-recovery", "/iv-therapy/athletic-performance", "/iv-therapy/beauty-glow", "/hotel-doctor-cabo", "/es/sueros-a-domicilio", "/es/medico-a-domicilio", "/es/consulta-medica", "/faq", "/doctor-consultation", "/delivery-areas", "/shop", "/contact-us"];
let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 360, height: 780 } });
const errors = []; p.on("pageerror", (e) => errors.push(e.message));
for (const path of PAGES) {
  const r = await p.goto(BASE + path, { waitUntil: "domcontentloaded" });
  ok(r && r.status() === 200, `${path} 200`);
  const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(over <= 1, `${path} no horizontal overflow at 360px (${over}px)`);
  ok((await p.locator("h1").count()) === 1, `${path} one h1`);
  ok(await p.evaluate(() => !!document.querySelector('link[rel="canonical"]')), `${path} canonical`);
}
await p.goto(BASE + "/iv-therapy", { waitUntil: "networkidle" });
const cards = () => p.locator("#drips li.flex").count();
const all = await cards();
ok(all >= 8, `IV menu shows ${all} drips`);
await p.getByRole("button", { name: "Contains glutathione" }).click();
ok((await cards()) === 3, "filter 'Contains glutathione' leaves 3 drips");
await p.locator("#drips").getByRole("button", { name: "Browse all IVs" }).first().click();
ok((await cards()) === all, "all drips again");
const boxes = p.locator('#drips input[type="checkbox"]');
await boxes.nth(0).check(); await boxes.nth(1).check();
ok((await p.locator("#drips table tbody tr").count()) >= 3, "compare table with 2 drips");
await boxes.nth(2).check(); await boxes.nth(3).click();
ok(await p.getByText("You can compare up to 3 drips.").isVisible(), "4th pick refused");
ok(errors.length === 0, "no page errors " + errors.join(" | "));
await b.close();
console.log(fail ? `${fail} failed` : "all passed"); process.exit(fail ? 1 : 0);
