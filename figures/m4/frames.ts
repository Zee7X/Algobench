// Step-by-step frames for module 4: searching on the answer and sorting.
import { row, rowScene, type Cell } from "@/components/board/scenes";
import type { Block, BlockState, Frame } from "@/components/board/types";
import type { Lang } from "@/lib/i18n";

const L = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);

/** Bar height for a value, so a sorted row looks like a staircase. */
const bar = (v: number) => 4 + v * 2;
const bars = (a: number[], state: (i: number) => BlockState = () => "idle"): Cell[] => a.map((v, i) => ({ label: String(v), h: bar(v), state: state(i) }));

// ---------------------------------------------------------------------------
// 4.2 Binary search on the answer: the smallest truck capacity that ships every
// package, in order, within a number of days.

/** Days needed to ship `weights` in order with a truck that carries `cap` per day. */
export function daysNeeded(weights: number[], cap: number): number {
  let days = 1, load = 0;
  for (const w of weights) {
    if (load + w > cap) {
      days++;
      load = 0;
    }
    load += w;
  }
  return days;
}

export function answerSearchFrames(weights: number[], days: number, mode: "binary" | "linear", lang: Lang): Frame[] {
  const t = L(lang);
  const lo0 = Math.max(...weights), hi0 = weights.reduce((a, b) => a + b, 0);
  const caps = Array.from({ length: hi0 - lo0 + 1 }, (_, i) => lo0 + i);
  const frames: Frame[] = [];
  const tested = new Map<number, boolean>();
  const cells = (focus?: number, lo = lo0, hi = hi0, best?: number): Cell[] =>
    caps.map((c) => ({
      label: String(c),
      state: c === best ? "done" : c === focus ? "compare" : tested.has(c) ? (tested.get(c) ? "mark" : "out") : c < lo || c > hi ? "out" : "idle",
      sub: "",
    }));
  const idx = (c: number) => c - lo0;
  frames.push({
    scene: rowScene(cells(), { pointers: mode === "binary" ? { lo: 0, hi: caps.length - 1 } : undefined }),
    say: t(`Paket: ${weights.join(", ")}. Batas ${days} hari. Kapasitas paling kecil yang masuk akal ${lo0} (paket terberat), paling besar ${hi0} (semua sekaligus).`, `Packages: ${weights.join(", ")}. Limit: ${days} days. The smallest sensible capacity is ${lo0} (the heaviest package), the largest ${hi0} (everything at once).`),
    readout: t("0 percobaan", "0 tries"),
  });
  let tries = 0;
  if (mode === "linear") {
    for (const c of caps) {
      tries++;
      const d = daysNeeded(weights, c);
      const ok = d <= days;
      tested.set(c, ok);
      frames.push({ scene: rowScene(cells(c, lo0, hi0, ok ? c : undefined), { pointers: { cap: idx(c) } }), say: ok ? t(`Kapasitas ${c}: ${d} hari. Cukup! Jawabannya ${c}, setelah mencoba ${tries} kapasitas satu per satu.`, `Capacity ${c}: ${d} days. That works! The answer is ${c}, after trying ${tries} capacities one by one.`) : t(`Kapasitas ${c}: butuh ${d} hari. Terlalu lama, coba ${c + 1}.`, `Capacity ${c}: needs ${d} days. Too slow, try ${c + 1}.`), readout: t(`${tries} percobaan`, `${tries} tr${tries === 1 ? "y" : "ies"}`) });
      if (ok) break;
    }
    return frames;
  }
  let lo = lo0, hi = hi0;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    tries++;
    const d = daysNeeded(weights, mid);
    const ok = d <= days;
    tested.set(mid, ok);
    frames.push({
      scene: rowScene(cells(mid, lo, hi), { pointers: { lo: idx(lo), mid: idx(mid), hi: idx(hi) } }),
      say: ok ? t(`Coba ${mid}: ${d} hari, cukup. Mungkin masih ada yang lebih kecil, jadi buang semua di atas ${mid}.`, `Try ${mid}: ${d} days, that works. Something smaller might too, so drop everything above ${mid}.`) : t(`Coba ${mid}: ${d} hari, terlalu lama. Semua yang lebih kecil pasti lebih lama lagi, jadi buang ${mid} ke bawah.`, `Try ${mid}: ${d} days, too slow. Anything smaller is slower still, so drop ${mid} and below.`),
      readout: t(`${tries} percobaan`, `${tries} tr${tries === 1 ? "y" : "ies"}`),
    });
    if (ok) hi = mid;
    else lo = mid + 1;
  }
  frames.push({ scene: rowScene(cells(undefined, lo, hi, lo), { pointers: { lo: idx(lo), hi: idx(hi) } }), say: t(`lo dan hi bertemu di ${lo}: kapasitas terkecil yang cukup. Hanya ${tries} percobaan dari ${caps.length} pilihan.`, `lo and hi meet at ${lo}: the smallest capacity that works. Only ${tries} tries out of ${caps.length} options.`), readout: t(`${tries} percobaan`, `${tries} tr${tries === 1 ? "y" : "ies"}`) });
  return frames;
}

