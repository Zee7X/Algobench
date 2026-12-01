import { mkdirSync, writeFileSync } from "node:fs";
import type { NextConfig } from "next";

// On GitHub Pages the site is served from /<repo>; the deploy workflow sets BASE_PATH.
const basePath = process.env.BASE_PATH || undefined;

// Every build gets an id. Pages embed it, and public/version.json holds the latest one,
// so a browser holding a cached older page can notice and reload (components/site/FreshCheck).
const build = (process.env.GITHUB_SHA || String(Date.now())).slice(0, 12);
mkdirSync("public", { recursive: true });
writeFileSync("public/version.json", JSON.stringify({ build }));

const config: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BUILD: build, NEXT_PUBLIC_BASE_PATH: basePath ?? "" },
};

export default config;
