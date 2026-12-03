// Step-by-step frames for module 5: two pointers, sliding window, prefix sums, greedy.
import { PITCH, cellX, row, rowScene, type Cell } from "@/components/board/scenes";
import type { Block, BlockState, Frame } from "@/components/board/types";
import type { Lang } from "@/lib/i18n";

const L = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);
const checks = (lang: Lang, n: number) => (lang === "id" ? `${n} pengecekan` : `${n} check${n === 1 ? "" : "s"}`);

// ---------------------------------------------------------------------------
// 5.1 Two numbers in a sorted list that add up to a target.

export function pairSumFrames(values: number[], target: number, mode: "pointers" | "brute", lang: Lang): Frame[] {
  const t = L(lang);
  const n = values.length;
  const frames: Frame[] = [];
  const cells = (a: number, b: number, hit = false, gone: (i: number) => boolean = () => false): Cell[] => values.map((v, i) => ({ label: String(v), state: hit && (i === a || i === b) ? "done" : i === a || i === b ? "compare" : gone(i) ? "out" : "idle" }));
  frames.push({ scene: rowScene(cells(-1, -1)), say: t(`Daftar sudah urut. Cari dua angka yang jumlahnya ${target}.`, `The list is sorted. Find two numbers that add up to ${target}.`), readout: checks(lang, 0) });
  let k = 0;
  if (mode === "brute") {
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        k++;
        const s = values[i] + values[j];
        frames.push({ scene: rowScene(cells(i, j, s === target), { pointers: { i, j } }), say: s === target ? t(`${values[i]} + ${values[j]} = ${target}. Ketemu setelah ${k} pengecekan.`, `${values[i]} + ${values[j]} = ${target}. Found after ${k} checks.`) : t(`${values[i]} + ${values[j]} = ${s}. Bukan.`, `${values[i]} + ${values[j]} = ${s}. No.`), readout: checks(lang, k) });
        if (s === target) return frames;
      }
    return frames;
  }
  let lo = 0, hi = n - 1;
  while (lo < hi) {
    k++;
    const s = values[lo] + values[hi];
    const gone = (i: number) => i < lo || i > hi;
    frames.push({
      scene: rowScene(cells(lo, hi, s === target, gone), { pointers: { lo, hi } }),
      say: s === target ? t(`${values[lo]} + ${values[hi]} = ${target}. Ketemu setelah ${k} pengecekan.`, `${values[lo]} + ${values[hi]} = ${target}. Found after ${k} checks.`) : s > target ? t(`${values[lo]} + ${values[hi]} = ${s}, terlalu besar. ${values[hi]} tidak mungkin dipakai: pasangan terkecilnya pun sudah kebesaran. Geser hi ke kiri.`, `${values[lo]} + ${values[hi]} = ${s}, too big. ${values[hi]} can't be part of the answer: even its smallest partner is too much. Move hi left.`) : t(`${values[lo]} + ${values[hi]} = ${s}, terlalu kecil. ${values[lo]} tidak mungkin dipakai: pasangan terbesarnya pun kurang. Geser lo ke kanan.`, `${values[lo]} + ${values[hi]} = ${s}, too small. ${values[lo]} can't be part of the answer: even its biggest partner is not enough. Move lo right.`),
      readout: checks(lang, k),
    });
    if (s === target) return frames;
    if (s > target) hi--;
    else lo++;
  }
  frames.push({ scene: rowScene(cells(-1, -1, false, () => true)), say: t("lo dan hi bertemu: tidak ada pasangan.", "lo and hi met: there is no pair."), readout: checks(lang, k) });
  return frames;
}

// ---------------------------------------------------------------------------
// 5.2 The largest sum of k numbers in a row.

