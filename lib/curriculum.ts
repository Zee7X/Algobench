// The whole curriculum in one place: order, titles and the links between topics.
// Pages, navigation and the "dibangun dari / dipakai di" boxes are all generated from this file.

import type { Lang, Text } from "./i18n";

export type TrackId = "dsa" | "backend" | "frontend";

export interface Topic {
  /** Unique id, also used in "requires" links, e.g. "dsa/hash-map". */
  id: string;
  slug: string;
  title: Text;
  /** Ids of topics this one is built on. */
  requires?: string[];
}

export interface Module {
  slug: string;
  number: string;
  title: Text;
  topics: Topic[];
}

export interface Track {
  id: TrackId;
  title: Text;
  summary: Text;
  modules: Module[];
}

const t = (track: TrackId, slug: string, title: Text, requires?: string[]): Topic => ({ id: `${track}/${slug}`, slug, title, requires });
const d = (slug: string, title: Text, requires?: string[]) => t("dsa", slug, title, requires?.map((r) => `dsa/${r}`));

export const TRACKS: Track[] = [
  {
    id: "dsa",
    title: { id: "Struktur Data & Algoritma", en: "Data Structures & Algorithms" },
    summary: { id: "Fondasi untuk backend dan frontend: biaya, struktur data, dan pola algoritma.", en: "The foundation for backend and frontend work: cost, data structures and algorithm patterns." },
    modules: [
      { slug: "biaya", number: "0", title: { id: "Cara berpikir biaya", en: "Thinking in cost" }, topics: [d("algoritma", { id: "Algoritma, langkah, dan ukuran input", en: "Algorithms, steps and input size" }), d("big-o", { id: "Big-O", en: "Big-O" }, ["algoritma"]), d("kasus", { id: "Best, average, worst case", en: "Best, average and worst case" }, ["big-o"]), d("memori", { id: "Kompleksitas memori", en: "Space complexity" }, ["big-o"]), d("biaya-tersembunyi", { id: "Biaya tersembunyi", en: "Hidden costs" }, ["big-o"])] },
      { slug: "linear", number: "1", title: { id: "Struktur data linear", en: "Linear data structures" }, topics: [d("array", { id: "Array dan dynamic array", en: "Arrays and dynamic arrays" }, ["big-o"]), d("linked-list", { id: "Linked list", en: "Linked lists" }, ["array"]), d("array-vs-linked-list", { id: "Array vs linked list di dunia nyata", en: "Arrays vs linked lists in practice" }, ["linked-list"]), d("stack", { id: "Stack", en: "Stack" }, ["array"]), d("queue", { id: "Queue dan circular queue", en: "Queue and circular queue" }, ["array"]), d("deque", { id: "Deque", en: "Deque" }, ["queue"])] },
      { slug: "hashing", number: "2", title: { id: "Hashing", en: "Hashing" }, topics: [d("hash-function", { id: "Hash function", en: "Hash functions" }, ["big-o"]), d("hash-map", { id: "Hash map dan collision", en: "Hash maps and collisions" }, ["hash-function", "array"]), d("load-factor", { id: "Load factor dan rehash", en: "Load factor and rehashing" }, ["hash-map"]), d("hash-set", { id: "Hash set", en: "Hash sets" }, ["hash-map"])] },
      { slug: "rekursi", number: "3", title: { id: "Rekursi", en: "Recursion" }, topics: [d("rekursi", { id: "Rekursi dan call stack", en: "Recursion and the call stack" }, ["stack"]), d("base-case", { id: "Base case dan stack overflow", en: "Base cases and stack overflow" }, ["rekursi"]), d("rekursi-vs-iterasi", { id: "Rekursi vs iterasi", en: "Recursion vs iteration" }, ["rekursi"])] },
      { slug: "searching-sorting", number: "4", title: { id: "Searching dan sorting", en: "Searching and sorting" }, topics: [d("binary-search", { id: "Linear search vs binary search", en: "Linear search vs binary search" }, ["big-o", "array"]), d("binary-search-jawaban", { id: "Binary search pada jawaban", en: "Binary search on the answer" }, ["binary-search"]), d("sorting-sederhana", { id: "Bubble, selection, insertion sort", en: "Bubble, selection and insertion sort" }, ["big-o"]), d("merge-sort", { id: "Merge sort", en: "Merge sort" }, ["rekursi", "sorting-sederhana"]), d("quick-sort", { id: "Quick sort", en: "Quick sort" }, ["rekursi", "sorting-sederhana"]), d("stabilitas-sort", { id: "Stabilitas sort", en: "Sort stability" }, ["merge-sort"])] },
      { slug: "pola", number: "5", title: { id: "Pola algoritma", en: "Algorithm patterns" }, topics: [d("two-pointers", { id: "Two pointers", en: "Two pointers" }, ["array"]), d("sliding-window", { id: "Sliding window", en: "Sliding window" }, ["two-pointers"]), d("prefix-sum", { id: "Prefix sum", en: "Prefix sums" }, ["array"]), d("greedy", { id: "Greedy", en: "Greedy" }, ["big-o"])] },
      { slug: "tree", number: "6", title: { id: "Tree", en: "Trees" }, topics: [d("traversal", { id: "Tree dan traversal", en: "Trees and traversal" }, ["rekursi", "queue"]), d("bst", { id: "Binary search tree", en: "Binary search trees" }, ["traversal", "binary-search"]), d("balancing", { id: "Tree tidak seimbang", en: "Unbalanced trees" }, ["bst"]), d("b-tree", { id: "B-tree", en: "B-trees" }, ["bst"]), d("trie", { id: "Trie", en: "Tries" }, ["traversal"])] },
      { slug: "heap", number: "7", title: { id: "Heap", en: "Heaps" }, topics: [d("heap", { id: "Heap dan priority queue", en: "Heaps and priority queues" }, ["array", "traversal"]), d("top-k", { id: "Top-K dan heap sort", en: "Top-K and heap sort" }, ["heap"])] },
      { slug: "graph", number: "8", title: { id: "Graph", en: "Graphs" }, topics: [d("representasi-graph", { id: "Representasi graph", en: "Representing graphs" }, ["array", "hash-map"]), d("bfs", { id: "BFS", en: "BFS" }, ["representasi-graph", "queue"]), d("dfs", { id: "DFS", en: "DFS" }, ["representasi-graph", "stack"]), d("dijkstra", { id: "Shortest path (Dijkstra)", en: "Shortest path (Dijkstra)" }, ["bfs", "heap"]), d("topological-sort", { id: "Topological sort", en: "Topological sort" }, ["dfs"]), d("union-find", { id: "Union-find", en: "Union-find" }, ["representasi-graph"])] },
      { slug: "dp", number: "9", title: { id: "Dynamic programming", en: "Dynamic programming" }, topics: [d("memoization", { id: "Memoization", en: "Memoization" }, ["rekursi", "hash-map"]), d("tabulation", { id: "Tabulation", en: "Tabulation" }, ["memoization"]), d("dp-klasik", { id: "Knapsack, LCS, coin change", en: "Knapsack, LCS and coin change" }, ["tabulation"])] },
      { slug: "kebenaran", number: "10", title: { id: "Kebenaran dan review kode AI", en: "Correctness and reviewing AI code" }, topics: [d("invariant", { id: "Invariant loop", en: "Loop invariants" }, ["big-o"]), d("kasus-tepi", { id: "Kasus tepi", en: "Edge cases" }, ["invariant"]), d("floating-point", { id: "Floating point", en: "Floating point" }, []), d("review-kode-ai", { id: "Latihan: temukan bug di kode AI", en: "Practice: find the bug in AI code" }, ["kasus-tepi", "biaya-tersembunyi"])] },
    ],
  },
  {
    id: "backend",
    title: { id: "Studi Kasus Backend", en: "Backend Case Studies" },
    summary: { id: "Masalah nyata di server dan database, dibangun dari DSA.", en: "Real problems on servers and databases, built on DSA." },
    modules: [
      {
        slug: "kasus",
        number: "B",
        title: { id: "Backend", en: "Backend" },
        topics: [
          t("backend", "n-plus-one", { id: "N+1 query", en: "N+1 queries" }, ["dsa/big-o"]),
          t("backend", "index-database", { id: "Index database", en: "Database indexes" }, ["dsa/binary-search", "dsa/b-tree"]),
          t("backend", "pagination", { id: "Pagination: offset vs cursor", en: "Pagination: offset vs cursor" }, ["dsa/big-o", "dsa/binary-search"]),
          t("backend", "cache-lru", { id: "Caching dan LRU cache", en: "Caching and LRU caches" }, ["dsa/hash-map", "dsa/linked-list"]),
          t("backend", "cache-invalidation", { id: "Cache invalidation, TTL, stampede", en: "Cache invalidation, TTL and stampedes" }, ["backend/cache-lru"]),
          t("backend", "connection-pool", { id: "Connection pool", en: "Connection pools" }, ["dsa/queue"]),
          t("backend", "rate-limiter", { id: "Rate limiter", en: "Rate limiters" }, ["dsa/queue", "dsa/sliding-window"]),
          t("backend", "load-balancer", { id: "Load balancer", en: "Load balancers" }, ["dsa/queue", "dsa/heap"]),
          t("backend", "consistent-hashing", { id: "Consistent hashing", en: "Consistent hashing" }, ["dsa/hash-function", "dsa/binary-search"]),
          t("backend", "message-queue", { id: "Message queue dan background job", en: "Message queues and background jobs" }, ["dsa/queue"]),
          t("backend", "transaction", { id: "Transaction dan race condition", en: "Transactions and race conditions" }, []),
          t("backend", "idempotency", { id: "Idempotency dan retry", en: "Idempotency and retries" }, ["dsa/hash-set"]),
          t("backend", "replication", { id: "Replication dan eventual consistency", en: "Replication and eventual consistency" }, ["dsa/queue"]),
          t("backend", "sharding", { id: "Sharding", en: "Sharding" }, ["dsa/hash-function"]),
          t("backend", "circuit-breaker", { id: "Dependency service dan circuit breaker", en: "Service dependencies and circuit breakers" }, ["dsa/topological-sort"]),
        ],
      },
    ],
  },
  {
    id: "frontend",
    title: { id: "Studi Kasus Frontend", en: "Frontend Case Studies" },
    summary: { id: "Cara browser dan framework UI bekerja, dibangun dari DSA.", en: "How browsers and UI frameworks work, built on DSA." },
    modules: [
      {
        slug: "kasus",
        number: "F",
        title: { id: "Frontend", en: "Frontend" },
        topics: [
          t("frontend", "event-loop", { id: "Event loop", en: "The event loop" }, ["dsa/stack", "dsa/queue"]),
          t("frontend", "event-bubbling", { id: "Event bubbling dan delegation", en: "Event bubbling and delegation" }, ["dsa/traversal"]),
          t("frontend", "virtual-dom", { id: "DOM dan virtual DOM diff", en: "The DOM and virtual DOM diffing" }, ["dsa/traversal"]),
          t("frontend", "re-render", { id: "Re-render dan memoization", en: "Re-renders and memoization" }, ["dsa/memoization"]),
          t("frontend", "debounce-throttle", { id: "Debounce dan throttle", en: "Debounce and throttle" }, ["dsa/queue"]),
          t("frontend", "virtualization", { id: "Virtualization list panjang", en: "Virtualizing long lists" }, ["dsa/sliding-window"]),
          t("frontend", "request-waterfall", { id: "Request waterfall vs paralel", en: "Request waterfalls vs parallel requests" }, ["dsa/topological-sort"]),
          t("frontend", "server-state", { id: "Server state cache", en: "Server state caching" }, ["dsa/hash-map"]),
          t("frontend", "autocomplete", { id: "Autocomplete", en: "Autocomplete" }, ["dsa/trie", "frontend/debounce-throttle"]),
          t("frontend", "undo-redo", { id: "Undo/redo", en: "Undo and redo" }, ["dsa/stack"]),
          t("frontend", "bundle-splitting", { id: "Bundle splitting dan tree shaking", en: "Bundle splitting and tree shaking" }, ["dsa/topological-sort"]),
          t("frontend", "rendering", { id: "CSR vs SSR vs SSG", en: "CSR vs SSR vs SSG" }, ["dsa/big-o"]),
        ],
      },
    ],
  },
];

