// Topic id -> lesson. A topic is "ready" exactly when it has an entry here.
import type { Lesson } from "./types";
import { lesson as bigO } from "./dsa/big-o";
import { lesson as stack } from "./dsa/stack";
import { lesson as queue } from "./dsa/queue";
import { lesson as hashMap } from "./dsa/hash-map";
import { lesson as binarySearch } from "./dsa/binary-search";
import { lesson as nPlusOne } from "./backend/n-plus-one";

export const LESSONS: Record<string, Lesson> = {
  "dsa/big-o": bigO,
  "dsa/stack": stack,
  "dsa/queue": queue,
  "dsa/hash-map": hashMap,
  "dsa/binary-search": binarySearch,
  "backend/n-plus-one": nPlusOne,
};

export const READY = Object.keys(LESSONS);
