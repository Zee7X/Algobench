// Topic id -> lesson. A topic is "ready" exactly when it has an entry here.
import type { Lesson } from "./types";
import { lesson as bigO } from "./dsa/big-o";
import { lesson as stack } from "./dsa/stack";
import { lesson as queue } from "./dsa/queue";
import { lesson as hashMap } from "./dsa/hash-map";
import { lesson as binarySearch } from "./dsa/binary-search";
import { lesson as nPlusOne } from "./backend/n-plus-one";
import { lesson as indexDatabase } from "./backend/index-database";
import { lesson as pagination } from "./backend/pagination";
import { lesson as cacheLru } from "./backend/cache-lru";
import { lesson as cacheInvalidation } from "./backend/cache-invalidation";
import { lesson as connectionPool } from "./backend/connection-pool";
import { lesson as rateLimiter } from "./backend/rate-limiter";
import { lesson as loadBalancer } from "./backend/load-balancer";
import { lesson as consistentHashing } from "./backend/consistent-hashing";
import { lesson as messageQueue } from "./backend/message-queue";
import { lesson as transaction } from "./backend/transaction";
import { lesson as idempotency } from "./backend/idempotency";
import { lesson as replication } from "./backend/replication";
import { lesson as sharding } from "./backend/sharding";
import { lesson as circuitBreaker } from "./backend/circuit-breaker";
import { lesson as eventLoop } from "./frontend/event-loop";
import { lesson as eventBubbling } from "./frontend/event-bubbling";
import { lesson as virtualDom } from "./frontend/virtual-dom";
import { lesson as reRender } from "./frontend/re-render";
import { lesson as debounceThrottle } from "./frontend/debounce-throttle";
import { lesson as virtualization } from "./frontend/virtualization";
import { lesson as requestWaterfall } from "./frontend/request-waterfall";
import { lesson as serverState } from "./frontend/server-state";
import { lesson as autocomplete } from "./frontend/autocomplete";
import { lesson as undoRedo } from "./frontend/undo-redo";
import { lesson as bundleSplitting } from "./frontend/bundle-splitting";
import { lesson as rendering } from "./frontend/rendering";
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
import { lesson as binarySearchJawaban } from "./dsa/binary-search-jawaban";
import { lesson as sortingSederhana } from "./dsa/sorting-sederhana";
import { lesson as mergeSort } from "./dsa/merge-sort";
import { lesson as quickSort } from "./dsa/quick-sort";
import { lesson as stabilitasSort } from "./dsa/stabilitas-sort";
import { lesson as twoPointers } from "./dsa/two-pointers";
import { lesson as slidingWindow } from "./dsa/sliding-window";
import { lesson as prefixSum } from "./dsa/prefix-sum";
import { lesson as greedy } from "./dsa/greedy";
import { lesson as traversal } from "./dsa/traversal";
import { lesson as bst } from "./dsa/bst";
import { lesson as balancing } from "./dsa/balancing";
import { lesson as bTree } from "./dsa/b-tree";
import { lesson as trie } from "./dsa/trie";
import { lesson as heap } from "./dsa/heap";
import { lesson as topK } from "./dsa/top-k";
import { lesson as representasiGraph } from "./dsa/representasi-graph";
import { lesson as bfs } from "./dsa/bfs";
import { lesson as dfs } from "./dsa/dfs";
import { lesson as dijkstra } from "./dsa/dijkstra";
import { lesson as topologicalSort } from "./dsa/topological-sort";
import { lesson as unionFind } from "./dsa/union-find";
import { lesson as memoization } from "./dsa/memoization";
import { lesson as tabulation } from "./dsa/tabulation";
import { lesson as dpKlasik } from "./dsa/dp-klasik";
import { lesson as invariant } from "./dsa/invariant";
import { lesson as kasusTepi } from "./dsa/kasus-tepi";
import { lesson as floatingPoint } from "./dsa/floating-point";
import { lesson as reviewKodeAi } from "./dsa/review-kode-ai";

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
  "dsa/binary-search-jawaban": binarySearchJawaban,
  "dsa/sorting-sederhana": sortingSederhana,
  "dsa/merge-sort": mergeSort,
  "dsa/quick-sort": quickSort,
  "dsa/stabilitas-sort": stabilitasSort,
  "dsa/two-pointers": twoPointers,
  "dsa/sliding-window": slidingWindow,
  "dsa/prefix-sum": prefixSum,
  "dsa/greedy": greedy,
  "dsa/traversal": traversal,
  "dsa/bst": bst,
  "dsa/balancing": balancing,
  "dsa/b-tree": bTree,
  "dsa/trie": trie,
  "dsa/heap": heap,
  "dsa/top-k": topK,
  "dsa/representasi-graph": representasiGraph,
  "dsa/bfs": bfs,
  "dsa/dfs": dfs,
  "dsa/dijkstra": dijkstra,
  "dsa/topological-sort": topologicalSort,
  "dsa/union-find": unionFind,
  "dsa/memoization": memoization,
  "dsa/tabulation": tabulation,
  "dsa/dp-klasik": dpKlasik,
  "dsa/invariant": invariant,
  "dsa/kasus-tepi": kasusTepi,
  "dsa/floating-point": floatingPoint,
  "dsa/review-kode-ai": reviewKodeAi,
  "backend/n-plus-one": nPlusOne,
  "backend/index-database": indexDatabase,
  "backend/pagination": pagination,
  "backend/cache-lru": cacheLru,
  "backend/cache-invalidation": cacheInvalidation,
  "backend/connection-pool": connectionPool,
  "backend/rate-limiter": rateLimiter,
  "backend/load-balancer": loadBalancer,
  "backend/consistent-hashing": consistentHashing,
  "backend/message-queue": messageQueue,
  "backend/transaction": transaction,
  "backend/idempotency": idempotency,
  "backend/replication": replication,
  "backend/sharding": sharding,
  "backend/circuit-breaker": circuitBreaker,
  "frontend/event-loop": eventLoop,
  "frontend/event-bubbling": eventBubbling,
  "frontend/virtual-dom": virtualDom,
  "frontend/re-render": reRender,
  "frontend/debounce-throttle": debounceThrottle,
  "frontend/virtualization": virtualization,
  "frontend/request-waterfall": requestWaterfall,
  "frontend/server-state": serverState,
  "frontend/autocomplete": autocomplete,
  "frontend/undo-redo": undoRedo,
  "frontend/bundle-splitting": bundleSplitting,
  "frontend/rendering": rendering,
};

export const READY = Object.keys(LESSONS);
