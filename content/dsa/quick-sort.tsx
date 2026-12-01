import { QuickSortFigure } from "@/figures/m4/Figures";
import { Code, Gist, Note } from "@/components/lesson/Code";
import { Quiz } from "@/components/lesson/Quiz";
import { pick, type Lesson } from "@/content/types";
import type { Lang } from "@/lib/i18n";

function Body({ lang }: { lang: Lang }) {
  const t = pick(lang);
  return (
    <>
      <Gist title={t("Intinya", "In short")}>
        {t(
          <p>Quick sort memilih satu angka sebagai pivot, lalu memindahkan yang lebih kecil ke kirinya dan yang lebih besar ke kanannya. Pivot itu langsung berada di tempat akhirnya. Ulangi untuk sisi kiri dan kanan. Biasanya sangat cepat dan tanpa memori tambahan, tapi pivot yang buruk membuatnya jatuh ke n².</p>,
          <p>Quick sort picks one number as the pivot, then moves smaller numbers to its left and bigger ones to its right. The pivot is then in its final place. Repeat for the left and right sides. It is usually very fast and needs no extra memory, but bad pivots drag it down to n².</p>,
        )}
      </Gist>

      <QuickSortFigure lang={lang} />

      <h2>{t("Seperti membagi kelas menurut tinggi", "Like splitting a class by height")}</h2>
      {t(
        <p>
          Guru memilih satu murid, lalu berkata: "yang lebih pendek dari dia ke kiri, yang lebih tinggi ke kanan." Sekarang murid itu sudah berdiri di posisi yang benar, meski kedua kelompok masih acak. Lakukan hal yang sama di setiap kelompok, dan kelompok-kelompok itu makin kecil sampai semuanya urut. Langkah membagi ini disebut <strong>partisi</strong>.
        </p>,
        <p>
          A teacher picks one pupil and says: "shorter than them, go left; taller, go right." That pupil is now standing in the right spot, even though both groups are still jumbled. Do the same inside each group, and the groups get smaller until everyone is in order. This splitting step is called a <strong>partition</strong>.
        </p>,
      )}
      <Code caption={t("Quick sort, pivot = elemen terakhir", "Quick sort, pivot = last element")}>{`
function quickSort(a, lo = 0, hi = a.length - 1) {
  if (lo >= hi) return a;
  const pivot = a[hi];
  let i = lo;                          // a[lo..i-1] are smaller than pivot
  for (let j = lo; j < hi; j++) {
    if (a[j] < pivot) {
      [a[i], a[j]] = [a[j], a[i]];
      i++;
    }
  }
  [a[i], a[hi]] = [a[hi], a[i]];       // pivot goes to its final spot
  quickSort(a, lo, i - 1);
  quickSort(a, i + 1, hi);
  return a;
}`}</Code>

      <h2>{t("Kapan cepat, kapan lambat", "When it is fast, when it is slow")}</h2>
      {t(
        <>
          <p>
            Kalau pivot membagi daftar kira-kira dua sama besar, ceritanya sama seperti merge sort: log n tingkat, n langkah per tingkat, total n log n. Dalam praktik quick sort sering lebih cepat dari merge sort karena bekerja di dalam array yang sama dan ramah cache.
          </p>
          <p>
            Tapi coba pilih "sudah urut" di figure. Pivot selalu angka terbesar, jadi setiap partisi hanya menyisihkan satu angka. Tingkatnya menjadi n, bukan log n, dan totalnya sekitar n²/2. Data yang sudah urut sangat sering muncul di dunia nyata, jadi ini masalah sungguhan.
          </p>
        </>,
        <>
          <p>
            If the pivot splits the list into roughly equal halves, it's the same story as merge sort: log n levels, n steps per level, n log n in total. In practice quick sort is often faster than merge sort because it works inside the same array and is cache-friendly.
          </p>
          <p>
            But choose "already sorted" in the figure. The pivot is always the largest number, so every partition sets aside just one number. There are n levels instead of log n, and the total is about n²/2. Sorted data is very common in real life, so this is a real problem.
          </p>
        </>,
      )}

      <Note title={t("Cara pustaka menghindarinya", "How libraries avoid it")}>
        {t(
          "Implementasi sungguhan memilih pivot secara acak atau mengambil nilai tengah dari tiga angka (awal, tengah, akhir). Beberapa, seperti introsort di C++, beralih ke heap sort kalau rekursi terlalu dalam, sehingga kasus terburuk tetap n log n.",
          "Real implementations pick the pivot at random or take the median of three (first, middle, last). Some, like introsort in C++, switch to heap sort if the recursion gets too deep, so the worst case stays n log n.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Setelah satu partisi, apa yang pasti benar tentang pivot?", options: ["Pivot ada di posisi pertama", "Pivot sudah di tempat akhirnya", "Pivot adalah nilai tengah", "Tidak ada yang pasti"], answer: 1, explain: "Semua yang lebih kecil di kiri dan sisanya di kanan, jadi posisi pivot tidak akan berubah lagi." },
            { q: "Quick sort dengan pivot elemen terakhir diberi daftar yang sudah urut. Berapa biayanya?", options: ["O(n)", "O(n log n)", "O(n²)", "O(log n)"], answer: 2, explain: "Setiap partisi hanya mengurangi satu angka, jadi ada n tingkat dengan total sekitar n²/2 perbandingan." },
            { q: "Cara umum mencegah kasus terburuk quick sort?", options: ["Selalu memakai elemen pertama", "Memilih pivot acak atau median dari tiga", "Mengurutkan dua kali", "Memakai hash map"], answer: 1, explain: "Pivot acak membuat pembagian buruk berulang-ulang hampir mustahil." },
          ],
          [
            { q: "After one partition, what is certainly true about the pivot?", options: ["It is in the first position", "It is in its final place", "It is the median", "Nothing is certain"], answer: 1, explain: "Everything smaller is on its left and the rest on its right, so its position will never change again." },
            { q: "Quick sort with the last element as pivot is given an already sorted list. What does it cost?", options: ["O(n)", "O(n log n)", "O(n²)", "O(log n)"], answer: 2, explain: "Each partition removes only one number, so there are n levels and about n²/2 comparisons." },
            { q: "A common way to avoid quick sort's worst case?", options: ["Always use the first element", "Pick a random pivot or the median of three", "Sort twice", "Use a hash map"], answer: 1, explain: "A random pivot makes repeated bad splits almost impossible." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Partisi di sekitar pivot: cepat dan hemat memori, asal pivotnya tidak buruk.", en: "Partitioning around a pivot: fast and memory-light, as long as the pivot isn't bad." },
  minutes: 10,
  level: "menengah",
  Body,
};
