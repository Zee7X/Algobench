import type { NextConfig } from "next";

// Static export: no server and no database. `next build` writes the whole site to `out/`.
// On GitHub Pages the site is served from /<repo>; the deploy workflow sets BASE_PATH.
const basePath = process.env.BASE_PATH || undefined;

const config: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
};

export default config;
