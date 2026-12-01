// After `next build`: give every pre-i18n URL (e.g. /dsa/hashing/hash-map/) a tiny page that
// forwards to the same page under /id/ or /en/, so old links and bookmarks keep working.
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "out");
const BASE = process.env.BASE_PATH || "";
const RENAMED = { "latihan/": "practice/", "tentang/": "about/" };

const pagesUnder = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return pagesUnder(path);
    return name === "index.html" ? [path] : [];
  });

const page = (target) => `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Algobench</title>
<meta name="robots" content="noindex"><link rel="canonical" href="${BASE}/id/${target}">
<meta http-equiv="refresh" content="0; url=${BASE}/id/${target}">
<script>(function(){var l="id";try{var s=localStorage.getItem("algobench.lang");if(s==="id"||s==="en")l=s;else if(!navigator.languages.some(function(x){return x.toLowerCase().indexOf("id")===0}))l="en"}catch(e){}location.replace("${BASE}/"+l+"/${target}"+location.hash)})()</script>
</head><body><p><a href="${BASE}/id/${target}">Algobench</a></p></body></html>`;

const write = (oldPath, target) => {
  const file = join(OUT, oldPath, "index.html");
  if (existsSync(file)) return 0;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, page(target));
  return 1;
};

let count = 0;
for (const file of pagesUnder(join(OUT, "id"))) {
  const path = relative(join(OUT, "id"), dirname(file)).split("\\").join("/");
  if (!path) continue; // "/" already chooses a language
  count += write(path, `${path}/`);
}
for (const [old, now] of Object.entries(RENAMED)) count += write(old, now);
console.log(`legacy redirects: ${count} pages`);
