// Step-by-step frames for backend cases B2 to B6: indexes, pagination, caches and connection pools.
import { cellX, row } from "@/components/board/scenes";
import type { Block, BlockState, Frame, Link } from "@/components/board/types";
import type { Lang } from "@/lib/i18n";

const L = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);

/** A labelled box standing for a whole system part: a database, a cache, a server. */
const DRUMS = new Set(["db", "p", "r1", "r2", "keys"]);
const box = (id: string, x: number, y: number, label: string, state: BlockState = "idle", w = 28, h = 10, sub?: string, d = 14): Block =>
  DRUMS.has(id) ? { id, x, y, w: Math.max(w * 0.8, 22), d: Math.max(d, w * 0.8), h: Math.max(h, 12), label, state, sub, kind: "database" } : { id, x, y, w, d, h, label, state, sub, kind: "server" };
const note = (x: number, y: number, text: string, tone: "hi" | "mid" | "lo" = "mid") => ({ x, y, text, tone });

// ---------------------------------------------------------------------------
// B2 Database index: find every order of user 42 by scanning the table, or through a sorted index.

export const ORDERS = [7, 42, 3, 19, 42, 8, 25, 11, 3, 30, 42, 14, 9, 21, 5, 17];

export function indexFrames(target: number, mode: "scan" | "index", lang: Lang): Frame[] {
  const t = L(lang);
  const n = ORDERS.length;
  const P = 15;
  const frames: Frame[] = [];
  const tableY = -18, indexY = 18;
  const sorted = ORDERS.map((u, row) => ({ u, row })).sort((a, b) => a.u - b.u || a.row - b.row);
  const table = (state: (i: number) => BlockState) => row(ORDERS.map((u, i) => ({ label: String(u), state: state(i), sub: `#${i + 1}` })), { y: tableY, pitch: P, w: 12, prefix: "t" });
  const notes = [note(cellX(0, n, P) - 24, tableY, t("tabel", "table")), ...(mode === "index" ? [note(cellX(0, n, P) - 24, indexY, "index")] : [])];
  if (mode === "scan") {
    const found: number[] = [];
    frames.push({ scene: { blocks: table(() => "idle"), notes }, say: t(`SELECT * FROM orders WHERE user_id = ${target}. Tanpa index, baris di tabel tersimpan dalam urutan masuk, jadi database harus membaca semuanya.`, `SELECT * FROM orders WHERE user_id = ${target}. Without an index, rows sit in the order they arrived, so the database has to read them all.`), readout: t("0 baris dibaca", "0 rows read") });
    for (let i = 0; i < n; i++) {
      if (ORDERS[i] === target) found.push(i);
      frames.push({ scene: { blocks: table((k) => (found.includes(k) ? "done" : k === i ? "compare" : k < i ? "out" : "idle")), notes }, say: ORDERS[i] === target ? t(`Baris #${i + 1}: user ${target}. Simpan.`, `Row #${i + 1}: user ${target}. Keep it.`) : t(`Baris #${i + 1}: user ${ORDERS[i]}. Bukan.`, `Row #${i + 1}: user ${ORDERS[i]}. No.`), readout: t(`${i + 1} baris dibaca`, `${i + 1} rows read`) });
    }
    frames.push({ scene: { blocks: table((k) => (found.includes(k) ? "done" : "out")), notes }, say: t(`${found.length} pesanan ditemukan, tapi ${n} baris dibaca. Dengan 10 juta pesanan, ini 10 juta baris untuk setiap kali halaman dibuka: full table scan.`, `${found.length} orders found, but ${n} rows read. With 10 million orders, that's 10 million rows every time the page opens: a full table scan.`), readout: t(`${n} baris dibaca`, `${n} rows read`) });
    return frames;
  }
  const index = (state: (i: number) => BlockState) => row(sorted.map((e, i) => ({ label: String(e.u), state: state(i), sub: `#${e.row + 1}` })), { y: indexY, pitch: P, w: 12, prefix: "x" });
  frames.push({ scene: { blocks: [...table(() => "idle"), ...index(() => "idle")], notes }, say: t(`CREATE INDEX ON orders (user_id). Index adalah salinan kolom user_id yang sudah urut, masing-masing dengan alamat barisnya (#). Di database sungguhan bentuknya B-tree.`, `CREATE INDEX ON orders (user_id). An index is a sorted copy of the user_id column, each entry pointing at its row (#). In a real database it's a B-tree.`), readout: t("0 langkah", "0 steps") });
  let lo = 0, hi = n, steps = 0;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    steps++;
    const right = sorted[mid].u < target;
    frames.push({ scene: { blocks: [...table(() => "idle"), ...index((k) => (k === mid ? "compare" : k < lo || k >= hi ? "out" : "idle"))], notes }, say: right ? t(`Index posisi ${mid}: ${sorted[mid].u} < ${target}. Target ada di kanan.`, `Index position ${mid}: ${sorted[mid].u} < ${target}. The target is to the right.`) : t(`Index posisi ${mid}: ${sorted[mid].u}, tidak kurang dari ${target}, jadi entri ${target} pertama ada di sini atau di kiri.`, `Index position ${mid}: ${sorted[mid].u}, not below ${target}, so the first ${target} entry is here or to the left.`), readout: t(`${steps} langkah index`, `${steps} index step${steps === 1 ? "" : "s"}`) });
    if (right) lo = mid + 1;
    else hi = mid;
  }
  const hits: number[] = [];
  for (let i = lo; i < n && sorted[i].u === target; i++) hits.push(i);
  const rows = hits.map((i) => sorted[i].row);
  const links: Link[] = hits.map((i) => ({ from: [cellX(i, n, P), indexY], to: [cellX(sorted[i].row, n, P), tableY], directed: true, gap: 6, state: "active" }));
  frames.push({ scene: { blocks: [...table((k) => (rows.includes(k) ? "done" : "idle")), ...index((k) => (hits.includes(k) ? "done" : "out"))], links, notes }, say: t(`Entri ${target} berjajar karena index urut. Baca ${hits.length} entri, lalu ambil ${hits.length} baris yang ditunjuk. Baris lain tidak disentuh sama sekali.`, `The ${target} entries sit together because the index is sorted. Read ${hits.length} entries, then fetch the ${hits.length} rows they point to. No other row is touched.`), readout: t(`${steps} langkah + ${hits.length} baris`, `${steps} steps + ${hits.length} rows`) });
  return frames;
}

