// Topic id -> lesson. A topic is "ready" exactly when it has an entry here.
import type { Lesson } from "./types";
import { lesson as bigO } from "./dsa/big-o";
import { lesson as stack } from "./dsa/stack";
import { lesson as queue } from "./dsa/queue";
import { lesson as hashMap } from "./dsa/hash-map";
import { lesson as binarySearch } from "./dsa/binary-search";
import { lesson as nPlusOne } from "./backend/n-plus-one";
import { lesson as algoritma } from "./dsa/algoritma";
import { lesson as kasus } from "./dsa/kasus";
import { lesson as memori } from "./dsa/memori";
import { lesson as biayaTersembunyi } from "./dsa/biaya-tersembunyi";
import { lesson as array } from "./dsa/array";
import { lesson as linkedList } from "./dsa/linked-list";
import { lesson as arrayVsLinkedList } from "./dsa/array-vs-linked-list";
import { lesson as deque } from "./dsa/deque";
import { lesson as hashFunction } from "./dsa/hash-function";
import { lesson as loadFactor } from "./dsa/load-factor";
import { lesson as hashSet } from "./dsa/hash-set";
import { lesson as rekursi } from "./dsa/rekursi";
import { lesson as baseCase } from "./dsa/base-case";
import { lesson as rekursiVsIterasi } from "./dsa/rekursi-vs-iterasi";

export const LESSONS: Record<string, Lesson> = {
  "dsa/algoritma": algoritma,
  "dsa/big-o": bigO,
  "dsa/kasus": kasus,
  "dsa/memori": memori,
  "dsa/biaya-tersembunyi": biayaTersembunyi,
  "dsa/array": array,
  "dsa/linked-list": linkedList,
  "dsa/array-vs-linked-list": arrayVsLinkedList,
  "dsa/stack": stack,
  "dsa/queue": queue,
  "dsa/deque": deque,
  "dsa/hash-function": hashFunction,
  "dsa/hash-map": hashMap,
  "dsa/load-factor": loadFactor,
  "dsa/hash-set": hashSet,
  "dsa/rekursi": rekursi,
  "dsa/base-case": baseCase,
  "dsa/rekursi-vs-iterasi": rekursiVsIterasi,
  "dsa/binary-search": binarySearch,
  "backend/n-plus-one": nPlusOne,
};

export const READY = Object.keys(LESSONS);
