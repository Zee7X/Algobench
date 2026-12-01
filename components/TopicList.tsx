"use client";

import Link from "next/link";
import type { Track } from "@/lib/curriculum";
import { ALL } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";

export function TopicList({ track, ready }: { track: Track; ready: string[] }) {
  const { progress } = useProgress();
  return (
    <div className="modules">
      {track.modules.map((module) => (
        <section key={module.slug} className="module">
          <h2>
            {track.id === "dsa" ? <span className="num">Modul {module.number}</span> : null}
            {track.id === "dsa" ? module.title : null}
          </h2>
          <ol className="topics">
            {module.topics.map((topic) => {
              const entry = ALL.find((e) => e.topic.id === topic.id)!;
              const status = progress.topics[topic.id]?.status;
              return (
                <li key={topic.id} data-status={status ?? "new"}>
                  <Link href={entry.href}>{topic.title}</Link>
                  <span className="badge">{status === "done" ? "selesai" : ready.includes(topic.id) ? "" : "segera"}</span>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
