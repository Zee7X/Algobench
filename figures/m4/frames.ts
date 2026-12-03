// Step-by-step frames for module 4: searching on the answer and sorting.
import { row, rowScene, type Cell } from "@/components/board/scenes";
import type { Block, BlockState, Frame } from "@/components/board/types";
import type { Lang } from "@/lib/i18n";

const L = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);
const note = (x: number, y: number, text: string, tone: "hi" | "mid" | "lo" = "mid") => ({ x, y, text, tone });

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
// 4.4 Merge sort, told as sorting a pile of exam papers by score.
// Groups are drawn apart, so splitting and merging can be seen, not just read.

export function mergeSortFrames(values: number[], lang: Lang): Frame[] {
  const t = L(lang);
  const n = values.length;
  const P = 23, GAP = 7;
  const frames: Frame[] = [];
  /** Blocks for a list cut into groups of `size`, with gaps between the groups. */
  const groups = (a: number[], size: number, state: (i: number) => BlockState, y = 0, prefix = "p"): Block[] => {
    const count = Math.ceil(a.length / size);
    const width = (a.length - 1) * P + (count - 1) * GAP;
    return a.map((v, i) => ({ id: `${prefix}${v}`, x: -width / 2 + i * P + Math.floor(i / size) * GAP, y, w: 21, d: 26, label: String(v), state: state(i), kind: "paper" as const }));
  };
  const say = (id: string, en: string) => t(id, en);
  const resultTray = () => ({ x: 0, y: 50, w: (n - 1) * P + 30, d: 34, label: t("BAKI HASIL", "RESULT TRAY") });
  frames.push({ scene: { blocks: groups(values, n, () => "idle"), trays: [resultTray()] }, say: say(`${n} kertas ujian dengan nilai acak. Tujuannya: urutkan dari nilai terkecil ke terbesar.`, `${n} exam papers with scores in no order. The goal: sort them from lowest to highest.`), readout: say("mulai", "start") });
  for (let size = n / 2; size >= 1; size /= 2)
    frames.push({ scene: { blocks: groups(values, size, () => "idle"), trays: [resultTray()] }, say: size === n / 2 ? say("Bagi tumpukan menjadi dua sama banyak. Belum ada yang diurutkan; kita hanya memecah pekerjaan besar menjadi kecil-kecil.", "Split the pile into two equal halves. Nothing is sorted yet; we're only breaking a big job into small ones.") : size === 1 ? say("Terus dibagi sampai setiap kertas sendirian. Satu kertas sendirian sudah pasti urut, jadi pekerjaan membagi selesai.", "Keep splitting until every paper is on its own. A single paper is already in order, so the splitting is done.") : say(`Bagi lagi setiap tumpukan menjadi dua. Sekarang ada ${n / size} tumpukan berisi ${size} kertas.`, `Split every pile in two again. Now there are ${n / size} piles of ${size} papers.`), readout: say(`${n / size} tumpukan`, `${n / size} piles`) });
  // merge level by level; the last merge is shown paper by paper
  let a = [...values];
  for (let size = 1; size < n; size *= 2) {
    const next: number[] = [];
    for (let s0 = 0; s0 < n; s0 += size * 2) next.push(...a.slice(s0, s0 + size * 2).sort((x, y) => x - y));
    if (size * 2 < n) {
      a = next;
      frames.push({ scene: { blocks: groups(a, size * 2, () => "done"), trays: [resultTray()] }, say: size === 1 ? say("Gabungkan berpasangan. Dari setiap pasangan, yang nilainya lebih kecil ditaruh di depan. Setiap tumpukan kecil sekarang urut.", "Merge them in pairs. In each pair, the lower score goes first. Every small pile is now in order.") : say(`Gabungkan lagi, dua tumpukan menjadi satu. Caranya sama: bandingkan kertas paling depan dari kedua tumpukan, ambil yang lebih kecil. Sekarang ada ${n / (size * 2)} tumpukan urut berisi ${size * 2}.`, `Merge again, two piles into one. Same method: compare the front papers of both piles, take the lower one. Now there are ${n / (size * 2)} sorted piles of ${size * 2}.`), readout: say(`${n / (size * 2)} tumpukan urut`, `${n / (size * 2)} sorted piles`) });
      continue;
    }
    // final merge, step by step
    const left = a.slice(0, size), right = a.slice(size);
    const out: number[] = [];
    let i = 0, j = 0;
    const scene = (pick?: "L" | "R"): Frame["scene"] => {
      const restL = left.slice(i), restR = right.slice(j);
      const top = groups([...restL, ...restR], restL.length || restR.length || 1, (k) => (k === 0 && pick === "L") || (k === restL.length && pick === "R") ? "active" : k === 0 || k === restL.length ? "compare" : "idle");
      const bottom = groups(out, n, () => "done", 50, "o");
      return { blocks: [...top, ...bottom], trays: [resultTray()] };
    };
    frames.push({ scene: scene(), say: say("Tinggal dua tumpukan, masing-masing sudah urut. Kertas paling depan dari setiap tumpukan pasti yang terkecil di tumpukannya, jadi cukup bandingkan dua kertas itu.", "Two piles left, each already in order. The front paper of each pile is the lowest in its pile, so comparing just those two is enough."), readout: say("0 dari 8 di hasil", "0 of 8 in the result") });
    while (i < left.length || j < right.length) {
      const takeL = j >= right.length || (i < left.length && left[i] <= right[j]);
      const v = takeL ? left[i] : right[j];
      const other = takeL ? right[j] : left[i];
      frames.push({ scene: scene(takeL ? "L" : "R"), say: other === undefined ? say(`Satu tumpukan sudah habis. Sisanya (${v}) langsung dipindah.`, `One pile is empty. The rest (${v}) just moves across.`) : say(`${v} lawan ${other}: ${v} lebih kecil, pindahkan ke hasil.`, `${v} against ${other}: ${v} is lower, move it to the result.`), readout: say(`${out.length + 1} dari ${n} di hasil`, `${out.length + 1} of ${n} in the result`) });
      out.push(v);
      if (takeL) i++;
      else j++;
    }
    frames.push({ scene: { blocks: groups(out, n, () => "done", 50, "o"), trays: [resultTray()] }, say: say("Semua kertas urut. Kuncinya: menggabungkan dua tumpukan yang sudah urut itu mudah, cukup lihat dua kertas paling depan. Merge sort membagi masalah sampai tinggal bagian yang mudah itu.", "Every paper is in order. The trick: merging two sorted piles is easy, you only look at the two front papers. Merge sort splits the problem until only that easy part is left."), readout: say("selesai", "done") });
  }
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
