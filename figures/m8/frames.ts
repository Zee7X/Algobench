// Step-by-step frames for module 8: graphs.
import { cellX } from "@/components/board/scenes";
import { LEVEL, layoutTree, type TNode } from "@/components/board/tree";
import type { Block, BlockState, Frame, Link } from "@/components/board/types";
import type { Lang } from "@/lib/i18n";

const L = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);

// ---------------------------------------------------------------------------
// One small map used by most figures: six places, eight roads, each with a length.

interface Graph {
  at: Record<string, [number, number]>;
  edges: Array<[string, string, number]>;
  directed?: boolean;
  /** Block width, wider for named tasks. */
  w?: number;
}

export const MAP: Graph = {
  at: { A: [-48, 0], B: [-16, -22], C: [-16, 22], D: [16, -22], E: [16, 22], F: [48, 0] },
  edges: [
    ["A", "B", 4],
    ["A", "C", 1],
    ["B", "C", 2],
    ["B", "D", 1],
    ["C", "E", 7],
    ["D", "E", 1],
    ["D", "F", 6],
    ["E", "F", 2],
  ],
};

const ek = (a: string, b: string) => (a < b ? `${a}${b}` : `${b}${a}`);

/** Neighbours in alphabetical order, so every walk is predictable. */
function neighbours(g: Graph, v: string): Array<[string, number]> {
  const out: Array<[string, number]> = [];
  for (const [a, b, w] of g.edges) {
    if (a === v) out.push([b, w]);
    else if (b === v && !g.directed) out.push([a, w]);
  }
  return out.sort((x, y) => x[0].localeCompare(y[0]));
}

interface Look {
  node?: (v: string) => BlockState;
  edge?: (a: string, b: string) => Link["state"];
  sub?: (v: string) => string | undefined;
  weights?: boolean;
  extra?: Block[];
  notes?: Frame["scene"]["notes"];
}

function graphScene(g: Graph, look: Look = {}): Frame["scene"] {
  const w = g.w ?? 12;
  const blocks: Block[] = Object.entries(g.at).map(([v, [x, y]]) => ({ id: `g${v}`, x, y, w, d: 10, h: 8, label: v, state: look.node?.(v) ?? "idle", sub: look.sub?.(v) }));
  const links: Link[] = g.edges.map(([a, b, wt]) => ({ from: g.at[a], to: g.at[b], directed: g.directed, gap: w / 2, state: look.edge?.(a, b) ?? "idle", label: look.weights ? String(wt) : undefined }));
  return { blocks: [...blocks, ...(look.extra ?? [])], links, notes: look.notes };
}

const FRONT = 48;

/** A small labelled row in front of the graph: a queue, a stack, an output order. */
function strip(items: string[], name: string, state: (i: number) => BlockState = () => "idle", y = FRONT, w = 12): { extra: Block[]; notes: NonNullable<Frame["scene"]["notes"]> } {
  const n = Math.max(items.length, 6);
  const pitch = w + 4;
  const extra = items.map((s, i): Block => ({ id: `s${name}${i}`, x: cellX(i, n, pitch), y, w, d: 8, h: 5, label: s, state: state(i) }));
  return { extra, notes: [{ x: cellX(0, n, pitch) - w / 2 - 14, y, text: name, tone: "mid" }] };
}

// ---------------------------------------------------------------------------
// 8.1 Two ways to store the same map: a list of neighbours per place, or a full table.