// ---------------------------------------------------------------------------
// 4.3 Bubble, selection and insertion sort, one comparison per frame.

export type SimpleSort = "bubble" | "selection" | "insertion";

export function simpleSortFrames(values: number[], kind: SimpleSort, lang: Lang): Frame[] {
  const t = L(lang);
  const a = [...values];
  const n = a.length;
  const frames: Frame[] = [];
  let cmp = 0, moves = 0;
  const ro = () => t(`${cmp} perbandingan · ${moves} pindah`, `${cmp} comparisons · ${moves} move${moves === 1 ? "" : "s"}`);
  const push = (state: (i: number) => BlockState, say: string, ptr?: Record<string, number | undefined>) => frames.push({ scene: rowScene(bars(a, state), { pointers: ptr }), say, readout: ro() });

  push(() => "idle", kind === "bubble" ? t("Bubble sort: bandingkan dua tetangga, tukar kalau urutannya salah. Yang terbesar 'menggelembung' ke kanan.", "Bubble sort: compare two neighbours and swap them if they are in the wrong order. The largest 'bubbles' to the right.") : kind === "selection" ? t("Selection sort: cari yang terkecil di bagian belum terurut, lalu taruh di depan.", "Selection sort: find the smallest in the unsorted part, then put it at the front.") : t("Insertion sort: ambil satu angka, geser ke kiri sampai ketemu tempatnya, seperti menyusun kartu di tangan.", "Insertion sort: take one number and slide it left until it finds its place, like sorting cards in your hand."));

  if (kind === "bubble") {
    for (let end = n - 1; end > 0; end--) {
      let swapped = false;
      for (let j = 0; j < end; j++) {
        cmp++;
        const swap = a[j] > a[j + 1];
        if (swap) {
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          moves++;
          swapped = true;
        }
        push((i) => (i > end ? "done" : i === j || i === j + 1 ? (swap ? "active" : "compare") : "idle"), swap ? t(`${a[j + 1]} > ${a[j]}: tukar.`, `${a[j + 1]} > ${a[j]}: swap.`) : t(`${a[j]} tidak lebih besar dari ${a[j + 1]}: sudah benar.`, `${a[j]} is not bigger than ${a[j + 1]}: already in order.`), { j });
      }
      if (!swapped) {
        push(() => "done", t("Satu putaran tanpa tukar: semuanya sudah urut, berhenti lebih awal.", "A whole pass with no swaps: everything is in order, so stop early."));
        return frames;
      }
    }
  } else if (kind === "selection") {
    for (let i = 0; i < n - 1; i++) {
      let min = i;
      for (let j = i + 1; j < n; j++) {
        cmp++;
        if (a[j] < a[min]) min = j;
        push((k) => (k < i ? "done" : k === min ? "mark" : k === j ? "compare" : "idle"), t(`Terkecil sejauh ini: ${a[min]}.`, `Smallest so far: ${a[min]}.`), { i, j });
      }
      if (min !== i) {
        [a[i], a[min]] = [a[min], a[i]];
        moves++;
      }
      push((k) => (k <= i ? (k === i ? "active" : "done") : "idle"), t(`Taruh ${a[i]} di posisi ${i}.`, `Put ${a[i]} at position ${i}.`), { i });
    }
  } else {
    for (let i = 1; i < n; i++) {
      let j = i;
      while (j > 0) {
        cmp++;
        const swap = a[j - 1] > a[j];
        if (swap) {
          [a[j - 1], a[j]] = [a[j], a[j - 1]];
          moves++;
        }
        const at = swap ? j - 1 : j;
        push((k) => (k === at ? "active" : k === at + 1 && swap ? "compare" : k <= i ? "mark" : "idle"), swap ? t(`${a[j]} lebih besar dari ${a[j - 1]}: geser ${a[j - 1]} ke kiri.`, `${a[j]} is bigger than ${a[j - 1]}: slide ${a[j - 1]} left.`) : t(`${a[j - 1]} tidak lebih besar dari ${a[j]}: ${a[j]} sudah di tempatnya.`, `${a[j - 1]} is not bigger than ${a[j]}: ${a[j]} is in its place.`), { j: at });
        if (!swap) break;
        j--;
      }
    }
  }
  push(() => "done", t(`Terurut. ${cmp} perbandingan untuk ${n} angka.`, `Sorted. ${cmp} comparisons for ${n} numbers.`));
  return frames;
}

