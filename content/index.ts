// Topic id -> lesson. A topic is "ready" exactly when it has an entry here.
import type { Lesson } from "./types";
import { lesson as bigO } from "./dsa/big-o";
import { lesson as stack } from "./dsa/stack";

export const LESSONS: Record<string, Lesson> = {
  "dsa/big-o": bigO,
  "dsa/stack": stack,
};

export const READY = Object.keys(LESSONS);
