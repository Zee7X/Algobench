import type { NextConfig } from "next";

// Static export: no server and no database. `next build` writes the whole site to `out/`.
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default config;
