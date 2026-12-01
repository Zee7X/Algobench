import { MemoFigure } from "@/figures/m9/Figures";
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
          <p>Memoization adalah mencatat jawaban fungsi supaya pertanyaan yang sama tidak dihitung dua kali. Untuk rekursi yang memecah masalah menjadi sub-masalah yang berulang, seperti Fibonacci, ini mengubah biaya eksponensial menjadi linear. Inilah langkah pertama dynamic programming: sadari bahwa Anda mengulang pekerjaan, lalu simpan hasilnya.</p>,
          <p>Memoization means writing down a function's answers so the same question is never worked out twice. For recursion that splits a problem into overlapping sub-problems, like Fibonacci, it turns an exponential cost into a linear one. This is the first step of dynamic programming: notice you're repeating work, then keep the results.</p>,
        )}
      </Gist>

      <MemoFigure lang={lang} />

      <h2>{t("Pekerjaan yang diulang", "Work done twice")}</h2>
      {t(
        <p>
          fib(5) butuh fib(4) dan fib(3). Tapi fib(4) sendiri juga butuh fib(3). Jadi fib(3) dihitung dua kali, fib(2) tiga kali, dan seterusnya. Tekan Maju di figure "tanpa memo" dan hitung berapa kali f2 muncul. Setiap kali n naik satu, jumlah panggilan bertambah sekitar 1,6 kali lipat. fib(40) butuh lebih dari 300 juta panggilan, padahal hanya ada 41 nilai berbeda.
        </p>,
        <p>
          fib(5) needs fib(4) and fib(3). But fib(4) needs fib(3) too. So fib(3) is worked out twice, fib(2) three times, and so on. Press Step in the "no memo" figure and count how often f2 appears. Each time n goes up by one, the number of calls grows about 1.6 times. fib(40) needs over 300 million calls, though there are only 41 different values.
        </p>,
      )}

      <h2>{t("Catat, lalu cek catatan dulu", "Write it down, check your notes first")}</h2>
      {t(
        <p>
          Seperti siswa yang menulis hasil perhitungan di pinggir kertas: sebelum menghitung, lihat dulu apakah sudah pernah. Dengan memo, setiap fib(k) dihitung sekali. Sisa panggilannya langsung mendapat jawaban dari catatan, tanpa memanggil apa-apa lagi. Totalnya sekitar 2n panggilan: O(n).
        </p>,
        <p>
          Like a student jotting results in the margin: before working something out, check whether you already have. With a memo, every fib(k) is computed once. The remaining calls get their answer from the notes straight away, with no further calls. That's about 2n calls in total: O(n).
        </p>,
      )}
      <Code caption={t("Fibonacci dengan memo", "Fibonacci with a memo")}>{`
function fib(n, memo = new Map()) {
  if (n < 2) return n;                    // base case
  if (memo.has(n)) return memo.get(n);    // already worked out: reuse it
  const value = fib(n - 1, memo) + fib(n - 2, memo);
  memo.set(n, value);                     // write it down before returning
  return value;
}

fib(40);   // 102334155, in about 80 calls instead of 331 million`}</Code>

      <h2>{t("Kapan memo membantu", "When a memo helps")}</h2>
      {t(
        <>
          <p>Dua syarat:</p>
          <ul>
            <li><strong>Sub-masalah berulang</strong>: pertanyaan yang sama muncul berkali-kali. Merge sort tidak punya ini (setiap potongan berbeda), jadi memo tidak membantu.</li>
            <li><strong>Fungsinya murni</strong>: input yang sama selalu memberi jawaban yang sama, tanpa efek samping. Jangan memo-kan fungsi yang membaca jam, database, atau angka acak.</li>
          </ul>
        </>,
        <>
          <p>Two conditions:</p>
          <ul>
            <li><strong>Overlapping sub-problems</strong>: the same question comes up again and again. Merge sort doesn't have this (every piece is different), so a memo doesn't help.</li>
            <li><strong>A pure function</strong>: the same input always gives the same answer, with no side effects. Don't memoize functions that read the clock, a database, or random numbers.</li>
          </ul>
        </>,
      )}

      <Note title={t("Ide yang sama di tempat lain", "The same idea elsewhere")}>
        {t(
          "Cache HTTP, useMemo di React, dan Redis di depan database adalah memoization dalam skala yang lebih besar: simpan hasil yang mahal, pakai ulang selama input-nya sama. Masalah tersulitnya juga sama: kapan catatan itu sudah basi dan harus dibuang.",
          "HTTP caches, React's useMemo, and Redis in front of a database are memoization at a bigger scale: keep an expensive result, reuse it while the input is the same. The hardest problem is the same too: knowing when the notes are stale and must be thrown away.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Kenapa fib rekursif biasa sangat lambat?", options: ["Rekursi selalu lambat", "Sub-masalah yang sama dihitung berulang kali", "Angkanya terlalu besar", "Karena memakai +"], answer: 1, explain: "fib(3), fib(2), dan seterusnya dihitung ulang dari nol di setiap cabang." },
            { q: "Fungsi mana yang tidak aman di-memo?", options: ["luas(r) = 3.14 × r × r", "harga(x) yang membaca kurs terkini dari API", "fib(n)", "faktorial(n)"], answer: 1, explain: "Hasilnya berubah walau input sama, jadi catatan lama bisa salah." },
            { q: "Dengan memo, berapa kira-kira panggilan untuk fib(n)?", options: ["Sekitar 2n", "Sekitar n²", "Sekitar 1,6 pangkat n", "1"], answer: 0, explain: "Setiap nilai dihitung sekali; setiap nilai juga ditanyakan sekali lagi dan dijawab dari memo." },
          ],
          [
            { q: "Why is plain recursive fib so slow?", options: ["Recursion is always slow", "The same sub-problems are worked out again and again", "The numbers are too big", "Because it uses +"], answer: 1, explain: "fib(3), fib(2) and so on are recomputed from scratch in every branch." },
            { q: "Which function is not safe to memoize?", options: ["area(r) = 3.14 × r × r", "price(x) that reads the latest exchange rate from an API", "fib(n)", "factorial(n)"], answer: 1, explain: "Its result changes even for the same input, so old notes can be wrong." },
            { q: "With a memo, roughly how many calls does fib(n) make?", options: ["About 2n", "About n²", "About 1.6 to the power n", "1"], answer: 0, explain: "Each value is computed once; each is also asked for once more and answered from the memo." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Mencatat jawaban supaya sub-masalah yang sama tidak dihitung dua kali.", en: "Writing answers down so the same sub-problem is never worked out twice." },
  minutes: 9,
  level: "menengah",
  Body,
};