export function representFrames(mode: "list" | "matrix", lang: Lang): Frame[] {
  const t = L(lang);
  const g = MAP;
  const names = Object.keys(g.at);
  const frames: Frame[] = [];
  const cost = mode === "list" ? 2 * g.edges.length : names.length ** 2;
  const memo = t(`memori: ${cost} isian`, `memory: ${cost} entries`);
  frames.push({ scene: graphScene(g), say: t(`${names.length} tempat (node) dan ${g.edges.length} jalan (edge). Jalan bisa dilewati dua arah. Bagaimana menyimpannya di memori?`, `${names.length} places (nodes) and ${g.edges.length} roads (edges). Roads go both ways. How do we store this in memory?`), readout: memo });
  const rowFor = (v: string): { extra: Block[]; notes: NonNullable<Frame["scene"]["notes"]> } => {
    if (mode === "list") {
      const ns = neighbours(g, v).map(([u]) => u);
      return strip(ns, `${v}:`, () => "active");
    }
    const set = new Set(neighbours(g, v).map(([u]) => u));
    const s = strip(names.map((u) => (set.has(u) ? "1" : "0")), `${v}:`, (i) => (set.has(names[i]) ? "active" : "out"));
    s.extra = s.extra.map((b, i) => ({ ...b, sub: names[i] }));
    return s;
  };
  for (const v of names) {
    const r = rowFor(v);
    const ns = neighbours(g, v).map(([u]) => u);
    frames.push({
      scene: graphScene(g, { node: (u) => (u === v ? "compare" : ns.includes(u) ? "active" : "idle"), edge: (a, b) => (a === v || b === v ? "active" : "idle"), ...r }),
      say: mode === "list" ? t(`Daftar ${v}: ${ns.join(", ")}. Hanya tetangga yang benar-benar ada yang disimpan.`, `${v}'s list: ${ns.join(", ")}. Only neighbours that really exist are stored.`) : t(`Baris ${v}: satu kotak untuk setiap tempat, 1 kalau ada jalan, 0 kalau tidak. ${names.length - ns.length} dari ${names.length} kotak berisi 0.`, `Row ${v}: one cell for every place, 1 if there's a road, 0 if not. ${names.length - ns.length} of the ${names.length} cells are 0.`),
      readout: memo,
    });
  }
  const r = rowFor("B");
  const bn = neighbours(g, "B").map(([u]) => u);
  frames.push({
    scene: graphScene(g, { node: (u) => (u === "B" || u === "E" ? "compare" : "idle"), ...r }),
    say: mode === "list" ? t(`Apakah ada jalan B ke E? Periksa daftar B satu per satu (${bn.join(", ")}): ${bn.length} pengecekan, tidak ada. Hemat memori, tapi cek satu pasangan perlu menyusuri daftar.`, `Is there a road from B to E? Check B's list one by one (${bn.join(", ")}): ${bn.length} checks, no. Light on memory, but checking one pair means walking the list.`) : t("Apakah ada jalan B ke E? Lihat baris B, kolom E: 0. Satu langkah. Cepat, tapi tabelnya selalu berukuran node × node.", "Is there a road from B to E? Look at row B, column E: 0. One step. Fast, but the table is always nodes × nodes in size."),
    readout: memo,
  });
  return frames;
}

// ---------------------------------------------------------------------------
// 8.2 Breadth-first search from A: places are found in order of how many roads away they are.

