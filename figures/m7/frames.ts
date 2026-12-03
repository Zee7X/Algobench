// Step-by-step frames for module 7: heaps.
// A heap is drawn twice: as a tree at the back and as the array it really is, in front.
import { PITCH, cellX, row } from "@/components/board/scenes";
import { LEVEL } from "@/components/board/tree";
import type { Block, BlockState, Frame, Link } from "@/components/board/types";
import type { Lang } from "@/lib/i18n";

const L = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);

/** Tree position of array index i: level by level, each level spread evenly across the same width. */
function heapXY(i: number, levels: number, pitch: number): [number, number] {
  const d = Math.floor(Math.log2(i + 1));
  const p = i + 1 - 2 ** d;
  const width = 2 ** (levels - 1) * pitch;
  const slot = width / 2 ** d;
  return [-width / 2 + slot * (p + 0.5), d * LEVEL];
}

interface HeapView {
  heap: number[];
  state?: (i: number) => BlockState;
  /** Array row in front; off for small side heaps. */
  array?: boolean;
  /** Shift the whole heap sideways. */
  dx?: number;
  levels?: number;
  pitch?: number;
}

function heapScene({ heap, state = () => "idle", array = true, dx = 0, levels, pitch = 18 }: HeapView): { blocks: Block[]; links: Link[] } {
  const lv = levels ?? Math.max(1, Math.ceil(Math.log2(heap.length + 1)));
  const blocks: Block[] = [];
  const links: Link[] = [];
  heap.forEach((v, i) => {
    const [x, y] = heapXY(i, lv, pitch);
    blocks.push({ id: `h${i}`, x: x + dx, y, w: 13, h: 10 - Math.floor(Math.log2(i + 1)) * 1.5, label: String(v), state: state(i), kind: "post" });
    if (i > 0) {
      const [px, py] = heapXY((i - 1) >> 1, lv, pitch);
      links.push({ from: [px + dx, py], to: [x + dx, y], z: 8 - Math.floor(Math.log2(i + 1)) * 1.5, state: state(i) === "active" && state((i - 1) >> 1) === "active" ? "active" : "idle" });
    }
  });
  if (array) {
    const y = lv * LEVEL + 22;
    const cells = row(heap.map((v, i) => ({ label: String(v), state: state(i) })), { y, prefix: "a" });
    blocks.push(...cells.map((b) => ({ ...b, x: b.x + dx })));
  }
  return { blocks, links };
}

export const HEAP = [2, 5, 3, 9, 6, 8, 7];

// 7.1 Push a value (sift up) or pop the smallest (sift down) in a min-heap.
export function heapFrames(mode: "push" | "pop", value: number, lang: Lang): Frame[] {
  const t = L(lang);
  const h = [...HEAP];
  const frames: Frame[] = [];
  const levels = 4;
  let swaps = 0;
  const ro = () => t(`${swaps} tukar`, `${swaps} swap${swaps === 1 ? "" : "s"}`);
  const view = (state: (i: number) => BlockState) => heapScene({ heap: h, state, levels });
  frames.push({ scene: view((i) => (i === 0 ? "mark" : "idle")), say: t("Min-heap: setiap induk lebih kecil atau sama dengan anak-anaknya, jadi yang terkecil selalu di puncak. Anak dari posisi i ada di 2i + 1 dan 2i + 2.", "A min-heap: every parent is smaller than or equal to its children, so the smallest is always on top. The children of position i are at 2i + 1 and 2i + 2."), readout: ro() });

  if (mode === "push") {
    h.push(value);
    let i = h.length - 1;
    frames.push({ scene: view((k) => (k === i ? "active" : "idle")), say: t(`Taruh ${value} di ujung array, yaitu tempat kosong pertama di tingkat paling bawah.`, `Put ${value} at the end of the array, the first free spot on the bottom level.`), readout: ro() });
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (h[p] <= h[i]) {
        frames.push({ scene: view((k) => (k === i ? "done" : k === p ? "compare" : "idle")), say: t(`Induknya ${h[p]} tidak lebih besar dari ${h[i]}: berhenti.`, `Its parent ${h[p]} is not bigger than ${h[i]}: stop.`), readout: ro() });
        break;
      }
      [h[p], h[i]] = [h[i], h[p]];
      swaps++;
      frames.push({ scene: view((k) => (k === p || k === i ? "active" : "idle")), say: t(`${h[i]} lebih besar dari ${h[p]}: tukar, ${h[p]} naik satu tingkat.`, `${h[i]} is bigger than ${h[p]}: swap, ${h[p]} moves up a level.`), readout: ro() });
      i = p;
    }
    frames.push({ scene: view((k) => (k === i ? "done" : "idle")), say: t(`Selesai dengan ${swaps} tukar. Paling banyak setinggi tree: O(log n).`, `Done in ${swaps} swap${swaps === 1 ? "" : "s"}. At most the height of the tree: O(log n).`), readout: ro() });
    return frames;
  }

  const top = h[0];
  const last = h.pop()!;
  h[0] = last;
  frames.push({ scene: view((k) => (k === 0 ? "active" : "idle")), say: t(`Ambil ${top}, yang terkecil, dari puncak. Pindahkan elemen terakhir (${last}) ke puncak supaya array tetap rapat.`, `Take ${top}, the smallest, off the top. Move the last element (${last}) to the top so the array stays packed.`), readout: ro() });
  let i = 0;
  for (;;) {
    const l = 2 * i + 1, r = l + 1;
    let small = i;
    if (l < h.length && h[l] < h[small]) small = l;
    if (r < h.length && h[r] < h[small]) small = r;
    if (small === i) {
      frames.push({ scene: view((k) => (k === i ? "done" : k === l || k === r ? "compare" : "idle")), say: l < h.length ? t(`${h[i]} tidak lebih besar dari anak-anaknya: berhenti.`, `${h[i]} is not bigger than its children: stop.`) : t(`${h[i]} sudah di tingkat paling bawah: berhenti.`, `${h[i]} is on the bottom level: stop.`), readout: ro() });
      break;
    }
    [h[i], h[small]] = [h[small], h[i]];
    swaps++;
    frames.push({ scene: view((k) => (k === i || k === small ? "active" : "idle")), say: t(`Anak terkecilnya ${h[i]} lebih kecil: tukar, ${h[small]} turun satu tingkat.`, `Its smaller child ${h[i]} is smaller: swap, ${h[small]} moves down a level.`), readout: ro() });
    i = small;
  }
  frames.push({ scene: view((k) => (k === 0 ? "mark" : "idle")), say: t(`Puncak baru: ${h[0]}. Mengambil yang terkecil juga O(log n).`, `New top: ${h[0]}. Taking the smallest is O(log n) too.`), readout: ro() });
  return frames;
}