export function windowFrames(values: number[], k: number, mode: "slide" | "recount", lang: Lang): Frame[] {
  const t = L(lang);
  const n = values.length;
  const frames: Frame[] = [];
  let adds = 0, best = -Infinity, bestAt = 0, sum = 0;
  const ro = () => t(`${adds} penjumlahan`, `${adds} addition${adds === 1 ? "" : "s"}`);
  const cells = (start: number, fresh?: number, dropped?: number, final = false): Cell[] => values.map((v, i) => ({ label: String(v), state: final ? (i >= bestAt && i < bestAt + k ? "done" : "idle") : i === fresh ? "active" : i === dropped ? "out" : i >= start && i < start + k ? "mark" : "idle" }));
  frames.push({ scene: rowScene(cells(-9)), say: t(`Cari ${k} angka berurutan dengan jumlah terbesar.`, `Find the ${k} numbers in a row with the largest sum.`), readout: ro() });
  for (let s = 0; s + k <= n; s++) {
    if (s === 0 || mode === "recount") {
      sum = 0;
      for (let i = s; i < s + k; i++) sum += values[i];
      adds += k;
    } else {
      sum += values[s + k - 1] - values[s - 1];
      adds += 2;
    }
    if (sum > best) {
      best = sum;
      bestAt = s;
    }
    const say = s === 0 ? t(`Jendela pertama: ${values.slice(0, k).join(" + ")} = ${sum}.`, `First window: ${values.slice(0, k).join(" + ")} = ${sum}.`) : mode === "recount" ? t(`Jumlahkan ulang dari awal: ${values.slice(s, s + k).join(" + ")} = ${sum}.`, `Add it all up again: ${values.slice(s, s + k).join(" + ")} = ${sum}.`) : t(`Geser: tambah ${values[s + k - 1]} yang masuk, kurangi ${values[s - 1]} yang keluar. Jumlah = ${sum}.`, `Slide: add ${values[s + k - 1]} coming in, subtract ${values[s - 1]} going out. Sum = ${sum}.`);
    frames.push({ scene: rowScene(cells(s, mode === "slide" && s > 0 ? s + k - 1 : undefined, mode === "slide" && s > 0 ? s - 1 : undefined), { pointers: { L: s, R: s + k - 1 }, notes: [{ x: cellX(n - 1, n) + 22, y: 0, text: `= ${sum}`, tone: "hi" }] }), say, readout: ro() });
  }
  frames.push({ scene: rowScene(cells(0, undefined, undefined, true), { notes: [{ x: cellX(n - 1, n) + 22, y: 0, text: `max ${best}`, tone: "hi" }] }), say: t(`Terbesar: ${best}, mulai di posisi ${bestAt}. Total ${adds} penjumlahan.`, `Largest: ${best}, starting at position ${bestAt}. ${adds} additions in total.`), readout: ro() });
  return frames;
}

// ---------------------------------------------------------------------------
// 5.3 Prefix sums: one pass to build, then any range sum in one subtraction.
// Back row: the numbers. Front row: P, where P[i] is the sum of the first i numbers.

export function prefixFrames(values: number[], queries: Array<[number, number]>, lang: Lang): Frame[] {
  const t = L(lang);
  const n = values.length;
  const frames: Frame[] = [];
  const P = [0];
  for (const v of values) P.push(P[P.length - 1] + v);
  const x0 = cellX(0, n);
  const scene = (built: number, numState: (i: number) => BlockState, pState: (i: number) => BlockState = () => "idle"): Frame["scene"] => {
    const blocks: Block[] = row(values.map((v, i) => ({ label: String(v), state: numState(i) })));
    for (let i = 0; i <= built; i++) blocks.push({ id: `P${i}`, x: x0 - PITCH / 2 + i * PITCH, y: 34, w: 12, d: 12, h: 8, label: String(P[i]), sub: `P[${i}]`, state: pState(i) });
    return { blocks, notes: [{ x: x0 - 24, y: 34, text: "P", tone: "mid" }] };
  };
  frames.push({ scene: scene(0, () => "idle", () => "mark"), say: t("P[0] = 0: jumlah dari nol angka.", "P[0] = 0: the sum of no numbers at all."), readout: t("membangun P", "building P") });
  for (let i = 1; i <= n; i++) frames.push({ scene: scene(i, (k) => (k === i - 1 ? "active" : k < i - 1 ? "mark" : "idle"), (k) => (k === i ? "active" : k === i - 1 ? "compare" : "idle")), say: t(`P[${i}] = P[${i - 1}] + ${values[i - 1]} = ${P[i]}.`, `P[${i}] = P[${i - 1}] + ${values[i - 1]} = ${P[i]}.`), readout: t("membangun P", "building P") });
  for (const [a, b] of queries) {
    const sum = P[b + 1] - P[a];
    frames.push({
      scene: scene(n, (k) => (k >= a && k <= b ? "done" : "idle"), (k) => (k === b + 1 ? "active" : k === a ? "compare" : "idle")),
      say: t(`Jumlah posisi ${a} sampai ${b} = P[${b + 1}] − P[${a}] = ${P[b + 1]} − ${P[a]} = ${sum}. Satu pengurangan, berapa pun panjang rentangnya.`, `Sum of positions ${a} to ${b} = P[${b + 1}] − P[${a}] = ${P[b + 1]} − ${P[a]} = ${sum}. One subtraction, however long the range.`),
      readout: t("1 pengurangan", "1 subtraction"),
    });
  }
  return frames;
}

