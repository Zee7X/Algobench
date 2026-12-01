import { GridFigure } from "@/figures/m9/Figures";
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
          <p>Tabulation adalah dynamic programming dari bawah ke atas: isi tabel jawaban mulai dari kasus terkecil, dalam urutan yang menjamin setiap kotak hanya butuh kotak yang sudah terisi. Tidak ada rekursi, jadi tidak ada risiko stack overflow, dan biayanya mudah dilihat: jumlah kotak × kerja per kotak.</p>,
          <p>Tabulation is dynamic programming from the bottom up: fill a table of answers starting from the smallest cases, in an order that guarantees each cell only needs cells already filled. There's no recursion, so no risk of stack overflow, and the cost is easy to see: number of cells × work per cell.</p>,
        )}
      </Gist>

      <GridFigure lang={lang} />

      <h2>{t("Memo dari atas, tabel dari bawah", "Memo from the top, table from the bottom")}</h2>
      {t(
        <p>
          Memoization mulai dari pertanyaan besar dan turun ke yang kecil sesuai kebutuhan. Tabulation berjalan sebaliknya: jawab semua pertanyaan kecil dulu, lalu naik. Hasilnya sama. Bedanya, dengan tabel Anda sendiri yang menentukan urutan pengisian, jadi Anda harus tahu sejak awal kotak mana bergantung pada kotak mana.
        </p>,
        <p>
          Memoization starts from the big question and works down to small ones as needed. Tabulation goes the other way: answer all the small questions first, then build up. The result is the same. The difference: with a table you choose the fill order yourself, so you must know up front which cells depend on which.
        </p>,
      )}

      <h2>{t("Rute di grid", "Routes across a grid")}</h2>
      {t(
        <p>
          Berapa rute dari pojok kiri atas ke kanan bawah kalau hanya boleh ke kanan atau ke bawah? Setiap kotak hanya bisa dicapai dari atas atau dari kiri. Jadi rute ke kotak itu = rute ke kotak atasnya + rute ke kotak kirinya. Tepi atas dan kiri hanya punya satu rute: lurus. Isi baris demi baris, dan setiap kotak yang dibutuhkan pasti sudah terisi.
        </p>,
        <p>
          How many routes run from the top-left corner to the bottom-right if you may only move right or down? Every cell can only be reached from above or from the left. So routes to a cell = routes to the cell above + routes to the cell on its left. The top and left edges have one route each: straight. Fill row by row, and every cell you need is already done.
        </p>,
      )}
      <Code caption={t("Mengisi tabel baris demi baris", "Filling the table row by row")}>{`
function gridRoutes(rows, cols) {
  const dp = Array.from({ length: rows }, () => Array(cols).fill(1)); // edges: 1 route
  for (let r = 1; r < rows; r++) {
    for (let c = 1; c < cols; c++) {
      dp[r][c] = dp[r - 1][c] + dp[r][c - 1];   // from above + from the left
    }
  }
  return dp[rows - 1][cols - 1];
}

gridRoutes(3, 4);    // 10
gridRoutes(10, 10);  // 48620, from 100 cells`}</Code>

      <h2>{t("Cara menyusun tabel", "How to set up a table")}</h2>
      {t(
        <ol>
          <li><strong>Apa arti satu kotak?</strong> Tulis dalam satu kalimat: "dp[r][c] = jumlah rute ke kotak (r, c)".</li>
          <li><strong>Dari mana nilainya?</strong> Rumus yang memakai kotak yang lebih kecil: atas + kiri.</li>
          <li><strong>Kasus dasar?</strong> Kotak yang bisa diisi tanpa rumus: tepi atas dan kiri.</li>
          <li><strong>Urutan pengisian?</strong> Urutan yang membuat setiap kotak yang dibutuhkan sudah terisi: baris demi baris.</li>
          <li><strong>Di mana jawabannya?</strong> Pojok kanan bawah.</li>
        </ol>,
        <ol>
          <li><strong>What does one cell mean?</strong> Say it in one sentence: "dp[r][c] = the number of routes to cell (r, c)".</li>
          <li><strong>Where does its value come from?</strong> A formula using smaller cells: above + left.</li>
          <li><strong>Base cases?</strong> Cells you can fill without the formula: the top and left edges.</li>
          <li><strong>Fill order?</strong> An order where every cell you need is already filled: row by row.</li>
          <li><strong>Where is the answer?</strong> The bottom-right corner.</li>
        </ol>,
      )}

      <Note title={t("Menghemat memori", "Saving memory")}>
        {t(
          "Setiap baris hanya butuh baris di atasnya. Jadi Anda tidak perlu menyimpan seluruh tabel: cukup satu baris yang terus ditimpa, O(cols) memori, bukan O(rows × cols). Untuk Fibonacci, cukup dua variabel. Trik ini sering ditanyakan di interview, dan sering dilewatkan kode buatan AI.",
          "Each row only needs the row above it. So you don't have to keep the whole table: one row that keeps getting overwritten is enough, O(cols) memory instead of O(rows × cols). For Fibonacci, two variables are enough. This trick comes up in interviews a lot, and AI-written code often skips it.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Apa beda utama tabulation dengan memoization?", options: ["Tabulation lebih lambat", "Tabulation mengisi dari kasus kecil ke besar tanpa rekursi", "Memoization tidak memakai memori", "Hasilnya berbeda"], answer: 1, explain: "Keduanya menyimpan jawaban sub-masalah; tabulation menentukan urutannya sendiri dari bawah." },
            { q: "Kenapa grid diisi baris demi baris dari atas?", options: ["Supaya rapi", "Supaya kotak atas dan kiri sudah terisi saat dibutuhkan", "Karena array JavaScript", "Tidak ada alasan"], answer: 1, explain: "Urutan pengisian harus mengikuti ketergantungan." },
            { q: "Grid 1.000 × 1.000. Berapa kira-kira biayanya?", options: ["Sekitar 1 juta penjumlahan", "Sekitar 1.000", "Sebanyak jumlah rutenya", "Tak terhingga"], answer: 0, explain: "Satu penjumlahan per kotak. Jumlah rutenya sendiri jauh, jauh lebih besar." },
          ],
          [
            { q: "What is the main difference between tabulation and memoization?", options: ["Tabulation is slower", "Tabulation fills from small cases to big ones without recursion", "Memoization uses no memory", "They give different results"], answer: 1, explain: "Both store sub-problem answers; tabulation picks its own order, from the bottom." },
            { q: "Why is the grid filled row by row from the top?", options: ["To look tidy", "So the cells above and to the left are filled when needed", "Because of JavaScript arrays", "No reason"], answer: 1, explain: "The fill order has to follow the dependencies." },
            { q: "A 1,000 × 1,000 grid. Roughly what does it cost?", options: ["About a million additions", "About 1,000", "As many as there are routes", "Infinite"], answer: 0, explain: "One addition per cell. The number of routes itself is vastly bigger." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Mengisi tabel jawaban dari kasus terkecil ke atas, tanpa rekursi.", en: "Filling a table of answers from the smallest case up, with no recursion." },
  minutes: 9,
  level: "menengah",
  Body,
};
