"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

// Everyone starts in English. Indonesian is one click away in the header.
export function LangRedirect() {
  const router = useRouter();
  React.useEffect(() => router.replace("/en/"), [router]);
  return (
    <main className="redirect">
      <p className="mono">Algobench</p>
      <p>
        <Link href="/en/">English</Link> · <Link href="/id/">Bahasa Indonesia</Link>
      </p>
    </main>
  );
}
