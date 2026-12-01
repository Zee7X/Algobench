// The whole curriculum in one place: order, titles and the links between topics.
// Pages, navigation and the "dibangun dari / dipakai di" boxes are all generated from this file.

export type TrackId = "dsa" | "backend" | "frontend";

export interface Topic {
  /** Unique id, also used in "requires" links, e.g. "dsa/hash-map". */
  id: string;
  slug: string;
  title: string;
  /** Ids of topics this one is built on. */
  requires?: string[];
  /** True once the topic page has its figure and content. */
  ready?: boolean;
}

export interface Module {
  slug: string;
  number: string;
  title: string;
  topics: Topic[];
}

export interface Track {
  id: TrackId;
  title: string;
  summary: string;
  modules: Module[];
}

const t = (track: TrackId, slug: string, title: string, requires?: string[], ready?: boolean): Topic => ({ id: `${track}/${slug}`, slug, title, requires, ready });
const d = (slug: string, title: string, requires?: string[]) => t("dsa", slug, title, requires?.map((r) => `dsa/${r}`));

export const TRACKS: Track[] = [
  {
    id: "dsa",
    title: "Struktur Data & Algoritma",
    summary: "Fondasi untuk backend dan frontend: biaya, struktur data, dan pola algoritma.",
    modules: [
      { slug: "biaya", number: "0", title: "Cara berpikir biaya", topics: [d("algoritma", "Algoritma, langkah, dan ukuran input"), d("big-o", "Big-O", ["algoritma"]), d("kasus", "Best, average, worst case", ["big-o"]), d("memori", "Kompleksitas memori", ["big-o"]), d("biaya-tersembunyi", "Biaya tersembunyi", ["big-o"])] },
      { slug: "linear", number: "1", title: "Struktur data linear", topics: [d("array", "Array dan dynamic array", ["big-o"]), d("linked-list", "Linked list", ["array"]), d("array-vs-linked-list", "Array vs linked list di dunia nyata", ["linked-list"]), d("stack", "Stack", ["array"]), d("queue", "Queue dan circular queue", ["array"]), d("deque", "Deque", ["queue"])] },
      { slug: "hashing", number: "2", title: "Hashing", topics: [d("hash-function", "Hash function", ["big-o"]), d("hash-map", "Hash map dan collision", ["hash-function", "array"]), d("load-factor", "Load factor dan rehash", ["hash-map"]), d("hash-set", "Hash set", ["hash-map"])] },
      { slug: "rekursi", number: "3", title: "Rekursi", topics: [d("rekursi", "Rekursi dan call stack", ["stack"]), d("base-case", "Base case dan stack overflow", ["rekursi"]), d("rekursi-vs-iterasi", "Rekursi vs iterasi", ["rekursi"])] },
      { slug: "searching-sorting", number: "4", title: "Searching dan sorting", topics: [d("binary-search", "Linear search vs binary search", ["big-o", "array"]), d("binary-search-jawaban", "Binary search pada jawaban", ["binary-search"]), d("sorting-sederhana", "Bubble, selection, insertion sort", ["big-o"]), d("merge-sort", "Merge sort", ["rekursi", "sorting-sederhana"]), d("quick-sort", "Quick sort", ["rekursi", "sorting-sederhana"]), d("stabilitas-sort", "Stabilitas sort", ["merge-sort"])] },
      { slug: "pola", number: "5", title: "Pola algoritma", topics: [d("two-pointers", "Two pointers", ["array"]), d("sliding-window", "Sliding window", ["two-pointers"]), d("prefix-sum", "Prefix sum", ["array"]), d("greedy", "Greedy", ["big-o"])] },
      { slug: "tree", number: "6", title: "Tree", topics: [d("traversal", "Tree dan traversal", ["rekursi", "queue"]), d("bst", "Binary search tree", ["traversal", "binary-search"]), d("balancing", "Tree tidak seimbang", ["bst"]), d("b-tree", "B-tree", ["bst"]), d("trie", "Trie", ["traversal"])] },
      { slug: "heap", number: "7", title: "Heap", topics: [d("heap", "Heap dan priority queue", ["array", "traversal"]), d("top-k", "Top-K dan heap sort", ["heap"])] },
      { slug: "graph", number: "8", title: "Graph", topics: [d("representasi-graph", "Representasi graph", ["array", "hash-map"]), d("bfs", "BFS", ["representasi-graph", "queue"]), d("dfs", "DFS", ["representasi-graph", "stack"]), d("dijkstra", "Shortest path (Dijkstra)", ["bfs", "heap"]), d("topological-sort", "Topological sort", ["dfs"]), d("union-find", "Union-find", ["representasi-graph"])] },
      { slug: "dp", number: "9", title: "Dynamic programming", topics: [d("memoization", "Memoization", ["rekursi", "hash-map"]), d("tabulation", "Tabulation", ["memoization"]), d("dp-klasik", "Knapsack, LCS, coin change", ["tabulation"])] },
      { slug: "kebenaran", number: "10", title: "Kebenaran dan review kode AI", topics: [d("invariant", "Invariant loop", ["big-o"]), d("kasus-tepi", "Kasus tepi", ["invariant"]), d("floating-point", "Floating point", []), d("review-kode-ai", "Latihan: temukan bug di kode AI", ["kasus-tepi", "biaya-tersembunyi"])] },
    ],
  },
  {
    id: "backend",
    title: "Studi Kasus Backend",
    summary: "Masalah nyata di server dan database, dibangun dari DSA.",
    modules: [
      {
        slug: "kasus",
        number: "B",
        title: "Backend",
        topics: [
          t("backend", "n-plus-one", "N+1 query", ["dsa/big-o"]),
          t("backend", "index-database", "Index database", ["dsa/binary-search", "dsa/b-tree"]),
          t("backend", "pagination", "Pagination: offset vs cursor", ["dsa/big-o", "dsa/binary-search"]),
          t("backend", "cache-lru", "Caching dan LRU cache", ["dsa/hash-map", "dsa/linked-list"]),
          t("backend", "cache-invalidation", "Cache invalidation, TTL, stampede", ["backend/cache-lru"]),
          t("backend", "connection-pool", "Connection pool", ["dsa/queue"]),
          t("backend", "rate-limiter", "Rate limiter", ["dsa/queue", "dsa/sliding-window"]),
          t("backend", "load-balancer", "Load balancer", ["dsa/queue", "dsa/heap"]),
          t("backend", "consistent-hashing", "Consistent hashing", ["dsa/hash-function", "dsa/binary-search"]),
          t("backend", "message-queue", "Message queue dan background job", ["dsa/queue"]),
          t("backend", "transaction", "Transaction dan race condition", []),
          t("backend", "idempotency", "Idempotency dan retry", ["dsa/hash-set"]),
          t("backend", "replication", "Replication dan eventual consistency", ["dsa/queue"]),
          t("backend", "sharding", "Sharding", ["dsa/hash-function"]),
          t("backend", "circuit-breaker", "Dependency service dan circuit breaker", ["dsa/topological-sort"]),
        ],
      },
    ],
  },
  {
    id: "frontend",
    title: "Studi Kasus Frontend",
    summary: "Cara browser dan framework UI bekerja, dibangun dari DSA.",
    modules: [
      {
        slug: "kasus",
        number: "F",
        title: "Frontend",
        topics: [
          t("frontend", "event-loop", "Event loop", ["dsa/stack", "dsa/queue"]),
          t("frontend", "event-bubbling", "Event bubbling dan delegation", ["dsa/traversal"]),
          t("frontend", "virtual-dom", "DOM dan virtual DOM diff", ["dsa/traversal"]),
          t("frontend", "re-render", "Re-render dan memoization", ["dsa/memoization"]),
          t("frontend", "debounce-throttle", "Debounce dan throttle", ["dsa/queue"]),
          t("frontend", "virtualization", "Virtualization list panjang", ["dsa/sliding-window"]),
          t("frontend", "request-waterfall", "Request waterfall vs paralel", ["dsa/topological-sort"]),
          t("frontend", "server-state", "Server state cache", ["dsa/hash-map"]),
          t("frontend", "autocomplete", "Autocomplete", ["dsa/trie", "frontend/debounce-throttle"]),
          t("frontend", "undo-redo", "Undo/redo", ["dsa/stack"]),
          t("frontend", "bundle-splitting", "Bundle splitting dan tree shaking", ["dsa/topological-sort"]),
          t("frontend", "rendering", "CSR vs SSR vs SSG", ["dsa/big-o"]),
        ],
      },
    ],
  },
];

export interface Located {
  track: Track;
  module: Module;
  topic: Topic;
  href: string;
}

const hrefOf = (track: Track, module: Module, topic: Topic) => (track.id === "dsa" ? `/dsa/${module.slug}/${topic.slug}/` : `/${track.id}/${topic.slug}/`);

export const ALL: Located[] = TRACKS.flatMap((track) => track.modules.flatMap((module) => module.topics.map((topic) => ({ track, module, topic, href: hrefOf(track, module, topic) }))));

const BY_ID = new Map(ALL.map((entry) => [entry.topic.id, entry]));

export const find = (id: string) => BY_ID.get(id);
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
