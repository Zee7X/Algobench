// Step-by-step frames for module 2: hash functions, load factor, hash sets.
import { cellX, row, type Cell } from "@/components/board/scenes";
import type { Block, Frame } from "@/components/board/types";
import { fnv1a } from "@/figures/hash-map/model";
import type { Lang } from "@/lib/i18n";

const L = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);
const nf = (lang: Lang) => new Intl.NumberFormat(lang === "id" ? "id-ID" : "en-US");

/** The bucket row along the front of the board. */
function buckets(n: number, lit: number | null, y = 20, counts: number[] = []): Block[] {
  return row(Array.from({ length: n }, (_, i) => ({ label: counts[i] ? String(counts[i]) : "", state: i === lit ? "active" : "idle", h: 4 })), { y, prefix: "b", w: 13, pitch: 16 });
}

// 2.1 A hash function, character by character. "sum" adds the codes; "poly" multiplies by 31 first.
export function hashFrames(key: string, mode: "sum" | "poly", lang: Lang): Frame[] {
  const t = L(lang);
  const f = nf(lang);
  const B = 8;
  const chars = [...key];
  const frames: Frame[] = [];
  const top = (cur: number) => row(chars.map((c, i) => ({ label: c, sub: String(c.charCodeAt(0)), state: i === cur ? "compare" : i < cur ? "out" : "idle" })), { y: -12, prefix: "k", index: false });
  let h = 0;
  frames.push({ scene: { blocks: [...top(-1), ...buckets(B, null)] }, say: t(`Ubah "${key}" menjadi angka. Setiap huruf punya kode angka (tertulis di bawahnya).`, `Turn "${key}" into a number. Every letter has a number code (written under it).`), readout: "h = 0" });
  chars.forEach((c, i) => {
    const code = c.charCodeAt(0);
    const before = h;
    h = mode === "sum" ? h + code : (h * 31 + code) % 1_000_000_007;
    frames.push({ scene: { blocks: [...top(i), ...buckets(B, null)] }, say: mode === "sum" ? t(`${f.format(before)} + ${code} = ${f.format(h)}`, `${f.format(before)} + ${code} = ${f.format(h)}`) : t(`${f.format(before)} × 31 + ${code} = ${f.format(h)}`, `${f.format(before)} × 31 + ${code} = ${f.format(h)}`), readout: `h = ${f.format(h)}` });
  });
  const b = h % B;
  frames.push({ scene: { blocks: [...top(chars.length), ...buckets(B, b)] }, say: t(`${f.format(h)} dibagi ${B}, sisanya ${b}: "${key}" masuk bucket ${b}.`, `${f.format(h)} divided by ${B} leaves ${b}: "${key}" goes in bucket ${b}.`), readout: `bucket ${b}` });
  return frames;
}

export const sumHash = (key: string) => [...key].reduce((h, c) => h + c.charCodeAt(0), 0);
export const polyHash = (key: string) => [...key].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 1_000_000_007, 0);

// 2.3 Inserting keys and growing the table when the load factor passes 0.75.
export function loadFactorFrames(keys: string[], lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  let B = 4;
  let table: string[][] = Array.from({ length: B }, () => []);
  const lf = (n: number) => (lang === "id" ? (n / B).toFixed(2).replace(".", ",") : (n / B).toFixed(2));
  const scene = (lit: number | null, fresh?: string): Frame["scene"] => {
    const blocks: Block[] = buckets(B, lit, 0);
    table.forEach((chain, i) =>
      chain.forEach((k, level) => blocks.push({ id: `e-${k}`, x: cellX(i, B, 16), y: 0, z: 4 + level * 8, w: 11, d: 11, h: 7.4, label: k, state: k === fresh ? "active" : "idle" })),
    );
    return { blocks };
  };
  let n = 0;
  frames.push({ scene: scene(null), say: t(`Mulai dengan ${B} bucket. Batas load factor: 0,75.`, `Start with ${B} buckets. Load factor limit: 0.75.`), readout: `0 / ${B} = ${lf(0)}` });
  for (const k of keys) {
    const b = fnv1a(k) % B;
    table[b].push(k);
    n++;
    frames.push({ scene: scene(b, k), say: t(`"${k}" masuk bucket ${b}.`, `"${k}" goes in bucket ${b}.`), readout: `${n} / ${B} = ${lf(n)}` });
    if (n / B > 0.75) {
      const old = B;
      B *= 2;
      const next: string[][] = Array.from({ length: B }, () => []);
      for (const chain of table) for (const e of chain) next[fnv1a(e) % B].push(e);
      table = next;
      frames.push({ scene: scene(null), say: t(`Load factor ${(n / old).toFixed(2).replace(".", ",")} melewati 0,75. Bucket digandakan menjadi ${B}, dan ${n} entri dimasukkan ulang ke bucket barunya.`, `Load factor ${(n / old).toFixed(2)} passed 0.75. Buckets double to ${B}, and all ${n} entries are placed again into their new buckets.`), readout: `${n} / ${B} = ${lf(n)}` });
    }
  }
  const longest = Math.max(...table.map((c) => c.length));
  frames.push({ scene: scene(null), say: t(`Selesai: ${n} entri di ${B} bucket, rantai terpanjang ${longest}. Karena tabel tumbuh, rantainya tetap pendek.`, `Done: ${n} entries in ${B} buckets, longest chain ${longest}. Because the table grew, the chains stayed short.`), readout: `${n} / ${B} = ${lf(n)}` });
  return frames;
}

// 2.4 First repeated value, using a set of values already seen.
export function seenFrames(values: number[], lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  const seen: number[] = [];
  const scene = (cur: number, hit: boolean): Frame["scene"] => ({
    blocks: [
      ...row(values.map((v, i): Cell => ({ label: String(v), state: i === cur ? (hit ? "done" : "compare") : i < cur ? "out" : "idle" })), { y: -14, prefix: "a" }),
      ...row(seen.map((v): Cell => ({ label: String(v), state: hit && v === values[cur] ? "done" : "idle" })), { y: 16, prefix: "s", index: false, x0: cellX(0, values.length) }),
    ],
    notes: [{ x: cellX(0, values.length) - 18, y: 16, text: "Set", tone: "lo" }],
  });
  frames.push({ scene: scene(-1, false), say: t("Cari angka pertama yang muncul dua kali. Simpan setiap angka yang sudah dilihat di Set.", "Find the first number that appears twice. Keep every number already seen in a Set."), readout: t("Set kosong", "empty Set") });
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (seen.includes(v)) {
      frames.push({ scene: scene(i, true), say: t(`${v} sudah ada di Set: inilah angka pertama yang berulang. ${i + 1} pengecekan, masing-masing satu langkah.`, `${v} is already in the Set: this is the first repeat. ${i + 1} checks, one step each.`), readout: t(`ketemu: ${v}`, `found: ${v}`) });
      return frames;
    }
    seen.push(v);
    frames.push({ scene: scene(i, false), say: t(`${v} belum ada di Set. Tambahkan.`, `${v} isn't in the Set yet. Add it.`), readout: t(`${seen.length} di Set`, `${seen.length} in Set`) });
  }
  frames.push({ scene: scene(values.length, false), say: t("Tidak ada angka yang berulang.", "No number repeats."), readout: t("tidak ada", "none") });
  return frames;
}