// ---------------------------------------------------------------------------
// 5.4 Greedy change-making: always take the biggest coin that fits.

/** Fewest coins for `amount`, by trying every amount from 0 up (used only to report the true best). */
export function fewestCoins(coins: number[], amount: number): number[] {
  const best: Array<number[] | null> = [[]];
  for (let a = 1; a <= amount; a++) {
    best[a] = null;
    for (const c of coins) {
      const prev = a - c >= 0 ? best[a - c] : null;
      if (prev && (!best[a] || prev.length + 1 < best[a]!.length)) best[a] = [...prev, c];
    }
  }
  return (best[amount] ?? []).sort((x, y) => y - x);
}

export function greedyFrames(coins: number[], amount: number, lang: Lang): Frame[] {
  const t = L(lang);
  const sorted = [...coins].sort((a, b) => b - a);
  const frames: Frame[] = [];
  const taken: number[] = [];
  const w = 18, pitch = 22;
  const scene = (focus?: number, extra: Block[] = []): Frame["scene"] => {
    const tray = row(sorted.map((c) => ({ label: String(c), state: c === focus ? "active" : "idle" })), { pitch, w, prefix: "coin", index: false }).map((b) => ({ ...b, kind: "coin" as const }));
    const hand = taken.map((c, i): Block => ({ id: `t${i}`, x: cellX(i, Math.max(taken.length, 1), pitch), y: 34, w, d: 12, h: 3, label: String(c), state: "done", kind: "coin" }));
    return { blocks: [...tray, ...hand, ...extra], notes: [{ x: cellX(0, sorted.length, pitch) - 26, y: 0, text: t("koin", "coins"), tone: "mid" }, { x: cellX(0, Math.max(taken.length, 1), pitch) - 26, y: 34, text: t("diambil", "taken"), tone: "mid" }] };
  };
  frames.push({ scene: scene(), say: t(`Kembalian ${amount}. Aturan greedy: selalu ambil koin terbesar yang masih muat.`, `Give ${amount} in change. The greedy rule: always take the biggest coin that still fits.`), readout: t(`sisa ${amount}`, `left ${amount}`) });
  let left = amount;
  while (left > 0) {
    const c = sorted.find((x) => x <= left);
    if (c === undefined) break;
    left -= c;
    taken.push(c);
    frames.push({ scene: scene(c), say: t(`Koin terbesar yang muat: ${c}. Sisa ${left}.`, `The biggest coin that fits: ${c}. ${left} left.`), readout: t(`sisa ${left}`, `left ${left}`) });
  }
  const best = fewestCoins(coins, amount);
  const optimal = best.length === taken.length;
  frames.push({
    scene: scene(undefined),
    say: optimal ? t(`Selesai dengan ${taken.length} koin, dan itu memang jumlah paling sedikit. Untuk pecahan seperti ini, greedy selalu benar.`, `Done with ${taken.length} coins, which really is the fewest. For coins like these, greedy is always right.`) : t(`Greedy memakai ${taken.length} koin (${taken.join(" + ")}), padahal cukup ${best.length}: ${best.join(" + ")}. Pilihan terbaik saat ini tidak menjamin hasil terbaik di akhir.`, `Greedy used ${taken.length} coins (${taken.join(" + ")}), but ${best.length} is enough: ${best.join(" + ")}. The best choice right now doesn't guarantee the best result overall.`),
    readout: optimal ? t("optimal", "optimal") : t(`optimal: ${best.length} koin`, `optimal: ${best.length} coins`),
  });
  return frames;
}
