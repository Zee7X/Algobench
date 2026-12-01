// Step-by-step frames for frontend cases F7 to F12: request waterfalls, server state,
// autocomplete, undo/redo, bundle splitting and rendering strategies.
import { cellX, row } from "@/components/board/scenes";
import { layoutTree, treeScene, type TNode } from "@/components/board/tree";
import type { Block, BlockState, Frame } from "@/components/board/types";
import type { Lang } from "@/lib/i18n";

const L = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);
const note = (x: number, y: number, text: string, tone: "hi" | "mid" | "lo" = "mid") => ({ x, y, text, tone });

/** A bar on a timeline: lane y, from start to end in time units. */
interface Bar {
  id: string;
  lane: number;
  start: number;
  end: number;
  label: string;
}

function timeline(bars: Bar[], now: number, lanes: string[], span: number, state: (b: Bar) => BlockState = () => "idle", K = 9): Frame["scene"] {
  const X = (u: number) => (u - span / 2) * K;
  const LY = (lane: number) => (lane - (lanes.length - 1) / 2) * 16;
  const blocks: Block[] = bars
    .filter((b) => b.start < now)
    .map((b) => {
      const e = Math.min(b.end, now);
      return { id: b.id, x: X((b.start + e) / 2), y: LY(b.lane), w: Math.max(1.5, (e - b.start) * K - 1.2), d: 10, h: 5, label: e - b.start >= 2 ? b.label : "", state: e < b.end ? "active" : state(b) };
    });
  blocks.push({ id: "now", x: X(Math.min(now, span)), y: 0, w: 0.8, d: lanes.length * 16 + 6, h: 0.4, label: "", state: "ghost" });
  const notes = [...lanes.map((l, i) => note(X(0) - 20, LY(i), l)), ...Array.from({ length: Math.floor(span / 2) + 1 }, (_, i) => note(X(i * 2), LY(lanes.length - 1) + 14, `${(i * 2) / 10}s`, "lo"))];
  return { blocks, notes };
}

// ---------------------------------------------------------------------------
// F7 A dashboard needs four requests; orders needs the user id first.

export function waterfallFrames(mode: "serial" | "parallel", lang: Lang): Frame[] {
  const t = L(lang);
  const lanes = ["user", "orders", "products", "alerts"];
  const D = 3;
  const bars: Bar[] =
    mode === "serial"
      ? lanes.map((l, i) => ({ id: l, lane: i, start: i * D, end: (i + 1) * D, label: l }))
      : [
          { id: "user", lane: 0, start: 0, end: D, label: "user" },
          { id: "orders", lane: 1, start: D, end: 2 * D, label: "orders" },
          { id: "products", lane: 2, start: 0, end: D, label: "products" },
          { id: "alerts", lane: 3, start: 0, end: D, label: "alerts" },
        ];
  const span = 12;
  const total = Math.max(...bars.map((b) => b.end));
  const frames: Frame[] = [];
  frames.push({ scene: timeline(bars, 0, lanes, span), say: mode === "serial" ? t("Dashboard butuh data user, pesanan user itu, produk, dan notifikasi. Kode menulis await satu per satu. Setiap request butuh 300 ms.", "The dashboard needs the user, that user's orders, products and alerts. The code awaits them one at a time. Each request takes 300 ms.") : t("Data yang sama. Hanya orders yang benar-benar butuh user.id; tiga lainnya tidak bergantung pada apa pun.", "The same data. Only orders really needs user.id; the other three depend on nothing."), readout: "0 ms" });
  const steps = mode === "serial" ? [3, 6, 9, 12] : [3, 6];
  for (const now of steps) {
    const doneNow = bars.filter((b) => b.end === now).map((b) => b.label);
    const started = bars.filter((b) => b.start === now).map((b) => b.label);
    frames.push({
      scene: timeline(bars, now + 0.001, lanes, span, (b) => (b.end <= now ? "done" : "idle")),
      say: mode === "serial" ? t(`${now * 100} ms: ${doneNow.join(", ")} selesai.${started.length ? ` Baru sekarang ${started.join(", ")} dimulai, padahal ${started[0] === "orders" ? "ia memang butuh user" : "ia tidak butuh apa pun dari request sebelumnya"}.` : ""}`, `${now * 100} ms: ${doneNow.join(", ")} done.${started.length ? ` Only now does ${started.join(", ")} start, ${started[0] === "orders" ? "which really does need the user" : "though it needs nothing from the request before"}.` : ""}`) : now === 3 ? t("300 ms: user, products, dan alerts berjalan bersamaan dan selesai bersama. orders langsung dimulai dengan user.id.", "300 ms: user, products and alerts ran together and finished together. orders starts at once with user.id.") : t("600 ms: orders selesai. Semua data siap.", "600 ms: orders is done. Everything is ready."),
      readout: `${now * 100} ms`,
    });
  }
  frames.push({ scene: timeline(bars, span, lanes, span, () => "done"), say: mode === "serial" ? t(`Total ${total * 100} ms, bentuknya seperti air terjun. Tiga dari empat request menunggu tanpa alasan.`, `${total * 100} ms in total, shaped like a waterfall. Three of the four requests waited for no reason.`) : t(`Total ${total * 100} ms, setengah dari versi berurutan. Waktu total sekarang sama dengan rantai ketergantungan terpanjang (user lalu orders), seperti jalur kritis di topological sort.`, `${total * 100} ms in total, half the serial version. The total now equals the longest dependency chain (user, then orders), like the critical path in a topological sort.`), readout: `${total * 100} ms` });
  return frames;
}

