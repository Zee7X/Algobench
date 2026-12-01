"use client";

import * as React from "react";

// Learning progress lives in the browser only (no account, no database).
const KEY = "algobench.progress.v1";

export type Status = "opened" | "done";
export interface Progress {
  topics: Record<string, { status: Status; at: number }>;
  last?: string;
}

const empty = (): Progress => ({ topics: {} });

function read(): Progress {
  if (typeof window === "undefined") return empty();
  try {
    const value = JSON.parse(window.localStorage.getItem(KEY) ?? "null");
    return value && typeof value === "object" && value.topics ? value : empty();
  } catch {
    return empty();
  }
}

function write(progress: Progress) {
  window.localStorage.setItem(KEY, JSON.stringify(progress));
  window.dispatchEvent(new Event(KEY));
}

export function useProgress() {
  const [progress, setProgress] = React.useState<Progress>(empty);
  React.useEffect(() => {
    const sync = () => setProgress(read());
    sync();
    window.addEventListener(KEY, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(KEY, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const mark = React.useCallback((id: string, status: Status) => {
    const current = read();
    const before = current.topics[id]?.status;
    if (status === "opened" && before === "done") {
      write({ ...current, last: id });
      return;
    }
    write({ topics: { ...current.topics, [id]: { status, at: Date.now() } }, last: id });
  }, []);

  const reset = React.useCallback(() => write(empty()), []);

  const exportJson = React.useCallback(() => JSON.stringify(read(), null, 2), []);

  const importJson = React.useCallback((text: string) => {
    const value = JSON.parse(text);
    if (!value || typeof value !== "object" || typeof value.topics !== "object") throw new Error("Format progres tidak dikenali");
    write({ topics: value.topics, last: typeof value.last === "string" ? value.last : undefined });
  }, []);

  return { progress, mark, reset, exportJson, importJson };
}
