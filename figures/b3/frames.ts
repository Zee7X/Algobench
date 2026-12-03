// Step-by-step frames for backend cases B12 to B15: idempotency, replication, sharding, circuit breakers.
import { cellX } from "@/components/board/scenes";
import type { Block, BlockState, Frame, Link } from "@/components/board/types";
import type { Lang } from "@/lib/i18n";

const L = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);
const DRUMS = new Set(["db", "p", "r1", "r2", "keys"]);
const box = (id: string, x: number, y: number, label: string, state: BlockState = "idle", w = 28, h = 10, sub?: string, d = 14): Block =>
  DRUMS.has(id) ? { id, x, y, w: Math.max(w * 0.8, 22), d: Math.max(d, w * 0.8), h: Math.max(h, 12), label, state, sub, kind: "database" } : id === "u" ? { id, x, y, w: Math.max(w, 40), d, h: 9, label, state, sub, kind: "sign" } : { id, x, y, w, d, h, label, state, sub, kind: "server" };
const note = (x: number, y: number, text: string, tone: "hi" | "mid" | "lo" = "mid") => ({ x, y, text, tone });
const arrow = (from: [number, number], to: [number, number], gap = 9, state: Link["state"] = "active", label?: string): Link => ({ from, to, directed: true, gap, state, label });

// ---------------------------------------------------------------------------
// B12 Idempotency: a payment request times out and the app retries it.

export function idemFrames(withKey: boolean, lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  const C: [number, number] = [-44, 18], S: [number, number] = [0, 18], P: [number, number] = [44, 18], K: [number, number] = [0, -18];
  let charges = 0;
  const keys: string[] = [];
  const scene = (o: { c?: string; cs?: BlockState; s?: BlockState; links?: Link[]; pay?: BlockState }): Frame["scene"] => ({
    blocks: [
      box("app", C[0], C[1], o.c ?? t("aplikasi", "app"), o.cs ?? "idle", 26, 8),
      box("srv", S[0], S[1], "API", o.s ?? "idle", 22, 10),
      box("pay", P[0], P[1], t(`tagihan: ${charges}`, `charges: ${charges}`), o.pay ?? (charges > 1 ? "compare" : "idle"), 30, 10),
      ...(withKey ? [box("keys", K[0], K[1], keys.length ? keys.join(", ") : t("kosong", "empty"), keys.length ? "mark" : "ghost", 30, 6, t("key yang pernah dilihat", "keys seen"))] : []),
    ],
    links: o.links ?? [],
    notes: [note(P[0], P[1] + 14, t("penyedia pembayaran", "payment provider"), "lo")],
  });
  const ro = () => t(`ditagih ${charges}×`, `charged ${charges}×`);
  frames.push({ scene: scene({}), say: withKey ? t("Aplikasi membuat Idempotency-Key unik (misalnya k7f2) untuk pembayaran ini, sekali, sebelum mengirim.", "The app makes a unique Idempotency-Key (say k7f2) for this payment, once, before sending.") : t("Pengguna menekan Bayar Rp150.000. Aplikasi mengirim POST /payments.", "The user presses Pay $15. The app sends POST /payments."), readout: ro() });
  if (withKey) keys.push("k7f2");
  charges = 1;
  frames.push({ scene: scene({ cs: "active", s: "active", pay: "active", links: [arrow(C, S, 12), arrow(S, P, 15), ...(withKey ? [arrow(S, K, 7)] : [])] }), say: withKey ? t("Server mencatat k7f2, lalu menagih kartu. Tagihan berhasil.", "The server records k7f2, then charges the card. The charge succeeds.") : t("Server menagih kartu. Tagihan berhasil.", "The server charges the card. The charge succeeds."), readout: ro() });
  frames.push({ scene: scene({ c: t("timeout!", "timeout!"), cs: "compare", s: "done", links: [arrow(S, C, 12, "out")] }), say: t("Jawaban 'berhasil' hilang di jaringan (sinyal ponsel putus). Aplikasi tidak tahu apakah pembayaran terjadi atau tidak.", "The 'success' reply is lost on the network (the phone's signal drops). The app can't tell whether the payment happened."), readout: ro() });
  if (!withKey) {
    charges = 2;
    frames.push({ scene: scene({ c: t("coba lagi", "retry"), cs: "active", s: "active", pay: "compare", links: [arrow(C, S, 12), arrow(S, P, 15)] }), say: t("Aplikasi mencoba lagi, seperti seharusnya. Server melihat request baru dan menagih lagi.", "The app retries, as it should. The server sees a new request and charges again."), readout: ro() });
    frames.push({ scene: scene({ c: t("berhasil", "success"), cs: "done", pay: "compare" }), say: t("Pengguna ditagih dua kali untuk satu pembelian. Retry itu wajar dan perlu; yang salah adalah server yang tidak bisa mengenali request yang sama.", "The user is charged twice for one purchase. Retrying is normal and necessary; what's wrong is a server that can't recognise the same request."), readout: ro() });
    return frames;
  }
  frames.push({ scene: scene({ c: t("coba lagi · k7f2", "retry · k7f2"), cs: "active", s: "compare", links: [arrow(C, S, 12), arrow(S, K, 7)] }), say: t("Aplikasi mencoba lagi dengan key yang sama, k7f2. Server mengecek: k7f2 sudah pernah diproses.", "The app retries with the same key, k7f2. The server checks: k7f2 has already been handled."), readout: ro() });
  frames.push({ scene: scene({ c: t("berhasil", "success"), cs: "done", s: "done", links: [arrow(S, C, 12, "done")] }), say: t("Server mengembalikan jawaban yang tersimpan untuk k7f2 tanpa menagih lagi. Satu pembelian, satu tagihan, berapa kali pun aplikasi mencoba.", "The server returns the stored reply for k7f2 without charging again. One purchase, one charge, however many times the app tries."), readout: ro() });
  return frames;
}

