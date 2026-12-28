// Browser checks against a running site: node tests/e2e.mjs [baseUrl]  (default http://localhost:3000)
// Needs Playwright (pre-installed in cloud sessions). Read-only: never submits a booking or opens Stripe.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const BASE = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const PAGES = ["/", "/iv-therapy", "/iv-therapy/jet-lag-recovery", "/iv-therapy/athletic-performance", "/iv-therapy/beauty-glow", "/hotel-doctor-cabo", "/es/sueros-a-domicilio", "/es/medico-a-domicilio", "/es/consulta-medica", "/faq", "/doctor-consultation", "/delivery-areas", "/shop", "/contact-us", "/about-us-pharmacy-delivery", "/returns-and-refunds", "/healthcare-in-los-cabos-guide", "/hotel-doctor-vs-video-consultation-cabo", "/arrange-healthcare-before-cabo-trip"];
let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 360, height: 780 } });
p.setDefaultTimeout(8000);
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
const cards = () => p.locator("#drips").getByRole("link", { name: /^View details/ }).count();
const all = await cards();
ok(all >= 8, `IV menu shows ${all} drips`);
await p.locator("#drips").getByRole("button", { name: "Filter" }).click();
await p.locator("#iv-filters").getByRole("button", { name: "Glutathione" }).click();
ok((await cards()) === 3, "filter 'Glutathione' leaves 3 drips");
await p.locator("#iv-filters").getByRole("button", { name: "All IVs" }).click();
ok((await cards()) === all, "all drips again");
const boxes = p.locator('#drips input[type="checkbox"]');
await boxes.nth(0).check(); await boxes.nth(1).check();
ok((await p.locator("#drips table tbody tr").count()) >= 3, "compare table with 2 drips");
await boxes.nth(2).check(); await boxes.nth(3).click();
ok((await p.locator('#drips input[type="checkbox"]:checked').count()) === 3, "never more than 3 drips compared");
// Home heroes (owner, 28 Dec 2026): title, buttons and photo whole on the first screen, with no floating button over them
for (const [width, height] of [[1257, 667], [1366, 650], [375, 812]]) for (const path of ["/", "/es"]) {
  const h = await b.newPage({ viewport: { width, height } });
  await h.goto(BASE + path, { waitUntil: "networkidle" });
  const bad = await h.evaluate(() => {
    const box = (e) => e.getBoundingClientRect(), hero = document.querySelector("h1").closest("section");
    const floats = [...document.querySelectorAll("body *")].filter((e) => getComputedStyle(e).position === "fixed" && !e.closest("header") && box(e).width);
    const must = [hero.querySelector("h1"), hero.querySelector("form"), ...[...hero.querySelectorAll("img")], ...[...hero.querySelectorAll("a,button")].filter((e) => /Request delivery|Book a doctor|Book IV|Solicitar o reservar|a domicilio$/.test(e.textContent.trim()))];
    return must.filter((e) => { const r = box(e); return !r.width || r.bottom > innerHeight || floats.some((x) => { const q = box(x); return q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top; }); }).map((e) => e.alt || e.textContent.trim().slice(0, 40) || e.tagName);
  });
  ok(bad.length === 0, `${path} first screen whole at ${width}x${height} ${bad.join(" | ")}`);
  await h.close();
}
ok(errors.length === 0, "no page errors " + errors.join(" | "));
await b.close();
console.log(fail ? `${fail} failed` : "all passed"); process.exit(fail ? 1 : 0);
