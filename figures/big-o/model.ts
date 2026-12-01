// Truth behind the Big-O figure: how many steps each growth rate takes for n items,
// and how long that is on a machine that does about 100 million simple steps per second.

export const STEPS_PER_SECOND = 1e8;

export const RATES = [
  { id: "1", label: "O(1)", name: { id: "konstan", en: "constant" }, steps: (_n: number) => 1 },
  { id: "log", label: "O(log n)", name: { id: "logaritmik", en: "logarithmic" }, steps: (n: number) => Math.max(1, Math.ceil(Math.log2(Math.max(n, 1)))) },
  { id: "n", label: "O(n)", name: { id: "linear", en: "linear" }, steps: (n: number) => n },
  { id: "nlog", label: "O(n log n)", name: { id: "n log n", en: "n log n" }, steps: (n: number) => Math.max(1, n * Math.ceil(Math.log2(Math.max(n, 2)))) },
  { id: "n2", label: "O(n²)", name: { id: "kuadratik", en: "quadratic" }, steps: (n: number) => n * n },
] as const;

export type RateId = (typeof RATES)[number]["id"];

/** n values the slider can take: 1, 2, 5, 10, 20, 50 … 1 000 000. */
export const N_VALUES = (() => {
  const out: number[] = [];
  for (let e = 0; e <= 6; e++) for (const m of [1, 2, 5]) if (m * 10 ** e <= 1e6) out.push(m * 10 ** e);
  return out;
})();

export const secondsOf = (steps: number) => steps / STEPS_PER_SECOND;

type Lang = "id" | "en";
const NF = { id: new Intl.NumberFormat("id-ID"), en: new Intl.NumberFormat("en-US") };
export const formatCount = (value: number, lang: Lang = "id") => NF[lang].format(Math.round(value));
/** One decimal with the language's separator: 3,4 or 3.4. */
export const formatOne = (value: number, lang: Lang = "id") => (lang === "id" ? value.toFixed(1).replace(".", ",") : value.toFixed(1));

const UNITS = {
  id: { s: "detik", min: "menit", h: "jam", d: "hari" },
  en: { s: "s", min: "min", h: "h", d: "days" },
};

/** A short human time: "< 1 µs", "12 ms", "3,4 detik" / "3.4 s", "2,8 jam" / "2.8 h". */
export function formatTime(seconds: number, lang: Lang = "id") {
  const u = UNITS[lang];
  const fixed = (v: number) => (v >= 100 ? NF[lang].format(Math.round(v)) : formatOne(v, lang));
  if (seconds < 1e-6) return "< 1 µs";
  if (seconds < 1e-3) return `${fixed(seconds * 1e6)} µs`;
  if (seconds < 1) return `${fixed(seconds * 1e3)} ms`;
  if (seconds < 60) return `${fixed(seconds)} ${u.s}`;
  if (seconds < 3600) return `${fixed(seconds / 60)} ${u.min}`;
  if (seconds < 86400) return `${fixed(seconds / 3600)} ${u.h}`;
  return `${fixed(seconds / 86400)} ${u.d}`;
}

/** The budget the figure marks: one second of work. */
export const BUDGET_STEPS = STEPS_PER_SECOND;
