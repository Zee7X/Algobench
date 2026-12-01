// Step-by-step frames for module 10: correctness.
import { cellX, row, rowScene, type Cell } from "@/components/board/scenes";
import type { Block, BlockState, Frame } from "@/components/board/types";
import type { Lang } from "@/lib/i18n";

const L = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);

// ---------------------------------------------------------------------------
// 10.1 A loop invariant, checked at every step: "best is the largest of a[0..i-1]".

export function invariantFrames(values: number[], start: "first" | "zero", lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  const n = values.length;
  let best = start === "first" ? values[0] : 0;
  const from = start === "first" ? 1 : 0;
  const bestBlock = (ok: boolean): Block => ({ id: "best", x: cellX(n - 1, n) + 30, y: 0, w: 18, d: 12, h: 10, label: String(best), state: ok ? "done" : "compare", sub: "best" });
  const check = (i: number) => {
    // invariant: best === max(a[0..i-1]); before any element it has no meaning, so start from i >= 1
    const seen = values.slice(0, i);
    return seen.length ? best === Math.max(...seen) : true;
  };
  const cells = (i: number, ok: boolean): Cell[] => values.map((v, k) => ({ label: String(v), state: k < i ? (ok ? "mark" : "compare") : k === i ? "active" : "idle" }));
  const seenText = (i: number) => (i ? `[${values.slice(0, i).join(", ")}]` : "[]");
  frames.push({
    scene: { blocks: [...row(cells(from, true)), bestBlock(true)] },
    say: start === "first" ? t(`Mulai dengan best = elemen pertama (${best}). Janji yang harus tetap benar di setiap putaran: best adalah yang terbesar dari semua yang sudah dilihat.`, `Start with best = the first element (${best}). The promise that must hold on every pass: best is the largest of everything seen so far.`) : t("Mulai dengan best = 0. Janji yang harus tetap benar di setiap putaran: best adalah yang terbesar dari semua yang sudah dilihat.", "Start with best = 0. The promise that must hold on every pass: best is the largest of everything seen so far."),
    readout: t("invariant: belum dicek", "invariant: not checked yet"),
  });
  for (let i = from; i < n; i++) {
    if (values[i] > best) best = values[i];
    const ok = check(i + 1);
    frames.push({
      scene: { blocks: [...row(cells(i + 1, ok)), bestBlock(ok)] },
      say: ok ? t(`Setelah melihat ${seenText(i + 1)}: best = ${best}, memang yang terbesar. Janji tetap benar.`, `After seeing ${seenText(i + 1)}: best = ${best}, which really is the largest. The promise still holds.`) : t(`Setelah melihat ${seenText(i + 1)}: best = ${best}, padahal yang terbesar ${Math.max(...values.slice(0, i + 1))}. Janji rusak di sini, jadi hasil akhirnya tidak bisa dipercaya.`, `After seeing ${seenText(i + 1)}: best = ${best}, but the largest is ${Math.max(...values.slice(0, i + 1))}. The promise breaks here, so the final answer can't be trusted.`),
      readout: ok ? t("invariant: benar", "invariant: holds") : t("invariant: RUSAK", "invariant: BROKEN"),
    });
  }
  const ok = check(n);
  frames.push({
    scene: { blocks: [...row(values.map((v) => ({ label: String(v), state: ok ? "done" : "compare" }))), bestBlock(ok)] },
    say: ok ? t(`Loop selesai, dan janji masih benar untuk seluruh daftar. Jadi best = ${best} pasti yang terbesar. Inilah cara membuktikan loop benar tanpa mencoba semua input.`, `The loop is done, and the promise still holds for the whole list. So best = ${best} must be the largest. That's how you show a loop is right without trying every input.`) : t(`Hasil ${best}, padahal jawabannya ${Math.max(...values)}. Semua angkanya negatif, dan 0 tidak pernah ada di daftar. Bug ada di awal, sebelum loop berjalan.`, `The result is ${best}, but the answer is ${Math.max(...values)}. Every number is negative, and 0 was never in the list. The bug is at the start, before the loop even runs.`),
    readout: ok ? t("benar", "correct") : t("salah", "wrong"),
  });
  return frames;
}

// ---------------------------------------------------------------------------
// 10.2 Edge cases: one average() run against a row of awkward inputs.

interface Case {
  label: string;
  input: number[];
  expect: string;
}

export const CASES: Case[] = [
  { label: "[4,8,6]", input: [4, 8, 6], expect: "6" },
  { label: "[5]", input: [5], expect: "5" },
  { label: "[ ]", input: [], expect: "null" },
  { label: "[-2,2]", input: [-2, 2], expect: "0" },
  { label: "[big,big]", input: [Number.MAX_VALUE, Number.MAX_VALUE], expect: String(Number.MAX_VALUE) },
];

function naiveAverage(a: number[]): number {
  let sum = 0;
  for (const x of a) sum += x;
  return sum / a.length;
}

