"use client";

import * as React from "react";
import { useProgress } from "@/lib/progress";

export function TopicProgress({ id }: { id: string }) {
  const { progress, mark } = useProgress();
  React.useEffect(() => mark(id, "opened"), [id, mark]);
  const done = progress.topics[id]?.status === "done";
  return (
    <button type="button" className="button" aria-pressed={done} onClick={() => mark(id, done ? "opened" : "done")}>
      {done ? "Sudah selesai (batalkan)" : "Tandai selesai"}
    </button>
  );
}
