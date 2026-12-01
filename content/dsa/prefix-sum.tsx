import { PrefixFigure } from "@/figures/m5/Figures";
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
          <p>Prefix sum menyimpan total berjalan: P[i] adalah jumlah i angka pertama. Membangunnya butuh satu kali lewat. Setelah itu, jumlah rentang mana pun dihitung dengan satu pengurangan, P[akhir + 1] − P[awal], berapa pun panjang rentangnya.</p>,
          <p>A prefix sum stores running totals: P[i] is the sum of the first i numbers. Building it takes one pass. After that, the sum of any range is one subtraction, P[end + 1] − P[start], however long the range is.</p>,
        )}
      </Gist>

      <PrefixFigure lang={lang} />

      <h2>{t("Seperti odometer mobil", "Like a car's odometer")}</h2>
      {t(
        <p>
          Odometer mencatat total kilometer sejak mobil baru. Ingin tahu jarak dari Bandung ke Cirebon? Anda tidak perlu menjumlah setiap ruas jalan. Cukup kurangi angka odometer saat tiba di Cirebon dengan angka saat berangkat dari Bandung. Prefix sum adalah odometer untuk array.
        </p>,
        <p>
          An odometer records total distance since the car was new. Want the distance from one town to the next? You don't add up every stretch of road. Just subtract the reading when you left from the reading when you arrived. A prefix sum is an odometer for an array.
        </p>,
      )}
      <Code caption={t("Bangun sekali, jawab berkali-kali", "Build once, answer many times")}>{`
function buildPrefix(a) {
  const P = [0];                         // P[0] = sum of no numbers
  for (const x of a) P.push(P[P.length - 1] + x);
  return P;                              // P has a.length + 1 entries
}

// sum of a[from..to], both ends included
const rangeSum = (P, from, to) => P[to + 1] - P[from];

const P = buildPrefix([3, 1, 4, 1, 5, 9, 2]);
rangeSum(P, 2, 5);   // 4 + 1 + 5 + 9 = 19`}</Code>

      <h2>{t("Kapan ini menguntungkan", "When it pays off")}</h2>
      {t(
        <p>
          Kalau Anda hanya butuh satu jumlah rentang, langsung saja menjumlahkan. Prefix sum menguntungkan saat ada <strong>banyak pertanyaan</strong> pada data yang <strong>tidak berubah</strong>. Dengan n data dan q pertanyaan, menjumlah langsung bisa butuh n × q langkah. Dengan prefix sum: n untuk membangun, lalu 1 per pertanyaan, total n + q.
        </p>,
        <p>
          If you only need one range sum, just add it up. Prefix sums pay off when there are <strong>many questions</strong> about data that <strong>doesn't change</strong>. With n values and q questions, adding directly can cost n × q steps. With a prefix sum: n to build, then 1 per question, n + q in total.
        </p>,
      )}

      <h2>{t("Di mana Anda menemuinya", "Where you meet it")}</h2>
      {t(
        <ul>
          <li>Dashboard penjualan: "total pendapatan 1 sampai 15 Maret" dari tabel total kumulatif harian.</li>
          <li>Pengolahan gambar: <em>summed-area table</em>, prefix sum dua dimensi, untuk menghitung rata-rata kotak mana pun dalam satu langkah (dipakai untuk blur cepat).</li>
          <li>Menghitung subarray yang jumlahnya k: simpan setiap prefix di hash map, lalu cek apakah P − k pernah muncul.</li>
        </ul>,
        <ul>
          <li>Sales dashboards: "total revenue from 1 to 15 March" from a table of daily running totals.</li>
          <li>Image processing: a <em>summed-area table</em>, a two-dimensional prefix sum, gives the average of any rectangle in one step (used for fast blurs).</li>
          <li>Counting subarrays that sum to k: keep every prefix in a hash map and check whether P − k has appeared before.</li>
        </ul>,
      )}

      <Note title={t("Jebakan yang umum", "A common trap")}>
        {t(
          "Off-by-one. P punya n + 1 isi, dan P[i] adalah jumlah sebelum posisi i, bukan sampai posisi i. Jumlah dari a[2] sampai a[5] adalah P[6] − P[2], bukan P[5] − P[2]. Tulis satu contoh kecil di kertas sebelum menulis kodenya. Kalau datanya sering berubah, prefix sum harus dibangun ulang; untuk kasus itu ada Fenwick tree.",
          "Off-by-one. P has n + 1 entries, and P[i] is the sum before position i, not up to it. The sum from a[2] to a[5] is P[6] − P[2], not P[5] − P[2]. Work through a small example on paper before writing the code. If the data changes often, the prefix sum has to be rebuilt; a Fenwick tree handles that case.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "P = [0, 3, 4, 8, 9, 14]. Berapa jumlah a[1] sampai a[3]?", options: ["P[3] − P[1] = 5", "P[4] − P[1] = 6", "P[4] − P[0] = 9", "P[3] = 8"], answer: 1, explain: "Jumlah a[from..to] = P[to + 1] − P[from] = P[4] − P[1] = 9 − 3 = 6." },
            { q: "Kapan prefix sum paling menguntungkan?", options: ["Satu pertanyaan saja", "Banyak pertanyaan rentang pada data yang tidak berubah", "Data yang berubah setiap detik", "Data teks"], answer: 1, explain: "Biaya membangun dibayar sekali, lalu setiap pertanyaan hanya satu pengurangan." },
            { q: "Kenapa P dimulai dengan 0?", options: ["Supaya array lebih panjang", "Supaya rentang yang mulai dari posisi 0 juga cukup satu pengurangan", "Karena JavaScript mewajibkannya", "Tidak ada alasan"], answer: 1, explain: "Jumlah a[0..to] = P[to + 1] − P[0]. Tanpa P[0] = 0, kasus ini harus ditangani terpisah." },
          ],
          [
            { q: "P = [0, 3, 4, 8, 9, 14]. What is the sum of a[1] to a[3]?", options: ["P[3] − P[1] = 5", "P[4] − P[1] = 6", "P[4] − P[0] = 9", "P[3] = 8"], answer: 1, explain: "The sum of a[from..to] = P[to + 1] − P[from] = P[4] − P[1] = 9 − 3 = 6." },
            { q: "When does a prefix sum pay off most?", options: ["A single question", "Many range questions on data that doesn't change", "Data that changes every second", "Text data"], answer: 1, explain: "The build cost is paid once, then every question is a single subtraction." },
            { q: "Why does P start with 0?", options: ["To make the array longer", "So ranges starting at position 0 are one subtraction too", "JavaScript requires it", "No reason"], answer: 1, explain: "The sum of a[0..to] = P[to + 1] − P[0]. Without P[0] = 0 that case needs special handling." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Total berjalan yang membuat jumlah rentang mana pun cukup satu pengurangan.", en: "Running totals that turn any range sum into one subtraction." },
  minutes: 8,
  level: "menengah",
  Body,
};
