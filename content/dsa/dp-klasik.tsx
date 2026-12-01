import { ClassicDpFigure } from "@/figures/m9/Figures";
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
          <p>Tiga soal DP yang muncul terus, di interview maupun di produk sungguhan. <strong>Coin change</strong>: koin paling sedikit untuk suatu jumlah. <strong>LCS</strong>: bagian bersama terpanjang dari dua urutan, dasar dari git diff. <strong>Knapsack</strong>: memilih barang dengan nilai terbesar yang muat dalam kapasitas. Polanya selalu sama: tentukan arti satu kotak tabel, lalu cari rumusnya dari kotak yang lebih kecil.</p>,
          <p>Three DP problems that keep coming up, in interviews and in real products. <strong>Coin change</strong>: the fewest coins for an amount. <strong>LCS</strong>: the longest shared part of two sequences, the basis of git diff. <strong>Knapsack</strong>: choosing the most valuable items that fit a capacity. The pattern is always the same: decide what one table cell means, then find its formula from smaller cells.</p>,
        )}
      </Gist>

      <ClassicDpFigure lang={lang} />

      <h2>Coin change</h2>
      {t(
        <p>
          <code>dp[a]</code> = koin paling sedikit untuk jumlah <code>a</code>. Koin terakhir yang dipakai pasti salah satu dari koin yang ada. Kalau koin terakhirnya <code>c</code>, sisanya <code>a − c</code>, dan jawabannya sudah ada di tabel. Coba semua koin, ambil yang terbaik. Dengan koin 1, 3, 4 dan jumlah 6, greedy (Modul 5) memberi 4 + 1 + 1. DP menemukan 3 + 3.
        </p>,
        <p>
          <code>dp[a]</code> = the fewest coins for amount <code>a</code>. The last coin used must be one of the coins available. If the last coin is <code>c</code>, what remains is <code>a − c</code>, and its answer is already in the table. Try every coin, take the best. With coins 1, 3, 4 and amount 6, greedy (Module 5) gave 4 + 1 + 1. DP finds 3 + 3.
        </p>,
      )}
      <Code caption="Coin change">{`
function fewestCoins(coins, amount) {
  const dp = [0, ...Array(amount).fill(Infinity)];   // Infinity = not possible yet
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);  // c as the last coin
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}`}</Code>

      <h2>{t("LCS: bagian bersama terpanjang", "LCS: the longest common subsequence")}</h2>
      {t(
        <p>
          <code>dp[i][j]</code> = panjang LCS dari <code>i</code> huruf pertama kata pertama dan <code>j</code> huruf pertama kata kedua. Kalau huruf terakhirnya sama, pakai huruf itu: diagonal + 1. Kalau beda, salah satunya pasti tidak dipakai: ambil yang terbaik dari atas atau kiri. Git diff membandingkan baris, bukan huruf, dengan ide yang sama: baris yang ada di LCS tidak berubah, sisanya ditampilkan sebagai tambah atau hapus.
        </p>,
        <p>
          <code>dp[i][j]</code> = the LCS length of the first <code>i</code> letters of the first word and the first <code>j</code> of the second. If the last letters match, use that letter: diagonal + 1. If not, one of them can't be used: take the best of above or left. Git diff compares lines, not letters, with the same idea: lines in the LCS are unchanged, the rest show up as additions or deletions.
        </p>,
      )}
      <Code caption="LCS">{`
function lcs(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1] + 1                    // same letter: keep it
        : Math.max(dp[i - 1][j], dp[i][j - 1]);   // drop one of the two
    }
  }
  return dp[a.length][b.length];
}

lcs("CAKE", "COKE");   // 3 ("CKE")`}</Code>

      <h2>{t("Knapsack", "Knapsack")}</h2>
      {t(
        <p>
          Anda punya tas berkapasitas W dan barang-barang dengan berat dan nilai masing-masing. Setiap barang hanya boleh diambil sekali. <code>dp[w]</code> = nilai terbesar dengan kapasitas <code>w</code>. Untuk setiap barang, pilihannya dua: tidak diambil (nilai tetap), atau diambil (nilainya ditambah, kapasitas berkurang). Contoh nyata: memilih fitur yang masuk sprint dengan waktu terbatas, atau memilih iklan yang masuk slot.
        </p>,
        <p>
          You have a bag with capacity W and items, each with a weight and a value. Each item can be taken at most once. <code>dp[w]</code> = the best value with capacity <code>w</code>. For each item there are two choices: leave it (value unchanged), or take it (add its value, lose its weight in capacity). Real examples: choosing which features fit a time-boxed sprint, or which ads fill a slot.
        </p>,
      )}
      <Code caption={t("Knapsack 0/1", "0/1 knapsack")}>{`
function knapsack(items, capacity) {          // items: [{ weight, value }]
  const dp = Array(capacity + 1).fill(0);
  for (const { weight, value } of items) {
    for (let w = capacity; w >= weight; w--) {  // backwards, so each item is used once
      dp[w] = Math.max(dp[w], dp[w - weight] + value);
    }
  }
  return dp[capacity];
}`}</Code>

      <Note title={t("Biayanya", "The cost")}>
        {t(
          "Semuanya jumlah kotak × kerja per kotak. Coin change: jumlah × banyak koin. LCS: panjang a × panjang b, jadi diff dua file 10.000 baris adalah 100 juta kotak. Itulah sebabnya git memakai algoritma Myers yang lebih cerdas, yang cepat saat kedua file hampir sama. Knapsack: barang × kapasitas. Kalau kapasitasnya miliaran, tabel ini tidak muat, dan masalahnya menjadi jauh lebih sulit.",
          "It's always cells × work per cell. Coin change: amount × number of coins. LCS: length of a × length of b, so diffing two 10,000-line files is 100 million cells. That's why git uses the smarter Myers algorithm, which is fast when the files are nearly the same. Knapsack: items × capacity. If the capacity is in the billions, the table doesn't fit, and the problem gets much harder.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Coin change: dp[a] dihitung dari…", options: ["dp[a + 1]", "dp[a − c] + 1 untuk setiap koin c", "a / koin terbesar", "dp[0] saja"], answer: 1, explain: "Coba setiap koin sebagai koin terakhir; sisanya sudah ada di tabel." },
            { q: "LCS: huruf a[i-1] dan b[j-1] sama. dp[i][j] = …", options: ["dp[i-1][j-1] + 1", "max(atas, kiri)", "0", "dp[i][j-1]"], answer: 0, explain: "Huruf yang sama dipakai, dan sisanya adalah LCS tanpa kedua huruf itu." },
            { q: "Di knapsack 0/1, kenapa loop w berjalan mundur?", options: ["Supaya lebih cepat", "Supaya setiap barang tidak dipakai dua kali di baris yang sama", "Karena array dimulai dari 0", "Tidak penting"], answer: 1, explain: "Kalau maju, dp[w - weight] mungkin sudah memakai barang yang sama di putaran ini." },
          ],
          [
            { q: "Coin change: dp[a] is worked out from…", options: ["dp[a + 1]", "dp[a − c] + 1 for every coin c", "a / the biggest coin", "dp[0] only"], answer: 1, explain: "Try each coin as the last coin; the rest is already in the table." },
            { q: "LCS: letters a[i-1] and b[j-1] match. dp[i][j] = …", options: ["dp[i-1][j-1] + 1", "max(above, left)", "0", "dp[i][j-1]"], answer: 0, explain: "The matching letter is used, and the rest is the LCS without both letters." },
            { q: "In 0/1 knapsack, why does the w loop run backwards?", options: ["To be faster", "So no item gets used twice in the same pass", "Because arrays start at 0", "It doesn't matter"], answer: 1, explain: "Going forwards, dp[w - weight] may already include the same item from this pass." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Coin change, LCS, dan knapsack: tiga soal DP yang terus muncul, dengan satu pola yang sama.", en: "Coin change, LCS and knapsack: three DP problems that keep coming up, with one shared pattern." },
  minutes: 12,
  level: "lanjut",
  Body,
};