export function bfsFrames(lang: Lang): Frame[] {
  const t = L(lang);
  const g = MAP;
  const frames: Frame[] = [];
  const dist = new Map<string, number>([["A", 0]]);
  const parent = new Map<string, string>();
  const done = new Set<string>();
  const queue = ["A"];
  const tree = (a: string, b: string): Link["state"] => (parent.get(a) === b || parent.get(b) === a ? "active" : "idle");
  const scene = (cur?: string, fresh: string[] = []) =>
    graphScene(g, { node: (v) => (v === cur ? "active" : done.has(v) ? "done" : fresh.includes(v) ? "compare" : dist.has(v) ? "mark" : "idle"), edge: tree, sub: (v) => (dist.has(v) ? `${dist.get(v)}` : undefined), ...strip(queue, t("antrean", "queue")) });
  frames.push({ scene: scene(), say: t("Mulai dari A, jarak 0. Angka di bawah setiap tempat adalah jumlah jalan dari A.", "Start at A, distance 0. The number under each place is how many roads it is from A."), readout: t("antrean: A", "queue: A") });
  while (queue.length) {
    const v = queue.shift()!;
    const fresh: string[] = [];
    for (const [u] of neighbours(g, v)) {
      if (dist.has(u)) continue;
      dist.set(u, dist.get(v)! + 1);
      parent.set(u, v);
      queue.push(u);
      fresh.push(u);
    }
    done.add(v);
    frames.push({
      scene: scene(v, fresh),
      say: fresh.length ? t(`Ambil ${v} dari depan antrean. Tetangga yang belum dikenal: ${fresh.join(", ")}. Jaraknya ${dist.get(v)! + 1}; masukkan ke belakang antrean.`, `Take ${v} from the front of the queue. Neighbours not seen yet: ${fresh.join(", ")}. They are ${dist.get(v)! + 1} away; add them to the back.`) : t(`Ambil ${v}. Semua tetangganya sudah dikenal.`, `Take ${v}. All its neighbours have been seen already.`),
      readout: `${t("antrean", "queue")}: ${queue.join(", ") || t("kosong", "empty")}`,
    });
  }
  const path = ["F"];
  while (parent.has(path[0])) path.unshift(parent.get(path[0])!);
  const onPath = (a: string, b: string): Link["state"] => (path.some((v, i) => i > 0 && ek(path[i - 1], v) === ek(a, b)) ? "active" : "out");
  frames.push({ scene: graphScene(g, { node: (v) => (path.includes(v) ? "done" : "idle"), edge: onPath, sub: (v) => `${dist.get(v)}` }), say: t(`Rute dengan jalan paling sedikit dari A ke F: ${path.join(" - ")}, ${dist.get("F")} jalan. Ikuti 'siapa yang menemukanku' dari F mundur ke A.`, `The route with the fewest roads from A to F: ${path.join(" - ")}, ${dist.get("F")} roads. Follow 'who found me' back from F to A.`), readout: t(`${dist.get("F")} jalan`, `${dist.get("F")} roads`) });
  return frames;
}

// ---------------------------------------------------------------------------
// 8.3 Depth-first search from A: go as far as possible, back up only at a dead end.

export function dfsFrames(lang: Lang): Frame[] {
  const t = L(lang);
  const g = MAP;
  const frames: Frame[] = [];
  const seen = new Set<string>();
  const finished = new Set<string>();
  const order: string[] = [];
  const parent = new Map<string, string>();
  const stack: string[] = [];
  const scene = (cur: string | undefined) =>
    graphScene(g, { node: (v) => (v === cur ? "active" : finished.has(v) ? "done" : stack.includes(v) ? "mark" : "idle"), edge: (a, b) => (parent.get(a) === b || parent.get(b) === a ? (stack.includes(a) && stack.includes(b) ? "active" : "idle") : "out"), sub: (v) => (order.includes(v) ? `#${order.indexOf(v) + 1}` : undefined), ...strip(stack, "stack", (i) => (i === stack.length - 1 ? "active" : "mark")) });
  const visit = (v: string) => {
    seen.add(v);
    order.push(v);
    stack.push(v);
    frames.push({ scene: scene(v), say: stack.length === 1 ? t(`Mulai di ${v}. Tumpukan (stack) mencatat jalur yang sedang ditempuh.`, `Start at ${v}. The stack records the path being followed.`) : t(`Masuk ke ${v} dari ${parent.get(v)}. Langsung terus maju, belum melihat tetangga lain ${parent.get(v)}.`, `Go into ${v} from ${parent.get(v)}. Keep going forward, without looking at ${parent.get(v)}'s other neighbours yet.`), readout: t(`kedalaman ${stack.length}`, `depth ${stack.length}`) });
    for (const [u] of neighbours(g, v)) {
      if (seen.has(u)) continue;
      parent.set(u, v);
      visit(u);
    }
    stack.pop();
    finished.add(v);
    frames.push({ scene: scene(stack[stack.length - 1]), say: stack.length ? t(`${v} buntu: semua tetangganya sudah dikunjungi. Mundur ke ${stack[stack.length - 1]}.`, `${v} is a dead end: all its neighbours are visited. Back up to ${stack[stack.length - 1]}.`) : t(`Kembali ke awal. Urutan kunjungan: ${order.join(", ")}.`, `Back at the start. Visit order: ${order.join(", ")}.`), readout: t(`kedalaman ${stack.length}`, `depth ${stack.length}`) });
  };
  frames.push({ scene: scene(undefined), say: t("DFS: masuk sejauh mungkin, dan baru mundur saat buntu. Seperti menjelajah labirin dengan satu tangan di dinding.", "DFS: go as deep as possible, and only back up at a dead end. Like exploring a maze with one hand on the wall."), readout: t("kedalaman 0", "depth 0") });
  visit("A");
  return frames;
}