// ---------------------------------------------------------------------------
// F8 Server state: the same data asked for again, with and without a query cache.

interface Visit {
  page: string;
  keys: string[];
}

const VISITS: Visit[] = [
  { page: "Home", keys: ["user", "user"] },
  { page: "Product 1", keys: ["product:1"] },
  { page: "Home", keys: ["user", "user"] },
  { page: "Product 1", keys: ["product:1"] },
];

export function serverStateFrames(cached: boolean, lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  const cache = new Map<string, number>(); // key -> times refreshed
  let fetches = 0, spinners = 0;
  const scene = (vi: number, lit: string[], spin: boolean): Frame["scene"] => {
    const pages: Block[] = VISITS.map((v, i) => ({ id: `p${i}`, x: cellX(i, VISITS.length, 26), y: 34, w: 22, d: 9, h: 5, label: v.page, state: i === vi ? (spin ? "compare" : "done") : i < vi ? "out" : "idle" }));
    const keys = [...cache.keys()];
    const c: Block[] = keys.map((k, i) => ({ id: `c${k}`, x: cellX(i, Math.max(keys.length, 2), 30), y: 0, w: 26, d: 10, h: 7, label: k, state: lit.includes(k) ? "active" : "idle" }));
    if (!cached) c.length = 0;
    return { blocks: [...pages, ...c, { id: "api", x: 0, y: -32, w: 30, d: 12, h: 9, label: "API", state: spin || lit.length ? "active" : "idle" }], notes: [note(cellX(0, VISITS.length, 26) - 22, 34, t("halaman", "pages")), ...(cached ? [note(-48, 0, "cache")] : [])] };
  };
  const ro = () => t(`${fetches} fetch · ${spinners} spinner`, `${fetches} fetch${fetches === 1 ? "" : "es"} · ${spinners} spinner${spinners === 1 ? "" : "s"}`);
  frames.push({ scene: scene(-1, [], false), say: cached ? t("Data dari server disimpan di cache per key, misalnya ['user'] atau ['product', 1] (TanStack Query, SWR). Komponen meminta key, bukan memanggil fetch sendiri.", "Server data is cached by key, such as ['user'] or ['product', 1] (TanStack Query, SWR). Components ask for a key instead of calling fetch themselves.") : t("Setiap komponen memanggil fetch sendiri di useEffect saat muncul, dan menyimpan hasilnya di state lokalnya.", "Every component calls fetch itself in a useEffect when it mounts, and keeps the result in its own local state."), readout: ro() });
  VISITS.forEach((v, i) => {
    if (!cached) {
      fetches += v.keys.length;
      spinners++;
      frames.push({ scene: scene(i, [], true), say: v.keys.length > 1 ? t(`Buka ${v.page}. Header dan halaman sama-sama butuh user, jadi ${v.keys.length} request yang sama dikirim. Spinner tampil sampai selesai.`, `Open ${v.page}. The header and the page both need the user, so ${v.keys.length} identical requests go out. A spinner shows until they finish.`) : t(`Buka ${v.page}. Fetch lagi dari nol${i > 1 ? ", padahal data ini baru saja diambil" : ""}. Spinner tampil.`, `Open ${v.page}. Fetch from scratch${i > 1 ? ", though this data was fetched moments ago" : ""}. A spinner shows.`), readout: ro() });
      return;
    }
    const k = v.keys[0];
    if (!cache.has(k)) {
      cache.set(k, 1);
      fetches++;
      spinners++;
      frames.push({ scene: scene(i, [k], true), say: v.keys.length > 1 ? t(`Buka ${v.page}. Header dan halaman sama-sama meminta ['${k}']. Cache melihat request yang sama sedang berjalan dan menggabungkannya: 1 fetch.`, `Open ${v.page}. The header and the page both ask for ['${k}']. The cache sees the same request in flight and merges them: 1 fetch.`) : t(`Buka ${v.page}. ['${k}'] belum ada di cache: fetch, tampilkan spinner, lalu simpan.`, `Open ${v.page}. ['${k}'] isn't cached yet: fetch, show a spinner, then store it.`), readout: ro() });
    } else {
      cache.set(k, cache.get(k)! + 1);
      fetches++;
      frames.push({ scene: scene(i, [k], false), say: t(`Kembali ke ${v.page}. Data ['${k}'] langsung tampil dari cache, tanpa spinner. Di belakang layar, satu fetch memastikan datanya masih terbaru (stale-while-revalidate).`, `Back to ${v.page}. ['${k}'] shows instantly from the cache, no spinner. Behind the scenes, one fetch checks the data is still current (stale-while-revalidate).`), readout: ro() });
    }
  });
  frames.push({ scene: scene(VISITS.length, [], false), say: cached ? t(`${spinners} spinner, hanya saat data benar-benar baru. Navigasi bolak-balik terasa instan, dan data tetap diperbarui.`, `${spinners} spinners, only when data is truly new. Going back and forth feels instant, and the data still stays fresh.`) : t(`${fetches} fetch dan ${spinners} spinner untuk 4 kunjungan, banyak di antaranya untuk data yang sama. Setiap kali kembali, pengguna menunggu lagi.`, `${fetches} fetches and ${spinners} spinners for 4 visits, many for the same data. Every time they go back, the user waits again.`), readout: ro() });
  return frames;
}

