import { PairSumFigure } from "@/figures/m5/Figures";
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
          <p>Two pointers memakai dua penanda yang bergerak di satu array, biasanya dari kedua ujung menuju tengah. Setiap langkah menyingkirkan satu kemungkinan, sehingga masalah yang biasanya butuh dua loop bersarang (n²) selesai dalam satu kali lewat (n).</p>,
          <p>Two pointers uses two markers moving through one array, usually from both ends towards the middle. Every step rules out one possibility, so a problem that would normally need two nested loops (n²) is done in a single pass (n).</p>,
        )}
      </Gist>

      <PairSumFigure lang={lang} />

      <h2>{t("Kenapa boleh membuang satu angka", "Why you may throw a number away")}</h2>
      {t(
        <>
          <p>
            Daftar sudah urut. Kita mulai dengan yang terkecil (<code>lo</code>) dan yang terbesar (<code>hi</code>).
          </p>
          <ul>
            <li>
              Kalau jumlahnya <strong>terlalu besar</strong>, angka di <code>hi</code> tidak mungkin dipakai. Pasangan paling kecil yang ia punya adalah angka di <code>lo</code>, dan itu pun sudah kebesaran. Jadi geser <code>hi</code> ke kiri.
            </li>
            <li>
              Kalau <strong>terlalu kecil</strong>, angka di <code>lo</code> tidak mungkin dipakai, dengan alasan yang sama. Geser <code>lo</code> ke kanan.
            </li>
          </ul>
          <p>Setiap pengecekan menyingkirkan satu angka, jadi paling banyak n − 1 pengecekan. Mencoba semua pasangan butuh sampai n(n − 1)/2.</p>
        </>,
        <>
          <p>
            The list is sorted. Start with the smallest (<code>lo</code>) and the largest (<code>hi</code>).
          </p>
          <ul>
            <li>
              If the sum is <strong>too big</strong>, the number at <code>hi</code> can't be in the answer. Its smallest possible partner is the number at <code>lo</code>, and even that is too much. So move <code>hi</code> left.
            </li>
            <li>
              If it is <strong>too small</strong>, the number at <code>lo</code> can't be in the answer, for the same reason. Move <code>lo</code> right.
            </li>
          </ul>
          <p>Every check rules out one number, so there are at most n − 1 checks. Trying every pair takes up to n(n − 1)/2.</p>
        </>,
      )}
      <Code caption={t("Pasangan dengan jumlah tertentu", "A pair with a given sum")}>{`
function pairWithSum(sorted, target) {
  let lo = 0, hi = sorted.length - 1;
  while (lo < hi) {
    const sum = sorted[lo] + sorted[hi];
    if (sum === target) return [lo, hi];
    if (sum > target) hi--;     // hi is too big for any partner left
    else lo++;                  // lo is too small for any partner left
  }
  return null;
}`}</Code>

      <h2>{t("Bentuk lain dari pola yang sama", "Other shapes of the same pattern")}</h2>
      {t(
        <ul>
          <li><strong>Membalik array di tempat</strong>: tukar ujung kiri dan kanan, lalu bergerak ke tengah (Modul 0).</li>
          <li><strong>Mengecek palindrom</strong>: bandingkan huruf pertama dengan terakhir, kedua dengan kedua dari belakang.</li>
          <li><strong>Penunjuk baca dan tulis</strong>: satu penunjuk membaca setiap elemen, satu lagi menulis elemen yang ingin disimpan. Dipakai untuk membuang duplikat dari array urut tanpa array baru.</li>
          <li><strong>Menggabungkan dua daftar urut</strong>: satu penunjuk di setiap daftar, seperti di merge sort.</li>
        </ul>,
        <ul>
          <li><strong>Reversing an array in place</strong>: swap the left and right ends, then move inwards (Module 0).</li>
          <li><strong>Checking a palindrome</strong>: compare the first letter with the last, the second with the second-to-last.</li>
          <li><strong>Read and write pointers</strong>: one pointer reads every element, another writes the ones you keep. Used to remove duplicates from a sorted array without a new array.</li>
          <li><strong>Merging two sorted lists</strong>: one pointer in each list, as in merge sort.</li>
        </ul>,
      )}

      <Note title={t("Syaratnya", "The condition")}>
        {t(
          "Versi dari dua ujung hanya benar kalau daftarnya urut. Kalau tidak urut, menggeser hi tidak berarti jumlahnya mengecil. Pilihannya: urutkan dulu (n log n), atau pakai hash set untuk mengingat angka yang sudah dilihat (n, tapi butuh memori tambahan).",
          "The both-ends version is only correct on a sorted list. Unsorted, moving hi doesn't mean the sum gets smaller. Your options: sort first (n log n), or use a hash set to remember numbers you've seen (n, but with extra memory).",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Di daftar urut, lo + hi lebih besar dari target. Apa yang dilakukan?", options: ["Geser lo ke kanan", "Geser hi ke kiri", "Geser keduanya", "Mulai dari awal"], answer: 1, explain: "Angka di hi terlalu besar bahkan untuk pasangan terkecilnya, jadi ia bisa dibuang." },
            { q: "Berapa pengecekan paling banyak untuk two pointers di daftar n angka?", options: ["Sekitar n", "Sekitar n log n", "Sekitar n²/2", "log n"], answer: 0, explain: "Setiap pengecekan menggeser salah satu penunjuk, dan mereka bertemu setelah paling banyak n − 1 langkah." },
            { q: "Daftarnya tidak urut. Cara tercepat menemukan pasangan dengan jumlah tertentu?", options: ["Two pointers langsung", "Satu kali lewat dengan hash set angka yang sudah dilihat", "Dua loop bersarang", "Binary search"], answer: 1, explain: "Untuk setiap x, cek apakah target − x sudah ada di set: O(n) waktu, O(n) memori." },
          ],
          [
            { q: "In a sorted list, lo + hi is bigger than the target. What do you do?", options: ["Move lo right", "Move hi left", "Move both", "Start over"], answer: 1, explain: "The number at hi is too big even for its smallest partner, so it can be dropped." },
            { q: "At most how many checks does two pointers need on n numbers?", options: ["About n", "About n log n", "About n²/2", "log n"], answer: 0, explain: "Every check moves one pointer, and they meet after at most n − 1 steps." },
            { q: "The list isn't sorted. The fastest way to find a pair with a given sum?", options: ["Two pointers as is", "One pass with a hash set of numbers seen so far", "Two nested loops", "Binary search"], answer: 1, explain: "For each x, check whether target − x is already in the set: O(n) time, O(n) memory." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Dua penanda yang bergerak di satu array, menyingkirkan satu kemungkinan setiap langkah.", en: "Two markers moving through one array, ruling out one possibility at every step." },
  minutes: 8,
  level: "menengah",
  Body,
};
