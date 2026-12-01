import Link from "next/link";
import { href } from "@/lib/curriculum";
import { ui, type Lang } from "@/lib/i18n";
import { LangSwitch } from "@/components/site/LangSwitch";
import { Logo } from "@/components/site/Logo";

const Arrow = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
    <path d="M3 9 9 3M4 3h5v5" fill="none" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

export function SiteHeader({ lang }: { lang: Lang }) {
  const t = ui(lang);
  return (
    <header className="site-header">
      <div className="frame header-row">
        <Link href={href(lang)} className="brand" aria-label="Algobench">
          <Logo />
        </Link>
        <nav className="header-nav" aria-label={lang === "id" ? "Utama" : "Main"}>
          <Link href={href(lang, "/dsa/")}>{t.nav.dsa}</Link>
          <Link href={href(lang, "/backend/")}>{t.nav.backend}</Link>
          <Link href={href(lang, "/frontend/")}>{t.nav.frontend}</Link>
          <Link href={href(lang, "/practice/")}>{t.nav.practice}</Link>
          <Link href={href(lang, "/kamus/")}>{t.nav.glossary}</Link>
        </nav>
        <div className="header-tools">
          <LangSwitch lang={lang} />
          <Link href={href(lang, "/dsa/biaya/big-o/")} className="btn btn-primary btn-small">
            {t.nav.start} <Arrow />
          </Link>
        </div>
      </div>
      <nav className="frame mobile-nav" aria-label={lang === "id" ? "Utama" : "Main"}>
        <Link href={href(lang, "/dsa/")}>{t.nav.dsa}</Link>
        <Link href={href(lang, "/backend/")}>{t.nav.backend}</Link>
        <Link href={href(lang, "/frontend/")}>{t.nav.frontend}</Link>
        <Link href={href(lang, "/practice/")}>{t.nav.practice}</Link>
          <Link href={href(lang, "/kamus/")}>{t.nav.glossary}</Link>
      </nav>
    </header>
  );
}
