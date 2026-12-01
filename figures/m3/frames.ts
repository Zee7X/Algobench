// Step-by-step frames for module 3: recursion and the call stack.
import type { Block, Frame } from "@/components/board/types";
import type { Lang } from "@/lib/i18n";

const L = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);
const H = 8;

/** The call stack as a pile of blocks: the bottom call first, the newest on top. */
function stack(calls: string[], top: "active" | "done" | "idle" = "active", extra: Block[] = [], limit?: number): Frame["scene"] {
  const blocks: Block[] = calls.map((c, i) => ({ id: `f${i}`, x: 0, y: 0, z: i * H, w: 34, d: 16, h: H - 0.6, label: c, state: i === calls.length - 1 ? top : "idle" }));
  if (limit) blocks.push({ id: "limit", x: 30, y: 0, z: 0, w: 4, d: 4, h: limit * H, label: "", state: "ghost" });
  return { blocks: [...blocks, ...extra] };
}

const result = (text: string): Block => ({ id: "result", x: 0, y: 26, w: 30, d: 10, h: 5, label: text, state: "done" });

// 3.1 factorial(n): calls pile up until the base case, then answers come back down.
export function factorialFrames(n: number, lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  const calls: string[] = [];
  for (let k = n; k >= 1; k--) {
    calls.push(`fact(${k})`);
    frames.push({
      scene: stack(calls),
      say: k > 1 ? t(`fact(${k}) butuh fact(${k - 1}) dulu, jadi ia menunggu dan memanggilnya. Tumpukan bertambah satu.`, `fact(${k}) needs fact(${k - 1}) first, so it waits and calls it. The stack grows by one.`) : t("fact(1) adalah kasus dasar: jawabannya langsung 1, tanpa memanggil lagi.", "fact(1) is the base case: the answer is simply 1, no more calls."),
      readout: t(`kedalaman ${calls.length}`, `depth ${calls.length}`),
    });
  }
  let value = 1;
  for (let k = 1; k <= n; k++) {
    if (k > 1) value *= k;
    calls[calls.length - 1] = `fact(${k}) = ${value}`;
    frames.push({ scene: stack(calls, "done"), say: k === 1 ? t("fact(1) mengembalikan 1.", "fact(1) returns 1.") : t(`fact(${k}) mendapat ${value / k} dari bawahnya, lalu menghitung ${k} × ${value / k} = ${value}.`, `fact(${k}) gets ${value / k} back, then works out ${k} × ${value / k} = ${value}.`), readout: t(`kedalaman ${calls.length}`, `depth ${calls.length}`) });
    calls.pop();
  }
  frames.push({ scene: stack([], "idle", [result(`fact(${n}) = ${value}`)]), say: t(`Tumpukan kosong lagi. Hasil akhir: ${value}.`, `The stack is empty again. Final answer: ${value}.`), readout: t("kedalaman 0", "depth 0") });
  return frames;
}