function safeAverage(a: number[]): number | null {
  if (a.length === 0) return null;
  let mean = 0;
  a.forEach((x, i) => (mean += (x - mean) / (i + 1))); // running mean: never adds up to a huge total
  return mean;
}

const show = (v: number | null) => (v === null ? "null" : Number.isNaN(v) ? "NaN" : v === Infinity ? "Infinity" : v === Number.MAX_VALUE ? String(v) : String(Math.round(v * 1e6) / 1e6));

export function edgeFrames(version: "naive" | "safe", lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  const results: Array<boolean | undefined> = CASES.map(() => undefined);
  const P = 30;
  const scene = (cur?: number): Frame["scene"] => ({
    blocks: row(
      CASES.map((c, i) => ({ label: c.label, state: (i === cur ? "active" : results[i] === undefined ? "idle" : results[i] ? "done" : "compare") as BlockState, sub: results[i] === undefined ? "" : results[i] ? t("lulus", "pass") : t("gagal", "fail") })),
      { pitch: P, w: 26 },
    ),
  });
  frames.push({ scene: scene(), say: version === "naive" ? t("average(a) = jumlah / panjang. Lulus untuk contoh biasa. Sekarang coba input yang aneh.", "average(a) = sum / length. It passes the usual example. Now try the awkward inputs.") : t("Versi yang sudah diperbaiki: daftar kosong mengembalikan null, dan rata-rata dihitung berjalan supaya totalnya tidak pernah meledak.", "The fixed version: an empty list returns null, and the mean is kept as a running value so the total never blows up."), readout: `0 / ${CASES.length}` });
  let pass = 0;
  CASES.forEach((c, i) => {
    const got = version === "naive" ? naiveAverage(c.input) : safeAverage(c.input);
    const ok = show(got) === c.expect;
    results[i] = ok;
    if (ok) pass++;
    const why =
      ok ? t(`Hasil ${show(got)}, sesuai harapan.`, `Got ${show(got)}, as expected.`)
      : c.input.length === 0 ? t("0 / 0 = NaN. Tidak ada error, tidak ada peringatan: NaN diam-diam mengalir ke grafik dan laporan.", "0 / 0 = NaN. No error, no warning: NaN quietly flows into charts and reports.")
      : t(`Jumlahnya melebihi angka terbesar yang bisa disimpan, jadi menjadi Infinity. Hasil: ${show(got)}, padahal rata-ratanya jelas ${c.expect}.`, `The sum overflows the largest storable number and becomes Infinity. Result: ${show(got)}, though the average is plainly ${c.expect}.`);
    frames.push({ scene: scene(i), say: `${c.label}: ${why}`, readout: `${pass} / ${i + 1}` });
  });
  frames.push({ scene: scene(), say: pass === CASES.length ? t("Semua lulus. Daftar kasus tepi ini sekarang bisa menjadi unit test.", "All pass. This list of edge cases can now become unit tests.") : t(`${pass} dari ${CASES.length} lulus. Contoh biasa lulus, kasus tepi gagal. Pilih versi yang diperbaiki.`, `${pass} of ${CASES.length} pass. The usual example passes, the edge cases fail. Choose the fixed version.`), readout: `${pass} / ${CASES.length}` });
  return frames;
}

// ---------------------------------------------------------------------------
// 10.3 Floating point: adding 0.1 ten times, as floats or as whole cents.

