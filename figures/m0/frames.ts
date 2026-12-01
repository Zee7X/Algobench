// Step-by-step frames for module 0. Pure functions: same input, same frames.
import { row, cellX, rowScene, type Cell } from "@/components/board/scenes";
import type { Block, Frame } from "@/components/board/types";
import type { Lang } from "@/lib/i18n";

const L = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);

// 0.1 Find the largest number: one comparison per element.
export function findMaxFrames(values: number[], lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  let best = 0;
  const cells = (cur: number, done: boolean): Cell[] => values.map((v, i) => ({ label: String(v), state: done && i === best ? "done" : i === best ? "mark" : i === cur ? "compare" : i < cur ? "out" : "idle" }));
  frames.push({ scene: rowScene(cells(0, false), { pointers: { max: 0 } }), say: t(`Mulai: anggap angka pertama (${values[0]}) yang terbesar.`, `Start: assume the first number (${values[0]}) is the largest.`), readout: t("0 perbandingan", "0 comparisons") });
  for (let i = 1; i < values.length; i++) {
    const bigger = values[i] > values[best];
    const before = best;
    if (bigger) best = i;
    frames.push({
      scene: rowScene(cells(i, false), { pointers: { max: best, i } }),
      say: bigger ? t(`${values[i]} > ${values[before]}: terbesar sekarang ${values[i]}.`, `${values[i]} > ${values[before]}: the largest is now ${values[i]}.`) : t(`${values[i]} tidak lebih besar dari ${values[best]}: lanjut.`, `${values[i]} is not bigger than ${values[best]}: move on.`),
      readout: t(`${i} perbandingan`, `${i} comparison${i === 1 ? "" : "s"}`),
    });
  }
  frames.push({ scene: rowScene(cells(values.length, true), { pointers: { max: best } }), say: t(`Selesai: terbesar ${values[best]}, setelah ${values.length - 1} perbandingan untuk ${values.length} angka.`, `Done: the largest is ${values[best]}, after ${values.length - 1} comparisons for ${values.length} numbers.`), readout: t(`${values.length - 1} perbandingan`, `${values.length - 1} comparisons`) });
  return frames;
}

// 0.3 Linear search for a target: how many checks depends on where it is.
export function linearSearchFrames(values: number[], target: number, lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  const at = values.indexOf(target);
  const end = at >= 0 ? at : values.length - 1;
  const cells = (cur: number, found: boolean): Cell[] => values.map((v, i) => ({ label: String(v), state: found && i === cur ? "done" : i === cur ? "compare" : i < cur ? "out" : "idle" }));
  frames.push({ scene: rowScene(cells(-1, false)), say: t(`Cari ${target}, dari kiri ke kanan.`, `Look for ${target}, left to right.`), readout: t("0 pengecekan", "0 checks") });
  for (let i = 0; i <= end; i++) {
    const hit = values[i] === target;
    frames.push({
      scene: rowScene(cells(i, hit), { pointers: { i } }),
      say: hit ? t(`Ketemu di posisi ${i} setelah ${i + 1} pengecekan.`, `Found at position ${i} after ${i + 1} check${i ? "s" : ""}.`) : i === values.length - 1 ? t(`${target} tidak ada. Semua ${values.length} angka sudah diperiksa.`, `${target} isn't there. All ${values.length} numbers were checked.`) : t(`${values[i]} bukan ${target}.`, `${values[i]} is not ${target}.`),
      readout: t(`${i + 1} pengecekan`, `${i + 1} check${i ? "s" : ""}`),
    });
  }
  return frames;
}

