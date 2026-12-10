import assert from "node:assert/strict";
import test from "node:test";

test("product names in capitals become readable; units, acronyms and mixed-case names are kept", async () => {
  const { tidyName } = await import("@/lib/product-copy");
  assert.equal(tidyName("LOPERAMIDE 2 MG 12 TABLETS"), "Loperamide 2 mg 12 Tablets");
  assert.equal(tidyName("LEVOCETIRIZINE 5MG 10 TABLETS"), "Levocetirizine 5mg 10 Tablets");
  assert.equal(tidyName("ETERNAL SECRET FACE CREAM SPF 30 WITH COLOR 75ML"), "Eternal Secret Face Cream SPF 30 with Color 75ml");
  assert.equal(tidyName("CHILDREN'S POWDER"), "Children's Powder");
  assert.equal(tidyName("Dramamine Antimareo 24 Tablets"), "Dramamine Antimareo 24 Tablets");
});

test("prescription rules give the same answer before and after tidying the names", async () => {
  const { isControlled, isAntibiotic } = await import("@/lib/products");
  const { tidyName } = await import("@/lib/product-copy");
  for (const n of ["TRAMADOL 50 MG 10 CAPSULES", "CLONAZEPAM 2 MG 30 TABLETS", "AMOXICILLIN 500 MG 12 CAPSULES", "LOPERAMIDE 2 MG 12 TABLETS"]) {
    assert.equal(isControlled({ name: n }), isControlled({ name: tidyName(n) }));
    assert.equal(isAntibiotic({ name: n, cats: [] }), isAntibiotic({ name: tidyName(n), cats: [] }));
  }
});

test("product copy: untrue delivery promises and repeated filler go; medical and prescription text stays", async () => {
  const { cleanCopy } = await import("@/lib/product-copy");
  const out = cleanCopy("<p><strong>Prescription Required.</strong> A valid prescription must be presented. Same-day delivery to Cabo San Lucas. Bilingual customer support available 24/7 for visitors.</p><p>Take it within 30 minutes of a meal.</p><p>Questions about this product? Contact us and our team will be happy to help you choose the right option.</p>");
  assert.match(out, /Prescription Required/);
  assert.match(out, /must be presented/);
  assert.match(out, /within 30 minutes of a meal/);
  assert.doesNotMatch(out, /Same-day|24\/7|Questions about/);
  assert.doesNotMatch(out, /<p>\s*<\/p>/);
});

test("no product page promises 24/7, same-day or one-hour delivery", async () => {
  const { products, getProduct } = await import("@/lib/products");
  const { cleanCopy } = await import("@/lib/product-copy");
  for (const p of products) {
    const t = cleanCopy(getProduct(p.slug)!.description);
    assert.doesNotMatch(t, /(?:available|support|delivery|service) 24.7|within the hour|same-day delivery (?:to|available)/i, p.slug);
  }
});

test("guides list only non-prescription products with a price, and none on sensitive topics", async () => {
  const { guideProducts } = await import("@/lib/guide-products");
  const { hasPrice, isRx } = await import("@/lib/products");
  for (const slug of ["best-sunscreen-to-buy-in-cabo-san-lucas-reef-safe-options-at-cmc-pharmacy", "motion-sickness-cabo-san-lucas-patches-meds-pharmacy", "stomach-medicine-cabo-san-lucas-travelers-diarrhea"]) {
    const g = guideProducts(slug);
    assert.ok(g && g.items.length >= 2, slug);
    for (const p of g.items) assert.ok(hasPrice(p) && !isRx(p), p.name);
  }
  for (const slug of ["plan-b-cabo-san-lucas-emergency-contraception", "where-to-buy-ozempic-in-cabo-san-lucas-cmc-pharmacy-has-you-covered", "how-to-buy-prescription-medication-cabo-san-lucas-tourist-guide"])
    assert.equal(guideProducts(slug), null, slug);
});
