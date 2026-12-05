import { products } from "@/lib/products";
import { SITE } from "@/lib/site";

/**
 * Sitemap index. Served at /sitemap.xml and at the old WordPress sitemap URLs (/sitemap_index.xml,
 * /wp-sitemap.xml, /*-sitemap.xml) through rewrites in next.config.ts, so search engines that still request the
 * pre-migration sitemaps get the current list instead of a 404.
 */
export const dynamic = "force-static";

export function GET() {
  const count = 2 + Math.ceil(products.length / 1000);
  const now = new Date().toISOString();
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Array.from({ length: count }, (_, i) => `  <sitemap><loc>${SITE.url}/sitemap/${i}.xml</loc><lastmod>${now}</lastmod></sitemap>`).join("\n")}\n</sitemapindex>\n`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
