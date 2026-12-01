// A hash map with separate chaining: every bucket holds a list of [key, value] entries.
export const BUCKETS = 8;

export type HashName = "baik" | "buruk";

/** FNV-1a, 32 bit: a small, well-mixed string hash. */
export function fnv1a(key: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** A deliberately poor hash: only the key's length matters, so many keys collide. */
export const byLength = (key: string) => key.length;

export const HASHES: Record<HashName, { label: { id: string; en: string }; fn: (key: string) => number; formula: string }> = {
  baik: { label: { id: "FNV-1a (baik)", en: "FNV-1a (good)" }, fn: fnv1a, formula: "fnv1a(key)" },
  buruk: { label: { id: "panjang key (buruk)", en: "key length (bad)" }, fn: byLength, formula: "key.length" },
};

export interface Entry {
  key: string;
  value: number;
}
export type Table = Entry[][];

export const emptyTable = (): Table => Array.from({ length: BUCKETS }, () => []);
export const bucketOf = (key: string, hash: HashName) => HASHES[hash].fn(key) % BUCKETS;

export function set(table: Table, key: string, value: number, hash: HashName) {
  const index = bucketOf(key, hash);
  const chain = table[index];
  const at = chain.findIndex((e) => e.key === key);
  const next = table.map((c, i) => (i === index ? (at >= 0 ? c.map((e, j) => (j === at ? { key, value } : e)) : [...c, { key, value }]) : c));
  return { table: next, index, compared: at >= 0 ? at + 1 : chain.length, updated: at >= 0 };
}

export function get(table: Table, key: string, hash: HashName) {
  const index = bucketOf(key, hash);
  const chain = table[index];
  const at = chain.findIndex((e) => e.key === key);
  return { index, found: at >= 0 ? chain[at] : undefined, position: at, compared: at >= 0 ? at + 1 : chain.length };
}

export function remove(table: Table, key: string, hash: HashName) {
  const index = bucketOf(key, hash);
  const had = table[index].some((e) => e.key === key);
  return { table: table.map((c, i) => (i === index ? c.filter((e) => e.key !== key) : c)), index, removed: had };
}

export const sizeOf = (table: Table) => table.reduce((n, c) => n + c.length, 0);
export const longest = (table: Table) => Math.max(0, ...table.map((c) => c.length));

/** Rebuild the same entries under another hash function. */
export const rehash = (table: Table, hash: HashName) => table.flat().reduce((t, e) => set(t, e.key, e.value, hash).table, emptyTable());

export const SEED: Entry[] = [
  { key: "apel", value: 12 },
  { key: "jeruk", value: 9 },
  { key: "mangga", value: 15 },
  { key: "pisang", value: 7 },
  { key: "salak", value: 11 },
  { key: "durian", value: 40 },
];
