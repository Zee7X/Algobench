import { BinarySearchFigure } from "@/figures/binary-search/BinarySearchFigure";
import { worstBinary } from "@/figures/binary-search/model";
import { Code, Note } from "@/components/lesson/Code";
import { Quiz } from "@/components/lesson/Quiz";
import type { Lesson } from "@/content/types";

const id = new Intl.NumberFormat("id-ID");

function Body() {
  return (
    <>
      <BinarySearchFigure />

      <h2>Buang separuh, setiap kali</h2>
      <p>
        <strong>Linear search</strong> memeriksa elemen satu per satu dari depan: O(n). Kalau datanya <em>terurut</em>, ada cara yang jauh lebih cepat. Lihat elemen di tengah. Kalau terlalu kecil, target pasti ada di kanan; kalau terlalu besar, pasti di kiri. Separuh data langsung dibuang tanpa diperiksa.
      </p>
      <p>Mengulang langkah itu membuat rentang pencarian menyusut:</p>
      <table className="bo-table">
        <thead>
          <tr>
            <th scope="col">Jumlah data</th>
            <th scope="col">Linear (terburuk)</th>
            <th scope="col">Binary (terburuk)</th>
          </tr>
        </thead>
        <tbody>
          {[16, 1000, 1e6, 1e9].map((n) => (
            <tr key={n}>
              <th scope="row">{id.format(n)}</th>
              <td>{id.format(n)}</td>
              <td>{worstBinary(n)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>Itulah O(log n): menggandakan jumlah data hanya menambah satu langkah.</p>

      <Code caption="Binary search">{`
function binarySearch(daftar, target) {
  let kiri = 0;
  let kanan = daftar.length - 1;
  while (kiri <= kanan) {
    const tengah = kiri + ((kanan - kiri) >> 1);
    if (daftar[tengah] === target) return tengah;
    if (daftar[tengah] < target) kiri = tengah + 1;
    else kanan = tengah - 1;
  }
  return -1; // rentang kosong: tidak ada
}`}</Code>

      <Note title="Tiga jebakan klasik">
        <ul>
          <li>
            <strong>Data belum terurut.</strong> Hasilnya salah tanpa pesan error. Mengurutkan dulu biayanya O(n log n), jadi hanya sepadan kalau dicari berkali-kali.
          </li>
          <li>
            <strong>Off-by-one.</strong> Kondisi loop harus <code>kiri &lt;= kanan</code>, dan batas baru harus <code>tengah + 1</code> atau <code>tengah - 1</code>. Kalau batas baru diisi <code>tengah</code>, loop bisa berputar selamanya.
          </li>
          <li>
            <strong>Overflow.</strong> Di bahasa dengan integer tetap (Java, C++), <code>(kiri + kanan) / 2</code> bisa overflow untuk array besar. Pakai <code>kiri + (kanan - kiri) / 2</code>.
          </li>
        </ul>
      </Note>

      <h2>Di mana binary search dipakai</h2>
      <ul>
        <li>
          <strong>Index database (B-tree):</strong> pencarian bertingkat dengan prinsip yang sama, sehingga satu baris dari jutaan ditemukan dalam beberapa langkah.
        </li>
        <li>
          <strong>git bisect:</strong> mencari commit yang memasukkan bug dengan membelah riwayat commit menjadi dua.
        </li>
        <li>
          <strong>Mencari batas:</strong> versi pertama yang gagal, ukuran terbesar yang masih muat, atau harga terendah yang memenuhi syarat (binary search pada jawaban).
        </li>
        <li>
          <strong>Consistent hashing:</strong> mencari server berikutnya di cincin hash yang terurut.
        </li>
      </ul>

      <Quiz
        questions={[
          {
            q: "Syarat apa yang wajib dipenuhi agar binary search memberi hasil yang benar?",
            options: ["Data harus terurut", "Data harus berjumlah genap", "Data tidak boleh berisi angka negatif", "Data harus disimpan di hash map"],
            answer: 0,
            explain: "Membuang separuh data hanya sah kalau semua yang di kiri lebih kecil dan semua yang di kanan lebih besar.",
          },
          {
            q: "Paling banyak berapa perbandingan binary search untuk 1.000 data terurut?",
            options: ["10", "100", "500", "1.000"],
            answer: 0,
            explain: `⌊log₂ 1000⌋ + 1 = ${worstBinary(1000)}.`,
          },
          {
            q: "Dalam binary search, nilai di tengah lebih kecil daripada target. Apa langkah berikutnya?",
            options: ["kanan = tengah - 1", "kiri = tengah + 1", "kiri = tengah", "Mulai lagi dari indeks 0"],
            answer: 1,
            explain: "Target lebih besar, jadi pasti di kanan tengah. Elemen tengah sudah diperiksa, sehingga batas kiri pindah ke tengah + 1.",
          },
          {
            q: "Data 1 juta elemen belum terurut dan hanya akan dicari satu kali. Pilihan terbaik?",
            options: ["Urutkan dulu, lalu binary search", "Linear search", "Binary search langsung", "Ubah ke stack"],
            answer: 1,
            explain: "Mengurutkan O(n log n) lebih mahal daripada satu linear search O(n). Mengurutkan baru sepadan kalau pencariannya berulang.",
          },
        ]}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: "Pada data terurut, setiap perbandingan membuang separuh sisa data: 1 juta elemen cukup 20 langkah.",
  minutes: 10,
  level: "dasar",
  Body,
};