// ---------------------------------------------------------------------------
// 4.4 Merge sort: split into halves, then merge sorted halves back together.
// The top row is the list; the row in front is the merge buffer being filled.

export function mergeSortFrames(values: number[], lang: Lang): Frame[] {
  const t = L(lang);
  const a = [...values];
  const n = a.length;
  const frames: Frame[] = [];
  let cmp = 0;
  const sorted = new Set<string>();
  const ro = () => t(`${cmp} perbandingan`, `${cmp} comparisons`);
  const scene = (state: (i: number) => BlockState, buffer: number[] = [], bufFrom = 0, ptr?: Record<string, number | undefined>): Frame["scene"] => {
    const blocks: Block[] = row(bars(a, state));
    const start = (-(n - 1) * 16) / 2;
    buffer.forEach((v, k) => blocks.push({ id: `b${k}`, x: start + (bufFrom + k) * 16, y: 30, w: 12, d: 12, h: bar(v), label: String(v), state: "active" }));
    const notes = buffer.length ? [{ x: start - 18, y: 30, text: t("hasil", "merged"), tone: "mid" as const }] : undefined;
    const p = ptr ? Object.entries(ptr).filter(([, v]) => v !== undefined).map(([name, i]) => ({ id: `p-${name}`, x: start + (i as number) * 16, y: 18, w: 10, d: 5, h: 3, label: name, state: "compare" as BlockState })) : [];
    return { blocks: [...blocks, ...p], notes };
  };
  frames.push({ scene: scene(() => "idle"), say: t("Merge sort: bagi daftar jadi dua, urutkan tiap separuh dengan cara yang sama, lalu gabungkan.", "Merge sort: split the list in two, sort each half the same way, then merge them."), readout: ro() });

  const sort = (lo: number, hi: number) => {
    if (hi - lo <= 1) return;
    const mid = (lo + hi) >> 1;
    frames.push({ scene: scene((i) => (i >= lo && i < mid ? "mark" : i >= mid && i < hi ? "compare" : "idle")), say: t(`Bagi posisi ${lo} sampai ${hi - 1} menjadi dua: kiri dan kanan.`, `Split positions ${lo} to ${hi - 1} in two: left and right.`), readout: ro() });
    sort(lo, mid);
    sort(mid, hi);
    const out: number[] = [];
    let i = lo, j = mid;
    while (i < mid || j < hi) {
      let take: "L" | "R";
      if (i >= mid) take = "R";
      else if (j >= hi) take = "L";
      else {
        cmp++;
        take = a[i] <= a[j] ? "L" : "R";
      }
      const v = take === "L" ? a[i] : a[j];
      out.push(v);
      const li = i, rj = j;
      if (take === "L") i++;
      else j++;
      frames.push({
        scene: scene((k) => (k >= lo && k < hi ? ((take === "L" && k === li) || (take === "R" && k === rj) ? "active" : (k < mid && k < i) || (k >= mid && k < j) ? "out" : k < mid ? "mark" : "compare") : "idle"), out, lo, { L: li < mid ? li : undefined, R: rj < hi ? rj : undefined }),
        say: li >= mid || rj >= hi ? t(`Sisi lain sudah habis: ambil ${v} begitu saja.`, `The other side is empty: just take ${v}.`) : t(`Bandingkan kepala kiri (${a[li]}) dan kanan (${a[rj]}): ambil yang lebih kecil, ${v}.`, `Compare the left head (${a[li]}) and the right head (${a[rj]}): take the smaller, ${v}.`),
        readout: ro(),
      });
    }
    for (let k = 0; k < out.length; k++) a[lo + k] = out[k];
    sorted.add(`${lo}-${hi}`);
    frames.push({ scene: scene((k) => (k >= lo && k < hi ? "done" : "idle")), say: t(`Posisi ${lo} sampai ${hi - 1} sekarang terurut.`, `Positions ${lo} to ${hi - 1} are now sorted.`), readout: ro() });
  };
  sort(0, n);
  frames.push({ scene: scene(() => "done"), say: t(`Selesai: ${cmp} perbandingan. Daftar dibagi log₂(${n}) = ${Math.log2(n).toFixed(0)} kali, dan setiap tingkat menggabungkan ${n} angka: O(n log n).`, `Done: ${cmp} comparisons. The list was halved log₂(${n}) = ${Math.log2(n).toFixed(0)} times, and every level merges ${n} numbers: O(n log n).`), readout: ro() });
  return frames;
}

