"use client";

import Link from "next/link";
import type { Track } from "@/lib/curriculum";
import { ALL, href, numberOf } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";
import { tr, ui, type Lang } from "@/lib/i18n";

export function TopicList({ track, ready, lang }: { track: Track; ready: string[]; lang: Lang }) {
  const { progress } = useProgress();
  const t = ui(lang);
  return (
    <div className="modules">
      {track.modules.map((module) => (
        <section key={module.slug} className="module">
          {track.id === "dsa" ? (
            <h2 className="module-head">
              <span className="tag">
                {t.module} {module.number}
              </span>
              <span className="display-md">{tr(module.title, lang)}</span>
            </h2>
          ) : null}
          <ol className="topics">
            {module.topics.map((topic) => {
              const entry = ALL.find((e) => e.topic.id === topic.id)!;
              const status = progress.topics[topic.id]?.status;
              const isReady = ready.includes(topic.id);
              return (
                <li key={topic.id} data-status={status ?? "new"} data-ready={isReady ? "" : undefined}>
                  <Link href={href(lang, entry.path)}>
                    <span className="topic-no mono">{numberOf(entry)}</span>
                    {tr(topic.title, lang)}
                  </Link>
                  <span className="badge mono">{status === "done" ? t.done : isReady ? "" : t.soon}</span>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
