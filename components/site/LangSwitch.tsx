"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LANGS, type Lang } from "@/lib/i18n";

// Links to the same page in each language. The path keeps any base path Next adds.
export function LangSwitch({ lang }: { lang: Lang }) {
  const path = usePathname() ?? `/${lang}/`;
  const rest = path.replace(/^\/(id|en)(?=\/|$)/, "");
  return (
    <span className="lang-switch" role="group" aria-label="Bahasa / Language">
      {LANGS.map((l) => (
        <Link
          key={l}
          href={`/${l}${rest || "/"}`}
          aria-current={l === lang ? "true" : undefined}
          hrefLang={l}
          lang={l}
          onClick={() => {
            try {
              window.localStorage.setItem("algobench.lang", l);
            } catch {}
          }}
        >
          {l.toUpperCase()}
        </Link>
      ))}
    </span>
  );
}
