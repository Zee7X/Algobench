import { BigOFigure } from "@/figures/big-o/BigOFigure";
import { Code, Note } from "@/components/lesson/Code";
import { Quiz } from "@/components/lesson/Quiz";
import { RATES, formatCount, formatTime, secondsOf } from "@/figures/big-o/model";
import { pick, type Lesson } from "@/content/types";
import type { Lang } from "@/lib/i18n";

const at = (id: string, n: number, lang: Lang) => {
  const rate = RATES.find((r) => r.id === id)!;
  return formatTime(secondsOf(rate.steps(n)), lang);
};

function Body({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const million = formatCount(1e6, lang);
  return (
    <>
      <BigOFigure lang={lang} />

      <h2>{t("Yang diukur Big-O", "What Big-O measures")}</h2>
      {t(
        <p>
          Big-O tidak mengukur detik. Big-O menjawab pertanyaan: <em>kalau datanya bertambah, pekerjaannya bertambah secepat apa?</em> Detik bergantung pada mesin, bahasa, dan beban server. Laju pertumbuhan tidak.
        </p>,
        <p>
          Big-O does not measure seconds. It answers one question: <em>when the data grows, how fast does the work grow?</em> Seconds depend on the machine, the language and the server load. The growth rate does not.
        </p>,
      )}
      {t(
        <p>
          Coba geser n pada figure. Untuk 100 data, kelima tiang masih di bawah garis 1 detik, jadi algoritma mana pun terasa cepat. Untuk 1 juta data, O(n²) butuh sekitar <strong>{at("n2", 1e6, lang)}</strong>, sementara O(n log n) selesai dalam <strong>{at("nlog", 1e6, lang)}</strong>. Itulah kenapa kode yang lolos di laptop dengan data contoh bisa mati di produksi.
        </p>,
        <p>
          Move n in the figure. For 100 items all five pillars stay under the 1-second line, so any algorithm feels fast. For 1 million items, O(n²) needs about <strong>{at("n2", 1e6, lang)}</strong>, while O(n log n) finishes in <strong>{at("nlog", 1e6, lang)}</strong>. That is why code that passes on a laptop with sample data can fall over in production.
        </p>,
      )}

      <h2>{t("Lima laju yang paling sering ditemui", "The five rates you meet most")}</h2>
      <Code caption={t("O(1): langkahnya tetap, berapa pun n", "O(1): the same number of steps for any n")}>{`
function first(list) {
  return list[0];
}`}</Code>
      <Code caption={t("O(log n): setiap langkah membuang separuh data", "O(log n): every step throws away half the data")}>{`
function findSorted(list, target) {
  let lo = 0, hi = list.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (list[mid] === target) return mid;
    if (list[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`}</Code>
      <Code caption={t("O(n): menyentuh setiap elemen sekali", "O(n): touches every element once")}>{`
function total(list) {
  let sum = 0;
  for (const x of list) sum += x;
  return sum;
}`}</Code>
      <Code caption={t("O(n log n): sorting yang baik", "O(n log n): a good sort")}>{`
const sorted = [...list].sort((a, b) => a - b);`}</Code>
      <Code caption={t("O(n²): loop di dalam loop atas data yang sama", "O(n²): a loop inside a loop over the same data")}>{`
function hasDuplicate(list) {
  for (let i = 0; i < list.length; i++)
    for (let j = i + 1; j < list.length; j++)
      if (list[i] === list[j]) return true;
  return false;
}`}</Code>

      <h2>{t("Aturan membaca Big-O", "Rules for reading Big-O")}</h2>
      {t(
        <ul>
          <li>
            <strong>Buang konstanta.</strong> 3n dan n sama-sama O(n). Konstanta penting di praktik, tapi tidak mengubah bentuk kurvanya.
          </li>
          <li>
            <strong>Ambil suku terbesar.</strong> n² + n menjadi O(n²), karena untuk n besar suku n tidak berarti apa-apa.
          </li>
          <li>
            <strong>Loop bersarang dikalikan, loop berurutan dijumlahkan.</strong> Dua loop terpisah atas n data tetap O(n); satu loop di dalam loop lain menjadi O(n²).
          </li>
          <li>
            <strong>Input yang berbeda punya huruf berbeda.</strong> Loop atas pengguna di dalam loop atas pesanan adalah O(u × p), bukan O(n²).
          </li>
        </ul>,
        <ul>
          <li>
            <strong>Drop constants.</strong> 3n and n are both O(n). Constants matter in practice, but they don't change the shape of the curve.
          </li>
          <li>
            <strong>Keep the biggest term.</strong> n² + n becomes O(n²), because for large n the n term means nothing.
          </li>
          <li>
            <strong>Nested loops multiply, loops in sequence add.</strong> Two separate loops over n items are still O(n); a loop inside another loop is O(n²).
          </li>
          <li>
            <strong>Different inputs get different letters.</strong> A loop over users inside a loop over orders is O(u × o), not O(n²).
          </li>
        </ul>,
      )}

      <Note title={t("Di era AI", "In the age of AI")}>
        {t(
          <>
            Kode buatan AI sering ditulis untuk contoh kecil. Saat me-review, cari loop di dalam loop, pemanggilan <code>includes</code>, <code>indexOf</code>, atau <code>find</code> di dalam loop, dan query database di dalam loop. Semuanya diam-diam mengalikan pekerjaan dengan n.
          </>,
          <>
            AI-written code is often written for small examples. When you review it, look for loops inside loops, calls to <code>includes</code>, <code>indexOf</code> or <code>find</code> inside a loop, and database queries inside a loop. Each one quietly multiplies the work by n.
          </>,
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Sebuah fungsi memiliki dua loop terpisah (tidak bersarang), masing-masing atas n data. Berapa kompleksitasnya?", options: ["O(1)", "O(n)", "O(2n²)", "O(n²)"], answer: 1, explain: "n + n = 2n, dan konstanta dibuang, jadi O(n). Loop baru dikalikan kalau bersarang." },
            { q: `Mana yang paling lambat untuk n = ${million}?`, options: ["O(n log n)", "O(n)", "O(n²)", "O(log n)"], answer: 2, explain: `O(n²) butuh sekitar ${at("n2", 1e6, lang)} pada mesin 100 juta langkah per detik, sedangkan O(n log n) sekitar ${at("nlog", 1e6, lang)}.` },
            { q: `Binary search pada ${million} data terurut butuh kira-kira berapa langkah perbandingan?`, options: ["Sekitar 20", "Sekitar 1.000", "Sekitar 500.000", "Sekitar 1.000.000"], answer: 0, explain: "log₂(1.000.000) ≈ 20. Setiap langkah membuang separuh data." },
            { q: "Kode memanggil daftar.includes(x) di dalam loop for atas daftar yang sama. Berapa kompleksitasnya?", options: ["O(n)", "O(log n)", "O(n²)", "O(1)"], answer: 2, explain: "includes menelusuri daftar satu per satu (O(n)), dan dipanggil n kali di dalam loop, jadi O(n²). Pakai Set agar pengecekan menjadi O(1)." },
          ],
          [
            { q: "A function has two separate (not nested) loops, each over n items. What is its complexity?", options: ["O(1)", "O(n)", "O(2n²)", "O(n²)"], answer: 1, explain: "n + n = 2n, and constants are dropped, so O(n). Loops only multiply when they are nested." },
            { q: `Which is slowest for n = ${million}?`, options: ["O(n log n)", "O(n)", "O(n²)", "O(log n)"], answer: 2, explain: `O(n²) needs about ${at("n2", 1e6, lang)} on a machine doing 100 million steps per second, while O(n log n) takes about ${at("nlog", 1e6, lang)}.` },
            { q: `Roughly how many comparisons does binary search need on ${million} sorted items?`, options: ["About 20", "About 1,000", "About 500,000", "About 1,000,000"], answer: 0, explain: "log₂(1,000,000) ≈ 20. Every step throws away half the data." },
            { q: "Code calls list.includes(x) inside a for loop over the same list. What is its complexity?", options: ["O(n)", "O(log n)", "O(n²)", "O(1)"], answer: 2, explain: "includes walks the list one item at a time (O(n)) and runs n times inside the loop, so O(n²). Use a Set to make each check O(1)." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Seberapa cepat pekerjaan bertambah ketika data bertambah, dan kenapa itu lebih penting daripada detik.", en: "How fast the work grows when the data grows, and why that matters more than seconds." },
  minutes: 10,
  level: "dasar",
  Body,
};
