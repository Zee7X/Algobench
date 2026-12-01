import Link from "next/link";
import type { Located } from "@/lib/curriculum";
import { href, neighbours, numberOf, requiresOf, usedBy } from "@/lib/curriculum";
import { FigureNumberProvider } from "@/components/lesson/FigureNumber";
import { BEGINNER } from "@/content/beginner";
import { TopicProgress } from "@/components/TopicProgress";
import { LESSONS } from "@/content";
import { tr, ui, type Lang } from "@/lib/i18n";

function plainOf(id: string, lang: Lang) {
  const b = BEGINNER[id];
  return b ? { watch: tr(b.watch, lang), gist: tr(b.gist, lang) } : undefined;
}

export function TopicPage({ entry, lang }: { entry: Located; lang: Lang }) {
  const t = ui(lang);
  const requires = requiresOf(entry);
  const used = usedBy(entry);
  const { prev, next } = neighbours(entry);
  const lesson = LESSONS[entry.topic.id];
  return (
    <main>
      <section className="band band-dark page-head">
        <div className="wrap">
          <p className="crumbs mono">
            <Link href={href(lang, `/${entry.track.id}/`)}>{tr(entry.track.title, lang)}</Link>
            {entry.track.id === "dsa" ? ` / ${t.module} ${entry.module.number}: ${tr(entry.module.title, lang)}` : null}
          </p>
          <p className="tag topic-num">
            {t.topic} {numberOf(entry)}
          </p>
          <h1 className="display-xl">{tr(entry.topic.title, lang)}</h1>
          {lesson ? (
            <>
              <p className="lead">{tr(lesson.summary, lang)}</p>
              <p className="meta mono">
                {t.minutes(lesson.minutes)} · {t.level[lesson.level]}
              </p>
            </>
          ) : null}
        </div>
      </section>

      <section className="band band-alt">
        <div className="wrap lesson">
          {lesson ? (
            <FigureNumberProvider label={`${t.figure} ${numberOf(entry)}`} lang={lang} plain={plainOf(entry.topic.id, lang)}>
              <lesson.Body lang={lang} />
            </FigureNumberProvider>
          ) : (
            <div className="placeholder">
              <p>{t.placeholder}</p>
            </div>
          )}

          <div className="links">
            <section>
              <h2 className="tag">{t.builtFrom}</h2>
              {requires.length ? (
                <ul>
                  {requires.map((r) => (
                    <li key={r.topic.id}>
                      <Link href={href(lang, r.path)}>{tr(r.topic.title, lang)}</Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">{t.noPrereq}</p>
              )}
            </section>
            <section>
              <h2 className="tag">{t.usedIn}</h2>
              {used.length ? (
                <ul>
                  {used.map((u) => (
                    <li key={u.topic.id}>
                      <Link href={href(lang, u.path)}>{tr(u.topic.title, lang)}</Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">{t.noNext}</p>
              )}
            </section>
          </div>

          <TopicProgress id={entry.topic.id} lang={lang} />

          <nav className="pager" aria-label={`${t.prev} / ${t.next}`}>
            {prev ? (
              <Link href={href(lang, prev.path)}>
                <span className="tag">{t.prev}</span>
                {tr(prev.topic.title, lang)}
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link href={href(lang, next.path)} className="pager-next">
                <span className="tag">{t.next}</span>
                {tr(next.topic.title, lang)}
              </Link>
            ) : (
              <span />
            )}
          </nav>
        </div>
      </section>
    </main>
  );
}
