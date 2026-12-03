// Step-by-step frames for backend cases B7 to B11: rate limiting, load balancing,
// consistent hashing, message queues and race conditions.
import { cellX } from "@/components/board/scenes";
import type { Block, BlockState, Frame, Link } from "@/components/board/types";
import { fnv1a } from "@/figures/hash-map/model";
import type { Lang } from "@/lib/i18n";

const L = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);
const DRUMS = new Set(["db", "p", "r1", "r2", "keys"]);
const box = (id: string, x: number, y: number, label: string, state: BlockState = "idle", w = 28, h = 10, sub?: string, d = 14): Block =>
  DRUMS.has(id) ? { id, x, y, w: Math.max(w * 0.8, 22), d: Math.max(d, w * 0.8), h: Math.max(h, 12), label, state, sub, kind: "database" } : { id, x, y, w, d, h, label, state, sub, kind: "server" };
const note = (x: number, y: number, text: string, tone: "hi" | "mid" | "lo" = "mid") => ({ x, y, text, tone });

// ---------------------------------------------------------------------------
// B7 Rate limiter: 3 requests per 10 seconds, counted in fixed windows or a sliding window.

export const HITS = [1, 7, 8, 9, 10, 11, 12, 15, 18];
const LIMIT = 3, WINDOW = 10;

export function rateFrames(mode: "fixed" | "sliding", lang: Lang): Frame[] {
  const t = L(lang);
  const X = (s: number) => (s - 10) * 7;
  const frames: Frame[] = [];
  const verdict: Array<boolean | undefined> = HITS.map(() => undefined);
  const scene = (cur: number, win?: [number, number]): Frame["scene"] => {
    const blocks: Block[] = HITS.map((s, i): Block => ({ id: `h${i}`, x: X(s), y: 0, w: 6, d: 10, h: verdict[i] === undefined ? 4 : verdict[i] ? 9 : 3, label: String(s), state: i === cur ? (verdict[i] ? "active" : "compare") : verdict[i] === undefined ? "idle" : verdict[i] ? "done" : "out", sub: verdict[i] === false ? "429" : "" }));
    if (win) blocks.push({ id: "win", x: (X(win[0]) + X(win[1])) / 2, y: 0, w: X(win[1]) - X(win[0]), d: 16, h: 0.6, label: "", state: "ghost" });
    const ticks = [0, 5, 10, 15, 20].map((s) => note(X(s), 16, `${s}s`, "lo"));
    if (mode === "fixed") ticks.push(note(X(5), -14, t("jendela 1", "window 1")), note(X(15), -14, t("jendela 2", "window 2")));
    return { blocks, notes: ticks };
  };
  const ro = () => t(`${verdict.filter((v) => v).length} diizinkan · ${verdict.filter((v) => v === false).length} ditolak`, `${verdict.filter((v) => v).length} allowed · ${verdict.filter((v) => v === false).length} refused`);
  frames.push({ scene: scene(-1), say: mode === "fixed" ? t("Batas: 3 request per 10 detik. Fixed window: hitung per blok jam yang tetap, 0 sampai 10, 10 sampai 20. Penghitung kembali ke 0 di setiap awal blok.", "The limit: 3 requests per 10 seconds. Fixed window: count per fixed block of the clock, 0 to 10, 10 to 20. The counter resets at the start of each block.") : t("Batas: 3 request per 10 detik. Sliding window: untuk setiap request, hitung request yang diizinkan dalam 10 detik terakhir, dihitung mundur dari detik itu.", "The limit: 3 requests per 10 seconds. Sliding window: for each request, count the allowed requests in the last 10 seconds, counting back from that moment."), readout: ro() });
  const allowedAt: number[] = [];
  HITS.forEach((s, i) => {
    let used: number, win: [number, number];
    if (mode === "fixed") {
      const start = Math.floor(s / WINDOW) * WINDOW;
      win = [start, start + WINDOW];
      used = allowedAt.filter((a) => a >= start && a < start + WINDOW).length;
    } else {
      win = [s - WINDOW, s];
      used = allowedAt.filter((a) => a > s - WINDOW && a <= s).length;
    }
    const ok = used < LIMIT;
    verdict[i] = ok;
    if (ok) allowedAt.push(s);
    frames.push({ scene: scene(i, win), say: ok ? t(`Detik ${s}: ${used} request di jendela ini, masih di bawah 3. Izinkan.`, `Second ${s}: ${used} in this window, still under 3. Allow it.`) : t(`Detik ${s}: sudah ada 3 di jendela ini. Tolak dengan 429 Too Many Requests.`, `Second ${s}: this window already has 3. Refuse with 429 Too Many Requests.`), readout: ro() });
  });
  const burst = allowedAt.filter((a) => a >= 7 && a <= 12).length;
  frames.push({ scene: scene(-1), say: mode === "fixed" ? t(`Lihat detik 7 sampai 12: ${burst} request lolos dalam 6 detik, padahal batasnya 3 per 10 detik. Request menumpuk di ujung jendela 1 dan awal jendela 2.`, `Look at seconds 7 to 12: ${burst} requests got through in 6 seconds, though the limit is 3 per 10. They bunched at the end of window 1 and the start of window 2.`) : t(`Detik 7 sampai 12: hanya ${burst} lolos. Tidak ada 10 detik mana pun yang berisi lebih dari 3 request yang diizinkan.`, `Seconds 7 to 12: only ${burst} got through. No 10-second span holds more than 3 allowed requests.`), readout: ro() });
  return frames;
}