// ---------------------------------------------------------------------------
// B13 Replication lag: write to the primary, read straight back from a replica.

export function replicaFrames(mode: "replica" | "primary", lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  const PR: [number, number] = [0, -26], R1: [number, number] = [-40, 8], R2: [number, number] = [40, 8], U: [number, number] = [0, 40];
  let primary = "Ana", r1 = "Ana", r2 = "Ana";
  const scene = (o: { u?: string; us?: BlockState; links?: Link[]; lit?: string[]; stale?: string[]; log?: number }): Frame["scene"] => ({
    blocks: [
      box("p", PR[0], PR[1], `primary · ${primary}`, o.lit?.includes("p") ? "active" : "idle", 40, 12),
      box("r1", R1[0], R1[1], `replica 1 · ${r1}`, o.stale?.includes("r1") ? "compare" : o.lit?.includes("r1") ? "active" : "idle", 40, 10),
      box("r2", R2[0], R2[1], `replica 2 · ${r2}`, o.stale?.includes("r2") ? "compare" : o.lit?.includes("r2") ? "active" : "idle", 40, 10),
      box("u", U[0], U[1], o.u ?? t("pengguna", "user"), o.us ?? "idle", 34, 7),
      ...(o.log ? [{ id: "log", x: 0, y: -6, w: 14, d: 8, h: 4, label: t(`log ${o.log}`, `log ${o.log}`), state: "mark" as BlockState }] : []),
    ],
    links: o.links ?? [],
  });
  frames.push({ scene: scene({}), say: t("Satu database primary menerima semua tulisan. Dua replica menyalin perubahan dari primary dan melayani bacaan, supaya primary tidak kewalahan.", "One primary database takes every write. Two replicas copy changes from the primary and serve reads, so the primary isn't overwhelmed."), readout: t("semua sama", "all in sync") });
  primary = "Ana Putri";
  frames.push({ scene: scene({ u: "UPDATE name", us: "active", lit: ["p"], links: [arrow(U, PR, 8)] }), say: t("Ana mengubah namanya menjadi 'Ana Putri'. Tulisan masuk ke primary dan langsung berhasil.", "Ana changes her name to 'Ana Putri'. The write goes to the primary and succeeds right away."), readout: t("replica tertinggal", "replicas behind") });
  frames.push({ scene: scene({ u: t("halaman dimuat ulang", "page reloads"), us: "compare", log: 1, links: [arrow(PR, [0, -6], 6, "active")] }), say: t("Perubahan sedang dalam perjalanan ke replica lewat log replikasi. Biasanya beberapa milidetik, tapi saat beban tinggi bisa beberapa detik.", "The change is on its way to the replicas through the replication log. Usually a few milliseconds, but under load it can be seconds."), readout: t("lag: 1 perubahan", "lag: 1 change") });
  if (mode === "replica") {
    frames.push({ scene: scene({ u: t("melihat: Ana", "sees: Ana"), us: "compare", stale: ["r1"], log: 1, links: [arrow(U, R1, 8, "active")] }), say: t("Halaman profil membaca dari replica 1, yang belum menerima perubahan. Ana melihat nama lamanya dan mengira penyimpanan gagal, lalu mengubahnya lagi.", "The profile page reads from replica 1, which hasn't received the change yet. Ana sees her old name and thinks saving failed, so she changes it again."), readout: t("data basi", "stale read") });
  } else {
    frames.push({ scene: scene({ u: t("melihat: Ana Putri", "sees: Ana Putri"), us: "done", lit: ["p"], log: 1, links: [arrow(U, PR, 8, "done")] }), say: t("Aturan read-your-writes: selama beberapa detik setelah pengguna menulis, bacaan miliknya diarahkan ke primary. Ana langsung melihat nama barunya.", "A read-your-writes rule: for a few seconds after a user writes, their reads go to the primary. Ana sees her new name straight away."), readout: t("konsisten untuk Ana", "consistent for Ana") });
  }
  r1 = r2 = "Ana Putri";
  frames.push({ scene: scene({ lit: ["r1", "r2"], links: [arrow(PR, R1, 20, "done"), arrow(PR, R2, 20, "done")] }), say: t("Beberapa saat kemudian kedua replica menerima perubahan, dan semua bacaan kembali sama. Inilah eventual consistency: pada akhirnya semua sama, tapi tidak seketika.", "A moment later both replicas apply the change, and every read agrees again. This is eventual consistency: everything ends up the same, but not instantly."), readout: t("semua sama", "all in sync") });
  return frames;
}

