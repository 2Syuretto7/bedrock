import type { NextConfig } from "next";

/**
 * Cross-origin isolation lets the Python runner share memory with its
 * worker, which is how the Stop button interrupts a runaway loop at once.
 * Every asset Bedrock loads is same-origin, and Pyodide fetches packages
 * with CORS, so the strict policy is safe everywhere.
 */
const isolationHeaders = [
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Embedder-Policy", value: "require-corp" },
];

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
];

const nextConfig: NextConfig = {
  // CI's end-to-end machines build only to run the browser tests; the lint,
  // types and unit tests job type-checks the same code (.github/workflows/ci.yml).
  // Every other build, Vercel's included, type-checks as usual.
  typescript: { ignoreBuildErrors: process.env.NEXT_SKIP_TYPECHECK === "1" },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      // Spending moved into Settings, where the caps are.
      { source: "/costs", destination: "/settings#ai-spending", permanent: true },
      // The Graph is called the Map, as in Axiom.
      { source: "/graph", destination: "/map", permanent: true },
      // Lessons live at /lessons/<id> and the design system at /design, as in Axiom.
      { source: "/lab", destination: "/lessons", permanent: true },
      { source: "/lab/:lesson", destination: "/lessons/:lesson", permanent: true },
      { source: "/kit", destination: "/design", permanent: true },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: [...isolationHeaders, ...securityHeaders] },
      {
        source: "/pyodide/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/typescript/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