// ---------------------------------------------------------------------------
// F9 Autocomplete: suggestions for each keystroke, by scanning the whole list or walking a trie.

export const CITIES: Array<[string, number]> = [
  ["bali", 95],
  ["bandung", 90],
  ["banda", 40],
  ["batam", 70],
  ["bekasi", 80],
  ["bogor", 85],
];

function buildTrie() {
  const root: TNode = { key: "r", label: "·", children: [] };
  const ends = new Map<string, string>();
  for (const [w] of CITIES) {
    let n = root;
    for (const ch of w) {
      let next = n.children.find((c) => c.label === ch);
      if (!next) {
        next = { key: `${n.key}${ch}`, label: ch, children: [] };
        n.children.push(next);
      }
      n = next;
    }
    ends.set(n.key, w);
  }
  return { root, ends };
}

export function autocompleteFrames(mode: "scan" | "trie", lang: Lang): Frame[] {
  const t = L(lang);
  const typed = ["b", "ba", "ban"];
  const frames: Frame[] = [];
  const { root, ends } = buildTrie();
  const nodes = layoutTree(root, 16);
  const pop = new Map(CITIES);
  let checks = 0;
  const suggestions = (prefix: string) => CITIES.filter(([w]) => w.startsWith(prefix)).sort((a, b) => b[1] - a[1]).map(([w]) => w);
  const sugRow = (s: string[], y: number): Block[] => s.slice(0, 3).map((w, i) => ({ id: `s${w}`, x: cellX(i, 3, 26), y, w: 22, d: 8, h: 4, label: w, state: "done" }));
  if (mode === "scan") {
    const scene = (prefix: string, cur: number): Frame["scene"] => ({
      blocks: [...row(CITIES.map(([w]) => ({ label: w, state: (cur >= 0 && w.startsWith(prefix) ? "done" : cur >= 0 ? "out" : "idle") as BlockState, sub: "" })), { pitch: 22, w: 19, y: -12 }), ...(cur >= 0 ? sugRow(suggestions(prefix), 24) : [])],
      notes: [note(cellX(0, CITIES.length, 22) - 24, -12, t("daftar", "list")), ...(cur >= 0 ? [note(cellX(0, 3, 26) - 24, 24, t("saran", "shown"))] : [])],
    });
    frames.push({ scene: scene("", -1), say: t("Daftar kota dengan skor popularitas. Cara paling sederhana: di setiap ketikan, cek setiap kota apakah diawali teks yang diketik.", "A list of cities with popularity scores. The simplest way: on each keystroke, check every city to see if it starts with the typed text."), readout: t("0 pengecekan", "0 checks") });
    typed.forEach((p, i) => {
      checks += CITIES.length;
      frames.push({ scene: scene(p, i), say: t(`"${p}": periksa ${CITIES.length} kota, urutkan yang cocok menurut popularitas, tampilkan paling banyak 3: ${suggestions(p).slice(0, 3).join(", ")}.`, `"${p}": check ${CITIES.length} cities, sort the matches by popularity, show up to 3: ${suggestions(p).slice(0, 3).join(", ")}.`), readout: t(`${checks} pengecekan`, `${checks} checks`) });
    });
    frames.push({ scene: scene("ban", 2), say: t(`${checks} pengecekan untuk 3 ketikan. Dengan 6 kota ini tidak terasa; dengan 500.000 nama produk, setiap ketikan memeriksa semuanya.`, `${checks} checks for 3 keystrokes. With 6 cities you don't notice; with 500,000 product names, every keystroke checks them all.`), readout: t(`${checks} pengecekan`, `${checks} checks`) });
    return frames;
  }
  const maxY = Math.max(...nodes.map((n) => n.y));
  const scene = (prefix: string): Frame["scene"] => {
    const pathKeys = new Set(Array.from({ length: prefix.length + 1 }, (_, i) => `r${prefix.slice(0, i)}`));
    const under = (k: string) => prefix.length > 0 && k.startsWith(`r${prefix}`) && k.length > prefix.length + 1;
    const s = treeScene(nodes, (k) => (k === `r${prefix}` && prefix ? "active" : pathKeys.has(k) && prefix ? "mark" : under(k) ? (ends.has(k) ? "done" : "compare") : "idle"), (k) => (pathKeys.has(k) && prefix ? "active" : "idle"));
    const blocks = s.blocks.map((b) => (ends.has(b.id) ? { ...b, h: 11 } : b));
    return { blocks: [...blocks, ...(prefix ? sugRow(suggestions(prefix), maxY + 26) : [])], links: s.links, notes: prefix ? [note(cellX(0, 3, 26) - 24, maxY + 26, t("saran", "shown"))] : [] };
  };
  frames.push({ scene: scene(""), say: t("Kota yang sama disimpan di trie (Modul 6). Huruf terakhir kota berupa balok tinggi.", "The same cities stored in a trie (Module 6). The last letter of each city is a tall block."), readout: t("0 langkah", "0 steps") });
  typed.forEach((p) => {
    checks++;
    const hits = suggestions(p);
    frames.push({ scene: scene(p), say: t(`"${p}": satu langkah lagi di trie, dari node "${p.slice(0, -1) || "·"}" ke "${p}". Semua yang ada di bawahnya cocok: ${hits.length} kota. Tampilkan paling banyak 3, terpopuler dulu: ${hits.slice(0, 3).join(", ")}.`, `"${p}": one more step down the trie, from node "${p.slice(0, -1) || "·"}" to "${p}". Everything below it matches: ${hits.length} cit${hits.length === 1 ? "y" : "ies"}. Show up to 3, most popular first: ${hits.slice(0, 3).join(", ")}.`), readout: t(`${checks} langkah`, `${checks} step${checks === 1 ? "" : "s"}`) });
  });
  frames.push({ scene: scene("ban"), say: t(`Setiap ketikan hanya turun satu node, tidak tergantung jumlah kota. Sistem sungguhan menyimpan top-K terpopuler di setiap node (Modul 7) supaya tidak perlu menelusuri seluruh subtree. Popularitas: ${[...pop].map(([w, v]) => `${w} ${v}`).join(", ")}.`, `Each keystroke moves down just one node, whatever the number of cities. Real systems store the top-K most popular at each node (Module 7) so they never walk a whole subtree. Popularity: ${[...pop].map(([w, v]) => `${w} ${v}`).join(", ")}.`), readout: t(`${checks} langkah`, `${checks} steps`) });
  return frames;
}