// ---------------------------------------------------------------------------
// B3 Pagination: page 4 of 4 rows each, by OFFSET or by a cursor.

export function pageFrames(mode: "offset" | "cursor", lang: Lang): Frame[] {
  const t = L(lang);
  const total = 20, size = 4, page = 4;
  const ids = Array.from({ length: total }, (_, i) => i + 1);
  const P = 14;
  const start = (page - 1) * size;
  const frames: Frame[] = [];
  const scene = (state: (i: number) => BlockState): Frame["scene"] => ({ blocks: row(ids.map((id, i) => ({ label: String(id), state: state(i), sub: "" })), { pitch: P, w: 11 }), notes: [note(cellX(0, total, P) - 22, 0, "id")] });
  if (mode === "offset") {
    frames.push({ scene: scene(() => "idle"), say: t(`Halaman ${page}: ORDER BY id LIMIT ${size} OFFSET ${start}. Database tidak bisa melompat ke baris ke-${start + 1}; ia harus menghitung dari awal.`, `Page ${page}: ORDER BY id LIMIT ${size} OFFSET ${start}. The database can't jump to row ${start + 1}; it has to count from the start.`), readout: t("0 baris dibaca", "0 rows read") });
    for (let chunk = 0; chunk < start; chunk += size) frames.push({ scene: scene((i) => (i < chunk + size ? "out" : "idle")), say: t(`Baca baris ${chunk + 1} sampai ${chunk + size}, lalu buang. Halaman ${page} tidak membutuhkannya.`, `Read rows ${chunk + 1} to ${chunk + size}, then throw them away. Page ${page} doesn't need them.`), readout: t(`${chunk + size} baris dibaca`, `${chunk + size} rows read`) });
    frames.push({ scene: scene((i) => (i < start ? "out" : i < start + size ? "done" : "idle")), say: t(`Baru sekarang ambil ${size} baris yang dikirim. Total dibaca ${start + size} untuk ${size} hasil. Halaman 10.000 membaca 40.000 baris; makin jauh, makin lambat.`, `Only now take the ${size} rows to send. ${start + size} read for ${size} results. Page 10,000 reads 40,000 rows; the further you go, the slower it gets.`), readout: t(`${start + size} baris dibaca`, `${start + size} rows read`) });
    return frames;
  }
  const last = ids[start - 1];
  frames.push({ scene: scene((i) => (i < start ? "ghost" : "idle")), say: t(`Halaman sebelumnya berakhir di id ${last}. Kirim itu sebagai cursor: WHERE id > ${last} ORDER BY id LIMIT ${size}.`, `The previous page ended at id ${last}. Send that as the cursor: WHERE id > ${last} ORDER BY id LIMIT ${size}.`), readout: t("0 baris dibaca", "0 rows read") });
  frames.push({ scene: scene((i) => (i === start ? "compare" : i < start ? "ghost" : "idle")), say: t(`id punya index (primary key), jadi database langsung turun ke id ${last + 1} lewat B-tree, tanpa membaca baris sebelumnya.`, `id has an index (the primary key), so the database goes straight to id ${last + 1} through the B-tree, without reading the rows before it.`), readout: t("lompat lewat index", "jump via index") });
  for (let k = 1; k <= size; k++) frames.push({ scene: scene((i) => (i >= start && i < start + k ? "done" : i < start ? "ghost" : "idle")), say: t(`Baca id ${ids[start + k - 1]}.`, `Read id ${ids[start + k - 1]}.`), readout: t(`${k} baris dibaca`, `${k} rows read`) });
  frames.push({ scene: scene((i) => (i >= start && i < start + size ? "done" : i < start ? "ghost" : "idle")), say: t(`${size} baris dibaca untuk ${size} hasil, di halaman berapa pun. Kirim id ${ids[start + size - 1]} sebagai cursor halaman berikutnya.`, `${size} rows read for ${size} results, on any page. Send id ${ids[start + size - 1]} as the next page's cursor.`), readout: t(`${size} baris dibaca`, `${size} rows read`) });
  return frames;
}

