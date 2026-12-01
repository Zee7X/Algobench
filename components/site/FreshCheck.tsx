"use client";

import * as React from "react";

// GitHub Pages lets browsers cache HTML for up to 10 minutes. After a deploy, a visitor could
// keep seeing the old site. This asks the server for the latest build id (never from cache)
// and reloads once if the page in hand is older.
export function FreshCheck() {
  React.useEffect(() => {
    const mine = process.env.NEXT_PUBLIC_BUILD;
    const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    if (!mine) return;
    fetch(`${base}/version.json?t=${Date.now()}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((v: { build?: string } | null) => {
        if (!v?.build || v.build === mine) return;
        const key = `algobench.reloaded.${v.build}`;
        if (sessionStorage.getItem(key)) return; // reload at most once per new build
        sessionStorage.setItem(key, "1");
        const url = new URL(location.href);
        url.searchParams.set("v", v.build);
        location.replace(url.toString());
      })
      .catch(() => {});
  }, []);
  return null;
}