// ---------------------------------------------------------------------------
// B14 Sharding: users split across three databases by user id.

const USERS = [
  { id: 3, c: "ID" },
  { id: 8, c: "US" },
  { id: 11, c: "ID" },
  { id: 14, c: "JP" },
  { id: 19, c: "ID" },
  { id: 22, c: "US" },
  { id: 27, c: "ID" },
  { id: 30, c: "JP" },
  { id: 34, c: "US" },
];

export function shardFrames(query: "id" | "country", lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  const shardOf = (id: number) => id % 3;
  const SX = [-54, 0, 54];
  const scene = (lit: (u: (typeof USERS)[number]) => BlockState, shard: (s: number) => BlockState, links: Link[] = []): Frame["scene"] => {
    const blocks: Block[] = [box("app", 0, 40, t("aplikasi", "app"), "idle", 30, 8)];
    SX.forEach((x, s) => {
      blocks.push(box(`sh${s}`, x, -40, `shard ${s}`, shard(s), 46, 8, undefined, 10));
      USERS.filter((u) => shardOf(u.id) === s).forEach((u, k) => blocks.push({ id: `u${u.id}`, x: x + (k - 1) * 14, y: -24, w: 12, d: 9, h: 6, sub: k === 1 ? t(`id % 3 = ${s}`, `id % 3 = ${s}`) : undefined, label: `${u.id}·${u.c}`, state: lit(u) }));
    });
    return { blocks, links };
  };
  frames.push({ scene: scene(() => "idle", () => "idle"), say: t("Tabel users terlalu besar untuk satu server, jadi dibagi ke 3 database (shard) menurut user_id % 3. Setiap balok: id dan negara pengguna.", "The users table is too big for one server, so it's split across 3 databases (shards) by user_id % 3. Each block: a user's id and country."), readout: t("3 shard", "3 shards") });
  if (query === "id") {
    const target = 19, s = shardOf(target);
    frames.push({ scene: scene(() => "idle", (k) => (k === s ? "compare" : "idle"), [arrow([0, 40], [SX[s], -24], 8)]), say: t(`Cari user ${target}: ${target} % 3 = ${s}. Aplikasi langsung tahu shard mana yang ditanya.`, `Find user ${target}: ${target} % 3 = ${s}. The app knows straight away which shard to ask.`), readout: t("1 shard ditanya", "1 shard asked") });
    frames.push({ scene: scene((u) => (u.id === target ? "done" : "idle"), (k) => (k === s ? "active" : "out")), say: t("Satu query ke satu shard. Dua shard lainnya tidak terganggu sama sekali, jadi kapasitas total naik kira-kira tiga kali lipat.", "One query to one shard. The other two aren't disturbed at all, so total capacity goes up roughly three times."), readout: t("1 shard ditanya", "1 shard asked") });
    return frames;
  }
  frames.push({ scene: scene(() => "idle", () => "compare", SX.map((x) => arrow([0, 40], [x, -24], 8))), say: t("Cari semua pengguna dari Indonesia. Kolom negara tidak ada hubungannya dengan kunci shard, jadi pengguna ID bisa ada di shard mana pun. Aplikasi harus bertanya ke ketiganya.", "Find every user in Indonesia. Country has nothing to do with the shard key, so ID users could be on any shard. The app has to ask all three."), readout: t("3 shard ditanya", "3 shards asked") });
  const ids = USERS.filter((u) => u.c === "ID");
  frames.push({ scene: scene((u) => (u.c === "ID" ? "done" : "idle"), () => "active", SX.map((x) => arrow([x, -24], [0, 40], 18, "done"))), say: t(`Setiap shard mencari di datanya sendiri, lalu aplikasi menggabungkan ${ids.length} hasil, mengurutkan, dan memotong untuk pagination. Scatter-gather: makin banyak shard, makin mahal, dan satu shard lambat memperlambat semuanya.`, `Each shard searches its own data, then the app merges the ${ids.length} results, sorts them and cuts them for pagination. Scatter-gather: the more shards, the costlier, and one slow shard slows everything.`), readout: t("3 shard ditanya", "3 shards asked") });
  return frames;
}

