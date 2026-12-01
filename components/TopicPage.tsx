import Link from "next/link";
import type { Located } from "@/lib/curriculum";
import { neighbours, requiresOf, usedBy } from "@/lib/curriculum";
import { TopicProgress } from "@/components/TopicProgress";
import { LESSONS } from "@/content";

export function TopicPage({ entry }: { entry: Located }) {
  const requires = requiresOf(entry);
  const used = usedBy(entry);
  const { prev, next } = neighbours(entry);
  const lesson = LESSONS[entry.topic.id];
  return (
    <article className="topic">
      <p className="crumbs">
        <Link href={`/${entry.track.id}/`}>{entry.track.title}</Link>
        {entry.track.id === "dsa" ? ` · Modul ${entry.module.number}: ${entry.module.title}` : null}
      </p>
      <h1>{entry.topic.title}</h1>
      {lesson ? (
        <>
          <p className="lead">{lesson.summary}</p>
          <p className="meta">
            {lesson.minutes} menit · tingkat {lesson.level}
          </p>
          <div className="lesson">
            <lesson.Body />
          </div>
        </>
      ) : (
        <div className="placeholder">
          <p>Materi dan figure interaktif untuk topik ini sedang disiapkan.</p>
        </div>
      )}

      <div className="links">
        <section>
          <h2>Dibangun dari</h2>
          {requires.length ? (
            <ul>
              {requires.map((r) => (
                <li key={r.topic.id}>
                  <Link href={r.href}>{r.topic.title}</Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">Tidak ada prasyarat.</p>
          )}
        </section>
        <section>
          <h2>Dipakai di</h2>
          {used.length ? (
            <ul>
              {used.map((u) => (
                <li key={u.topic.id}>
                  <Link href={u.href}>{u.topic.title}</Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">Belum ada topik lanjutan.</p>
          )}
        </section>
      </div>

      <TopicProgress id={entry.topic.id} />

      <nav className="pager" aria-label="Topik sebelum dan sesudah">
        {prev ? <Link href={prev.href}>Sebelumnya: {prev.topic.title}</Link> : <span />}
        {next ? <Link href={next.href}>Berikutnya: {next.topic.title}</Link> : <span />}
      </nav>
    </article>
  );
}