// ---------------------------------------------------------------------------
// F10 Undo and redo: two stacks.

export function undoFrames(lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  let doc = "";
  const undo: string[] = [];
  const redo: string[] = [];
  const H = 6;
  const pile = (items: string[], x: number, prefix: string, hot?: boolean): Block[] => items.map((it, i) => ({ id: `${prefix}${i}`, x, y: 0, z: i * H, w: 20, d: 12, h: H - 0.6, label: it, state: i === items.length - 1 && hot ? "active" : "idle" }));
  const scene = (hot?: "undo" | "redo", cleared = false): Frame["scene"] => ({
    blocks: [{ id: "doc", x: 0, y: 30, w: 40, d: 10, h: 6, label: doc ? `"${doc}"` : t("(kosong)", "(empty)"), state: "done" }, ...pile(undo, -36, "u", hot === "undo"), ...pile(redo, 36, "r", hot === "redo"), ...(cleared ? [{ id: "gone", x: 36, y: 0, w: 20, d: 12, h: 1, label: "", state: "out" as BlockState }] : [])],
    notes: [note(-36, 14, t("stack undo", "undo stack")), note(36, 14, t("stack redo", "redo stack")), note(0, 44, t("dokumen", "document"))],
  });
  const ro = () => `undo ${undo.length} · redo ${redo.length}`;
  frames.push({ scene: scene(), say: t("Editor teks dengan dua stack. Setiap aksi disimpan di stack undo. Undo memindahkan aksi terakhir ke stack redo.", "A text editor with two stacks. Every action goes on the undo stack. Undo moves the last action onto the redo stack."), readout: ro() });
  for (const ch of ["a", "b", "c"]) {
    doc += ch;
    undo.push(`+${ch}`);
    redo.length = 0;
    frames.push({ scene: scene("undo"), say: t(`Ketik "${ch}". Push aksi +${ch} ke stack undo.`, `Type "${ch}". Push the action +${ch} onto the undo stack.`), readout: ro() });
  }
  for (let k = 0; k < 2; k++) {
    const a = undo.pop()!;
    doc = doc.slice(0, -1);
    redo.push(a);
    frames.push({ scene: scene("redo"), say: t(`Ctrl+Z: pop ${a} dari stack undo, batalkan efeknya, push ke stack redo. Aksi terakhir selalu yang pertama dibatalkan: LIFO.`, `Ctrl+Z: pop ${a} off the undo stack, reverse it, push it onto the redo stack. The latest action is always undone first: LIFO.`), readout: ro() });
  }
  {
    const a = redo.pop()!;
    doc += a.slice(1);
    undo.push(a);
    frames.push({ scene: scene("undo"), say: t(`Ctrl+Shift+Z: pop ${a} dari stack redo, jalankan lagi, kembalikan ke stack undo.`, `Ctrl+Shift+Z: pop ${a} off the redo stack, apply it again, put it back on the undo stack.`), readout: ro() });
  }
  doc += "x";
  undo.push("+x");
  const lost = redo.join(", ");
  redo.length = 0;
  frames.push({ scene: scene("undo", true), say: t(`Ketik "x". Aksi baru setelah undo membuat cabang sejarah baru, jadi stack redo dikosongkan: ${lost} tidak bisa di-redo lagi. Semua editor bekerja begini.`, `Type "x". A new action after an undo starts a new branch of history, so the redo stack is cleared: ${lost} can't be redone any more. Every editor works this way.`), readout: ro() });
  frames.push({ scene: scene(), say: t("Push dan pop di ujung stack, jadi setiap undo dan redo O(1), seberapa panjang pun sejarahnya.", "Push and pop happen at the end of a stack, so every undo and redo is O(1), however long the history."), readout: ro() });
  return frames;
}