// 3.2 A countdown with and without a base case. The stack has room for LIMIT calls.
export const LIMIT = 8;
export function baseCaseFrames(start: number, withBase: boolean, lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  const calls: string[] = [];
  for (let k = start; ; k--) {
    if (calls.length === LIMIT) {
      frames.push({ scene: stack(calls, "active", [{ id: "boom", x: 0, y: 0, z: LIMIT * H, w: 34, d: 16, h: 5, label: "RangeError", state: "compare" }], LIMIT), say: t(`Tumpukan penuh setelah ${LIMIT} panggilan: "Maximum call stack size exceeded". Inilah stack overflow.`, `The stack is full after ${LIMIT} calls: "Maximum call stack size exceeded". That is a stack overflow.`), readout: t("stack overflow", "stack overflow") });
      return frames;
    }
    calls.push(`count(${k})`);
    if (withBase && k === 0) {
      frames.push({ scene: stack(calls, "done", [], LIMIT), say: t("count(0) memenuhi kasus dasar (n === 0): berhenti, tidak memanggil lagi.", "count(0) meets the base case (n === 0): stop, no more calls."), readout: t(`kedalaman ${calls.length}`, `depth ${calls.length}`) });
      while (calls.length) {
        const c = calls.pop()!;
        frames.push({ scene: stack(calls, "idle", [], LIMIT), say: t(`${c} selesai dan keluar dari tumpukan.`, `${c} finishes and leaves the stack.`), readout: t(`kedalaman ${calls.length}`, `depth ${calls.length}`) });
      }
      return frames;
    }
    frames.push({ scene: stack(calls, "active", [], LIMIT), say: withBase ? t(`count(${k}) memanggil count(${k - 1}).`, `count(${k}) calls count(${k - 1}).`) : t(`count(${k}) memanggil count(${k - 1}). Tidak ada aturan kapan berhenti.`, `count(${k}) calls count(${k - 1}). There is no rule for when to stop.`), readout: t(`kedalaman ${calls.length}`, `depth ${calls.length}`) });
  }
}

// 3.3 Sum 1..n, recursively (the stack grows) and with a loop (one running total).
export function sumFrames(n: number, mode: "recursive" | "loop", lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  if (mode === "loop") {
    let total = 0;
    const scene = (i: number): Frame["scene"] => ({ blocks: [{ id: "total", x: 0, y: 0, w: 34, d: 16, h: H, label: `total = ${total}`, state: "active" }, { id: "i", x: 0, y: 26, w: 20, d: 10, h: 5, label: `i = ${i}`, state: "compare" }] });
    frames.push({ scene: scene(0), say: t("Satu variabel total, satu penghitung i. Tidak ada panggilan yang menumpuk.", "One total variable, one counter i. No calls pile up."), readout: t("memori: 2 variabel", "memory: 2 variables") });
    for (let i = 1; i <= n; i++) {
      total += i;
      frames.push({ scene: scene(i), say: t(`Tambahkan ${i}: total sekarang ${total}.`, `Add ${i}: the total is now ${total}.`), readout: t("memori: 2 variabel", "memory: 2 variables") });
    }
    frames.push({ scene: scene(n), say: t(`Selesai: ${total}. Memori tetap 2 variabel berapa pun n: O(1).`, `Done: ${total}. Memory stayed at 2 variables whatever n is: O(1).`), readout: t("memori: O(1)", "memory: O(1)") });
    return frames;
  }
  const calls: string[] = [];
  for (let k = n; k >= 1; k--) {
    calls.push(`sum(${k})`);
    frames.push({ scene: stack(calls), say: k > 1 ? t(`sum(${k}) = ${k} + sum(${k - 1}). Ia menunggu, dan tumpukan bertambah.`, `sum(${k}) = ${k} + sum(${k - 1}). It waits, and the stack grows.`) : t("sum(1) = 1: kasus dasar.", "sum(1) = 1: the base case."), readout: t(`tumpukan: ${calls.length}`, `stack: ${calls.length}`) });
  }
  let v = 0;
  for (let k = 1; k <= n; k++) {
    v += k;
    calls[calls.length - 1] = `sum(${k}) = ${v}`;
    frames.push({ scene: stack(calls, "done"), say: t(`sum(${k}) mengembalikan ${v}.`, `sum(${k}) returns ${v}.`), readout: t(`tumpukan: ${calls.length}`, `stack: ${calls.length}`) });
    calls.pop();
  }
  frames.push({ scene: stack([], "idle", [result(`sum(${n}) = ${v}`)]), say: t(`Hasilnya sama, ${v}, tapi di puncaknya tumpukan berisi ${n} panggilan: memori O(n).`, `Same answer, ${v}, but at its peak the stack held ${n} calls: O(n) memory.`), readout: t("memori: O(n)", "memory: O(n)") });
  return frames;
}