// ---------------------------------------------------------------------------
// 8.4 Dijkstra: the shortest route by total length, not by number of roads.

export function dijkstraFrames(mode: "dijkstra" | "hops", lang: Lang): Frame[] {
  const t = L(lang);
  const g = MAP;
  const frames: Frame[] = [];
  const names = Object.keys(g.at);
  const len = (a: string, b: string) => g.edges.find(([x, y]) => ek(x, y) === ek(a, b))![2];
  const pathEdges = (path: string[]) => new Set(path.slice(1).map((v, i) => ek(path[i], v)));

  if (mode === "hops") {
    const path = ["A", "B", "D", "F"];
    const on = pathEdges(path);
    const total = path.slice(1).reduce((s, v, i) => s + len(path[i], v), 0);
    frames.push({ scene: graphScene(g, { weights: true }), say: t("Angka di setiap jalan adalah panjangnya. BFS hanya menghitung jumlah jalan, tidak peduli panjangnya.", "The number on each road is its length. BFS only counts roads; it ignores their length."), readout: "BFS" });
    frames.push({ scene: graphScene(g, { weights: true, node: (v) => (path.includes(v) ? "done" : "idle"), edge: (a, b) => (on.has(ek(a, b)) ? "active" : "out") }), say: t(`Jalan paling sedikit: ${path.join(" - ")}, 3 jalan. Tapi panjang totalnya ${path.slice(1).map((v, i) => len(path[i], v)).join(" + ")} = ${total}. Pilih Dijkstra untuk melihat rute yang benar-benar terpendek.`, `Fewest roads: ${path.join(" - ")}, 3 roads. But the total length is ${path.slice(1).map((v, i) => len(path[i], v)).join(" + ")} = ${total}. Choose Dijkstra to see the route that is really shortest.`), readout: t(`panjang ${total}`, `length ${total}`) });
    return frames;
  }

  const dist = new Map<string, number>(names.map((v) => [v, Infinity]));
  dist.set("A", 0);
  const prev = new Map<string, string>();
  const done = new Set<string>();
  const fmt = (v: string) => (dist.get(v) === Infinity ? "?" : String(dist.get(v)));
  const frontier = () => names.filter((v) => !done.has(v) && dist.get(v)! < Infinity).sort((a, b) => dist.get(a)! - dist.get(b)! || a.localeCompare(b));
  const scene = (cur?: string, updated: string[] = []) => {
    const f = frontier();
    return graphScene(g, { weights: true, node: (v) => (v === cur ? "active" : done.has(v) ? "done" : updated.includes(v) ? "compare" : "idle"), edge: (a, b) => (prev.get(a) === b || prev.get(b) === a ? "active" : "idle"), sub: fmt, ...strip(f.map((v) => `${v}${dist.get(v)}`), t("antrean", "queue"), (i) => (i === 0 ? "mark" : "idle"), FRONT, 14) });
  };
  frames.push({ scene: scene(), say: t("Angka di bawah tempat: jarak terpendek yang diketahui sejauh ini dari A. Awalnya hanya A yang diketahui (0); sisanya belum diketahui (?).", "The number under each place: the shortest known distance from A so far. At first only A is known (0); the rest are unknown (?)."), readout: t("0 selesai", "0 settled") });
  while (done.size < names.length) {
    const f = frontier();
    if (!f.length) break;
    const v = f[0];
    done.add(v);
    const updated: string[] = [];
    const notes: string[] = [];
    for (const [u, w] of neighbours(g, v)) {
      if (done.has(u)) continue;
      const nd = dist.get(v)! + w;
      if (nd < dist.get(u)!) {
        notes.push(dist.get(u) === Infinity ? t(`${u} jadi ${nd}`, `${u} is now ${nd}`) : t(`${u} dari ${dist.get(u)} jadi ${nd}`, `${u} from ${dist.get(u)} to ${nd}`));
        dist.set(u, nd);
        prev.set(u, v);
        updated.push(u);
      }
    }
    frames.push({
      scene: scene(v, updated),
      say: t(`Ambil yang terdekat di antrean: ${v} (${dist.get(v)}). Jaraknya sekarang pasti: semua yang lain di antrean sudah sama jauh atau lebih jauh, jadi memutar lewat mereka tidak mungkin lebih pendek. ${updated.length ? `Jarak yang membaik lewat ${v}: ${notes.join("; ")}.` : "Tidak ada jarak yang membaik."}`, `Take the nearest in the queue: ${v} (${dist.get(v)}). Its distance is now final: everything else in the queue is at least as far, so a detour through them can't be shorter. ${updated.length ? `Distances improved through ${v}: ${notes.join("; ")}.` : "No distance improves."}`),
      readout: t(`${done.size} selesai`, `${done.size} settled`),
    });
  }
  const path = ["F"];
  while (prev.has(path[0])) path.unshift(prev.get(path[0])!);
  const on = pathEdges(path);
  frames.push({ scene: graphScene(g, { weights: true, sub: fmt, node: (v) => (path.includes(v) ? "done" : "idle"), edge: (a, b) => (on.has(ek(a, b)) ? "active" : "out") }), say: t(`Rute terpendek ke F: ${path.join(" - ")}, panjang ${dist.get("F")}. Lebih banyak jalan (${path.length - 1}) daripada rute BFS, tapi jauh lebih pendek.`, `The shortest route to F: ${path.join(" - ")}, length ${dist.get("F")}. More roads (${path.length - 1}) than the BFS route, but far shorter.`), readout: t(`panjang ${dist.get("F")}`, `length ${dist.get("F")}`) });
  return frames;
}

