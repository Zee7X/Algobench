import { FindMaxFigure } from "@/figures/m0/Figures";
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
          <p>Algoritma adalah resep: urutan langkah yang jelas untuk menyelesaikan satu masalah. Seberapa "berat" sebuah algoritma diukur dari berapa banyak langkah yang dibutuhkannya, dibandingkan dengan seberapa besar inputnya.</p>,
          <p>An algorithm is a recipe: a clear sequence of steps that solves one problem. How "heavy" an algorithm is gets measured by how many steps it needs compared with how big its input is.</p>,
        )}
      </Gist>

      <FindMaxFigure lang={lang} />

      <h2>{t("Resep, bukan sulap", "A recipe, not magic")}</h2>
      {t(
        <>
          <p>Mencari angka terbesar di sebuah daftar bisa ditulis sebagai resep yang bisa diikuti siapa saja, bahkan tanpa komputer:</p>
          <ol className="steps">
            <li>Anggap angka pertama sebagai yang terbesar.</li>
            <li>Lihat angka berikutnya. Kalau lebih besar, ingat angka itu sebagai yang terbesar.</li>
            <li>Ulangi sampai semua angka sudah dilihat.</li>
          </ol>
          <p>Itulah algoritma. Komputer hanya mengikuti langkah-langkah ini dengan sangat cepat. Tekan Maju di figure untuk melihat setiap langkahnya.</p>
        </>,
        <>
          <p>Finding the largest number in a list can be written as a recipe anyone could follow, even without a computer:</p>
          <ol className="steps">
            <li>Treat the first number as the largest.</li>
            <li>Look at the next number. If it is bigger, remember it as the largest.</li>
            <li>Repeat until every number has been seen.</li>
          </ol>
          <p>That is an algorithm. A computer just follows those steps very quickly. Press Step in the figure to watch each one.</p>
        </>,
      )}

      <h2>{t("Langkah dan ukuran input", "Steps and input size")}</h2>
      {t(
        <>
          <p>
            Yang menarik bukan berapa detik algoritmanya berjalan, karena itu tergantung komputernya. Yang menarik adalah <strong>berapa langkah</strong> yang dibutuhkan untuk input sebesar tertentu. Besar input biasanya ditulis dengan huruf <strong>n</strong>: jumlah angka di daftar, jumlah pengguna, jumlah baris di tabel.
          </p>
          <p>Coba ganti daftarnya di figure. Untuk 3 angka dibutuhkan 2 perbandingan, untuk 8 angka 7 perbandingan, untuk 12 angka 11 perbandingan. Polanya: n angka butuh n − 1 perbandingan. Kalau daftarnya dua kali lebih panjang, kerjanya juga kira-kira dua kali lebih banyak.</p>
        </>,
        <>
          <p>
            What matters isn't how many seconds the algorithm runs, because that depends on the computer. What matters is <strong>how many steps</strong> it needs for an input of a given size. The input size is usually written as <strong>n</strong>: how many numbers are in the list, how many users, how many rows in the table.
          </p>
          <p>Switch lists in the figure. 3 numbers need 2 comparisons, 8 numbers need 7, 12 numbers need 11. The pattern: n numbers need n − 1 comparisons. A list twice as long means roughly twice the work.</p>
        </>,
      )}
      <Code caption={t("Resep yang sama dalam kode", "The same recipe in code")}>{`
function largest(list) {
  let best = list[0];               // step 1: the first one
  for (let i = 1; i < list.length; i++) {
    if (list[i] > best) best = list[i];   // step 2: bigger? remember it
  }
  return best;                      // step 3: every number seen
}`}</Code>

      <Note title={t("Algoritma yang baik itu…", "A good algorithm is…")}>
        {t(
          <ul>
            <li>
              <strong>Benar</strong> untuk semua input, termasuk yang aneh: daftar kosong, satu angka, angka negatif.
            </li>
            <li>
              <strong>Selesai</strong>: tidak berputar tanpa akhir.
            </li>
            <li>
              <strong>Cukup hemat</strong> untuk ukuran data yang akan dihadapinya.
            </li>
          </ul>,
          <ul>
            <li>
              <strong>Correct</strong> for every input, including odd ones: an empty list, a single number, negative numbers.
            </li>
            <li>
              <strong>Finishes</strong>: it doesn't loop forever.
            </li>
            <li>
              <strong>Efficient enough</strong> for the size of data it will meet.
            </li>
          </ul>,
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Untuk mencari angka terbesar di daftar berisi 100 angka, berapa perbandingan yang dibutuhkan cara di atas?", options: ["1", "50", "99", "100 × 100"], answer: 2, explain: "Angka pertama tidak perlu dibandingkan, sisanya masing-masing sekali: 100 − 1 = 99." },
            { q: "Apa arti n dalam pembahasan algoritma?", options: ["Jumlah baris kode", "Ukuran input, misalnya jumlah data", "Kecepatan komputer", "Jumlah variabel"], answer: 1, explain: "n adalah ukuran input. Kita ingin tahu bagaimana jumlah langkah berubah saat n berubah." },
            { q: "Kode di atas menerima daftar kosong. Apa yang terjadi?", options: ["Mengembalikan 0", "Mengembalikan undefined, padahal tidak ada angka terbesar", "Error karena loop", "Berputar tanpa akhir"], answer: 1, explain: "list[0] pada daftar kosong adalah undefined. Algoritma yang benar harus memutuskan apa yang dilakukan untuk input seperti ini." },
          ],
          [
            { q: "To find the largest number in a list of 100 numbers, how many comparisons does the recipe above need?", options: ["1", "50", "99", "100 × 100"], answer: 2, explain: "The first number needs no comparison, every other one is compared once: 100 − 1 = 99." },
            { q: "What does n mean when talking about algorithms?", options: ["Lines of code", "The size of the input, such as how many items", "The computer's speed", "The number of variables"], answer: 1, explain: "n is the input size. We want to know how the number of steps changes as n changes." },
            { q: "The code above is given an empty list. What happens?", options: ["It returns 0", "It returns undefined, though there is no largest number", "It errors in the loop", "It loops forever"], answer: 1, explain: "list[0] on an empty list is undefined. A correct algorithm has to decide what to do with inputs like this." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Algoritma adalah resep langkah demi langkah, dan beratnya diukur dari jumlah langkah terhadap ukuran input.", en: "An algorithm is a step-by-step recipe, and its weight is measured in steps against the size of the input." },
  minutes: 7,
  level: "dasar",
  Body,
};
