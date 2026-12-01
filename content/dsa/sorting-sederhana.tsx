import { SimpleSortFigure } from "@/figures/m4/Figures";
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
          <p>Bubble, selection, dan insertion sort mengurutkan dengan membandingkan angka berpasangan, berulang-ulang. Mudah dipahami, tapi untuk n angka butuh sekitar n² perbandingan. Insertion sort punya kelebihan: untuk data yang hampir urut, ia hampir secepat satu kali lewat.</p>,
          <p>Bubble, selection and insertion sort put things in order by comparing numbers in pairs, over and over. They are easy to follow, but for n numbers they need about n² comparisons. Insertion sort has one strength: on nearly sorted data it is almost as fast as a single pass.</p>,
        )}
      </Gist>

      <SimpleSortFigure lang={lang} />

      <h2>{t("Tiga cara yang sering dipakai manusia", "Three ways people sort by hand")}</h2>
      {t(
        <ul>
          <li>
            <strong>Bubble sort</strong>: berjalan dari kiri ke kanan, menukar dua tetangga yang salah urutan. Setelah satu putaran, angka terbesar pasti sampai di ujung kanan. Ulangi untuk sisanya.
          </li>
          <li>
            <strong>Selection sort</strong>: cari yang terkecil, taruh di posisi pertama. Cari yang terkecil dari sisanya, taruh di posisi kedua. Begitu seterusnya. Seperti memilih pemain satu per satu dari yang paling pendek.
          </li>
          <li>
            <strong>Insertion sort</strong>: ambil angka berikutnya, lalu geser ke kiri sampai ketemu tempatnya di bagian yang sudah urut. Seperti menyusun kartu remi di tangan.
          </li>
        </ul>,
        <ul>
          <li>
            <strong>Bubble sort</strong>: walk left to right, swapping any two neighbours that are in the wrong order. After one pass, the largest number is sure to be at the right end. Repeat for the rest.
          </li>
          <li>
            <strong>Selection sort</strong>: find the smallest and put it first. Find the smallest of what's left and put it second. And so on. Like picking players one at a time, shortest first.
          </li>
          <li>
            <strong>Insertion sort</strong>: take the next number and slide it left until it finds its place in the sorted part. Like arranging playing cards in your hand.
          </li>
        </ul>,
      )}
      <Code caption="Insertion sort">{`
function insertionSort(a) {
  for (let i = 1; i < a.length; i++) {
    let j = i;
    // slide a[j] left while the number before it is bigger
    while (j > 0 && a[j - 1] > a[j]) {
      [a[j - 1], a[j]] = [a[j], a[j - 1]];
      j--;
    }
  }
  return a;
}`}</Code>

      <h2>{t("Kenapa n²", "Why n²")}</h2>
      {t(
        <p>
          Selection sort membandingkan angka pertama dengan n − 1 angka lain, angka kedua dengan n − 2, dan seterusnya. Totalnya sekitar n²/2. Untuk 1.000 angka itu sekitar 500.000 perbandingan; untuk sejuta angka, 500 miliar. Itulah sebabnya bahasa pemrograman tidak memakai cara ini untuk <code>sort()</code> bawaannya.
        </p>,
        <p>
          Selection sort compares the first number with n − 1 others, the second with n − 2, and so on. That adds up to about n²/2. For 1,000 numbers that is around 500,000 comparisons; for a million numbers, 500 billion. That is why programming languages don't use these for their built-in <code>sort()</code>.
        </p>,
      )}

      <h2>{t("Lalu kenapa masih dipelajari", "So why learn them")}</h2>
      {t(
        <ul>
          <li>Untuk daftar kecil (sekitar belasan angka) insertion sort justru paling cepat, karena kodenya sederhana dan tidak butuh memori tambahan. Sort bawaan JavaScript (TimSort di V8) memakai insertion sort untuk potongan-potongan kecil.</li>
          <li>Data yang hampir urut (misalnya daftar yang baru ditambah satu item) diselesaikan insertion sort dalam sekitar n langkah.</li>
          <li>Ketiganya adalah cara termudah untuk melatih membaca loop bersarang dan menghitung biayanya.</li>
        </ul>,
        <ul>
          <li>For small lists (a dozen or so numbers) insertion sort is actually the fastest, because the code is simple and needs no extra memory. JavaScript's built-in sort (TimSort in V8) uses insertion sort for small chunks.</li>
          <li>Nearly sorted data (say a list that just had one item added) takes insertion sort about n steps.</li>
          <li>All three are the easiest way to practise reading nested loops and working out their cost.</li>
        </ul>,
      )}

      <Note title={t("Dalam pekerjaan sehari-hari", "In everyday work")}>
        {t(
          "Pakai sort bawaan bahasa Anda. Yang perlu diingat hanya dua: di JavaScript, [10, 9, 1].sort() tanpa fungsi pembanding mengurutkan sebagai teks dan menghasilkan [1, 10, 9]. Tulis .sort((a, b) => a - b) untuk angka.",
          "Use your language's built-in sort. Just remember: in JavaScript, [10, 9, 1].sort() with no compare function sorts as text and gives [1, 10, 9]. Write .sort((a, b) => a - b) for numbers.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Setelah satu putaran penuh bubble sort, apa yang pasti benar?", options: ["Angka terkecil di depan", "Angka terbesar di ujung kanan", "Semua sudah urut", "Tidak ada yang pasti"], answer: 1, explain: "Angka terbesar terus ditukar ke kanan sampai mentok di ujung." },
            { q: "Data hampir urut, hanya dua angka bertetangga tertukar. Mana yang paling cepat?", options: ["Selection sort", "Insertion sort", "Ketiganya sama", "Bubble sort selalu paling lambat"], answer: 1, explain: "Insertion sort hanya menggeser angka yang salah tempat, jadi hampir n langkah saja. Selection sort tetap mencari minimum di seluruh sisa daftar." },
            { q: "Apa hasil [10, 9, 1].sort() di JavaScript?", options: ["[1, 9, 10]", "[10, 9, 1]", "[1, 10, 9]", "Error"], answer: 2, explain: "Tanpa fungsi pembanding, angka diubah jadi teks: '1' < '10' < '9'." },
          ],
          [
            { q: "After one full pass of bubble sort, what is certainly true?", options: ["The smallest number is first", "The largest number is at the right end", "Everything is sorted", "Nothing is certain"], answer: 1, explain: "The largest number keeps getting swapped to the right until it hits the end." },
            { q: "The data is nearly sorted: just two neighbours are swapped. Which is fastest?", options: ["Selection sort", "Insertion sort", "All three are the same", "Bubble sort is always slowest"], answer: 1, explain: "Insertion sort only slides the misplaced number, so it takes about n steps. Selection sort still searches the whole rest of the list for the minimum." },
            { q: "What does [10, 9, 1].sort() give in JavaScript?", options: ["[1, 9, 10]", "[10, 9, 1]", "[1, 10, 9]", "An error"], answer: 2, explain: "With no compare function the numbers are turned into text: '1' < '10' < '9'." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Tiga cara mengurutkan dengan membandingkan berpasangan: mudah, tapi n².", en: "Three ways to sort by comparing pairs: simple, but n²." },
  minutes: 9,
  level: "dasar",
  Body,
};
