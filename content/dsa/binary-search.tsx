import { BinarySearchFigure } from "@/figures/binary-search/BinarySearchFigure";
import { worstBinary } from "@/figures/binary-search/model";
import { Code, Note } from "@/components/lesson/Code";
import { Quiz } from "@/components/lesson/Quiz";
import { pick, type Lesson } from "@/content/types";
import type { Lang } from "@/lib/i18n";

function Body({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const nf = new Intl.NumberFormat(lang === "id" ? "id-ID" : "en-US");
  return (
    <>
      <BinarySearchFigure lang={lang} />

      <h2>{t("Buang separuh, setiap kali", "Throw away half, every time")}</h2>
      {t(
        <p>
          <strong>Linear search</strong> memeriksa elemen satu per satu dari depan: O(n). Kalau datanya <em>terurut</em>, ada cara yang jauh lebih cepat. Lihat elemen di tengah. Kalau terlalu kecil, target pasti ada di kanan; kalau terlalu besar, pasti di kiri. Separuh data langsung dibuang tanpa diperiksa.
        </p>,
        <p>
          <strong>Linear search</strong> checks elements one at a time from the front: O(n). If the data is <em>sorted</em>, there is a much faster way. Look at the middle element. If it is too small, the target must be to the right; if it is too large, it must be to the left. Half the data is thrown away without being checked.
        </p>,
      )}
      <p>{t("Mengulang langkah itu membuat rentang pencarian menyusut:", "Repeating that step shrinks the search range fast:")}</p>
      <table className="bo-table">
        <thead>
          <tr>
            <th scope="col">{t("Jumlah data", "Items")}</th>
            <th scope="col">{t("Linear (terburuk)", "Linear (worst)")}</th>
            <th scope="col">{t("Binary (terburuk)", "Binary (worst)")}</th>
          </tr>
        </thead>
        <tbody>
          {[16, 1000, 1e6, 1e9].map((n) => (
            <tr key={n}>
              <th scope="row">{nf.format(n)}</th>
              <td>{nf.format(n)}</td>
              <td>{worstBinary(n)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>{t("Itulah O(log n): menggandakan jumlah data hanya menambah satu langkah.", "That is O(log n): doubling the data adds only one step.")}</p>

      <Code caption="Binary search">{`
function binarySearch(list, target) {
  let lo = 0;
  let hi = list.length - 1;
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (list[mid] === target) return mid;
    if (list[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1; // empty range: not there
}`}</Code>

      <Note title={t("Tiga jebakan klasik", "Three classic traps")}>
        {t(
          <ul>
            <li>
              <strong>Data belum terurut.</strong> Hasilnya salah tanpa pesan error. Mengurutkan dulu biayanya O(n log n), jadi hanya sepadan kalau dicari berkali-kali.
            </li>
            <li>
              <strong>Off-by-one.</strong> Kondisi loop harus <code>lo &lt;= hi</code>, dan batas baru harus <code>mid + 1</code> atau <code>mid - 1</code>. Kalau batas baru diisi <code>mid</code>, loop bisa berputar selamanya.
            </li>
            <li>
              <strong>Overflow.</strong> Di bahasa dengan integer tetap (Java, C++), <code>(lo + hi) / 2</code> bisa overflow untuk array besar. Pakai <code>lo + (hi - lo) / 2</code>.
            </li>
          </ul>,
          <ul>
            <li>
              <strong>Unsorted data.</strong> The answer is wrong with no error. Sorting first costs O(n log n), so it only pays off when you search many times.
            </li>
            <li>
              <strong>Off-by-one.</strong> The loop condition must be <code>lo &lt;= hi</code>, and the new bound must be <code>mid + 1</code> or <code>mid - 1</code>. If the new bound is <code>mid</code>, the loop can spin forever.
            </li>
            <li>
              <strong>Overflow.</strong> In languages with fixed-size integers (Java, C++), <code>(lo + hi) / 2</code> can overflow on large arrays. Use <code>lo + (hi - lo) / 2</code>.
            </li>
          </ul>,
        )}
      </Note>

      <h2>{t("Di mana binary search dipakai", "Where binary search is used")}</h2>
      {t(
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
        </ul>,
        <ul>
          <li>
            <strong>Database indexes (B-trees):</strong> a multi-level search on the same principle, so one row out of millions is found in a few steps.
          </li>
          <li>
            <strong>git bisect:</strong> finds the commit that introduced a bug by splitting the history in half.
          </li>
          <li>
            <strong>Finding a boundary:</strong> the first failing version, the largest size that still fits, or the lowest price that meets a condition (binary search on the answer).
          </li>
          <li>
            <strong>Consistent hashing:</strong> finding the next server on a sorted hash ring.
          </li>
        </ul>,
      )}

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Syarat apa yang wajib dipenuhi agar binary search memberi hasil yang benar?", options: ["Data harus terurut", "Data harus berjumlah genap", "Data tidak boleh berisi angka negatif", "Data harus disimpan di hash map"], answer: 0, explain: "Membuang separuh data hanya sah kalau semua yang di kiri lebih kecil dan semua yang di kanan lebih besar." },
            { q: "Paling banyak berapa perbandingan binary search untuk 1.000 data terurut?", options: ["10", "100", "500", "1.000"], answer: 0, explain: `⌊log₂ 1000⌋ + 1 = ${worstBinary(1000)}.` },
            { q: "Dalam binary search, nilai di tengah lebih kecil daripada target. Apa langkah berikutnya?", options: ["hi = mid - 1", "lo = mid + 1", "lo = mid", "Mulai lagi dari indeks 0"], answer: 1, explain: "Target lebih besar, jadi pasti di kanan tengah. Elemen tengah sudah diperiksa, sehingga batas kiri pindah ke mid + 1." },
            { q: "Data 1 juta elemen belum terurut dan hanya akan dicari satu kali. Pilihan terbaik?", options: ["Urutkan dulu, lalu binary search", "Linear search", "Binary search langsung", "Ubah ke stack"], answer: 1, explain: "Mengurutkan O(n log n) lebih mahal daripada satu linear search O(n). Mengurutkan baru sepadan kalau pencariannya berulang." },
          ],
          [
            { q: "What must be true for binary search to give a correct answer?", options: ["The data must be sorted", "The data must have an even count", "The data must not contain negative numbers", "The data must be in a hash map"], answer: 0, explain: "Throwing half away is only valid if everything to the left is smaller and everything to the right is larger." },
            { q: "At most how many comparisons does binary search need on 1,000 sorted items?", options: ["10", "100", "500", "1,000"], answer: 0, explain: `⌊log₂ 1000⌋ + 1 = ${worstBinary(1000)}.` },
            { q: "In binary search, the middle value is smaller than the target. What comes next?", options: ["hi = mid - 1", "lo = mid + 1", "lo = mid", "Start again from index 0"], answer: 1, explain: "The target is larger, so it is right of the middle. The middle was already checked, so the left bound moves to mid + 1." },
            { q: "1 million unsorted items will be searched exactly once. Best choice?", options: ["Sort first, then binary search", "Linear search", "Binary search straight away", "Turn it into a stack"], answer: 1, explain: "Sorting is O(n log n), more than one linear search at O(n). Sorting only pays off when you search repeatedly." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Pada data terurut, setiap perbandingan membuang separuh sisa data: 1 juta elemen cukup 20 langkah.", en: "On sorted data, every comparison throws away half of what is left: 1 million items take 20 steps." },
  minutes: 10,
  level: "dasar",
  Body,
};
