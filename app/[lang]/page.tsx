import Link from "next/link";
import { HeroFigure } from "@/components/HeroFigure";
import { ContinueLink } from "@/components/ContinueLink";
import { StartHere } from "@/components/site/StartHere";
import { ALL, TRACKS, find, href } from "@/lib/curriculum";
import { READY } from "@/content";
import { isLang, tr, ui, type Lang } from "@/lib/i18n";

// Topic pills scattered under the hero heading, like tags spilled on a desk.
const PILLS: Array<[string, string]> = [
  ["dsa/big-o", "Big-O"],
  ["dsa/hash-map", "Hash map"],
  ["dsa/stack", "Stack"],
  ["dsa/queue", "Queue"],
  ["dsa/binary-search", "Binary search"],
  ["backend/n-plus-one", "N+1"],
  ["dsa/heap", "Heap"],
  ["dsa/bfs", "BFS"],
  ["frontend/event-loop", "Event loop"],
  ["backend/load-balancer", "Load balancer"],
];
const TILT = [-6, 4, -2, 7, -5, 3, -8, 5, -3, 2];

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang: Lang = isLang(raw) ? raw : "en";
  const t = ui(lang);
  const dsa = ALL.filter((e) => e.track.id === "dsa").length;
  const cases = ALL.length - dsa;
  return (
    <main className="frame">
      <section className="hero">
        <div className="hero-copy">
          <h1 className="display-xl">
            {t.heroTitle.map((line, i) => (
              <span key={line} className={i === t.heroMark ? "mark" : undefined}>
                {line}
              </span>
            ))}
          </h1>
          <p className="lead">{t.heroLead}</p>
          <div className="btn-row">
            <Link href={href(lang, "/dsa/biaya/algoritma/")} className="btn btn-primary">
              {t.heroPrimary}
            </Link>
            <Link href={href(lang, "/practice/")} className="btn btn-outline">
              {t.heroSecondary}
            </Link>
          </div>
          <ContinueLink lang={lang} />
          <ul className="pills" aria-label={t.tracksTitle}>
            {PILLS.map(([id, label], i) => {
              const e = find(id)!;
              const ready = READY.includes(id);
              return (
                <li key={id} style={{ rotate: `${TILT[i]}deg` }} data-ready={ready ? "" : undefined}>
                  <Link href={href(lang, e.path)} title={tr(e.topic.title, lang)}>
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="hero-art">
          <HeroFigure lang={lang} />
        </div>
      </section>

      <section className="strip" aria-label="Algobench">
        <div>
          <b>{dsa}</b>
          <span>{t.stats.dsa(dsa).replace(/^\d+ /, "")}</span>
        </div>
        <div>
          <b>{cases}</b>
          <span>{t.stats.cases(cases).replace(/^\d+ /, "")}</span>
        </div>
        <div>
          <b>{READY.length}</b>
          <span>
            {t.ready2} · {t.stats.free}
          </span>
        </div>
      </section>

      <StartHere lang={lang} />

      <section className="block">
        <h2 className="display-lg">{t.tracksTitle}</h2>
        <div className="cells">
          {TRACKS.map((track, index) => {
            const all = ALL.filter((e) => e.track.id === track.id);
            const ready = all.filter((e) => READY.includes(e.topic.id)).length;
            return (
              <Link key={track.id} href={href(lang, `/${track.id}/`)} className="cell">
                <span className="tag">
                  0{index + 1} / {track.id.toUpperCase()}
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
      </section>

      <section className="block">
        <h2 className="display-lg">{t.whyTitle}</h2>
        <div className="cells">
          {t.why.map((item, i) => (
            <div key={item.tag} className="cell">
              <span className="tag">
                0{i + 1} / {item.tag.toUpperCase()}
              </span>
              <h3 className="display-md">{item.title}</h3>
              <p>{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="block cta-row">
        <div>
          <span className="tag">04 / {t.nav.practice.toUpperCase()}</span>
          <h2 className="display-lg">{t.practiceTitle}</h2>
          <p className="lead">{t.practiceLead}</p>
        </div>
        <Link href={href(lang, "/practice/")} className="btn btn-primary">
          {t.practiceCta}
        </Link>
      </section>
    </main>
  );
}
