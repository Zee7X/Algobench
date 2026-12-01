"use client";

import * as React from "react";
import { useProgress } from "@/lib/progress";
import { ui, type Lang } from "@/lib/i18n";

export function TopicProgress({ id, lang }: { id: string; lang: Lang }) {
  const { progress, mark } = useProgress();
  const t = ui(lang);
  React.useEffect(() => mark(id, "opened"), [id, mark]);
  const done = progress.topics[id]?.status === "done";
  return (
    <button type="button" className="btn btn-primary" aria-pressed={done} onClick={() => mark(id, done ? "opened" : "done")}>
      {done ? t.undoDone : t.markDone}
    </button>
  );
}