// ---------------------------------------------------------------------------
// B8 Load balancer: requests of different lengths spread over three servers.

const JOBS = [8, 1, 1, 8, 1, 1, 8, 1, 1];

export function balanceFrames(mode: "rr" | "least", lang: Lang): Frame[] {
  const t = L(lang);
  const servers: number[][] = [[], [], []]; // remaining work of each active request
  const frames: Frame[] = [];
  const P = 34;
  const H = 6;
  let peak = 0, next = 0;
  const scene = (lit?: [number, number]): Frame["scene"] => {
    const blocks: Block[] = [];
    servers.forEach((reqs, s) => {
      blocks.push(box(`s${s}`, cellX(s, 3, P), 0, `S${s + 1}`, "idle", 22, 4, t(`${reqs.length} aktif`, `${reqs.length} active`)));
      reqs.forEach((left, k) => blocks.push({ id: `s${s}r${k}`, x: cellX(s, 3, P), y: 0, z: 4 + k * H, w: 18, d: 12, h: H - 0.4, label: `${left}`, state: lit && lit[0] === s && lit[1] === k ? "active" : left > 2 ? "compare" : "mark" }));
    });
    blocks.push(box("lb", 0, 34, "load balancer", "idle", 50, 6));
    const links: Link[] = lit ? [{ from: [0, 34], to: [cellX(lit[0], 3, P), 0], directed: true, gap: 11, state: "active" }] : [];
    return { blocks, links };
  };
  const ro = () => t(`antrean kerja terberat: ${peak}s`, `busiest backlog: ${peak}s`);
  frames.push({ scene: scene(), say: mode === "rr" ? t("Round robin: kirim request ke S1, S2, S3, S1, S2, … bergiliran, tanpa melihat seberapa sibuk servernya. Angka di balok = sisa detik kerja.", "Round robin: send requests to S1, S2, S3, S1, S2, … in turn, without looking at how busy each server is. The number on a block = seconds of work left.") : t("Least connections: kirim setiap request ke server yang sedang memegang request paling sedikit. Angka di balok = sisa detik kerja.", "Least connections: send each request to the server holding the fewest requests right now. The number on a block = seconds of work left."), readout: ro() });
  JOBS.forEach((len, i) => {
    servers.forEach((reqs, s) => (servers[s] = reqs.map((x) => x - 1).filter((x) => x > 0)));
    let s: number;
    if (mode === "rr") s = next++ % 3;
    else s = servers.reduce((best, r, k) => (r.length < servers[best].length ? k : best), 0);
    servers[s].push(len);
    peak = Math.max(peak, ...servers.map((r) => r.reduce((a, b) => a + b, 0)));
    frames.push({ scene: scene([s, servers[s].length - 1]), say: t(`Detik ${i + 1}: request ${len > 1 ? `berat (${len} detik)` : "ringan (1 detik)"} ke S${s + 1}${mode === "least" ? `, yang paling sedikit memegang request` : ""}. Beban: ${servers.map((r, k) => `S${k + 1}=${r.length}`).join(", ")}.`, `Second ${i + 1}: a ${len > 1 ? `heavy (${len} s)` : "light (1 s)"} request to S${s + 1}${mode === "least" ? ", which holds the fewest" : ""}. Load: ${servers.map((r, k) => `S${k + 1}=${r.length}`).join(", ")}.`), readout: ro() });
  });
  frames.push({ scene: scene(), say: mode === "rr" ? t(`Setiap request ke-1, ke-4, dan ke-7 berat, dan round robin mengirim semuanya ke S1. S1 menumpuk sementara S2 dan S3 santai. Pada puncaknya S1 memegang ${peak} detik kerja; request ringan yang kebetulan dikirim ke S1 ikut menunggu.`, `Every 1st, 4th and 7th request is heavy, and round robin sends them all to S1. S1 piles up while S2 and S3 sit idle. At its peak S1 held ${peak} seconds of work; any light request that lands on S1 waits behind it.`) : t(`Request berat tersebar ke server berbeda, karena balancer melihat siapa yang sedang sibuk. Antrean kerja terberat hanya ${peak} detik.`, `The heavy requests spread across servers, because the balancer looks at who's busy. The busiest backlog is only ${peak} seconds.`), readout: ro() });
  return frames;
}

