// Topic id -> lesson. A topic is "ready" exactly when it has an entry here.
import type { Lesson } from "./types";
import { lesson as bigO } from "./dsa/big-o";

export const LESSONS: Record<string, Lesson> = {
  "dsa/big-o": bigO,
};

export const READY = Object.keys(LESSONS);