// 7.2 Top-K: the K largest of a stream, kept in a min-heap of size K.
export function topKFrames(stream: number[], k: number, lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  const h: number[] = [];
  const n = stream.length;
  const lv = Math.ceil(Math.log2(k + 1));
  const sy = lv * LEVEL + 10;
  const down = () => {
    let i = 0;
    for (;;) {
      const l = 2 * i + 1, r = l + 1;
      let s = i;
      if (l < h.length && h[l] < h[s]) s = l;
      if (r < h.length && h[r] < h[s]) s = r;
      if (s === i) return;
      [h[i], h[s]] = [h[s], h[i]];
      i = s;
    }
  };
  const up = () => {
    let i = h.length - 1;
    while (i > 0 && h[(i - 1) >> 1] > h[i]) {
      [h[(i - 1) >> 1], h[i]] = [h[i], h[(i - 1) >> 1]];
      i = (i - 1) >> 1;
    }
  };
  const scene = (cur: number, heapState: (i: number) => BlockState = () => "idle"): Frame["scene"] => {
    const tree = heapScene({ heap: h, state: heapState, array: false, levels: lv, pitch: 20 });
    const s = row(stream.map((v, i) => ({ label: String(v), state: i === cur ? "compare" : i < cur ? "out" : "idle" })), { y: sy, prefix: "s", index: false });
    return { blocks: [...tree.blocks, ...s], links: tree.links, notes: [{ x: cellX(0, n, PITCH) - 24, y: sy, text: t("data", "stream"), tone: "mid" }, { x: -(2 ** (lv - 1) * 20) / 2 - 16, y: 0, text: t(`heap (${k})`, `heap (${k})`), tone: "mid" }] };
  };
  frames.push({ scene: scene(-1), say: t(`Cari ${k} angka terbesar dari aliran data, tanpa menyimpan semuanya. Simpan min-heap berisi ${k}: puncaknya adalah yang terkecil di antara ${k} terbesar sejauh ini.`, `Find the ${k} largest numbers in a stream, without storing them all. Keep a min-heap of ${k}: its top is the smallest of the ${k} largest so far.`), readout: t("heap kosong", "heap empty") });
  let cmp = 0;
  stream.forEach((v, i) => {
    if (h.length < k) {
      h.push(v);
      up();
      frames.push({ scene: scene(i, (j) => (h[j] === v ? "active" : "idle")), say: t(`Heap belum penuh: masukkan ${v}.`, `The heap isn't full yet: add ${v}.`), readout: t(`puncak ${h[0]}`, `top ${h[0]}`) });
      return;
    }
    cmp++;
    if (v > h[0]) {
      const old = h[0];
      h[0] = v;
      down();
      frames.push({ scene: scene(i, (j) => (h[j] === v ? "active" : "idle")), say: t(`${v} > puncak ${old}: buang ${old}, masukkan ${v}. Puncak baru ${h[0]}.`, `${v} > the top ${old}: drop ${old}, add ${v}. The new top is ${h[0]}.`), readout: t(`puncak ${h[0]}`, `top ${h[0]}`) });
    } else {
      frames.push({ scene: scene(i, (j) => (j === 0 ? "compare" : "idle")), say: t(`${v} tidak lebih besar dari puncak ${h[0]}: tidak masuk ${k} besar. Abaikan, cukup satu perbandingan.`, `${v} is not bigger than the top ${h[0]}: not in the top ${k}. Skip it, with a single comparison.`), readout: t(`puncak ${h[0]}`, `top ${h[0]}`) });
    }
  });
  const best = [...h].sort((a, b) => b - a);
  frames.push({ scene: scene(n, () => "done"), say: t(`Selesai: ${best.join(", ")}. Memori hanya ${k} angka, dan setiap angka butuh paling banyak O(log ${k}) langkah.`, `Done: ${best.join(", ")}. Memory held only ${k} numbers, and each number cost at most O(log ${k}) steps.`), readout: t(`${cmp} perbandingan dengan puncak`, `${cmp} comparisons with the top`) });
  return frames;
}