// ---------------------------------------------------------------------------
// 4.5 Quick sort with the last element as pivot (Lomuto partition).

export function quickSortFrames(values: number[], lang: Lang): Frame[] {
  const t = L(lang);
  const a = [...values];
  const n = a.length;
  const frames: Frame[] = [];
  const fixed = new Set<number>();
  let cmp = 0;
  const ro = () => t(`${cmp} perbandingan`, `${cmp} comparisons`);
  frames.push({ scene: rowScene(bars(a)), say: t("Quick sort: pilih satu pivot, taruh yang lebih kecil di kiri dan yang lebih besar di kanan, lalu ulangi untuk tiap sisi.", "Quick sort: pick a pivot, put smaller numbers on its left and bigger ones on its right, then repeat for each side."), readout: ro() });
  const sort = (lo: number, hi: number) => {
    if (lo > hi) return;
    if (lo === hi) {
      fixed.add(lo);
      return;
    }
    const pivot = a[hi];
    let i = lo;
    const st = (j?: number) => (k: number): BlockState => (fixed.has(k) ? "done" : k === hi ? "mark" : k < lo || k > hi ? "idle" : k === j ? "compare" : k < i ? "active" : "idle");
    frames.push({ scene: rowScene(bars(a, st()), { pointers: { i } }), say: t(`Pivot = ${pivot} (yang paling kanan di bagian ini). i menandai batas "lebih kecil dari pivot".`, `Pivot = ${pivot} (the rightmost in this part). i marks the edge of "smaller than the pivot".`), readout: ro() });
    for (let j = lo; j < hi; j++) {
      cmp++;
      const small = a[j] < pivot;
      if (small) {
        [a[i], a[j]] = [a[j], a[i]];
        i++;
      }
      frames.push({ scene: rowScene(bars(a, st(j)), { pointers: { i, j } }), say: small ? t(`${a[i - 1]} < ${pivot}: masuk ke kelompok kiri, i maju.`, `${a[i - 1]} < ${pivot}: it joins the left group, i moves on.`) : t(`${a[j]} tidak lebih kecil dari ${pivot}: biarkan di kanan.`, `${a[j]} is not smaller than ${pivot}: leave it on the right.`), readout: ro() });
    }
    [a[i], a[hi]] = [a[hi], a[i]];
    fixed.add(i);
    frames.push({ scene: rowScene(bars(a, (k) => (fixed.has(k) ? "done" : "idle")), { pointers: { pivot: i } }), say: t(`Tukar pivot ke posisi ${i}. Sekarang ${pivot} sudah di tempat akhirnya: semua di kiri lebih kecil, semua di kanan tidak lebih kecil.`, `Swap the pivot into position ${i}. ${pivot} is now in its final place: everything left is smaller, everything right is not.`), readout: ro() });
    sort(lo, i - 1);
    sort(i + 1, hi);
  };
  sort(0, n - 1);
  const worst = (n * (n - 1)) / 2;
  frames.push({ scene: rowScene(bars(a, () => "done")), say: cmp >= worst ? t(`Selesai, tapi butuh ${cmp} perbandingan, jumlah terburuk untuk ${n} angka. Pivot selalu yang terbesar, jadi setiap partisi hanya menyisihkan satu angka: O(n²).`, `Done, but it took ${cmp} comparisons, the worst possible for ${n} numbers. The pivot was always the largest, so every partition set aside just one number: O(n²).`) : t(`Selesai: ${cmp} perbandingan. Pivot membagi cukup rata; kalau setiap pembagian timpang, butuh ${worst}.`, `Done: ${cmp} comparisons. The pivots split fairly evenly; if every split were lopsided it would take ${worst}.`), readout: ro() });
  return frames;
}

