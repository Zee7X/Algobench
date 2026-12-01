import { FactorialFigure } from "@/figures/m3/Figures";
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
          <p>Rekursi adalah fungsi yang memanggil dirinya sendiri untuk versi masalah yang lebih kecil, sampai masalahnya cukup kecil untuk dijawab langsung. Komputer mencatat setiap panggilan yang sedang menunggu di sebuah tumpukan, yaitu call stack.</p>,
          <p>Recursion is a function calling itself on a smaller version of the problem, until the problem is small enough to answer straight away. The computer keeps track of every call that is waiting on a pile: the call stack.</p>,
        )}
      </Gist>

      <FactorialFigure lang={lang} />

      <h2>{t("Seperti antre bertanya ke orang di depan", "Like asking the person in front of you")}</h2>
      {t(
        <>
          <p>
            Anda berdiri di barisan dan ingin tahu Anda orang ke berapa. Anda bertanya ke orang di depan: "kamu nomor berapa?" Ia tidak tahu, jadi ia bertanya ke orang di depannya, dan seterusnya. Orang paling depan tahu jawabannya: nomor 1. Jawaban itu lalu diteruskan ke belakang, masing-masing menambah satu, sampai kembali ke Anda.
          </p>
          <p>Ada dua bagian penting:</p>
          <ul>
            <li>
              <strong>Kasus dasar</strong>: masalah yang langsung bisa dijawab (orang paling depan).
            </li>
            <li>
              <strong>Langkah rekursif</strong>: menyelesaikan masalah dengan bantuan versi yang sedikit lebih kecil (bertanya ke orang di depan, lalu menambah satu).
            </li>
          </ul>
        </>,
        <>
          <p>
            You are standing in a line and want to know your position. You ask the person in front: "what number are you?" They don't know, so they ask the person in front of them, and so on. The person at the front knows: number 1. That answer is passed back, each person adding one, until it reaches you.
          </p>
          <p>There are two important parts:</p>
          <ul>
            <li>
              <strong>The base case</strong>: a problem you can answer straight away (the person at the front).
            </li>
            <li>
              <strong>The recursive step</strong>: solving the problem with help from a slightly smaller version (ask the person in front, then add one).
            </li>
          </ul>
        </>,
      )}

      <h2>{t("Apa yang terjadi di dalam komputer", "What happens inside the computer")}</h2>
      {t(
        <p>
          Setiap kali fungsi dipanggil, komputer menaruh catatan di <strong>call stack</strong>: fungsi mana yang sedang berjalan dan di mana ia harus melanjutkan. Panggilan yang menunggu tetap di tumpukan sampai panggilan di atasnya selesai. Tekan Maju di figure: <code>fact(4)</code> menunggu <code>fact(3)</code>, yang menunggu <code>fact(2)</code>, dan seterusnya. Setelah kasus dasar menjawab, tumpukan menyusut lagi dan jawaban mengalir turun.
        </p>,
        <p>
          Each time a function is called, the computer puts a note on the <strong>call stack</strong>: which function is running and where it has to carry on. A waiting call stays on the pile until the call above it finishes. Press Step in the figure: <code>fact(4)</code> waits for <code>fact(3)</code>, which waits for <code>fact(2)</code>, and so on. Once the base case answers, the pile shrinks again and the answers flow back down.
        </p>,
      )}
      <Code caption={t("Faktorial: 4! = 4 × 3 × 2 × 1", "Factorial: 4! = 4 × 3 × 2 × 1")}>{`
function fact(n) {
  if (n <= 1) return 1;        // base case: answer straight away
  return n * fact(n - 1);      // recursive step: a smaller version of the same problem
}

fact(4);   // 24`}</Code>

      <h2>{t("Kapan rekursi terasa alami", "When recursion feels natural")}</h2>
      {t(
        <ul>
          <li>
            <strong>Data yang bercabang</strong>: folder berisi folder, komentar berisi balasan, menu bertingkat. Tree dan graph hampir selalu ditelusuri dengan rekursi.
          </li>
          <li>
            <strong>Membagi masalah menjadi dua</strong>: merge sort dan quick sort membagi daftar, mengurutkan masing-masing bagian dengan cara yang sama, lalu menggabungkannya.
          </li>
          <li>
            <strong>Mencoba semua kemungkinan</strong>: puzzle, kombinasi, dan jalur di labirin.
          </li>
        </ul>,
        <ul>
          <li>
            <strong>Branching data</strong>: folders inside folders, comments with replies, nested menus. Trees and graphs are almost always walked with recursion.
          </li>
          <li>
            <strong>Splitting a problem in two</strong>: merge sort and quick sort split a list, sort each part the same way, then combine.
          </li>
          <li>
            <strong>Trying every possibility</strong>: puzzles, combinations, and paths through a maze.
          </li>
        </ul>,
      )}

      <Note title={t("Biayanya", "The cost")}>
        {t(
          "Setiap panggilan yang menunggu memakan sedikit memori di call stack. fact(4) butuh 4 tempat; fact(10.000) butuh 10.000. Topik berikutnya membahas apa yang terjadi kalau tumpukan ini penuh.",
          "Every waiting call takes a little memory on the call stack. fact(4) needs 4 slots; fact(10,000) needs 10,000. The next topic covers what happens when that pile fills up.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Pada fact(n) di atas, apa kasus dasarnya?", options: ["n * fact(n - 1)", "n <= 1, langsung kembalikan 1", "fact(4)", "Tidak ada"], answer: 1, explain: "Kasus dasar adalah bagian yang langsung dijawab tanpa memanggil fungsi lagi." },
            { q: "Saat menghitung fact(5), berapa panggilan yang ada di call stack pada titik terdalamnya?", options: ["1", "2", "5", "120"], answer: 2, explain: "fact(5), fact(4), fact(3), fact(2), fact(1): lima panggilan menunggu bersamaan." },
            { q: "Masalah mana yang paling alami diselesaikan dengan rekursi?", options: ["Menjumlahkan dua angka", "Menghitung total ukuran sebuah folder yang berisi folder lain", "Mencetak 'halo'", "Mengecek apakah angka genap"], answer: 1, explain: "Folder berisi folder: ukuran folder = ukuran file-filenya + ukuran setiap subfolder, dihitung dengan cara yang sama." },
          ],
          [
            { q: "In fact(n) above, what is the base case?", options: ["n * fact(n - 1)", "n <= 1, return 1 straight away", "fact(4)", "There isn't one"], answer: 1, explain: "The base case is the part answered directly, without calling the function again." },
            { q: "While computing fact(5), how many calls are on the call stack at its deepest point?", options: ["1", "2", "5", "120"], answer: 2, explain: "fact(5), fact(4), fact(3), fact(2), fact(1): five calls waiting at once." },
            { q: "Which problem is most naturally solved with recursion?", options: ["Adding two numbers", "Working out the total size of a folder that contains other folders", "Printing 'hello'", "Checking whether a number is even"], answer: 1, explain: "Folders inside folders: a folder's size = its files + the size of each subfolder, worked out the same way." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Fungsi yang memanggil dirinya sendiri untuk masalah yang lebih kecil, dan tumpukan panggilan yang mencatatnya.", en: "A function that calls itself on a smaller problem, and the pile of calls that keeps track of it." },
  minutes: 9,
  level: "dasar",
  Body,
};
