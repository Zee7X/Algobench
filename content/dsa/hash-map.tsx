import { HashMapFigure } from "@/figures/hash-map/HashMapFigure";
import { Code, Note } from "@/components/lesson/Code";
import { Quiz } from "@/components/lesson/Quiz";
import type { Lesson } from "@/content/types";

function Body() {
  return (
    <>
      <HashMapFigure />

      <h2>Langsung ke tempatnya</h2>
      <p>
        Mencari satu nama di daftar berisi satu juta nama berarti membandingkan sampai satu juta kali. Hash map menghindarinya: sebuah <strong>fungsi hash</strong> mengubah key menjadi angka, lalu angka itu menentukan bucket (laci) tempat data disimpan. Saat mencari, fungsi yang sama menunjuk ke laci yang sama, jadi kita langsung ke sana tanpa memeriksa laci lain.
      </p>
      <p>
        Karena itu get, set, dan delete rata-rata <strong>O(1)</strong>, berapa pun jumlah datanya.
      </p>

      <h2>Collision</h2>
      <p>
        Jumlah key yang mungkin jauh lebih banyak daripada jumlah bucket, jadi dua key pasti bisa mendapat bucket yang sama. Ini disebut <strong>collision</strong>. Di figure, <code>apel</code> dan <code>pisang</code> sama-sama masuk bucket 5. Cara paling umum menanganinya adalah <em>separate chaining</em>: setiap bucket menyimpan daftar kecil, dan key di dalamnya dibandingkan satu per satu.
      </p>
      <p>
        Selama rantainya pendek, pekerjaannya tetap hampir O(1). Coba pilih <strong>fungsi hash buruk</strong> di figure: semua key dengan panjang sama menumpuk di satu bucket, dan pencarian kembali menjadi perbandingan satu per satu. Dalam kasus terburuk, semua key masuk satu bucket dan hash map menjadi O(n).
      </p>

      <h2>Load factor dan rehash</h2>
      <p>
        <em>Load factor</em> adalah jumlah entri dibagi jumlah bucket. Kalau angkanya terlalu besar, rantai memanjang. Implementasi nyata menggandakan jumlah bucket saat load factor melewati batas (Java memakai 0,75) lalu memasukkan ulang semua entri. Rehash itu O(n), tapi jarang terjadi, sehingga rata-rata per operasi tetap O(1).
      </p>

      <Code caption="Map di JavaScript: get, set, has, dan delete rata-rata O(1)">{`
const harga = new Map();
harga.set("apel", 12);
harga.set("jeruk", 9);
harga.get("apel");      // 12
harga.has("durian");    // false
harga.delete("jeruk");`}</Code>

      <Code caption="Pola paling sering: menghitung kemunculan dalam satu kali jalan, O(n)">{`
function hitungKata(teks) {
  const jumlah = new Map();
  for (const kata of teks.split(/\\s+/)) {
    jumlah.set(kata, (jumlah.get(kata) ?? 0) + 1);
  }
  return jumlah;
}`}</Code>

      <Note title="Saat me-review kode">
        Loop yang memanggil <code>array.find</code>, <code>includes</code>, atau <code>indexOf</code> di dalam loop lain adalah O(n²). Bangun <code>Map</code> atau <code>Set</code> sekali di awal (O(n)), lalu setiap pencarian menjadi O(1).
      </Note>

      <h2>Di mana hash map dipakai</h2>
      <ul>
        <li>
          <strong>Cache</strong> (Redis, cache di memori): key adalah parameter, value adalah hasil yang sudah dihitung.
        </li>
        <li>
          <strong>Index</strong> untuk menghindari N+1: kelompokkan baris berdasarkan id, lalu cocokkan dalam O(1).
        </li>
        <li>
          <strong>Deduplikasi</strong> dengan Set.
        </li>
        <li>
          <strong>Sharding dan consistent hashing</strong>: fungsi hash menentukan server mana yang menyimpan data.
        </li>
      </ul>

      <Quiz
        questions={[
          {
            q: "Berapa kompleksitas rata-rata get pada hash map dengan fungsi hash yang baik?",
            options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
            answer: 0,
            explain: "Fungsi hash langsung menunjuk bucket-nya, dan rantai di setiap bucket rata-rata pendek.",
          },
          {
            q: "Apa yang terjadi kalau semua key masuk ke bucket yang sama?",
            options: ["Hash map otomatis menolak data", "Pencarian menjadi O(n) karena semua key dibandingkan satu per satu", "Pencarian tetap O(1)", "Data lama tertimpa"],
            answer: 1,
            explain: "Satu bucket berisi n entri berarti satu rantai sepanjang n. Itulah kenapa kualitas fungsi hash penting.",
          },
          {
            q: "Hash map dengan 8 bucket berisi 12 entri. Berapa load factor-nya?",
            options: ["0,67", "1,5", "12", "8"],
            answer: 1,
            explain: "Load factor = entri / bucket = 12 / 8 = 1,5. Banyak implementasi akan rehash jauh sebelum angka ini.",
          },
          {
            q: "Kode mengecek apakah setiap pesanan punya pelanggan dengan pelanggan.find(p => p.id === pesanan.pelangganId) di dalam loop pesanan. Perbaikan terbaik?",
            options: ["Urutkan pesanan dulu", "Buat Map dari id pelanggan sekali, lalu pakai map.get di dalam loop", "Ganti find dengan filter", "Pakai loop while"],
            answer: 1,
            explain: "find di dalam loop adalah O(p × q). Map dibangun sekali dalam O(p), lalu setiap pencarian O(1), total O(p + q).",
          },
        ]}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: "Mengubah key menjadi nomor laci supaya pencarian langsung ke tempatnya, dan apa yang terjadi saat dua key berebut laci yang sama.",
  minutes: 12,
  level: "dasar",
  Body,
};
