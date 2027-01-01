import type { NextConfig } from "next";
import merged from "./content/merged-pages.json";
import retired from "./content/retired-products.json";

const nextConfig: NextConfig = {
  // lib/content.ts fingerprints post photos from /public at build time, so the tracer copied the whole folder (~210 MB)
  // into 13 functions. Every page that shows those photos is static and the CDN serves /public: no function reads it.
  outputFileTracingExcludes: { "/**": ["./public/**/*"] },
  images: { formats: ["image/avif", "image/webp"], qualities: [60, 75] },
  // Pre-migration (WordPress/Yoast) sitemap URLs and /sitemap.xml serve the current sitemap index
  async rewrites() {
    // Full catalog from the group's central inventory (owner, 2026-12-21): served by Pharmacy Inventory Core on this domain.
    const CORE = "https://pharmacy-inventory-core.vercel.app/store/cmc";
    return {
      beforeFiles: [
        { source: "/tienda", destination: CORE },
        { source: "/tienda/:path*", destination: `${CORE}/:path*` },
      ],
      afterFiles: [
      { source: "/sitemap.xml", destination: "/sitemap-index.xml" },
      { source: "/sitemap_index.xml", destination: "/sitemap-index.xml" },
      { source: "/wp-sitemap.xml", destination: "/sitemap-index.xml" },
      { source: "/:name(page|post|product|product_cat|category|post_tag|product_tag|author|local)-sitemap.xml", destination: "/sitemap-index.xml" },
      { source: "/:name(page|post|product|product_cat|category|post_tag|product_tag|author|local)-sitemap:n(\\d+).xml", destination: "/sitemap-index.xml" },
    ],
    };
  },
  // <html lang> is set on the client for /es; this states the language in the response itself
  async headers() {
    return [
      { source: "/es", headers: [{ key: "Content-Language", value: "es" }] },
      { source: "/es/:path*", headers: [{ key: "Content-Language", value: "es" }] },
    ];
  },
  async redirects() {
    return [
      { source: "/favicon.ico", destination: "/icon.svg", permanent: false },
      { source: "/cabonurse", destination: "/iv-therapy", permanent: true },
      { source: "/cabonurse/success", destination: "/iv-therapy/success", permanent: true },
      { source: "/ivtherapy", destination: "/iv-therapy", permanent: true },
      // Old WooCommerce/WordPress URLs that still get visits or backlinks
      // Historical URLs with Search Console impressions that returned 404 after the migration (checked 4 Dec 2026)
      { source: "/cmc-pharmacy-single-product", destination: "/shop", permanent: true },
      { source: "/about-us", destination: "/about-us-pharmacy-delivery", permanent: true },
      { source: "/delivery-shipping", destination: "/delivery-areas", permanent: true },
      { source: "/:year(20\\d{2})/:path*", destination: "/blog", permanent: true },
      { source: "/product-category/:cat/page/:n(\\d+)", destination: "/product-category/:cat?page=:n", permanent: true },
      // Imported slugs with non-ASCII characters ("·", "，", "³") now live at their ASCII slug (cleanSlug in lib/products.ts)
      { source: "/product/:slug(eternal-nutrition-infinity-vitamin-d3-k2-liposomal-k2-mk4mk7-d3-mct-folato-.+-150-caps)", destination: "/product/eternal-nutrition-infinity-vitamin-d3-k2-liposomal-k2-mk4mk7-d3-mct-folato-150-caps", permanent: true },
      { source: "/product/:slug(eternal-nutrition-essentials-turmeric-95-ginger-supercritico-piperina-antiinflamatorio-natural-.+-100-caps)", destination: "/product/eternal-nutrition-essentials-turmeric-95-ginger-supercritico-piperina-antiinflamatorio-natural-100-caps", permanent: true },
      { source: "/product/:slug(scale-sun-grasa-body[^-].*scale-grasa-body-smart-bluetooth-5-0scale-digital)", destination: "/product/scale-sun-grasa-body-scale-grasa-body-smart-bluetooth-5-0scale-digital", permanent: true },
      { source: "/product/:slug(affresh-cleanser-parrillas-induccia[^-].*n-284gr-10oz)", destination: "/product/affresh-cleanser-parrillas-induccia-n-284gr-10oz", permanent: true },
      // WordPress feeds and leftovers that Google still crawls (Search Console 404 report, 4 Dec 2026)
      { source: "/feed", destination: "/blog", permanent: true },
      { source: "/:path+/feed", destination: "/:path+", permanent: true },
      { source: "/shop-1", destination: "/shop", permanent: true },
      { source: "/product", destination: "/shop", permanent: true },
      { source: "/cart", destination: "/shop", permanent: true },
      { source: "/checkout", destination: "/shop", permanent: true },
      { source: "/my-account", destination: "/shop", permanent: true },
      { source: "/shop/page/:n(\\d+)", destination: "/shop?page=:n", permanent: true },
      { source: "/category/:path*", destination: "/blog", permanent: true },
      // Duplicate hotel posts merged into their landing page (content/merged-pages.json)
      ...Object.entries(merged)
        .filter(([from]) => !from.startsWith("_"))
        .map(([from, to]) => ({ source: `/${from}`, destination: `/${to}`, permanent: true })),
      // Hidden catalog products (no photo, no price) go to their category (content/retired-products.json)
      ...Object.entries(retired)
        .filter(([from]) => !from.startsWith("_"))
        .map(([from, to]) => ({ source: `/${from}`, destination: `/${to}`, permanent: true })),
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
