import type { MetadataRoute } from "next";
import { products } from "@/lib/products";
import { SITE } from "@/lib/site";

/** Private paths: staff, payments, bookings, API, and search/sort variants of the catalog. */
const PRIVATE = ["/tienda", "/*?q=", "/*?sort=", "/api/", "/staff/", "/pay?", "/pay/", "/book/"];
/**
 * Search and answer engines named on purpose (owner brief V3, 11 Dec 2026): they read the same public pages as everyone
 * else and never the private ones. A crawler that obeys its own group ignores "*", so each one repeats the same rules.
 */
const SEARCH_BOTS = ["Googlebot", "Bingbot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Perplexity-User", "Applebot"];

export default function robots(): MetadataRoute.Robots {
  const count = 2 + Math.ceil(products.length / 1000);
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: SEARCH_BOTS, allow: "/", disallow: PRIVATE },
    ],
    sitemap: [`${SITE.url}/sitemap.xml`, ...Array.from({ length: count }, (_, i) => `${SITE.url}/sitemap/${i}.xml`)],
    host: SITE.url,
  };
}