// ---------------------------------------------------------------------------
// 8.5 Topological sort (Kahn): run tasks only after everything they depend on.

const TASKS: Graph = {
  at: { install: [-64, 0], codegen: [-22, -24], lint: [-22, 24], build: [22, -24], test: [22, 24], deploy: [64, 0] },
  edges: [
    ["install", "codegen", 0],
    ["install", "lint", 0],
    ["codegen", "build", 0],
    ["codegen", "test", 0],
    ["lint", "test", 0],
    ["build", "deploy", 0],
    ["test", "deploy", 0],
  ],
  directed: true,
  w: 26,
};

export function topoFrames(cycle: boolean, lang: Lang): Frame[] {
  const t = L(lang);
  const g: Graph = cycle ? { ...TASKS, edges: [...TASKS.edges, ["test", "codegen", 0]] } : TASKS;
  const names = Object.keys(g.at);
  const indeg = new Map(names.map((v) => [v, 0]));
  for (const [, b] of g.edges) indeg.set(b, indeg.get(b)! + 1);
  const ready = names.filter((v) => indeg.get(v) === 0);
  const order: string[] = [];
  const frames: Frame[] = [];
  const outRow = (hi?: string) => {
    const s = strip(order, t("urutan", "order"), (i) => (order[i] === hi ? "active" : "done"), FRONT, 22);
    return s;
  };
  const scene = (cur?: string, freed: string[] = []) =>
    graphScene(g, { node: (v) => (v === cur ? "active" : order.includes(v) ? "done" : freed.includes(v) || ready.includes(v) ? "mark" : "idle"), edge: (a, b) => (order.includes(a) ? "out" : a === cur ? "active" : "idle"), sub: (v) => (order.includes(v) ? undefined : t(`tunggu ${indeg.get(v)}`, `waits ${indeg.get(v)}`)), ...outRow(cur) });
  frames.push({ scene: scene(), say: t(`Panah X ke Y berarti Y butuh X selesai dulu. 'tunggu n' = berapa tugas yang belum selesai sebelum tugas ini boleh jalan. Yang siap sekarang: ${ready.join(", ")}.`, `An arrow from X to Y means Y needs X done first. 'waits n' = how many tasks must still finish before this one may run. Ready now: ${ready.join(", ")}.`), readout: t(`siap: ${ready.join(", ")}`, `ready: ${ready.join(", ")}`) });
  while (ready.length) {
    const v = ready.shift()!;
    order.push(v);
    const freed: string[] = [];
    for (const [a, b] of g.edges)
      if (a === v) {
        indeg.set(b, indeg.get(b)! - 1);
        if (indeg.get(b) === 0) {
          ready.push(b);
          freed.push(b);
        }
      }
    frames.push({ scene: scene(v, freed), say: t(`Jalankan ${v}. Tugas yang menunggunya berkurang satu.${freed.length ? ` Sekarang siap: ${freed.join(", ")}.` : ""}`, `Run ${v}. Every task waiting on it waits for one less.${freed.length ? ` Now ready: ${freed.join(", ")}.` : ""}`), readout: t(`siap: ${ready.join(", ") || "-"}`, `ready: ${ready.join(", ") || "-"}`) });
  }
  const stuck = names.filter((v) => !order.includes(v));
  frames.push({
    scene: graphScene(g, { node: (v) => (stuck.includes(v) ? "compare" : "done"), edge: (a, b) => (stuck.includes(a) && stuck.includes(b) ? "active" : "out"), ...outRow() }),
    say: stuck.length ? t(`Tidak ada lagi yang siap, tapi ${stuck.join(", ")} belum jalan. codegen menunggu test, dan test menunggu codegen: ada siklus. Tidak ada urutan yang sah, dan algoritma ini mendeteksinya.`, `Nothing else is ready, but ${stuck.join(", ")} haven't run. codegen waits for test, and test waits for codegen: a cycle. No valid order exists, and the algorithm detects it.`) : t(`Urutan yang sah: ${order.join(", ")}. Setiap tugas muncul setelah semua yang ia butuhkan.`, `A valid order: ${order.join(", ")}. Every task comes after everything it needs.`),
    readout: stuck.length ? t("siklus!", "cycle!") : t("selesai", "done"),
  });
  return frames;
}

