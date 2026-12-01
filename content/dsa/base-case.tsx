import { BaseCaseFigure } from "@/figures/m3/Figures";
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
          <p>Setiap fungsi rekursif harus punya kasus dasar: kondisi di mana ia berhenti memanggil dirinya sendiri. Tanpa itu, atau kalau kondisinya tidak pernah tercapai, panggilan menumpuk sampai memori untuk tumpukan habis. Itulah stack overflow.</p>,
          <p>Every recursive function needs a base case: a condition where it stops calling itself. Without one, or if the condition is never reached, calls pile up until the memory for the pile runs out. That is a stack overflow.</p>,
        )}
      </Gist>

      <BaseCaseFigure lang={lang} />

      <h2>{t("Seperti dua cermin yang berhadapan", "Like two mirrors facing each other")}</h2>
      {t(
        <p>
          Dua cermin yang saling berhadapan memantulkan bayangan di dalam bayangan, tanpa akhir. Fungsi rekursif tanpa kasus dasar sama: setiap panggilan membuat panggilan baru, dan tidak ada yang pernah selesai. Bedanya, memori komputer terbatas. Setelah sekitar sepuluh ribu panggilan menumpuk, browser menyerah dengan pesan <code>RangeError: Maximum call stack size exceeded</code>.
        </p>,
        <p>
          Two mirrors facing each other reflect a reflection inside a reflection, forever. A recursive function with no base case is the same: every call makes a new call, and none ever finishes. The difference is that a computer's memory is limited. After around ten thousand calls have piled up, the browser gives up with <code>RangeError: Maximum call stack size exceeded</code>.
        </p>,
      )}
      {t(<p>Coba kedua pilihan di figure. Dengan kasus dasar, tumpukan naik sampai count(0), lalu turun lagi. Tanpa kasus dasar, tumpukan naik terus sampai menabrak batas.</p>, <p>Try both options in the figure. With a base case, the pile rises to count(0) and comes back down. Without one, it keeps rising until it hits the limit.</p>)}

      <Code caption={t("Dengan dan tanpa kasus dasar", "With and without a base case")}>{`
function countGood(n) {
  if (n === 0) return;      // base case: stop here
  countGood(n - 1);
}

function countBad(n) {
  countBad(n - 1);          // never stops: stack overflow
}`}</Code>

      <h2>{t("Kasus dasar yang tidak pernah tercapai", "A base case that is never reached")}</h2>
      {t(
        <>
          <p>Kasus dasar yang ada tapi terlewat sama berbahayanya. Contoh:</p>
          <ul>
            <li>
              <code>if (n === 0)</code>, lalu fungsinya dipanggil dengan <code>n = -1</code> atau <code>n = 2.5</code>. n tidak pernah tepat 0. Pakai <code>n &lt;= 0</code>.
            </li>
            <li>Langkah rekursif yang tidak mengecil, misalnya memanggil <code>f(n)</code> lagi alih-alih <code>f(n - 1)</code>.</li>
            <li>Data yang berputar, misalnya folder yang berisi shortcut ke dirinya sendiri. Simpan apa yang sudah dikunjungi di sebuah Set.</li>
          </ul>
        </>,
        <>
          <p>A base case that exists but gets skipped is just as dangerous. For example:</p>
          <ul>
            <li>
              <code>if (n === 0)</code>, and then the function is called with <code>n = -1</code> or <code>n = 2.5</code>. n never hits exactly 0. Use <code>n &lt;= 0</code>.
            </li>
            <li>A recursive step that doesn't shrink, such as calling <code>f(n)</code> again instead of <code>f(n - 1)</code>.</li>
            <li>Data that loops, such as a folder containing a shortcut to itself. Keep what you have visited in a Set.</li>
          </ul>
        </>,
      )}

      <Note title={t("Data yang terlalu dalam", "Data that is simply too deep")}>
        {t(
          "Kadang kasus dasarnya benar, tapi datanya memang sangat dalam, misalnya linked list berisi satu juta node yang ditelusuri dengan rekursi. Hasilnya tetap stack overflow. Untuk data seperti itu, tulis ulang dengan loop (topik berikutnya).",
          "Sometimes the base case is right but the data is genuinely very deep, such as a linked list of a million nodes walked recursively. The result is still a stack overflow. For data like that, rewrite it as a loop (the next topic).",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Apa yang terjadi kalau fungsi rekursif tidak punya kasus dasar?", options: ["Fungsi mengembalikan 0", "Panggilan menumpuk sampai stack overflow", "Fungsi berjalan sekali lalu berhenti", "Komputer otomatis menambah kasus dasar"], answer: 1, explain: "Setiap panggilan membuat panggilan baru, sampai memori untuk tumpukan habis." },
            { q: "Fungsi punya kasus dasar if (n === 0). Panggilan mana yang tetap menyebabkan stack overflow?", options: ["f(5)", "f(0)", "f(-3)", "f(1)"], answer: 2, explain: "Dari -3, n terus berkurang: -4, -5, … dan tidak pernah sama dengan 0." },
            { q: "Kasus dasarnya benar, tapi datanya linked list berisi 1 juta node. Apa solusi paling aman?", options: ["Tambah kasus dasar kedua", "Tulis ulang dengan loop", "Pakai angka yang lebih besar", "Panggil fungsinya dua kali"], answer: 1, explain: "Loop tidak menumpuk panggilan, jadi kedalaman data tidak lagi dibatasi ukuran call stack." },
          ],
          [
            { q: "What happens if a recursive function has no base case?", options: ["It returns 0", "Calls pile up until a stack overflow", "It runs once and stops", "The computer adds a base case automatically"], answer: 1, explain: "Every call makes a new one, until the memory for the pile runs out." },
            { q: "A function's base case is if (n === 0). Which call still causes a stack overflow?", options: ["f(5)", "f(0)", "f(-3)", "f(1)"], answer: 2, explain: "From -3, n keeps going down: -4, -5, … and never equals 0." },
            { q: "The base case is right, but the data is a linked list of 1 million nodes. Safest fix?", options: ["Add a second base case", "Rewrite it as a loop", "Use a bigger number", "Call the function twice"], answer: 1, explain: "A loop doesn't pile up calls, so the depth of the data is no longer limited by the call stack." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Kapan rekursi harus berhenti, dan apa yang terjadi kalau ia tidak pernah berhenti.", en: "When recursion has to stop, and what happens when it never does." },
  minutes: 7,
  level: "dasar",
  Body,
};