export interface Located {
  track: Track;
  module: Module;
  topic: Topic;
  /** Path without the language prefix, e.g. "/dsa/hashing/hash-map/". */
  path: string;
}

const pathOf = (track: Track, module: Module, topic: Topic) => (track.id === "dsa" ? `/dsa/${module.slug}/${topic.slug}/` : `/${track.id}/${topic.slug}/`);

export const ALL: Located[] = TRACKS.flatMap((track) => track.modules.flatMap((module) => module.topics.map((topic) => ({ track, module, topic, path: pathOf(track, module, topic) }))));

/** A path inside the site in one language: href("en", "/dsa/") is "/en/dsa/". */
export const href = (lang: Lang, path = "/") => `/${lang}${path}`;

const BY_ID = new Map(ALL.map((entry) => [entry.topic.id, entry]));

export const find = (id: string) => BY_ID.get(id);

/** A topic's number, worked out from its place in the curriculum: "4.4" for DSA, "B10" or "F5" for case studies. */
export function numberOf(entry: Located): string {
  const i = entry.module.topics.indexOf(entry.topic) + 1;
  return entry.track.id === "dsa" ? `${entry.module.number}.${i}` : `${entry.module.number}${i}`;
}
export const trackOf = (id: TrackId) => TRACKS.find((track) => track.id === id)!;
export const requiresOf = (entry: Located) => (entry.topic.requires ?? []).map(find).filter((x): x is Located => Boolean(x));
export const usedBy = (entry: Located) => ALL.filter((other) => other.topic.requires?.includes(entry.topic.id));

export function neighbours(entry: Located) {
  const list = ALL.filter((other) => other.track.id === entry.track.id);
  const index = list.indexOf(entry);
  return { prev: list[index - 1], next: list[index + 1] };
}

/** Every "requires" link must point at a real topic. Checked at build time by the pages. */
export function brokenLinks() {
  return ALL.flatMap((entry) => (entry.topic.requires ?? []).filter((id) => !BY_ID.has(id)).map((id) => `${entry.topic.id} -> ${id}`));
}
