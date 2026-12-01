"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const KEY = "algobench.lang";

export function LangRedirect() {
  const router = useRouter();
  React.useEffect(() => {
    let lang = "id";
    try {
      const saved = window.localStorage.getItem(KEY);
      if (saved === "id" || saved === "en") lang = saved;
      else if (!navigator.languages.some((l) => l.toLowerCase().startsWith("id"))) lang = "en";
    } catch {}
    router.replace(`/${lang}/`);
  }, [router]);
  return (
    <main className="redirect">
      <p className="mono">Algobench</p>
      <p>
        <Link href="/id/">Bahasa Indonesia</Link> · <Link href="/en/">English</Link>
      </p>
    </main>
  );
}