// ---------------------------------------------------------------------------
// B4 A cache that holds three items: least recently used (LRU) or first in, first out (FIFO).

export const ACCESSES = ["A", "B", "C", "A", "D", "A", "B", "E", "A"];

export function cacheFrames(policy: "lru" | "fifo", lang: Lang): Frame[] {
  const t = L(lang);
  const cap = 3;
  const cache: string[] = []; // index 0 = the side that gets evicted last
  const frames: Frame[] = [];
  let hits = 0, misses = 0;
  const P = 18;
  const scene = (cur: number, hit?: string, fresh?: string, evicted?: string, db = false): Frame["scene"] => {
    const slots: Block[] = Array.from({ length: cap }, (_, i): Block => {
      const k = cache[i];
      return { id: `slot${i}`, x: cellX(i, cap, P), y: 0, w: 14, d: 12, h: k ? 10 : 2, label: k ?? "", state: k === hit ? "done" : k === fresh ? "active" : k ? "idle" : "ghost", sub: i === 0 ? (policy === "lru" ? t("terbaru", "newest") : t("masuk terakhir", "newest in")) : i === cap - 1 ? t("dibuang dulu", "evicted next") : "" };
    });
    const out: Block[] = evicted ? [{ id: `ev-${evicted}`, x: cellX(cap - 1, cap, P) + 26, y: 0, w: 12, d: 10, h: 4, label: evicted, state: "out" }] : [];
    const stream = row(ACCESSES.map((k, i) => ({ label: k, state: (i === cur ? "compare" : i < cur ? "out" : "idle") as BlockState })), { y: 46, pitch: 14, w: 11, index: false, prefix: "q" });
    return { blocks: [...slots, ...out, ...stream, box("db", 0, -32, "DB", db ? "active" : "idle", 26, 12)], links: db ? [{ from: [0, -32], to: [cellX(0, cap, P), 0], directed: true, gap: 7, state: "active" }] : [], notes: [note(cellX(0, ACCESSES.length, 14) - 24, 46, t("request", "requests")), note(cellX(0, cap, P) - 24, 0, "cache")] };
  };
  const ro = () => t(`${hits} hit · ${misses} miss`, `${hits} hit${hits === 1 ? "" : "s"} · ${misses} miss${misses === 1 ? "" : "es"}`);
  frames.push({ scene: scene(-1), say: policy === "lru" ? t("Cache muat 3 item. LRU: kalau penuh, buang yang paling lama tidak dipakai. Setiap kali item dipakai, ia pindah ke depan.", "The cache holds 3 items. LRU: when full, evict whatever has gone unused the longest. Every time an item is used, it moves to the front.") : t("Cache muat 3 item. FIFO: kalau penuh, buang yang paling lama masuk, tidak peduli seberapa sering dipakai.", "The cache holds 3 items. FIFO: when full, evict whatever went in first, however often it's used."), readout: ro() });
  ACCESSES.forEach((k, i) => {
    const at = cache.indexOf(k);
    if (at >= 0) {
      hits++;
      if (policy === "lru") {
        cache.splice(at, 1);
        cache.unshift(k);
      }
      frames.push({ scene: scene(i, k), say: policy === "lru" ? t(`${k}: hit, langsung dari memori. Pindahkan ${k} ke depan: ia baru saja dipakai.`, `${k}: a hit, straight from memory. Move ${k} to the front: it was just used.`) : t(`${k}: hit. FIFO tidak mengubah urutan.`, `${k}: a hit. FIFO doesn't change the order.`), readout: ro() });
      return;
    }
    misses++;
    const evicted = cache.length === cap ? cache.pop() : undefined;
    cache.unshift(k);
    frames.push({ scene: scene(i, undefined, k, evicted, true), say: evicted ? t(`${k}: miss, ambil dari database (lambat). Cache penuh, jadi ${evicted} dibuang.`, `${k}: a miss, fetch from the database (slow). The cache is full, so ${evicted} is evicted.`) : t(`${k}: miss, ambil dari database (lambat) dan simpan di cache.`, `${k}: a miss, fetch from the database (slow) and keep it in the cache.`), readout: ro() });
  });
  frames.push({ scene: scene(ACCESSES.length), say: t(`${hits} dari ${ACCESSES.length} request dilayani cache. A dipakai paling sering; ${policy === "lru" ? "LRU menjaganya tetap di cache." : "FIFO tetap membuangnya karena ia masuk paling awal."}`, `${hits} of ${ACCESSES.length} requests served from the cache. A is used most often; ${policy === "lru" ? "LRU keeps it in." : "FIFO throws it out anyway because it went in first."}`), readout: ro() });
  return frames;
}

