import { WindowFigure } from "@/figures/m5/Figures";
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
          <p>Sliding window melihat potongan data yang berurutan (sebuah "jendela") dan menggesernya maju. Saat bergeser, hanya dua ujungnya yang berubah: satu elemen masuk, satu keluar. Jadi Anda memperbarui hasil, bukan menghitung ulang dari nol.</p>,
          <p>A sliding window looks at a run of consecutive data (a "window") and moves it forward. As it moves, only its two ends change: one element comes in, one goes out. So you update the result instead of working it out from scratch.</p>,
        )}
      </Gist>

      <WindowFigure lang={lang} />

      <h2>{t("Seperti jendela kereta", "Like a train window")}</h2>
      {t(
        <p>
          Dari jendela kereta Anda melihat empat tiang listrik sekaligus. Saat kereta maju, satu tiang baru muncul di depan dan satu hilang di belakang. Anda tidak perlu menghitung ulang keempatnya untuk tahu apa yang terlihat. Cukup catat yang masuk dan yang keluar.
        </p>,
        <p>
          From a train window you can see four electricity poles at once. As the train moves, a new pole appears ahead and one disappears behind. You don't need to recount all four to know what's in view. Just note what came in and what went out.
        </p>,
      )}

      <h2>{t("Jendela dengan ukuran tetap", "A fixed-size window")}</h2>
      {t(
        <p>
          Contoh di figure: jumlah 4 angka berurutan yang terbesar. Menjumlahkan ulang setiap jendela butuh k penjumlahan per posisi, total sekitar n × k. Dengan menggeser, setiap posisi hanya butuh satu tambah dan satu kurang, total sekitar 2n. Untuk k = 1.000 dan sejuta data, itu 2 juta langkah, bukan satu miliar.
        </p>,
        <p>
          The figure's example: the largest sum of 4 numbers in a row. Re-adding every window costs k additions per position, about n × k in total. Sliding costs one add and one subtract per position, about 2n in total. With k = 1,000 and a million values, that is 2 million steps, not a billion.
        </p>,
      )}
      <Code caption={t("Jumlah terbesar dari k angka berurutan", "Largest sum of k numbers in a row")}>{`
function maxWindowSum(a, k) {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += a[i];      // first window
  let best = sum;
  for (let i = k; i < a.length; i++) {
    sum += a[i] - a[i - k];                     // one in, one out
    best = Math.max(best, sum);
  }
  return best;
}`}</Code>

      <h2>{t("Jendela yang melebar dan menyempit", "A window that grows and shrinks")}</h2>
      {t(
        <>
          <p>
            Versi yang lebih sering dipakai: ukuran jendela tidak tetap. Ujung kanan terus maju untuk menambah elemen; ujung kiri maju kalau jendela melanggar aturan. Contoh: "substring terpanjang tanpa huruf berulang".
          </p>
          <p>Kedua ujung hanya bergerak maju, masing-masing paling banyak n kali, jadi totalnya tetap O(n).</p>
        </>,
        <>
          <p>
            The more common version: the window size isn't fixed. The right end keeps moving to take in elements; the left end moves when the window breaks a rule. Example: "the longest substring with no repeated letter".
          </p>
          <p>Both ends only move forward, each at most n times, so the total is still O(n).</p>
        </>,
      )}
      <Code caption={t("Substring terpanjang tanpa huruf berulang", "Longest substring with no repeated letter")}>{`
function longestUnique(s) {
  const seen = new Set();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    while (seen.has(s[right])) seen.delete(s[left++]);   // shrink until valid
    seen.add(s[right]);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`}</Code>

      <Note title={t("Di sistem sungguhan", "In real systems")}>
        {t(
          "Rate limiter memakai jendela geser: 'paling banyak 100 request per 60 detik terakhir'. Grafik monitoring menampilkan rata-rata 5 menit terakhir. Keduanya memperbarui angka saat data masuk dan keluar jendela, bukan menghitung ulang semuanya.",
          "Rate limiters use a sliding window: 'at most 100 requests in the last 60 seconds'. Monitoring charts show the average of the last 5 minutes. Both update a number as data enters and leaves the window, rather than recounting everything.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Jendela berukuran k bergeser satu posisi. Berapa elemen yang berubah?", options: ["k", "2: satu masuk, satu keluar", "Semua elemen", "Tidak ada"], answer: 1, explain: "Elemen di tengah jendela tetap sama; hanya ujungnya yang berganti." },
            { q: "Pada jendela yang melebar dan menyempit, kenapa totalnya tetap O(n)?", options: ["Karena memakai hash set", "Kedua ujung hanya bergerak maju, masing-masing paling banyak n kali", "Karena loop while tidak dihitung", "Tidak benar, totalnya O(n²)"], answer: 1, explain: "Loop while di dalam terlihat bersarang, tapi left tidak pernah mundur. Totalnya paling banyak n pergeseran." },
            { q: "Fitur mana yang paling cocok memakai sliding window?", options: ["Mengurutkan daftar nama", "Membatasi 100 request per menit terakhir", "Mencari kata di kamus", "Menyimpan profil pengguna"], answer: 1, explain: "Rate limiter mengamati jendela waktu yang terus bergeser." },
          ],
          [
            { q: "A window of size k slides one position. How many elements change?", options: ["k", "2: one in, one out", "All of them", "None"], answer: 1, explain: "The elements in the middle stay the same; only the ends change." },
            { q: "With a window that grows and shrinks, why is the total still O(n)?", options: ["Because it uses a hash set", "Both ends only move forward, each at most n times", "Because the while loop doesn't count", "It isn't, it's O(n²)"], answer: 1, explain: "The inner while loop looks nested, but left never goes back. In total it moves at most n times." },
            { q: "Which feature fits a sliding window best?", options: ["Sorting a list of names", "Limiting to 100 requests in the last minute", "Looking up a word in a dictionary", "Storing a user profile"], answer: 1, explain: "A rate limiter watches a time window that keeps moving." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Menggeser potongan data dan memperbarui hasil dari dua ujungnya saja.", en: "Moving a run of data forward and updating the result from its two ends only." },
  minutes: 9,
  level: "menengah",
  Body,
};
