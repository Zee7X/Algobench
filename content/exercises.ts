import type { Exercise } from "@/components/review/ReviewExercise";

const KINDS = {
  id: ["Kompleksitas tersembunyi (lambat saat n besar)", "Kasus tepi (input kosong, batas, duplikat)", "Query database di dalam loop (N+1)", "Hasil salah untuk input normal"],
  en: ["Hidden complexity (slow when n is large)", "Edge case (empty input, bounds, duplicates)", "Database query inside a loop (N+1)", "Wrong result for normal input"],
};
const ns = [100, 10_000, 1_000_000];

export const EXERCISES: Exercise[] = [
  {
    id: "dedupe",
    title: { id: "Menghapus duplikat", en: "Removing duplicates" },
    context: {
      id: "Fungsi ini mengembalikan daftar email unik dari data pendaftaran. Hasilnya benar di semua tes. Kenapa API-nya time out saat datanya 1 juta baris?",
      en: "This function returns the unique emails from sign-up data. It passes every test. Why does the API time out when the data is 1 million rows?",
    },
    code: ["function unique(emails) {", "  const result = [];", "  for (const email of emails) {", "    if (!result.includes(email)) {", "      result.push(email);", "    }", "  }", "  return result;", "}"],
    lines: [3],
    kinds: KINDS,
    kind: 0,
    explain: {
      id: "includes menelusuri result satu per satu, dan dipanggil sekali untuk setiap email. Totalnya sampai n × n / 2 perbandingan: O(n²). Set memeriksa keanggotaan dalam O(1).",
      en: "includes walks result one item at a time, and it runs once for every email. That adds up to n × n / 2 comparisons: O(n²). A Set checks membership in O(1).",
    },
    fix: "function unique(emails) {\n  return [...new Set(emails)];   // O(n)\n}",
    growth: ns.map((n) => ({ n, before: (n * (n - 1)) / 2, after: n })),
    related: [
      { path: "/dsa/biaya/big-o/", title: { id: "Big-O", en: "Big-O" } },
      { path: "/dsa/hashing/hash-map/", title: { id: "Hash map", en: "Hash maps" } },
    ],
  },
  {
    id: "search",
    title: { id: "Binary search buatan sendiri", en: "A home-made binary search" },
    context: {
      id: "Fungsi ini mencari harga di daftar terurut. Hampir semua tes lolos, tapi satu laporan bug menyebut halaman membeku untuk harga tertentu.",
      en: "This function finds a price in a sorted list. Almost every test passes, but one bug report says the page freezes for certain prices.",
    },
    code: ["function find(prices, target) {", "  let lo = 0;", "  let hi = prices.length - 1;", "  while (lo < hi) {", "    const mid = Math.floor((lo + hi) / 2);", "    if (prices[mid] === target) return mid;", "    if (prices[mid] < target) lo = mid;", "    else hi = mid - 1;", "  }", "  return -1;", "}"],
    lines: [3, 6],
    kinds: KINDS,
    kind: 1,
    explain: {
      id: "Dua masalah batas. Di baris 7, lo = mid tidak pernah melewati mid, jadi untuk lo = 0 dan hi = 1 nilai mid selalu 0 dan loop berputar selamanya. Di baris 4, lo < hi berhenti terlalu cepat sehingga elemen terakhir tidak pernah diperiksa. Keduanya diterima sebagai jawaban.",
      en: "Two boundary bugs. On line 7, lo = mid never moves past mid, so with lo = 0 and hi = 1 mid is always 0 and the loop spins forever. On line 4, lo < hi stops too early, so the last element is never checked. Either line counts as an answer.",
    },
    fix: "while (lo <= hi) {\n  const mid = lo + ((hi - lo) >> 1);\n  if (prices[mid] === target) return mid;\n  if (prices[mid] < target) lo = mid + 1;\n  else hi = mid - 1;\n}",
    related: [{ path: "/dsa/searching-sorting/binary-search/", title: { id: "Binary search", en: "Binary search" } }],
  },
  {
    id: "orders",
    title: { id: "Laporan pesanan", en: "Order report" },
    context: {
      id: "Endpoint ini menampilkan 50 pesanan terbaru beserta nama pelanggannya. Di laptop cepat, di produksi lambat.",
      en: "This endpoint shows the 50 latest orders with their customers' names. Fast on a laptop, slow in production.",
    },
    code: ["async function report() {", "  const orders = await db.order.findMany({ take: 50 });", "  return Promise.all(", "    orders.map(async (o) => {", "      const customer = await db.customer.findUnique({ where: { id: o.customerId } });", "      return { ...o, name: customer.name };", "    }),", "  );", "}"],
    lines: [4],
    kinds: KINDS,
    kind: 2,
    explain: {
      id: "Setiap pesanan memicu satu query pelanggan: 1 + 50 query. Promise.all menjalankannya bersamaan, tapi tetap 51 round trip dan 51 koneksi dari pool. Ambil semua pelanggan sekaligus.",
      en: "Every order triggers one customer query: 1 + 50 queries. Promise.all runs them at the same time, but it is still 51 round trips and 51 connections from the pool. Fetch all customers at once.",
    },
    fix: "const orders = await db.order.findMany({\n  take: 50,\n  include: { customer: true },   // 2 queries in total\n});",
    growth: [10, 50, 500].map((n) => ({ n, before: n + 1, after: 2 })),
    related: [
      { path: "/backend/n-plus-one/", title: { id: "N+1 query", en: "N+1 queries" } },
      { path: "/dsa/hashing/hash-map/", title: { id: "Hash map", en: "Hash maps" } },
    ],
  },
];
