import type { MetadataRoute } from "next";
import { allPages } from "@/lib/content";
import { IV_PAGES, dripHref } from "@/lib/ivpages";
import { LOCATIONS } from "@/lib/locations";
import { categories, isIndexableCategory, products } from "@/lib/products";
import { ES_CONSULT, ES_DOCTOR, ES_IV } from "@/lib/lang";
import { SITE } from "@/lib/site";

const CHUNK = 1000;
/** Last substantial change of the pages redesigned in the 12 Dec 2026 release (lastmod only where the content changed). */
const V4 = "2026-12-12";
const u = (p: string) => `${SITE.url}${p}`;
const productChunks = Math.ceil(products.length / CHUNK);

// id 0 = site pages, 1 = categories, 2.. = product chunks
export async function generateSitemaps() {
  return Array.from({ length: 2 + productChunks }, (_, id) => ({ id }));
}

export default async function sitemap(props: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const id = Number(await props.id);
  if (id === 0) {
    return [
      { url: u("/"), lastModified: V4, priority: 1, changeFrequency: "weekly" },
      { url: u("/shop"), lastModified: V4, priority: 0.8, changeFrequency: "daily" },
      { url: u("/price-list"), priority: 0.8, changeFrequency: "weekly" },
      { url: u("/doctor-consultation"), lastModified: V4, priority: 0.9, changeFrequency: "monthly" },
      { url: u("/hotel-doctor-cabo"), lastModified: V4, priority: 0.8, changeFrequency: "monthly" },
      { url: u("/contact-us"), priority: 0.6, changeFrequency: "monthly" },
      { url: u("/faq"), priority: 0.6, changeFrequency: "monthly" },
      { url: u("/blog"), priority: 0.6, changeFrequency: "weekly" },
      { url: u("/pharmacy-delivery-cabo-san-lucas"), lastModified: V4, priority: 0.9, changeFrequency: "monthly" },
      { url: u("/delivery-areas"), priority: 0.8 },
      { url: u("/pharmacy-delivery-san-jose-del-cabo-2"), priority: 0.8 },
      { url: u("/pharmacy-delivery-to-your-resort-cabo"), priority: 0.6 },
      { url: u("/how-to-book-a-doctor-at-your-hotel-san-jose-del-cabo"), priority: 0.6 },
      { url: u("/iv-therapy"), lastModified: V4, priority: 0.9, changeFrequency: "weekly" },
      { url: u("/iv-therapy-at-your-resort-cabo"), priority: 0.6 },
      { url: u("/mobile-iv-therapy-cost-los-cabos"), priority: 0.6 },
      { url: u("/group-iv-therapy-villa-cabo"), priority: 0.6 },
      { url: u("/healthcare-in-los-cabos-guide"), lastModified: "2026-12-22", priority: 0.7 },
      { url: u("/hotel-doctor-vs-video-consultation-cabo"), lastModified: "2026-12-22", priority: 0.6 },
      { url: u("/arrange-healthcare-before-cabo-trip"), lastModified: "2026-12-22", priority: 0.6 },
      { url: u("/lab-tests-imaging"), priority: 0.7, changeFrequency: "monthly" },
      { url: u("/aesthetic-medicine"), lastModified: V4, priority: 0.7, changeFrequency: "monthly" },
      { url: u("/locations"), priority: 0.8 },
      { url: u("/international-insurance"), priority: 0.7, changeFrequency: "monthly" },
      { url: u("/es"), priority: 0.8, changeFrequency: "weekly" },
      { url: u(ES_DOCTOR), priority: 0.8, changeFrequency: "monthly" },
      { url: u(ES_CONSULT), lastModified: V4, priority: 0.8, changeFrequency: "monthly" },
      { url: u(ES_IV), lastModified: V4, priority: 0.8, changeFrequency: "monthly" },
      ...IV_PAGES.flatMap((p) => [{ url: u(dripHref(p.id)), priority: 0.7 }, { url: u(dripHref(p.id, true)), priority: 0.6 }]),
      ...LOCATIONS.map((l) => ({ url: u(`/locations/${l.slug}`), priority: 0.8 })),
      ...allPages().map((p) => ({ url: u(`/${p.slug}`), lastModified: p.date ?? undefined, priority: p.type === "post" ? 0.5 : 0.7 })),
    ];
  }
  if (id === 1) return categories.filter(isIndexableCategory).map((c) => ({ url: u(`/product-category/${c.slug}`), priority: 0.6 }));
  return products.slice((id - 2) * CHUNK, (id - 1) * CHUNK).map((p) => ({ url: u(`/product/${p.slug}`), priority: 0.4 }));
}
