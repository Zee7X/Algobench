import { MergeSortFigure } from "@/figures/m4/Figures";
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
          <p>Merge sort membagi daftar menjadi dua, mengurutkan setiap separuh dengan cara yang sama, lalu menggabungkan dua separuh yang sudah urut. Hasilnya selalu O(n log n), apa pun datanya. Bayarannya: butuh memori tambahan sebesar daftarnya.</p>,
          <p>Merge sort splits the list in two, sorts each half the same way, then merges the two sorted halves. It is always O(n log n), whatever the data. The price: it needs extra memory as big as the list.</p>,
        )}
      </Gist>

      <MergeSortFigure lang={lang} />

      <h2>{t("Menggabungkan itu mudah", "Merging is the easy part")}</h2>
      {t(
        <p>
          Bayangkan dua tumpukan kertas ujian yang masing-masing sudah urut menurut nilai. Untuk menggabungkannya, Anda cukup melihat dua lembar teratas, ambil yang nilainya lebih kecil, ulangi. Anda tidak perlu melihat lembar lain. Setiap lembar disentuh sekali, jadi menggabungkan n lembar butuh sekitar n langkah.
        </p>,
        <p>
          Picture two piles of exam papers, each already sorted by score. To combine them, just look at the two top sheets, take the lower score, and repeat. You never need to look further down. Each sheet is touched once, so merging n sheets takes about n steps.
        </p>,
      )}

      <h2>{t("Membagi sampai tidak bisa dibagi lagi", "Split until there is nothing left to split")}</h2>
      {t(
        <p>
          Daftar berisi satu angka sudah pasti urut. Merge sort memanfaatkan itu: bagi daftar menjadi dua, bagi lagi, sampai setiap potongan berisi satu angka. Lalu gabungkan berpasangan, naik tingkat demi tingkat. Ini contoh <strong>divide and conquer</strong>: pecah masalah besar menjadi masalah kecil yang sama bentuknya, lalu satukan jawabannya.
        </p>,
        <p>
          A list with one number in it is already sorted. Merge sort builds on that: split the list in two, split again, until every piece holds one number. Then merge pairs, level by level, back up. This is <strong>divide and conquer</strong>: break a big problem into small problems of the same shape, then combine the answers.
        </p>,
      )}
      <Code caption="Merge sort">{`
function mergeSort(a) {
  if (a.length <= 1) return a;                 // base case: already sorted
  const mid = a.length >> 1;
  const left = mergeSort(a.slice(0, mid));
  const right = mergeSort(a.slice(mid));
  return merge(left, right);
}

function merge(left, right) {
  const out = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    // <= keeps equal items in their original order (a "stable" sort)
    out.push(left[i] <= right[j] ? left[i++] : right[j++]);
  }
  return out.concat(left.slice(i), right.slice(j));   // whatever is left over
}`}</Code>

      <h2>{t("Dari mana n log n", "Where n log n comes from")}</h2>
      {t(
        <p>
          Daftar 8 angka dibagi dua 3 kali sampai tinggal potongan berisi satu (8 → 4 → 2 → 1). Itu log₂(8) = 3 tingkat. Di setiap tingkat, semua 8 angka ikut digabung sekali. Jadi totalnya sekitar 8 × 3. Untuk sejuta angka: sekitar 20 tingkat × sejuta, yaitu 20 juta langkah. Bandingkan dengan 500 miliar untuk selection sort.
        </p>,
        <p>
          A list of 8 numbers is halved 3 times before the pieces hold one each (8 → 4 → 2 → 1). That is log₂(8) = 3 levels. At every level, all 8 numbers are merged once. So the total is about 8 × 3. For a million numbers: about 20 levels × a million, or 20 million steps. Compare that with 500 billion for selection sort.
        </p>,
      )}

      <Note title={t("Di mana Anda menemuinya", "Where you meet it")}>
        {t(
          "Sort bawaan JavaScript dan Python (TimSort) adalah keturunan merge sort: ia mencari potongan yang sudah urut di data, lalu menggabungkannya. Database juga memakai merge saat data terlalu besar untuk memori: urutkan potongan-potongan di disk, lalu gabungkan.",
          "The built-in sort in JavaScript and Python (TimSort) is a descendant of merge sort: it finds runs that are already sorted, then merges them. Databases also merge when data is too big for memory: sort chunks on disk, then merge them.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Kenapa menggabungkan dua daftar urut hanya butuh sekitar n langkah?", options: ["Karena memakai hash map", "Cukup bandingkan dua angka terdepan, dan setiap angka diambil sekali", "Karena daftarnya kecil", "Tidak benar, butuh n²"], answer: 1, explain: "Kedua daftar sudah urut, jadi yang terkecil pasti ada di salah satu kepala." },
            { q: "Daftar 16 angka. Berapa tingkat pembagian sampai tiap potongan berisi satu?", options: ["2", "4", "8", "16"], answer: 1, explain: "16 → 8 → 4 → 2 → 1: empat kali dibagi dua, log₂(16) = 4." },
            { q: "Apa kelemahan utama merge sort dibanding insertion sort?", options: ["Lebih lambat untuk data besar", "Butuh memori tambahan sebesar daftar", "Tidak stabil", "Hanya untuk angka"], answer: 1, explain: "Hasil gabungan ditulis ke daftar baru. Insertion sort bekerja di tempat." },
          ],
          [
            { q: "Why does merging two sorted lists take only about n steps?", options: ["Because it uses a hash map", "You only compare the two front numbers, and each number is taken once", "Because the lists are small", "It doesn't, it takes n²"], answer: 1, explain: "Both lists are sorted, so the smallest is always at one of the two heads." },
            { q: "A list of 16 numbers. How many levels of splitting until each piece holds one?", options: ["2", "4", "8", "16"], answer: 1, explain: "16 → 8 → 4 → 2 → 1: halved four times, log₂(16) = 4." },
            { q: "What is merge sort's main weakness compared with insertion sort?", options: ["Slower on big data", "It needs extra memory as big as the list", "It isn't stable", "It only works on numbers"], answer: 1, explain: "Merged results are written into a new list. Insertion sort works in place." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Bagi dua, urutkan masing-masing, gabungkan: selalu n log n.", en: "Split in two, sort each half, merge: always n log n." },
  minutes: 10,
  level: "menengah",
  Body,
};