// ---------------------------------------------------------------------------
// F11 Bundle splitting: what the first page load downloads.

interface Mod {
  id: string;
  kb: number;
  route?: string;
}

const MODS: Mod[] = [
  { id: "react", kb: 45 },
  { id: "app", kb: 20 },
  { id: "home", kb: 15, route: "/" },
  { id: "dashboard", kb: 30, route: "/dashboard" },
  { id: "chart lib", kb: 160, route: "/dashboard" },
  { id: "settings", kb: 25, route: "/settings" },
  { id: "editor lib", kb: 120, route: "/settings" },
];

export function bundleFrames(split: boolean, lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  const P = 22;
  const scene = (loaded: Set<string>, fresh: string[] = []): Frame["scene"] => ({
    blocks: MODS.map((m, i): Block => ({ id: m.id, x: cellX(i, MODS.length, P), y: 0, w: 18, d: 12, h: 2 + m.kb / 12, label: m.id, state: fresh.includes(m.id) ? "active" : loaded.has(m.id) ? "done" : "ghost", sub: `${m.kb} KB` })),
    notes: [note(cellX(0, MODS.length, P) - 26, 0, t("modul", "modules"))],
  });
  const kb = (s: Set<string>) => MODS.filter((m) => s.has(m.id)).reduce((a, m) => a + m.kb, 0);
  const all = new Set(MODS.map((m) => m.id));
  frames.push({ scene: scene(new Set()), say: t("Aplikasi dengan tiga halaman. Dashboard memakai library chart yang besar; Settings memakai library editor. Tinggi balok mengikuti ukurannya.", "An app with three pages. The dashboard uses a big chart library; settings uses an editor library. Block height follows size."), readout: "0 KB" });
  if (!split) {
    frames.push({ scene: scene(all, [...all]), say: t(`Satu bundle: pengguna yang hanya membuka halaman utama mengunduh semuanya, ${kb(all)} KB, termasuk chart dan editor yang mungkin tidak pernah ia pakai.`, `One bundle: a user who only opens the home page downloads everything, ${kb(all)} KB, including the chart and editor they may never use.`), readout: `${kb(all)} KB` });
    frames.push({ scene: scene(all), say: t(`Di 4G yang lambat, ${kb(all)} KB JavaScript berarti beberapa detik mengunduh, lalu lebih lama lagi untuk mem-parse dan menjalankannya, sebelum halaman bisa diklik.`, `On slow 4G, ${kb(all)} KB of JavaScript means seconds of downloading, then longer still to parse and run it, before the page responds to clicks.`), readout: `${kb(all)} KB` });
    return frames;
  }
  const first = new Set(MODS.filter((m) => !m.route || m.route === "/").map((m) => m.id));
  frames.push({ scene: scene(first, [...first]), say: t(`Split per halaman: buka halaman utama, unduh hanya react, app, dan home: ${kb(first)} KB.`, `Split by page: open the home page and download only react, app and home: ${kb(first)} KB.`), readout: `${kb(first)} KB` });
  const dash = MODS.filter((m) => m.route === "/dashboard").map((m) => m.id);
  const after = new Set([...first, ...dash]);
  frames.push({ scene: scene(after, dash), say: t(`Pengguna membuka Dashboard: baru sekarang chunk dashboard dan chart lib diunduh (import() dinamis). Bisa juga diunduh lebih awal saat kursor mengarah ke link.`, `The user opens the dashboard: only now are the dashboard and chart lib chunks downloaded (a dynamic import()). They can also be prefetched when the cursor heads for the link.`), readout: t(`awal ${kb(first)} KB`, `first load ${kb(first)} KB`) });
  frames.push({ scene: scene(after), say: t(`Unduhan pertama turun dari ${kb(all)} KB menjadi ${kb(first)} KB. Settings dan editor tidak pernah diunduh kalau pengguna tidak membukanya. Bundler menentukan chunk dari graph import modul.`, `The first download drops from ${kb(all)} KB to ${kb(first)} KB. Settings and the editor are never downloaded if the user doesn't open them. The bundler works out chunks from the modules' import graph.`), readout: t(`awal ${kb(first)} KB`, `first load ${kb(first)} KB`) });
  return frames;
}