// ---------------------------------------------------------------------------
// B15 Circuit breaker: the payment service starts failing; keep waiting on it, or stop asking for a while.

export function breakerFrames(withBreaker: boolean, lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  const N = 10;
  const TIMEOUT = 3;
  // the payment service is down from request 2 to request 8, then recovers
  const down = (i: number) => i >= 1 && i <= 7;
  let state: "closed" | "open" | "half" = "closed";
  let fails = 0, openedAt = -1, waited = 0;
  const results: Array<"ok" | "fail" | "fast" | undefined> = Array(N).fill(undefined);
  const scene = (cur: number, toPay: boolean): Frame["scene"] => {
    const reqs = results.map((r, i): Block => ({ id: `r${i}`, x: cellX(i, N, 12), y: 40, w: 9, d: 9, h: r === undefined ? 3 : 6, label: `${i + 1}`, state: i === cur ? "active" : r === "ok" ? "done" : r === "fail" ? "compare" : r === "fast" ? "mark" : "idle", sub: r === "fail" ? `${TIMEOUT}s` : r === "fast" ? "0s" : "" }));
    const stateLabel = state === "closed" ? t("tertutup", "closed") : state === "open" ? t("terbuka", "open") : t("setengah", "half-open");
    return {
      blocks: [
        ...reqs,
        box("api", 0, 16, t("layanan order", "order service"), waited > 8 && !withBreaker ? "compare" : "idle", 40, 6),
        ...(withBreaker ? [box("cb", 0, -8, `breaker · ${stateLabel}`, state === "open" ? "compare" : state === "half" ? "mark" : "done", 36, 5)] : []),
        box("pay", 0, -32, down(cur) ? t("pembayaran · mati", "payments · down") : t("pembayaran", "payments"), down(cur) ? "out" : "idle", 40, 7),
      ],
      links: toPay ? [arrow([0, 16], [0, -32], 7, down(cur) ? "out" : "active")] : [],
    };
  };
  const ro = () => t(`total menunggu: ${waited}s`, `time spent waiting: ${waited}s`);
  frames.push({ scene: scene(-1, false), say: withBreaker ? t("Layanan order memanggil layanan pembayaran lewat circuit breaker. Tertutup = panggilan diteruskan seperti biasa. Timeout 3 detik.", "The order service calls the payment service through a circuit breaker. Closed = calls pass through as normal. The timeout is 3 seconds.") : t("Layanan order memanggil layanan pembayaran untuk setiap pesanan, dengan timeout 3 detik.", "The order service calls the payment service for every order, with a 3-second timeout."), readout: ro() });
  for (let i = 0; i < N; i++) {
    let say: string;
    let toPay = true;
    if (withBreaker && state === "open") {
      if (i - openedAt >= 3) {
        state = "half";
      } else {
        results[i] = "fast";
        toPay = false;
        frames.push({ scene: scene(i, false), say: t(`Request ${i + 1}: breaker terbuka, jadi langsung gagal tanpa memanggil pembayaran. Pengguna mendapat pesan "coba sebentar lagi" dalam 0 detik, dan layanan pembayaran diberi waktu pulih.`, `Request ${i + 1}: the breaker is open, so it fails at once without calling payments. The user gets "try again shortly" in 0 seconds, and the payment service gets room to recover.`), readout: ro() });
        continue;
      }
    }
    if (down(i)) {
      results[i] = "fail";
      waited += TIMEOUT;
      fails++;
      say = t(`Request ${i + 1}: pembayaran tidak menjawab. Menunggu ${TIMEOUT} detik sampai timeout, sambil memegang satu koneksi dan satu thread.`, `Request ${i + 1}: payments doesn't answer. Wait ${TIMEOUT} seconds for the timeout, holding a connection and a thread the whole time.`);
      if (withBreaker && (state === "half" || fails >= 3)) {
        say += state === "half" ? t(" Percobaan gagal: breaker terbuka lagi.", " The trial fails: the breaker opens again.") : t(" 3 kegagalan beruntun: breaker terbuka.", " 3 failures in a row: the breaker opens.");
        state = "open";
        openedAt = i;
      }
    } else {
      results[i] = "ok";
      say = state === "half" ? t(`Request ${i + 1}: waktu tunggu habis, breaker setengah terbuka dan meloloskan satu percobaan. Berhasil, jadi breaker tertutup lagi.`, `Request ${i + 1}: the cooldown is over, the half-open breaker lets one trial through. It works, so the breaker closes again.`) : t(`Request ${i + 1}: pembayaran menjawab. Berhasil.`, `Request ${i + 1}: payments answers. Success.`);
      if (state === "half") state = "closed";
      fails = 0;
    }
    frames.push({ scene: scene(i, toPay), say, readout: ro() });
  }
  frames.push({ scene: scene(-1, false), say: withBreaker ? t(`Total menunggu hanya ${waited} detik. Request saat breaker terbuka gagal cepat, dan breaker sendiri mendeteksi kapan pembayaran pulih.`, `Only ${waited} seconds spent waiting. Requests while the breaker was open failed fast, and the breaker itself noticed when payments recovered.`) : t(`${waited} detik habis untuk menunggu layanan yang jelas mati. Dengan ratusan request per detik, semua thread dan koneksi layanan order habis menunggu, dan layanan order ikut mati: cascading failure.`, `${waited} seconds spent waiting on a service that was plainly down. At hundreds of requests a second, every thread and connection in the order service is tied up waiting, and the order service goes down too: a cascading failure.`), readout: ro() });
  return frames;
}
