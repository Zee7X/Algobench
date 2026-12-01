// Topic id -> lesson. A topic is "ready" exactly when it has an entry here.
import type { Lesson } from "./types";
import { lesson as bigO } from "./dsa/big-o";
import { lesson as stack } from "./dsa/stack";
import { lesson as queue } from "./dsa/queue";
import { lesson as hashMap } from "./dsa/hash-map";

export const LESSONS: Record<string, Lesson> = {
  "dsa/big-o": bigO,
  "dsa/stack": stack,
  "dsa/queue": queue,
  "dsa/hash-map": hashMap,
};

export const READY = Object.keys(LESSONS);