// ---------------------------------------------------------------------------
// 8.6 Union-find: groups that merge, with a 'leader' per group. Drawn as a forest:
// every person points at their parent; the person at the top of a tree is the leader.

export function unionFindFrames(mode: "naive" | "size", lang: Lang): Frame[] {
  const t = L(lang);
  const people = ["1", "2", "3", "4", "5", "6"];
  const parent = new Map(people.map((p) => [p, p]));
  const size = new Map(people.map((p) => [p, 1]));
  const frames: Frame[] = [];
  const find = (x: string, walk: string[] = []): string => {
    walk.push(x);
    return parent.get(x) === x ? x : find(parent.get(x)!, walk);
  };
  const scene = (lit: string[] = [], mark: string[] = []): Frame["scene"] => {
    const kids = new Map<string, string[]>(people.map((p) => [p, []]));
    for (const p of people) if (parent.get(p) !== p) kids.get(parent.get(p)!)!.push(p);
    const build = (p: string): TNode => ({ key: p, label: p, children: kids.get(p)!.map(build) });
    const forest: TNode = { key: "_", label: "", children: people.filter((p) => parent.get(p) === p).map(build) };
    const placed = layoutTree(forest, 18).filter((n) => n.key !== "_");
    const blocks: Block[] = placed.map((n) => ({ id: `u${n.key}`, x: n.x, y: n.y - LEVEL, w: 12, d: 10, h: 8, label: n.label, state: lit.includes(n.key) ? "active" : mark.includes(n.key) ? "mark" : parent.get(n.key) === n.key ? "done" : "idle" }));
    const pos = new Map(blocks.map((b) => [b.id, b]));
    const links: Link[] = people.filter((p) => parent.get(p) !== p).map((p) => {
      const a = pos.get(`u${p}`)!, b = pos.get(`u${parent.get(p)}`)!;
      return { from: [a.x, a.y], to: [b.x, b.y], directed: true, gap: 6, state: lit.includes(p) ? "active" : "idle" };
    });
    return { blocks, links };
  };
  const height = () => Math.max(...people.map((p) => { const w: string[] = []; find(p, w); return w.length - 1; }));
  const ro = () => t(`tinggi ${height()}`, `height ${height()}`);
  frames.push({ scene: scene(), say: t("Enam orang, masing-masing kelompok sendiri. Setiap orang menunjuk ke induknya; yang di puncak adalah ketua kelompok.", "Six people, each in a group of their own. Everyone points at a parent; the one on top is the group's leader."), readout: ro() });
  for (const p of ["2", "3", "4", "5", "6"]) {
    const ra = find("1"), rb = find(p);
    let child: string, root: string;
    if (mode === "naive") [child, root] = [ra, rb];
    else [child, root] = size.get(ra)! >= size.get(rb)! ? [rb, ra] : [ra, rb];
    parent.set(child, root);
    size.set(root, size.get(root)! + size.get(child)!);
    frames.push({
      scene: scene([child, root]),
      say: mode === "naive" ? t(`union(1, ${p}): ketua 1 adalah ${ra}, ketua ${p} adalah ${rb}. Tanpa aturan, ${ra} begitu saja ditaruh di bawah ${rb}. Tree makin tinggi.`, `union(1, ${p}): 1's leader is ${ra}, ${p}'s leader is ${rb}. With no rule, ${ra} simply goes under ${rb}. The tree gets taller.`) : t(`union(1, ${p}): kelompok kecil (${child}) masuk ke bawah ketua kelompok besar (${root}). Tree tetap pendek.`, `union(1, ${p}): the smaller group (${child}) goes under the bigger group's leader (${root}). The tree stays short.`),
      readout: ro(),
    });
  }
  const depth = (p: string) => { const w: string[] = []; find(p, w); return w.length; };
  const deepest = people.reduce((a, b) => (depth(b) > depth(a) ? b : a));
  const walk: string[] = [];
  const leader = find(deepest, walk);
  frames.push({ scene: scene([], walk), say: t(`find(${deepest}), orang yang paling jauh dari ketuanya: ikuti panah ke atas. ${walk.join(" ke ")}: ${walk.length - 1} langkah.`, `find(${deepest}), the person furthest from their leader: follow the arrows up. ${walk.join(" to ")}: ${walk.length - 1} step${walk.length === 2 ? "" : "s"}.`), readout: ro() });
  if (walk.length > 2) {
    for (const p of walk) parent.set(p, leader);
    frames.push({ scene: scene(walk.filter((p) => p !== leader)), say: t(`Path compression: sambil pulang, semua yang dilewati langsung ditunjukkan ke ketua ${leader}. find berikutnya cukup 1 langkah.`, `Path compression: on the way back, everyone passed is pointed straight at leader ${leader}. The next find takes 1 step.`), readout: ro() });
  }
  return frames;
}
