import Link from "next/link";
import { HeroFigure } from "@/components/HeroFigure";
import { ContinueLink } from "@/components/ContinueLink";
import { ALL, TRACKS, href } from "@/lib/curriculum";
import { READY } from "@/content";
import { isLang, tr, ui, type Lang } from "@/lib/i18n";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang: Lang = isLang(raw) ? raw : "id";
  const t = ui(lang);
  return (
    <main>
      <section className="band band-blue hero">
        <div className="wrap hero-grid">
          <div>
            <h1 className="display-xl">
              {t.heroTitle.join(" ")}
            </h1>
            <p className="lead">{t.heroLead}</p>
            <div className="btn-row">
              <Link href={href(lang, "/dsa/biaya/big-o/")} className="btn btn-light">
                {t.heroPrimary}
              </Link>
              <Link href={href(lang, "/practice/")} className="btn btn-ghost">
                {t.heroSecondary}
              </Link>
            </div>
            <ContinueLink lang={lang} />
          </div>
          <div className="hero-art">
            <HeroFigure lang={lang} />
          </div>
        </div>
      </section>

      <section className="band band-paper">
        <div className="wrap">
          <h2 className="display-lg">{t.tracksTitle}</h2>
          <div className="feature-grid">
            {TRACKS.map((track, index) => {
              const all = ALL.filter((e) => e.track.id === track.id);
              const ready = all.filter((e) => READY.includes(e.topic.id)).length;
              return (
                <Link key={track.id} href={href(lang, `/${track.id}/`)} className="feature">
                  <span className="tag">
                    #{index + 1} {track.id.toUpperCase()}
                  </span>
                  <h3 className="display-md">{tr(track.title, lang)}</h3>
                  <p>{tr(track.summary, lang)}</p>
                  <span className="meta mono">
                    {t.topics(all.length)} · {t.ready(ready)}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="band band-blue">
        <div className="wrap">
          <h2 className="display-lg">{t.whyTitle}</h2>
          <div className="feature-grid">
            {t.why.map((item, i) => (
              <div key={item.tag} className="feature">
                <span className="tag">
                  #{i + 1} {item.tag.toUpperCase()}
                </span>
                <h3 className="display-md">{item.title}</h3>
                <p>{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band band-paper">
        <div className="wrap cta-row">
          <div>
            <span className="tag">#4 {t.nav.practice.toUpperCase()}</span>
            <h2 className="display-lg">{t.practiceTitle}</h2>
            <p className="lead">{t.practiceLead}</p>
          </div>
          <Link href={href(lang, "/practice/")} className="btn btn-blue">
            {t.practiceCta}
          </Link>
        </div>
      </section>
    </main>
  );
}
