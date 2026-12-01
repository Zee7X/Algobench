import Link from "next/link";
import { href } from "@/lib/curriculum";
import { ui, type Lang } from "@/lib/i18n";
import { LangSwitch } from "@/components/site/LangSwitch";

export function SiteHeader({ lang }: { lang: Lang }) {
  const t = ui(lang);
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <nav className="header-nav" aria-label="Utama">
          <Link href={href(lang, "/dsa/")}>{t.nav.dsa}</Link>
          <Link href={href(lang, "/backend/")}>{t.nav.backend}</Link>
          <Link href={href(lang, "/frontend/")}>{t.nav.frontend}</Link>
        </nav>
        <Link href={href(lang)} className="brand" aria-label="Algobench">
          Algo
          <br />
          bench
        </Link>
        <nav className="header-nav header-right" aria-label="Lainnya">
          <Link href={href(lang, "/practice/")}>{t.nav.practice}</Link>
          <LangSwitch lang={lang} />
          <Link href={href(lang, "/dsa/biaya/big-o/")} className="btn btn-light btn-small">
            {t.nav.start}
          </Link>
        </nav>
      </div>
    </header>
  );
}
