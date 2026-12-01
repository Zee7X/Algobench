import Link from "next/link";
import { href } from "@/lib/curriculum";
import { ui, type Lang } from "@/lib/i18n";
import { Logo } from "@/components/site/Logo";

export function SiteFooter({ lang }: { lang: Lang }) {
  const t = ui(lang);
  return (
    <footer className="site-footer">
      <div className="frame footer-grid">
        <div>
          <p className="footer-mark">
            <Logo />
          </p>
          <p>{t.tagline}.</p>
        </div>
        <nav aria-label="Footer">
          <Link href={href(lang, "/dsa/")}>{t.nav.dsa}</Link>
          <Link href={href(lang, "/backend/")}>{t.nav.backend}</Link>
          <Link href={href(lang, "/frontend/")}>{t.nav.frontend}</Link>
          <Link href={href(lang, "/practice/")}>{t.nav.practice}</Link>
          <Link href={href(lang, "/kamus/")}>{t.nav.glossary}</Link>
          <Link href={href(lang, "/about/")}>{t.nav.about}</Link>
        </nav>
        <p className="footer-credit">
          {t.footer} <a href="https://github.com/wheresryan22/anatomy">Anatomy</a> (MIT) · <a href="https://github.com/Zee7X/Algobench">GitHub</a>
        </p>
      </div>
    </footer>
  );
}