// ---------------------------------------------------------------------------
// F12 CSR, SSR and SSG: when content appears and when the page responds.

export function renderingFrames(mode: "csr" | "ssr" | "ssg", lang: Lang): Frame[] {
  const t = L(lang);
  const lanes = [t("server", "server"), t("jaringan", "network"), "browser"];
  const plans: Record<typeof mode, Bar[]> = {
    csr: [
      { id: "html", lane: 1, start: 0, end: 1, label: "HTML" },
      { id: "js", lane: 1, start: 1, end: 5, label: "JS" },
      { id: "run", lane: 2, start: 5, end: 6, label: t("jalan", "run") },
      { id: "api", lane: 1, start: 6, end: 9, label: "API" },
      { id: "paint", lane: 2, start: 9, end: 10, label: t("isi", "paint") },
    ],
    ssr: [
      { id: "data", lane: 0, start: 0, end: 3, label: t("data+render", "data+render") },
      { id: "html", lane: 1, start: 3, end: 4, label: "HTML" },
      { id: "paint", lane: 2, start: 4, end: 5, label: t("isi", "paint") },
      { id: "js", lane: 1, start: 4, end: 8, label: "JS" },
      { id: "hydrate", lane: 2, start: 8, end: 9, label: "hydrate" },
    ],
    ssg: [
      { id: "html", lane: 1, start: 0, end: 1, label: "HTML" },
      { id: "paint", lane: 2, start: 1, end: 2, label: t("isi", "paint") },
      { id: "js", lane: 1, start: 1, end: 5, label: "JS" },
      { id: "hydrate", lane: 2, start: 5, end: 6, label: "hydrate" },
    ],
  };
  const bars = plans[mode];
  const content = bars.find((b) => b.id === "paint")!.end;
  const ready = Math.max(...bars.map((b) => b.end));
  const span = 10;
  const frames: Frame[] = [];
  const intro = { csr: t("Client-side rendering: server mengirim HTML yang hampir kosong. Browser mengunduh JavaScript, menjalankannya, lalu JavaScript itu meminta data dan menggambar halaman.", "Client-side rendering: the server sends an almost empty HTML page. The browser downloads the JavaScript, runs it, and then that JavaScript fetches data and draws the page."), ssr: t("Server-side rendering: server mengambil data dan membuat HTML lengkap untuk setiap request. Browser langsung bisa menampilkan isinya, lalu JavaScript membuatnya interaktif (hydration).", "Server-side rendering: the server fetches data and builds complete HTML for every request. The browser can show the content straight away, then JavaScript makes it interactive (hydration)."), ssg: t("Static site generation: HTML dibuat sekali saat build dan disajikan dari CDN. Tidak ada kerja server per request. Situs ini dibuat dengan cara ini.", "Static site generation: the HTML is built once at build time and served from a CDN. No server work per request. This site is built this way.") }[mode];
  frames.push({ scene: timeline(bars, 0, lanes, span), say: intro, readout: "0 s" });
  for (const b of bars) {
    const say: Record<string, string> = {
      html: mode === "csr" ? t("HTML tiba, tapi isinya hanya <div id=\"root\"></div>. Layar masih putih.", "The HTML arrives, but it's only <div id=\"root\"></div>. The screen is still blank.") : t("HTML tiba, sudah berisi konten lengkap.", "The HTML arrives, already full of content."),
      js: t("Unduh bundle JavaScript.", "Download the JavaScript bundle."),
      run: t("Parse dan jalankan JavaScript. Baru sekarang aplikasi tahu data apa yang dibutuhkan.", "Parse and run the JavaScript. Only now does the app know what data it needs."),
      api: t("Minta data ke API. Spinner tampil.", "Fetch data from the API. A spinner shows."),
      paint: t(`Konten terlihat di ${(b.end / 10).toFixed(1)} s.`, `Content is visible at ${(b.end / 10).toFixed(1)} s.`),
      data: t("Server mengambil data dan merender HTML. Pengguna menunggu, tapi tidak lama, dan server dekat dengan database.", "The server fetches data and renders HTML. The user waits, but not long, and the server sits close to the database."),
      hydrate: t(`Hydration: React menempelkan event handler ke HTML yang sudah ada. Halaman bisa diklik di ${(b.end / 10).toFixed(1)} s. Sebelumnya terlihat siap tapi belum merespons.`, `Hydration: React attaches event handlers to the HTML already there. The page responds to clicks at ${(b.end / 10).toFixed(1)} s. Before that it looks ready but doesn't respond.`),
    };
    frames.push({ scene: timeline(bars, b.end, lanes, span, (x) => (x.end <= b.end ? "done" : "idle")), say: say[b.id], readout: `${(b.end / 10).toFixed(1)} s` });
  }
  const end = { csr: t(`Konten baru terlihat di ${(content / 10).toFixed(1)} s, setelah tiga perjalanan berurutan (HTML, JS, API). Mesin pencari dan preview link juga hanya melihat halaman kosong. Cocok untuk dashboard di balik login.`, `Content only shows at ${(content / 10).toFixed(1)} s, after three trips in a row (HTML, JS, API). Search engines and link previews also see an empty page. Fine for dashboards behind a login.`), ssr: t(`Konten di ${(content / 10).toFixed(1)} s, interaktif di ${(ready / 10).toFixed(1)} s. Data selalu terbaru, tapi server bekerja untuk setiap request. Cocok untuk halaman yang dipersonalisasi atau sering berubah.`, `Content at ${(content / 10).toFixed(1)} s, interactive at ${(ready / 10).toFixed(1)} s. Data is always current, but the server works on every request. Good for personalised or fast-changing pages.`), ssg: t(`Konten di ${(content / 10).toFixed(1)} s, interaktif di ${(ready / 10).toFixed(1)} s, dan murah untuk disajikan. Tapi datanya setua build terakhir; untuk data yang berubah, bangun ulang secara berkala (ISR) atau ambil bagian dinamis di browser.`, `Content at ${(content / 10).toFixed(1)} s, interactive at ${(ready / 10).toFixed(1)} s, and cheap to serve. But the data is as old as the last build; for changing data, rebuild regularly (ISR) or fetch the dynamic parts in the browser.`) }[mode];
  frames.push({ scene: timeline(bars, span, lanes, span, () => "done"), say: end, readout: t(`isi ${(content / 10).toFixed(1)} s · siap ${(ready / 10).toFixed(1)} s`, `content ${(content / 10).toFixed(1)} s · ready ${(ready / 10).toFixed(1)} s`) });
  return frames;
}