// ---------------------------------------------------------------------------
// B5 A popular key expires and six requests arrive at once: a cache stampede, or one shared refill.

export function stampedeFrames(mode: "none" | "lock", lang: Lang): Frame[] {
  const t = L(lang);
  const N = 6, P = 18;
  const frames: Frame[] = [];
  let queries = 0;
  const cx = (i: number) => cellX(i, N, P);
  const scene = (o: { cache: string; cacheState: BlockState; client: (i: number) => BlockState; toCache?: (i: number) => boolean; toDb?: (i: number) => boolean; db?: BlockState; dbLabel?: string }): Frame["scene"] => {
    const clients = Array.from({ length: N }, (_, i): Block => ({ id: `c${i}`, x: cx(i), y: 36, w: 9, h: 10, sub: `u${i + 1}`, state: o.client(i), kind: "person" }));
    const links: Link[] = [];
    for (let i = 0; i < N; i++) {
      if (o.toCache?.(i)) links.push({ from: [cx(i), 36], to: [0, 4], directed: true, gap: 8, state: "active" });
      if (o.toDb?.(i)) links.push({ from: [cx(i), 36], to: [0, -34], directed: true, gap: 8, state: "active" });
    }
    return { blocks: [...clients, box("cache", 0, 4, o.cache, o.cacheState, 40, 10), box("db", 0, -34, o.dbLabel ?? "DB", o.db ?? "idle", 30, 14)], links, notes: [note(-34, 4, "cache"), note(cx(0) - 20, 36, t("pengguna", "users"))] };
  };
  const ro = () => t(`${queries} query ke DB`, `${queries} DB quer${queries === 1 ? "y" : "ies"}`);
  for (const ttl of [3, 2, 1]) frames.push({ scene: scene({ cache: `price · TTL ${ttl}s`, cacheState: "done", client: () => "idle" }), say: ttl === 3 ? t("Harga produk populer ada di cache dengan TTL (time to live) 3 detik. Selama masih berlaku, semua request dilayani dari cache.", "A popular product's price is cached with a TTL (time to live) of 3 seconds. While it's valid, every request is served from the cache.") : t(`TTL tinggal ${ttl} detik.`, `${ttl} second${ttl === 1 ? "" : "s"} of TTL left.`), readout: ro() });
  frames.push({ scene: scene({ cache: t("kedaluwarsa", "expired"), cacheState: "out", client: () => "compare", toCache: () => true }), say: t(`TTL habis. Di saat yang sama, ${N} pengguna membuka halaman produk. Semuanya miss.`, `The TTL runs out. At that very moment, ${N} users open the product page. All of them miss.`), readout: ro() });
  if (mode === "none") {
    queries = N;
    frames.push({ scene: scene({ cache: t("kosong", "empty"), cacheState: "out", client: () => "active", toDb: () => true, db: "compare", dbLabel: `DB · ${N}×` }), say: t(`Setiap request berpikir "cache kosong, saya isi". ${N} query yang sama persis menghantam database sekaligus. Di situs besar ini ribuan query, dan database bisa tumbang: cache stampede.`, `Every request thinks "the cache is empty, I'll fill it". ${N} identical queries hit the database at once. On a big site that's thousands, and the database can fall over: a cache stampede.`), readout: ro() });
    frames.push({ scene: scene({ cache: `price · TTL 3s`, cacheState: "done", client: () => "done", db: "idle" }), say: t(`Cache terisi ${N} kali dengan nilai yang sama. ${N - 1} dari ${N} query itu sia-sia.`, `The cache is filled ${N} times with the same value. ${N - 1} of those ${N} queries were wasted.`), readout: ro() });
    return frames;
  }
  queries = 1;
  frames.push({ scene: scene({ cache: t("mengisi ulang…", "refilling…"), cacheState: "mark", client: (i) => (i === 0 ? "active" : "mark"), toDb: (i) => i === 0, db: "active" }), say: t(`u1 mendapat kunci (lock) untuk mengisi ulang dan pergi ke database. ${N - 1} lainnya melihat kunci itu dan menunggu hasil yang sama, bukan ikut bertanya.`, `u1 gets the lock to refill and goes to the database. The other ${N - 1} see the lock and wait for the same result instead of asking too.`), readout: ro() });
  frames.push({ scene: scene({ cache: `price · TTL 3s`, cacheState: "done", client: () => "done", toCache: () => true }), say: t(`Satu query, satu pengisian, dan keenam pengguna mendapat harga yang sama. Polanya disebut single-flight atau request coalescing.`, `One query, one refill, and all six users get the same price. The pattern is called single-flight or request coalescing.`), readout: ro() });
  return frames;
}