export function floatFrames(mode: "float" | "cents", lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  const rowsOut: string[] = [];
  const W = 46, D = 9;
  const scene = (cur?: number, verdict?: boolean): Frame["scene"] => ({
    blocks: rowsOut.map((label, i): Block => ({ id: `r${i}`, x: 0, y: i * (D + 2), w: W, d: D, h: 4, label, state: i === cur ? "active" : verdict === undefined ? "idle" : verdict ? "done" : "compare", sub: undefined })),
    notes: rowsOut.map((_, i) => ({ x: -W / 2 - 10, y: i * (D + 2), text: `${i + 1}×`, tone: "lo" as const })),
  });
  frames.push({ scene: { blocks: [{ id: "r0", x: 0, y: 0, w: W, d: D, h: 4, label: mode === "float" ? "0" : t("0 sen", "0 cents"), state: "idle" }] }, say: mode === "float" ? t("Tambahkan 0.1 sepuluh kali. Hasilnya harus 1.", "Add 0.1 ten times. The result should be 1.") : t("Simpan uang sebagai bilangan bulat sen: 0.1 menjadi 10 sen. Tambahkan sepuluh kali.", "Store money as whole cents: 0.1 becomes 10 cents. Add it ten times."), readout: t("0 kali", "0 times") });
  let f = 0, c = 0;
  for (let i = 1; i <= 10; i++) {
    f += 0.1;
    c += 10;
    rowsOut.push(mode === "float" ? String(f) : t(`${c} sen`, `${c} cents`));
    const exact = Math.round(i) / 10;
    const drift = mode === "float" && String(f) !== String(exact);
    frames.push({ scene: scene(i - 1), say: mode === "float" ? (drift ? t(`Diharapkan ${exact}, tersimpan ${f}. 0.1 tidak bisa ditulis tepat di biner, sama seperti 1/3 tidak bisa ditulis tepat di desimal. Selisih kecil itu ikut terbawa.`, `Expected ${exact}, stored ${f}. 0.1 can't be written exactly in binary, just as 1/3 can't be written exactly in decimal. The tiny error carries along.`) : t(`${f}. Terlihat tepat, kebetulan pembulatannya jatuh di angka yang rapi.`, `${f}. Looks exact; the rounding happened to land on a tidy number.`)) : t(`${c} sen. Bilangan bulat dijumlahkan tanpa kesalahan.`, `${c} cents. Whole numbers add up with no error.`), readout: t(`${i} kali`, `${i} time${i === 1 ? "" : "s"}`) });
  }
  const ok = mode === "cents";
  frames.push({ scene: scene(undefined, ok), say: ok ? t(`${c} sen === 100: true. Ubah ke rupiah atau dolar hanya saat ditampilkan di layar.`, `${c} cents === 100: true. Convert to dollars or rupiah only when showing it on screen.`) : t(`Totalnya ${f}, jadi total === 1 bernilai false. Di aplikasi keuangan, selisih seperti ini menumpuk di ribuan transaksi dan laporan tidak lagi cocok.`, `The total is ${f}, so total === 1 is false. In a finance app, errors like this pile up over thousands of transactions until reports stop matching.`), readout: ok ? "=== 100: true" : "=== 1: false" });
  return frames;
}

// ---------------------------------------------------------------------------
// 10.4 Reviewing AI code: a binary search with `while (lo < hi)` that misses the last element.

export function reviewFrames(values: number[], target: number, fixed: boolean, lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  const n = values.length;
  let lo = 0, hi = n - 1, steps = 0;
  const cond = () => (fixed ? lo <= hi : lo < hi);
  const cells = (mid?: number, found = false): Cell[] => values.map((v, i) => ({ label: String(v), state: found && i === mid ? "done" : i === mid ? "compare" : i < lo || i > hi ? "out" : "idle" }));
  frames.push({ scene: rowScene(cells(), { pointers: { lo, hi } }), say: fixed ? t(`Cari ${target}. Versi diperbaiki: while (lo <= hi), jadi rentang berisi satu elemen tetap diperiksa.`, `Find ${target}. The fixed version: while (lo <= hi), so a range of one element still gets checked.`) : t(`Cari ${target}. Kode AI: while (lo < hi). Ikuti langkahnya dan perhatikan kondisi loop.`, `Find ${target}. The AI's code: while (lo < hi). Follow the steps and watch the loop condition.`), readout: t("0 langkah", "0 steps") });
  while (cond()) {
    steps++;
    const mid = (lo + hi) >> 1;
    const ro = t(`${steps} langkah`, `${steps} step${steps === 1 ? "" : "s"}`);
    if (values[mid] === target) {
      frames.push({ scene: rowScene(cells(mid, true), { pointers: { lo, mid, hi } }), say: t(`a[${mid}] = ${target}. Ketemu.`, `a[${mid}] = ${target}. Found.`), readout: ro });
      return frames;
    }
    const right = values[mid] < target;
    frames.push({ scene: rowScene(cells(mid), { pointers: { lo, mid, hi } }), say: right ? t(`a[${mid}] = ${values[mid]} < ${target}: lo = ${mid + 1}.`, `a[${mid}] = ${values[mid]} < ${target}: lo = ${mid + 1}.`) : t(`a[${mid}] = ${values[mid]} > ${target}: hi = ${mid - 1}.`, `a[${mid}] = ${values[mid]} > ${target}: hi = ${mid - 1}.`), readout: ro });
    if (right) lo = mid + 1;
    else hi = mid - 1;
  }
  const missed = lo === hi && values[lo] === target;
  frames.push({
    scene: rowScene(values.map((v, i) => ({ label: String(v), state: missed && i === lo ? "compare" : "out" })), { pointers: { lo, hi } }),
    say: missed ? t(`lo = hi = ${lo}, jadi lo < hi bernilai false dan loop berhenti, lalu mengembalikan -1. Padahal a[${lo}] = ${target}! Satu elemen terakhir tidak pernah diperiksa. Perbaikannya satu karakter: lo <= hi.`, `lo = hi = ${lo}, so lo < hi is false and the loop stops, returning -1. But a[${lo}] = ${target}! The last element was never checked. The fix is one character: lo <= hi.`) : t(`Rentang kosong (lo > hi): ${target} memang tidak ada. Kembalikan -1.`, `The range is empty (lo > hi): ${target} really isn't there. Return -1.`),
    readout: missed ? t("bug: -1", "bug: -1") : "-1",
  });
  return frames;
}