// 0.4 Reverse a list: in place (swap ends) vs into a copy (a second row).
export function reverseFrames(values: number[], mode: "copy" | "inplace", lang: Lang): Frame[] {
  const t = L(lang);
  const n = values.length;
  const frames: Frame[] = [];
  if (mode === "inplace") {
    const a = [...values];
    frames.push({ scene: rowScene(a.map((v) => ({ label: String(v) }))), say: t("Tukar ujung kiri dan kanan, lalu bergerak ke tengah. Tidak ada daftar baru.", "Swap the left and right ends, then move inwards. No new list."), readout: t("memori tambahan: 1 tempat", "extra memory: 1 slot") });
    for (let lo = 0, hi = n - 1; lo < hi; lo++, hi--) {
      [a[lo], a[hi]] = [a[hi], a[lo]];
      frames.push({
        scene: rowScene(a.map((v, i) => ({ label: String(v), state: i === lo || i === hi ? "active" : i < lo || i > hi ? "done" : "idle" })), { pointers: { lo, hi }, extra: [{ id: "tmp", x: cellX(n - 1, n) + 26, y: 0, label: "tmp", state: "ghost", h: 6, w: 12 }] }),
        say: t(`Tukar posisi ${lo} dan ${hi}. Hanya butuh satu tempat sementara (tmp).`, `Swap positions ${lo} and ${hi}. It only needs one temporary slot (tmp).`),
        readout: t("memori tambahan: 1 tempat", "extra memory: 1 slot"),
      });
    }
    frames.push({ scene: rowScene(a.map((v) => ({ label: String(v), state: "done" }))), say: t("Selesai. Memori tambahan tetap 1 tempat, berapa pun panjang daftarnya: O(1).", "Done. Extra memory stayed at 1 slot, however long the list: O(1)."), readout: t("memori tambahan: O(1)", "extra memory: O(1)") });
    return frames;
  }
  const copy: number[] = [];
  const scene = (k: number) => {
    const top = row(values.map((v, i) => ({ label: String(v), state: i >= n - k ? "out" : i === n - k - 1 ? "compare" : "idle" })), { y: -14, prefix: "a", index: false });
    const bottom: Block[] = row(Array.from({ length: n }, (_, i) => ({ label: i < k ? String(copy[i]) : "", state: i < k ? (i === k - 1 ? "active" : "done") : "ghost", h: i < k ? 10 : 2 })), { y: 12, prefix: "b" });
    return { blocks: [...top, ...bottom] };
  };
  frames.push({ scene: scene(0), say: t("Buat daftar baru sepanjang aslinya, lalu isi dari belakang.", "Make a new list as long as the original, then fill it from the back."), readout: t("memori tambahan: 0 tempat", "extra memory: 0 slots") });
  for (let k = 1; k <= n; k++) {
    copy.push(values[n - k]);
    frames.push({ scene: scene(k), say: t(`Salin ${values[n - k]} ke posisi ${k - 1} daftar baru.`, `Copy ${values[n - k]} into position ${k - 1} of the new list.`), readout: t(`memori tambahan: ${k} tempat`, `extra memory: ${k} slot${k === 1 ? "" : "s"}`) });
  }
  frames.push({ scene: scene(n), say: t(`Selesai. Daftar baru memakan ${n} tempat: memori tambahan tumbuh bersama n, O(n).`, `Done. The new list takes ${n} slots: extra memory grows with n, O(n).`), readout: t("memori tambahan: O(n)", "extra memory: O(n)") });
  return frames;
}

// 0.5 Remove duplicates: checking a list (hidden loop) vs a set (one look).
export function dedupeFrames(values: string[], mode: "list" | "set", lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  const seen: string[] = [];
  let work = 0;
  const scene = (cur: number, compared: number) => {
    const top = row(values.map((v, i) => ({ label: v, state: i === cur ? "compare" : i < cur ? "out" : "idle" })), { y: -14, prefix: "a" });
    const bottom = row(seen.map((v, i) => ({ label: v, state: mode === "list" && i < compared ? "compare" : "done", sub: "" })), { y: 14, prefix: "s", index: false, x0: cellX(0, values.length) });
    return { blocks: [...top, ...bottom], notes: [{ x: cellX(0, values.length) - 18, y: 14, text: mode === "list" ? t("hasil", "result") : "Set", tone: "lo" as const }] };
  };
  frames.push({ scene: scene(-1, 0), say: mode === "list" ? t("Untuk setiap item, cek apakah sudah ada di daftar hasil dengan includes.", "For every item, check whether it is already in the result list with includes.") : t("Untuk setiap item, cek apakah sudah ada di Set.", "For every item, check whether it is already in the Set."), readout: t("0 pengecekan", "0 checks") });
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    const checks = mode === "list" ? (seen.includes(v) ? seen.indexOf(v) + 1 : seen.length) : 1;
    work += checks;
    const dup = seen.includes(v);
    frames.push({
      scene: scene(i, checks),
      say: mode === "list" ? t(`"${v}": includes memeriksa ${checks} item di hasil. ${dup ? "Sudah ada, lewati." : "Belum ada, tambahkan."}`, `"${v}": includes checks ${checks} item${checks === 1 ? "" : "s"} in the result. ${dup ? "Already there, skip." : "Not there yet, add it."}`) : t(`"${v}": Set langsung tahu dalam 1 langkah. ${dup ? "Sudah ada, lewati." : "Belum ada, tambahkan."}`, `"${v}": the Set knows in 1 step. ${dup ? "Already there, skip." : "Not there yet, add it."}`),
      readout: t(`${work} pengecekan`, `${work} checks`),
    });
    if (!dup) seen.push(v);
  }
  frames.push({ scene: scene(values.length, 0), say: mode === "list" ? t(`Total ${work} pengecekan untuk ${values.length} item. Makin panjang hasilnya, makin mahal setiap includes: O(n²).`, `${work} checks in total for ${values.length} items. The longer the result gets, the more each includes costs: O(n²).`) : t(`Total ${work} pengecekan untuk ${values.length} item: satu per item, O(n).`, `${work} checks in total for ${values.length} items: one per item, O(n).`), readout: t(`${work} pengecekan`, `${work} checks`) });
  return frames;
}
