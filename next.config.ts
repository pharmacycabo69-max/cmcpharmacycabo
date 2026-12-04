import type { NextConfig } from "next";
import merged from "./content/merged-pages.json";

const nextConfig: NextConfig = {
  images: { formats: ["image/avif", "image/webp"], qualities: [60, 75] },
  // Pre-migration (WordPress/Yoast) sitemap URLs and /sitemap.xml serve the current sitemap index
  async rewrites() {
    return [
      { source: "/sitemap.xml", destination: "/sitemap-index.xml" },
      { source: "/sitemap_index.xml", destination: "/sitemap-index.xml" },
      { source: "/wp-sitemap.xml", destination: "/sitemap-index.xml" },
      { source: "/:name(page|post|product|product_cat|category|post_tag|product_tag|author|local)-sitemap.xml", destination: "/sitemap-index.xml" },
      { source: "/:name(page|post|product|product_cat|category|post_tag|product_tag|author|local)-sitemap:n(\\d+).xml", destination: "/sitemap-index.xml" },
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
      { source: "/product/:slug(eternal-nutrition-infinity-vitamin-d3-k2-liposomal-k2-mk4mk7-d3-mct-folato-.+-150-caps)", destination: "/product/eternal-nutrition-infinity-vitamin-d3-k2-liposomal-k2-mk4mk7-d3-mct-folato-150-caps", permanent: true },
      { source: "/product/t-shirt-cerveceria-nomada-x-new-era-short-sleeve-oversize-2", destination: "/shop", permanent: true },
      { source: "/product/x-rush-treadmill-professional-electric-foldable-10-km-entrenamiento-for-casa-gimnasio", destination: "/product-category/medical-equipment", permanent: true },
      { source: "/cart", destination: "/shop", permanent: true },
      { source: "/checkout", destination: "/shop", permanent: true },
      { source: "/my-account", destination: "/shop", permanent: true },
      { source: "/shop/page/:n(\\d+)", destination: "/shop?page=:n", permanent: true },
      { source: "/category/:path*", destination: "/blog", permanent: true },
      // Duplicate hotel posts merged into their landing page (content/merged-pages.json)
      ...Object.entries(merged)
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