// ---------------------------------------------------------------------------
// B6 Connection pool: six requests share three open connections, or each opens its own.

interface Req {
  id: string;
  at: number;
}

const REQS: Req[] = [
  { id: "r1", at: 0 },
  { id: "r2", at: 0 },
  { id: "r3", at: 0 },
  { id: "r4", at: 1 },
  { id: "r5", at: 1 },
  { id: "r6", at: 2 },
];
const WORK = 2;

export function poolFrames(mode: "pool" | "open", lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  const slotsN = mode === "pool" ? 3 : 4; // pool size, or the database's connection limit
  const slots: Array<{ req: string; left: number; handshake: number } | null> = Array(slotsN).fill(null);
  const waiting: string[] = [];
  const done: string[] = [];
  const rejected: string[] = [];
  const P = 20;
  const scene = (lit: string[] = []): Frame["scene"] => {
    const s = slots.map((c, i): Block => ({ id: `s${i}`, x: cellX(i, slotsN, P), y: -4, w: 16, d: 12, h: c ? 9 : 3, label: c ? (c.handshake ? `${c.req}…` : c.req) : "", state: c ? (c.handshake ? "mark" : lit.includes(c.req) ? "active" : "compare") : "ghost", sub: mode === "pool" ? `conn ${i + 1}` : "" }));
    const q = waiting.map((r, i): Block => ({ id: `w${r}`, x: cellX(i, 6, 14), y: 26, w: 11, d: 9, h: 5, label: r, state: "idle" }));
    const d = [...done.map((r): [string, BlockState] => [r, "done"]), ...rejected.map((r): [string, BlockState] => [r, "out"])].map(([r, st], i): Block => ({ id: `d${r}`, x: cellX(i, 6, 14), y: 46, w: 11, d: 9, h: 5, label: st === "out" ? `${r} x` : r, state: st }));
    return { blocks: [box("db", 0, -34, mode === "pool" ? "DB" : t("DB · maks 4", "DB · max 4"), "idle", 34, 12), ...s, ...q, ...d], notes: [note(cellX(0, 6, 14) - 24, 26, t("antre", "waiting")), note(cellX(0, 6, 14) - 24, 46, t("selesai", "done")), note(cellX(0, slotsN, P) - 26, -4, mode === "pool" ? "pool" : t("koneksi", "conns"))] };
  };
  frames.push({ scene: scene(), say: mode === "pool" ? t("Pool berisi 3 koneksi yang sudah terbuka dan dipakai bergantian. Membuka koneksi baru ke database butuh handshake TCP, TLS, dan login: lambat.", "The pool holds 3 connections that are already open and shared in turn. Opening a new database connection needs a TCP handshake, TLS and a login: slow.") : t("Tanpa pool: setiap request membuka koneksinya sendiri (handshake 1 tik), lalu menutupnya. Database hanya mengizinkan 4 koneksi sekaligus.", "No pool: every request opens its own connection (a 1-tick handshake), then closes it. The database only allows 4 connections at once."), readout: t("tik 0", "tick 0") });
  for (let tick = 0; tick < 12; tick++) {
    const events: string[] = [];
    const lit: string[] = [];
    // finish work
    slots.forEach((c, i) => {
      if (!c) return;
      if (c.handshake) {
        c.handshake--;
        return;
      }
      c.left--;
      if (c.left === 0) {
        done.push(c.req);
        events.push(t(`${c.req} selesai${mode === "pool" ? ", koneksinya kembali ke pool" : " dan menutup koneksi"}`, `${c.req} finishes${mode === "pool" ? ", its connection goes back to the pool" : " and closes its connection"}`));
        slots[i] = null;
      }
    });
    for (const r of REQS.filter((r) => r.at === tick)) waiting.push(r.id);
    // hand out connections
    while (waiting.length) {
      const free = slots.indexOf(null);
      if (free < 0) break;
      const r = waiting.shift()!;
      slots[free] = { req: r, left: WORK, handshake: mode === "open" ? 1 : 0 };
      lit.push(r);
      events.push(mode === "pool" ? t(`${r} langsung memakai conn ${free + 1}`, `${r} takes conn ${free + 1} straight away`) : t(`${r} membuka koneksi baru`, `${r} opens a new connection`));
    }
    if (mode === "open")
      while (waiting.length) {
        const r = waiting.shift()!;
        rejected.push(r);
        events.push(t(`${r} ditolak: "too many connections"`, `${r} is refused: "too many connections"`));
      }
    else if (waiting.length) events.push(t(`${waiting.join(", ")} menunggu koneksi kosong`, `${waiting.join(", ")} wait for a free connection`));
    if (!events.length) events.push(t("semua masih bekerja", "everyone is still working"));
    frames.push({ scene: scene(lit), say: `${t("Tik", "Tick")} ${tick + 1}: ${events.join(". ")}.`, readout: t(`tik ${tick + 1}`, `tick ${tick + 1}`) });
    if (done.length + rejected.length === REQS.length) break;
  }
  frames.push({ scene: scene(), say: mode === "pool" ? t(`Keenam request selesai dengan hanya 3 koneksi. Yang datang saat pool penuh menunggu sebentar, dan database tidak pernah kebanjiran koneksi.`, `All six requests finish with just 3 connections. Those arriving while the pool is full wait briefly, and the database is never flooded with connections.`) : t(`${done.length} selesai, ${rejected.length} ditolak dengan error. Setiap request juga membuang waktu untuk handshake. Inilah yang terjadi pada aplikasi serverless tanpa pooler seperti PgBouncer.`, `${done.length} finished, ${rejected.length} refused with an error. Every request also wasted time on a handshake. This is what happens to serverless apps without a pooler like PgBouncer.`), readout: mode === "pool" ? t("0 ditolak", "0 refused") : t(`${rejected.length} ditolak`, `${rejected.length} refused`) });
  return frames;
}