// ---------------------------------------------------------------------------
// B9 Consistent hashing: which server owns each key, before and after adding a fourth server.

export const KEYS = ["user:1", "user:2", "user:3", "user:4", "user:5", "user:6", "user:7", "user:8", "user:9", "user:10"];
const RING = 2 ** 32;

/** FNV-1a followed by murmur3's finalizer, so names that differ by one letter land far apart. */
function mix(name: string) {
  let h = fnv1a(name);
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

function ringPos(name: string) {
  return mix(name) / RING; // 0..1 around the circle
}

export function ringFrames(mode: "mod" | "ring", lang: Lang): Frame[] {
  const t = L(lang);
  const R = 48;
  const frames: Frame[] = [];
  const before = ["A", "B", "C"], after = ["A", "B", "C", "D"];
  const owner = (key: string, servers: string[]) => {
    if (mode === "mod") return servers[mix(key) % servers.length];
    const p = ringPos(key);
    const sorted = servers.map((s) => ({ s, p: ringPos(`node-${s}-3`) })).sort((a, b) => a.p - b.p);
    return (sorted.find((x) => x.p >= p) ?? sorted[0]).s;
  };
  const at = (p: number, r = R): [number, number] => [Math.cos(p * 2 * Math.PI - Math.PI / 2) * r, Math.sin(p * 2 * Math.PI - Math.PI / 2) * r];
  const scene = (servers: string[], state: (k: string) => BlockState, show: (k: string) => string): Frame["scene"] => {
    const blocks: Block[] = [];
    const links: Link[] = [];
    if (mode === "ring") {
      for (const s of servers) {
        const [x, y] = at(ringPos(`node-${s}-3`), R + 6);
        blocks.push({ id: `srv${s}`, x, y, w: 12, d: 12, h: 10, label: s, state: s === "D" ? "mark" : "idle" });
      }
      KEYS.forEach((k) => {
        const [x, y] = at(ringPos(k), R - 18);
        blocks.push({ id: `k${k}`, x, y, w: 8, d: 8, h: 5, label: k.split(":")[1], state: state(k), sub: show(k) });
      });
      // the ring itself, as a polygon of floor lines
      for (let i = 0; i < 36; i++) links.push({ from: at(i / 36, R - 6), to: at((i + 1) / 36, R - 6), state: "idle" });
    } else {
      servers.forEach((s, i) => blocks.push({ id: `srv${s}`, x: cellX(i, 4, 26), y: -30, w: 18, d: 12, h: 12, label: s, state: s === "D" ? "mark" : "idle" }));
      KEYS.forEach((k, i) => blocks.push({ id: `k${k}`, x: cellX(i, KEYS.length, 14), y: 14, w: 11, d: 9, h: 5, label: k.split(":")[1], state: state(k), sub: show(k) }));
    }
    return { blocks, links };
  };
  const was = new Map(KEYS.map((k) => [k, owner(k, before)]));
  frames.push({ scene: scene(before, () => "idle", (k) => was.get(k)!), say: mode === "mod" ? t("Sepuluh key cache dibagi ke 3 server dengan hash(key) % 3. Huruf di bawah setiap key adalah servernya.", "Ten cache keys split across 3 servers with hash(key) % 3. The letter under each key is its server.") : t("Consistent hashing: server dan key ditaruh di lingkaran menurut hash-nya. Setiap key milik server pertama yang ditemui searah jarum jam.", "Consistent hashing: servers and keys sit on a circle by their hash. Each key belongs to the first server found going clockwise."), readout: t("3 server", "3 servers") });
  const now = new Map(KEYS.map((k) => [k, owner(k, after)]));
  const moved = KEYS.filter((k) => was.get(k) !== now.get(k));
  frames.push({ scene: scene(after, (k) => (moved.includes(k) ? "compare" : "idle"), (k) => now.get(k)!), say: mode === "mod" ? t(`Tambah server D: sekarang hash(key) % 4. Hampir setiap sisa bagi berubah, jadi ${moved.length} dari ${KEYS.length} key pindah server. Di cache sungguhan, itu berarti hampir semua cache miss sekaligus.`, `Add server D: now hash(key) % 4. Almost every remainder changes, so ${moved.length} of ${KEYS.length} keys move server. In a real cache, that means nearly everything misses at once.`) : t(`Tambah server D di lingkaran. Hanya key di antara D dan server sebelumnya yang pindah ke D: ${moved.length} dari ${KEYS.length}. Sisanya tetap di tempat.`, `Add server D to the circle. Only keys between D and the server before it move to D: ${moved.length} of ${KEYS.length}. The rest stay put.`), readout: t(`${moved.length} key pindah`, `${moved.length} keys moved`) });
  frames.push({ scene: scene(after, (k) => (moved.includes(k) ? "compare" : "done"), (k) => now.get(k)!), say: mode === "mod" ? t(`Dengan modulo, menambah atau mengurangi satu server memindahkan sekitar ${Math.round((1 - 1 / 4) * 100)}% key. Pilih consistent hashing untuk membandingkan.`, `With modulo, adding or removing one server moves about ${Math.round((1 - 1 / 4) * 100)}% of keys. Choose consistent hashing to compare.`) : t("Rata-rata hanya sekitar 1/N key yang pindah. Sistem sungguhan menaruh setiap server di banyak titik (virtual node) supaya pembagiannya lebih rata.", "On average only about 1/N of the keys move. Real systems put each server at many points (virtual nodes) so the split is more even."), readout: t(`${moved.length} key pindah`, `${moved.length} keys moved`) });
  return frames;
}

// ---------------------------------------------------------------------------
// B10 Message queue: sending a welcome email inside the request, or through a queue and workers.

export function queueFrames(mode: "sync" | "queue", lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  const users = ["u1", "u2", "u3", "u4"];
  const EMAIL = 3; // seconds the email provider takes
  if (mode === "sync") {
    let clock = 0;
    const waits: number[] = [];
    frames.push({ scene: syncScene([], -1), say: t(`Setiap pendaftaran mengirim email selamat datang di dalam request yang sama. Penyedia email butuh ${EMAIL} detik.`, `Each sign-up sends a welcome email inside the same request. The email provider takes ${EMAIL} seconds.`), readout: t("API sibuk", "API busy") });
    users.forEach((u, i) => {
      clock += EMAIL;
      waits.push(clock);
      frames.push({ scene: syncScene(users.slice(0, i), i), say: t(`${u} menekan Daftar dan menunggu... server menunggu email terkirim. ${u} baru mendapat jawaban di detik ${clock}.`, `${u} presses Sign up and waits... the server waits for the email to send. ${u} only gets an answer at second ${clock}.`), readout: t(`${u} menunggu ${EMAIL}s`, `${u} waited ${EMAIL}s`) });
    });
    frames.push({ scene: syncScene(users, -1), say: t(`Setiap pengguna menunggu ${EMAIL} detik untuk hal yang tidak perlu ia tunggu. Kalau penyedia email lambat atau mati, pendaftaran ikut gagal.`, `Every user waited ${EMAIL} seconds for something they didn't need to wait for. If the email provider is slow or down, sign-ups fail too.`), readout: t(`menunggu ${EMAIL}s per pengguna`, `${EMAIL}s wait per user`) });
    return frames;
  }
  const queue: string[] = [];
  const workers: Array<{ job: string; left: number } | null> = [null, null];
  const sent: string[] = [];
  let failedOnce = false;
  const scene = (lit: string[] = [], failed?: string): Frame["scene"] => {
    const blocks: Block[] = [box("api", -40, 0, "API", "idle", 22, 10)];
    queue.forEach((j, i) => blocks.push({ id: `q${j}`, x: -12 + i * 12, y: 0, w: 10, d: 10, h: 6, label: j, state: lit.includes(j) ? "active" : j === failed ? "compare" : "idle" }));
    workers.forEach((w, i) => blocks.push(box(`w${i}`, 46, (i - 0.5) * 26, w ? `${w.job} · ${w.left}s` : t("kosong", "idle"), w ? "compare" : "ghost", 24, w ? 8 : 3)));
    sent.forEach((j, i) => blocks.push({ id: `s${j}`, x: cellX(i, 4, 12) + 10, y: 40, w: 10, d: 8, h: 4, label: j, state: "done" }));
    return { blocks, notes: [note(-12, -12, t("antrean", "queue")), note(46, -26, "workers"), note(cellX(0, 4, 12) - 12, 40, t("terkirim", "sent"))] };
  };
  frames.push({ scene: scene(), say: t("API hanya menaruh tugas 'kirim email' di antrean, lalu langsung menjawab pengguna. Dua worker di proses terpisah mengambil tugas dari antrean.", "The API just puts a 'send email' job on the queue, then answers the user straight away. Two workers in separate processes take jobs from the queue."), readout: t("pengguna menunggu 0s", "users wait 0s") });
  let pending = [...users];
  for (let tick = 1; tick <= 12; tick++) {
    const events: string[] = [];
    const lit: string[] = [];
    let failed: string | undefined;
    workers.forEach((w, i) => {
      if (!w) return;
      w.left--;
      if (w.left > 0) return;
      if (w.job === "u2" && !failedOnce) {
        failedOnce = true;
        failed = w.job;
        queue.push(w.job);
        events.push(t(`pengiriman ${w.job} gagal (timeout), tugasnya kembali ke antrean untuk dicoba lagi`, `${w.job}'s send fails (a timeout), so the job goes back on the queue to retry`));
      } else {
        sent.push(w.job);
        events.push(t(`email ${w.job} terkirim`, `${w.job}'s email is sent`));
      }
      workers[i] = null;
    });
    if (pending.length) {
      const arrivals = pending.splice(0, 2);
      queue.push(...arrivals);
      lit.push(...arrivals);
      events.push(t(`${arrivals.join(" dan ")} mendaftar; API menaruh tugas di antrean dan langsung menjawab`, `${arrivals.join(" and ")} sign up; the API queues the jobs and answers at once`));
    }
    workers.forEach((w, i) => {
      if (w || !queue.length) return;
      const job = queue.shift()!;
      workers[i] = { job, left: EMAIL };
      events.push(t(`worker ${i + 1} mengambil ${job}`, `worker ${i + 1} takes ${job}`));
    });
    if (!events.length) events.push(t("worker masih mengirim", "the workers are still sending"));
    frames.push({ scene: scene(lit, failed), say: `${t("Detik", "Second")} ${tick}: ${events.join(". ")}.`, readout: t(`${sent.length} terkirim`, `${sent.length} sent`) });
    if (sent.length === users.length) break;
  }
  frames.push({ scene: scene(), say: t("Pengguna tidak pernah menunggu email. Lonjakan pendaftaran hanya memperpanjang antrean, dan email yang gagal dicoba ulang otomatis.", "Users never waited for an email. A spike in sign-ups only makes the queue longer, and failed emails are retried automatically."), readout: t("pengguna menunggu 0s", "users wait 0s") });
  return frames;

  function syncScene(done: string[], cur: number): Frame["scene"] {
    const blocks: Block[] = [box("api", 0, 0, cur >= 0 ? t("API · menunggu", "API · waiting") : "API", cur >= 0 ? "compare" : "idle", 34, 10), box("mail", 46, 0, t("penyedia email", "email provider"), cur >= 0 ? "active" : "idle", 34, 8)];
    users.forEach((u, i) => blocks.push({ id: `c${u}`, x: cellX(i, 4, 18), y: 30, w: 9, h: 10, sub: u, state: i === cur ? "compare" : done.includes(u) ? "done" : "idle", kind: "person" }));
    const links: Link[] = cur >= 0 ? [{ from: [cellX(cur, 4, 16), 30], to: [0, 0], directed: true, gap: 8, state: "active" }, { from: [0, 0], to: [46, 0], directed: true, gap: 17, state: "active" }] : [];
    return { blocks, links };
  }
}

// ---------------------------------------------------------------------------
// B11 Two buyers, one last ticket: a race condition, and the atomic fix.

export function raceFrames(mode: "race" | "atomic", lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  let stock = 1;
  const owners: string[] = []; // who holds a ticket
  const A: [number, number] = [-50, 14], B: [number, number] = [50, 14], DB: [number, number] = [0, -24];
  const scene = (o: { a: string; b: string; aState: BlockState; bState: BlockState; link?: "a" | "b" | "both"; dbState?: BlockState }): Frame["scene"] => {
    const blocks: Block[] = [
      { id: "ana", x: A[0], y: A[1], w: 12, h: 13, kind: "person", state: o.aState },
      { id: "budi", x: B[0], y: B[1], w: 12, h: 13, kind: "person", state: o.bState },
      { id: "ana-sign", x: A[0], y: A[1] + 26, w: 44, h: 10, kind: "sign", label: `Ana: ${o.a}`, state: o.aState === "active" ? "active" : "idle" },
      { id: "budi-sign", x: B[0], y: B[1] + 26, w: 44, h: 10, kind: "sign", label: `Budi: ${o.b}`, state: o.bState === "active" ? "active" : "idle" },
      { id: "db", x: DB[0], y: DB[1], w: 30, d: 34, h: 16, kind: "database", label: t(`stok ${stock}`, `stock ${stock}`), state: o.dbState ?? (owners.length > 1 ? "compare" : "idle"), sub: t(`terjual ${owners.length}`, `${owners.length} sold`) },
    ];
    if (stock > 0 && owners.length === 0) blocks.push({ id: "t-desk", x: DB[0] + 30, y: DB[1] + 6, w: 18, d: 10, kind: "ticket", label: t("TIKET", "TICKET"), state: "idle" });
    owners.forEach((who, i) => {
      const at = who === "Ana" ? A : B;
      blocks.push({ id: `t-${who}-${i}`, x: at[0] + (who === "Ana" ? 18 : -18), y: at[1] - 2, w: 18, d: 10, kind: "ticket", label: t("TIKET", "TICKET"), state: owners.length > 1 ? "compare" : "done" });
    });
    const links: Link[] = [];
    if (o.link === "a" || o.link === "both") links.push({ from: A, to: DB, directed: true, gap: 16, state: "active" });
    if (o.link === "b" || o.link === "both") links.push({ from: B, to: DB, directed: true, gap: 16, state: "active" });
    return { blocks, links };
  };
  frames.push({ scene: scene({ a: t("mau beli", "wants one"), b: t("mau beli", "wants one"), aState: "idle", bState: "idle" }), say: t("Tinggal 1 tiket konser. Ana dan Budi menekan Beli di milidetik yang sama, ditangani dua proses server berbeda.", "One concert ticket left. Ana and Budi press Buy in the same millisecond, handled by two different server processes."), readout: t("stok 1", "stock 1") });
  if (mode === "race") {
    frames.push({ scene: scene({ a: t("lihat: stok 1", "sees: stock 1"), b: t("lihat: stok 1", "sees: stock 1"), aState: "compare", bState: "compare", link: "both" }), say: t("Keduanya bertanya ke database: \"berapa stoknya?\" Keduanya mendapat jawaban 1, dan keduanya menyimpulkan: masih ada, boleh beli.", "Both ask the database: \"how much stock?\" Both get the answer 1, and both conclude: there's one left, go ahead."), readout: t("stok 1", "stock 1") });
    stock = 0;
    owners.push("Ana");
    frames.push({ scene: scene({ a: t("tulis: stok 0", "writes: stock 0"), b: t("menunggu", "waiting"), aState: "active", bState: "compare", link: "a" }), say: t("Ana menulis stok = 1 - 1 = 0 dan mendapat tiket.", "Ana writes stock = 1 - 1 = 0 and gets the ticket."), readout: t("stok 0", "stock 0") });
    owners.push("Budi");
    frames.push({ scene: scene({ a: t("punya tiket", "has a ticket"), b: t("tulis: stok 0", "writes: stock 0"), aState: "done", bState: "active", link: "b" }), say: t("Budi juga menulis stok = 1 - 1 = 0, memakai angka 1 yang ia lihat tadi, dan juga mendapat tiket.", "Budi also writes stock = 1 - 1 = 0, using the 1 he saw earlier, and gets a ticket too."), readout: t("stok 0", "stock 0") });
    frames.push({ scene: scene({ a: t("punya tiket", "has a ticket"), b: t("punya tiket", "has a ticket"), aState: "compare", bState: "compare" }), say: t("Stok terlihat benar (0), tapi 2 tiket terjual untuk 1 kursi, dan tidak ada pesan error. Ini race condition: hasilnya tergantung siapa yang lebih cepat di celah antara melihat dan menulis.", "Stock looks right (0), but 2 tickets were sold for 1 seat, and there's no error. This is a race condition: the result depends on who's quicker in the gap between looking and writing."), readout: t("terjual dobel!", "oversold!") });
    return frames;
  }
  stock = 0;
  owners.push("Ana");
  frames.push({ scene: scene({ a: t("ambil kalau ada", "take it if any"), b: t("antre di kunci", "waits at the lock"), aState: "active", bState: "mark", link: "both", dbState: "mark" }), say: t("Keduanya mengirim satu perintah: \"kurangi stok kalau masih lebih dari 0\". Database mengunci barisnya: Ana duluan, Budi menunggu. Ana mendapat tiket.", "Both send one instruction: \"reduce stock if it's still above 0\". The database locks the row: Ana goes first, Budi waits. Ana gets the ticket."), readout: t("stok 0", "stock 0") });
  frames.push({ scene: scene({ a: t("punya tiket", "has a ticket"), b: t("0 berubah", "0 changed"), aState: "done", bState: "out", link: "b" }), say: t("Kunci dilepas, perintah Budi berjalan. Stok sudah 0, jadi syaratnya tidak terpenuhi dan tidak ada yang berubah. Aplikasi menjawab Budi: \"habis\".", "The lock is released and Budi's instruction runs. Stock is already 0, so the condition isn't met and nothing changes. The app tells Budi: \"sold out\"."), readout: t("stok 0", "stock 0") });
  frames.push({ scene: scene({ a: t("punya tiket", "has a ticket"), b: t("habis", "sold out"), aState: "done", bState: "out" }), say: t("Satu kursi, satu tiket. Memeriksa dan mengurangi terjadi dalam satu perintah yang tidak bisa disela, jadi tidak ada celah di antara melihat dan menulis.", "One seat, one ticket. Checking and reducing happen in one instruction nothing can interrupt, so there's no gap between looking and writing."), readout: t("benar", "correct") });
  return frames;
}
