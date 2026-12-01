import type { Exercise } from "@/components/review/ReviewExercise";

const KINDS = ["Kompleksitas tersembunyi (lambat saat n besar)", "Kasus tepi (input kosong, batas, duplikat)", "Query database di dalam loop (N+1)", "Hasil salah untuk input normal"];
const ns = [100, 10_000, 1_000_000];

export const EXERCISES: Exercise[] = [
  {
    id: "dedupe",
    title: "Menghapus duplikat",
    context: "Fungsi ini mengembalikan daftar email unik dari data pendaftaran. Hasilnya benar di semua tes. Kenapa API-nya time out saat datanya 1 juta baris?",
    code: ["function unik(emails) {", "  const hasil = [];", "  for (const email of emails) {", "    if (!hasil.includes(email)) {", "      hasil.push(email);", "    }", "  }", "  return hasil;", "}"],
    lines: [3],
    kinds: KINDS,
    kind: 0,
    explain: "includes menelusuri hasil satu per satu, dan dipanggil sekali untuk setiap email. Totalnya sampai n × n / 2 perbandingan: O(n²). Set memeriksa keanggotaan dalam O(1).",
    fix: "function unik(emails) {\n  return [...new Set(emails)];   // O(n)\n}",
    growth: ns.map((n) => ({ n, before: (n * (n - 1)) / 2, after: n })),
    related: [
      { href: "/dsa/biaya/big-o/", title: "Big-O" },
      { href: "/dsa/hashing/hash-map/", title: "Hash map" },
    ],
  },
  {
    id: "search",
    title: "Binary search buatan sendiri",
    context: "Fungsi ini mencari harga di daftar terurut. Hampir semua tes lolos, tapi satu laporan bug menyebut halaman membeku untuk harga tertentu.",
    code: ["function cari(harga, target) {", "  let kiri = 0;", "  let kanan = harga.length - 1;", "  while (kiri < kanan) {", "    const tengah = Math.floor((kiri + kanan) / 2);", "    if (harga[tengah] === target) return tengah;", "    if (harga[tengah] < target) kiri = tengah;", "    else kanan = tengah - 1;", "  }", "  return -1;", "}"],
    lines: [3, 6],
    kinds: KINDS,
    kind: 1,
    explain:
      "Dua masalah batas. Di baris 7, kiri = tengah tidak pernah melewati tengah, jadi untuk kiri = 0 dan kanan = 1 tengah selalu 0 dan loop berputar selamanya. Di baris 4, kiri < kanan berhenti terlalu cepat sehingga elemen terakhir tidak pernah diperiksa. Keduanya diterima sebagai jawaban.",
    fix: "while (kiri <= kanan) {\n  const tengah = kiri + ((kanan - kiri) >> 1);\n  if (harga[tengah] === target) return tengah;\n  if (harga[tengah] < target) kiri = tengah + 1;\n  else kanan = tengah - 1;\n}",
    related: [{ href: "/dsa/searching-sorting/binary-search/", title: "Binary search" }],
  },
  {
    id: "orders",
    title: "Laporan pesanan",
    context: "Endpoint ini menampilkan 50 pesanan terbaru beserta nama pelanggannya. Di laptop cepat, di produksi lambat.",
    code: ["async function laporan() {", "  const pesanan = await db.order.findMany({ take: 50 });", "  return Promise.all(", "    pesanan.map(async (p) => {", "      const pelanggan = await db.customer.findUnique({ where: { id: p.customerId } });", "      return { ...p, nama: pelanggan.name };", "    }),", "  );", "}"],
    lines: [4],
    kinds: KINDS,
    kind: 2,
    explain: "Setiap pesanan memicu satu query pelanggan: 1 + 50 query. Promise.all menjalankannya bersamaan, tapi tetap 51 round trip dan 51 koneksi dari pool. Ambil semua pelanggan sekaligus.",
    fix: "const pesanan = await db.order.findMany({\n  take: 50,\n  include: { customer: true },   // 2 query total\n});",
    growth: [10, 50, 500].map((n) => ({ n, before: n + 1, after: 2 })),
    related: [
      { href: "/backend/n-plus-one/", title: "N+1 query" },
      { href: "/dsa/hashing/hash-map/", title: "Hash map" },
    ],
  },
];
