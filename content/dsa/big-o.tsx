import { BigOFigure } from "@/figures/big-o/BigOFigure";
import { Code, Note } from "@/components/lesson/Code";
import { Quiz } from "@/components/lesson/Quiz";
import { RATES, formatCount, formatTime, secondsOf } from "@/figures/big-o/model";
import type { Lesson } from "@/content/types";

const at = (id: string, n: number) => {
  const rate = RATES.find((r) => r.id === id)!;
  return formatTime(secondsOf(rate.steps(n)));
};

function Body() {
  return (
    <>
      <BigOFigure />

      <h2>Yang diukur Big-O</h2>
      <p>
        Big-O tidak mengukur detik. Big-O menjawab pertanyaan: <em>kalau datanya bertambah, pekerjaannya bertambah secepat apa?</em> Detik bergantung pada mesin, bahasa, dan beban server. Laju pertumbuhan tidak.
      </p>
      <p>
        Coba geser n pada figure. Untuk 100 data, kelima tiang masih di bawah garis 1 detik, jadi algoritma mana pun terasa cepat. Untuk 1 juta data, O(n²) butuh sekitar <strong>{at("n2", 1e6)}</strong>, sementara O(n log n) selesai dalam <strong>{at("nlog", 1e6)}</strong>. Itulah kenapa kode yang lolos di laptop dengan data contoh bisa mati di produksi.
      </p>

      <h2>Lima laju yang paling sering ditemui</h2>
      <Code caption="O(1): langkahnya tetap, berapa pun n">{`
function pertama(daftar) {
  return daftar[0];
}`}</Code>
      <Code caption="O(log n): setiap langkah membuang separuh data">{`
function cariUrut(daftar, target) {
  let kiri = 0, kanan = daftar.length - 1;
  while (kiri <= kanan) {
    const tengah = (kiri + kanan) >> 1;
    if (daftar[tengah] === target) return tengah;
    if (daftar[tengah] < target) kiri = tengah + 1;
    else kanan = tengah - 1;
  }
  return -1;
}`}</Code>
      <Code caption="O(n): menyentuh setiap elemen sekali">{`
function total(daftar) {
  let jumlah = 0;
  for (const x of daftar) jumlah += x;
  return jumlah;
}`}</Code>
      <Code caption="O(n log n): sorting yang baik">{`
const urut = [...daftar].sort((a, b) => a - b);`}</Code>
      <Code caption="O(n²): loop di dalam loop atas data yang sama">{`
function adaDuplikat(daftar) {
  for (let i = 0; i < daftar.length; i++)
    for (let j = i + 1; j < daftar.length; j++)
      if (daftar[i] === daftar[j]) return true;
  return false;
}`}</Code>

      <h2>Aturan membaca Big-O</h2>
      <ul>
        <li>
          <strong>Buang konstanta.</strong> 3n dan n sama-sama O(n). Konstanta penting di praktik, tapi tidak mengubah bentuk kurvanya.
        </li>
        <li>
          <strong>Ambil suku terbesar.</strong> n² + n menjadi O(n²), karena untuk n besar suku n tidak berarti apa-apa.
        </li>
        <li>
          <strong>Loop bersarang dikalikan, loop berurutan dijumlahkan.</strong> Dua loop terpisah atas n data tetap O(n); satu loop di dalam loop lain menjadi O(n²).
        </li>
        <li>
          <strong>Input yang berbeda punya huruf berbeda.</strong> Loop atas pengguna di dalam loop atas pesanan adalah O(u × p), bukan O(n²).
        </li>
      </ul>

      <Note title="Di era AI">
        Kode buatan AI sering ditulis untuk contoh kecil. Saat me-review, cari loop di dalam loop, pemanggilan <code>includes</code>, <code>indexOf</code>, atau <code>find</code> di dalam loop, dan query database di dalam loop. Semuanya diam-diam mengalikan pekerjaan dengan n.
      </Note>

      <Quiz
        questions={[
          {
            q: "Sebuah fungsi memiliki dua loop terpisah (tidak bersarang), masing-masing atas n data. Berapa kompleksitasnya?",
            options: ["O(1)", "O(n)", "O(2n²)", "O(n²)"],
            answer: 1,
            explain: "n + n = 2n, dan konstanta dibuang, jadi O(n). Loop baru dikalikan kalau bersarang.",
          },
          {
            q: `Mana yang paling lambat untuk n = ${formatCount(1e6)}?`,
            options: ["O(n log n)", "O(n)", "O(n²)", "O(log n)"],
            answer: 2,
            explain: `O(n²) butuh sekitar ${at("n2", 1e6)} pada mesin 100 juta langkah per detik, sedangkan O(n log n) sekitar ${at("nlog", 1e6)}.`,
          },
          {
            q: "Binary search pada 1.000.000 data terurut butuh kira-kira berapa langkah perbandingan?",
            options: ["Sekitar 20", "Sekitar 1.000", "Sekitar 500.000", "Sekitar 1.000.000"],
            answer: 0,
            explain: "log₂(1.000.000) ≈ 20. Setiap langkah membuang separuh data.",
          },
          {
            q: "Kode memanggil daftar.includes(x) di dalam loop for atas daftar yang sama. Berapa kompleksitasnya?",
            options: ["O(n)", "O(log n)", "O(n²)", "O(1)"],
            answer: 2,
            explain: "includes menelusuri daftar satu per satu (O(n)), dan dipanggil n kali di dalam loop, jadi O(n²). Pakai Set agar pengecekan menjadi O(1).",
          },
        ]}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: "Seberapa cepat pekerjaan bertambah ketika data bertambah, dan kenapa itu lebih penting daripada detik.",
  minutes: 10,
  level: "dasar",
  Body,
};
