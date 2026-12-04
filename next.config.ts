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