// ---------------------------------------------------------------------------
// 4.6 Stability: sorting people by score. Stable sorts keep ties in their original order.

export interface Person {
  name: string;
  score: number;
}

export function stabilityFrames(people: Person[], kind: "stable" | "unstable", lang: Lang): Frame[] {
  const t = L(lang);
  const a = people.map((p, i) => ({ ...p, at: i }));
  const n = a.length;
  const frames: Frame[] = [];
  const P = 26;
  const scene = (state: (i: number) => BlockState): Frame["scene"] => ({
    blocks: row(
      a.map((p, i) => ({ label: `${p.score} ${p.name}`, h: bar(p.score), state: state(i), sub: t(`awal #${p.at + 1}`, `was #${p.at + 1}`) })),
      { pitch: P, w: 22 },
    ),
  });
  frames.push({ scene: scene(() => "idle"), say: t("Urutkan berdasarkan skor. Orang sudah tersusun menurut abjad nama; perhatikan apa yang terjadi pada skor yang sama.", "Sort by score. People are already in name order; watch what happens to equal scores."), readout: kind === "stable" ? "insertion sort" : "selection sort" });
  if (kind === "stable") {
    for (let i = 1; i < n; i++) {
      let j = i;
      while (j > 0 && a[j - 1].score > a[j].score) {
        [a[j - 1], a[j]] = [a[j], a[j - 1]];
        j--;
      }
      frames.push({ scene: scene((k) => (k === j ? "active" : k <= i ? "mark" : "idle")), say: t(`${a[j].name} digeser ke kiri hanya selama orang di depannya punya skor lebih besar. Skor sama tidak pernah dilompati.`, `${a[j].name} slides left only while the person ahead has a bigger score. Equal scores are never jumped over.`), readout: "insertion sort" });
    }
  } else {
    for (let i = 0; i < n - 1; i++) {
      let min = i;
      for (let j = i + 1; j < n; j++) if (a[j].score < a[min].score) min = j;
      const jumped = min !== i ? [a[i].name, a[min].name] : null;
      if (min !== i) [a[i], a[min]] = [a[min], a[i]];
      frames.push({ scene: scene((k) => (k === i || (jumped && k === min) ? "active" : k < i ? "done" : "idle")), say: jumped ? t(`Tukar ${jumped[1]} ke depan. ${jumped[0]} terlempar jauh ke posisi ${min + 1}, melompati orang lain.`, `Swap ${jumped[1]} to the front. ${jumped[0]} is thrown back to position ${min + 1}, jumping over other people.`) : t(`${a[i].name} sudah di tempatnya.`, `${a[i].name} is already in place.`), readout: "selection sort" });
    }
  }
  const ties: string[] = [];
  for (let i = 1; i < n; i++) if (a[i].score === a[i - 1].score && a[i].at < a[i - 1].at) ties.push(`${a[i - 1].name} / ${a[i].name}`);
  frames.push({
    scene: scene((k) => (ties.length && (ties.some((s) => s.includes(a[k].name)) && a.filter((p) => p.score === a[k].score).length > 1) ? "compare" : "done")),
    say: ties.length ? t(`Urut menurut skor, tapi urutan nama untuk skor yang sama rusak (${ties.join(", ")}). Sort ini tidak stabil.`, `Sorted by score, but name order within equal scores is broken (${ties.join(", ")}). This sort is not stable.`) : t("Urut menurut skor, dan di dalam skor yang sama urutan nama tetap. Sort ini stabil.", "Sorted by score, and within each score the name order is kept. This sort is stable."),
    readout: kind === "stable" ? "insertion sort" : "selection sort",
  });
  return frames;
}
