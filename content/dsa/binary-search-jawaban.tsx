import { AnswerSearchFigure } from "@/figures/m4/Figures";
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
          <p>Binary search tidak hanya untuk mencari angka di daftar terurut. Kalau Anda bisa bertanya "apakah X cukup?" dan jawabannya berubah dari "tidak" menjadi "ya" hanya sekali, Anda bisa menebak X dengan membagi dua rentang jawaban berulang kali.</p>,
          <p>Binary search is not only for finding a number in a sorted list. If you can ask "is X enough?" and the answer flips from "no" to "yes" exactly once, you can find X by halving the range of answers again and again.</p>,
        )}
      </Gist>

      <AnswerSearchFigure lang={lang} />

      <h2>{t("Masalahnya", "The problem")}</h2>
      {t(
        <p>
          Ada paket dengan berat <code>3, 2, 2, 4, 1, 4</code> yang harus dikirim sesuai urutan, dalam paling lama 3 hari. Truk berangkat sekali sehari. Berapa kapasitas truk terkecil yang cukup? Kita tidak punya daftar untuk dicari. Yang kita punya adalah sebuah pertanyaan: "dengan kapasitas X, berapa hari yang dibutuhkan?"
        </p>,
        <p>
          Packages weighing <code>3, 2, 2, 4, 1, 4</code> must be shipped in order, within 3 days at most. The truck leaves once a day. What is the smallest capacity that works? There is no list to search. What we have is a question: "with capacity X, how many days does it take?"
        </p>,
      )}

      <h2>{t("Kenapa binary search bisa dipakai", "Why binary search works here")}</h2>
      {t(
        <>
          <p>Kuncinya adalah sifat yang berurutan, sering disebut <strong>monoton</strong>:</p>
          <ul>
            <li>Kapasitas yang lebih besar tidak pernah butuh hari lebih banyak.</li>
            <li>Jadi kalau 6 cukup, 7, 8, dan seterusnya pasti cukup.</li>
            <li>Kalau 5 tidak cukup, 4 juga pasti tidak cukup.</li>
          </ul>
          <p>
            Bayangkan semua kapasitas berjajar: <em>tidak, tidak, tidak, ya, ya, ya…</em> Kita mencari "ya" yang pertama. Itu sama persis dengan binary search biasa: lihat yang tengah, lalu buang separuh yang pasti salah.
          </p>
        </>,
        <>
          <p>The key is an ordered property, often called <strong>monotonic</strong>:</p>
          <ul>
            <li>A bigger capacity never needs more days.</li>
            <li>So if 6 works, 7, 8 and so on must work too.</li>
            <li>If 5 doesn't work, 4 can't work either.</li>
          </ul>
          <p>
            Picture all the capacities in a row: <em>no, no, no, yes, yes, yes…</em> We want the first "yes". That is exactly ordinary binary search: look at the middle, then drop the half that must be wrong.
          </p>
        </>,
      )}
      <Code caption={t("Cari kapasitas terkecil yang cukup", "Find the smallest capacity that works")}>{`
function daysNeeded(weights, cap) {
  let days = 1, load = 0;
  for (const w of weights) {
    if (load + w > cap) { days++; load = 0; }   // truck is full: next day
    load += w;
  }
  return days;
}

function smallestCapacity(weights, maxDays) {
  let lo = Math.max(...weights);                 // must fit the heaviest package
  let hi = weights.reduce((a, b) => a + b, 0);   // everything in one day
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (daysNeeded(weights, mid) <= maxDays) hi = mid;  // works: maybe smaller works too
    else lo = mid + 1;                                  // too slow: need bigger
  }
  return lo;
}`}</Code>

      <h2>{t("Berapa cepatnya", "How fast it is")}</h2>
      {t(
        <p>
          Kalau rentang jawabannya R dan satu pengecekan butuh n langkah, mencoba satu per satu memakan R × n. Dengan binary search hanya log₂(R) × n. Untuk rentang sejuta kapasitas, itu sekitar 20 kali pengecekan, bukan sejuta.
        </p>,
        <p>
          If the range of answers is R and one check takes n steps, trying them one by one costs R × n. With binary search it is only log₂(R) × n. For a range of a million capacities, that is about 20 checks, not a million.
        </p>,
      )}

      <h2>{t("Di mana pola ini muncul", "Where this pattern shows up")}</h2>
      {t(
        <ul>
          <li>Ukuran batch terbesar yang masih muat di memori.</li>
          <li>Jumlah server paling sedikit agar antrean selesai dalam waktu tertentu.</li>
          <li><code>git bisect</code>: commit pertama yang membuat tes gagal. Sebelumnya semua lulus, sesudahnya semua gagal.</li>
          <li>Kualitas kompresi gambar tertinggi yang ukurannya masih di bawah batas.</li>
        </ul>,
        <ul>
          <li>The biggest batch size that still fits in memory.</li>
          <li>The fewest servers needed to clear a queue within a time limit.</li>
          <li><code>git bisect</code>: the first commit that breaks a test. Everything before passes, everything after fails.</li>
          <li>The highest image quality whose file size is still under a limit.</li>
        </ul>,
      )}

      <Note title={t("Syaratnya", "The condition")}>
        {t(
          "Cara ini hanya benar kalau jawabannya berpindah dari 'tidak' ke 'ya' sekali saja. Kalau polanya naik-turun (cukup, tidak cukup, cukup lagi), binary search bisa melewatkan jawaban terbaik tanpa memberi peringatan.",
          "This only works if the answer flips from 'no' to 'yes' once. If it goes up and down (works, doesn't, works again), binary search can skip the best answer without any warning.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Apa syarat utama agar binary search pada jawaban bisa dipakai?", options: ["Data harus array", "Jawaban 'cukup/tidak cukup' berubah hanya sekali saat X membesar", "Angkanya harus genap", "Harus memakai rekursi"], answer: 1, explain: "Sifat monoton itulah yang membuat kita boleh membuang separuh rentang setiap kali." },
            { q: "Kapasitas 6 cukup untuk 3 hari. Apa yang pasti benar?", options: ["Kapasitas 5 juga cukup", "Kapasitas 8 juga cukup", "Kapasitas 6 adalah jawaban terkecil", "Tidak ada yang pasti"], answer: 1, explain: "Truk yang lebih besar tidak pernah butuh hari lebih banyak. Tapi mungkin 5 juga cukup, jadi kita masih harus memeriksa yang lebih kecil." },
            { q: "Rentang jawaban 1 sampai 1.000.000. Kira-kira berapa kali pengecekan dengan binary search?", options: ["20", "1.000", "500.000", "1.000.000"], answer: 0, explain: "log₂(1.000.000) ≈ 20." },
          ],
          [
            { q: "What is the main condition for binary search on the answer?", options: ["The data must be an array", "The 'enough / not enough' answer flips only once as X grows", "The numbers must be even", "It must use recursion"], answer: 1, explain: "That monotonic property is what lets us drop half the range every time." },
            { q: "Capacity 6 works for 3 days. What is certainly true?", options: ["Capacity 5 also works", "Capacity 8 also works", "6 is the smallest answer", "Nothing is certain"], answer: 1, explain: "A bigger truck never needs more days. But 5 might work too, so smaller values still need checking." },
            { q: "The answers range from 1 to 1,000,000. Roughly how many checks does binary search need?", options: ["20", "1,000", "500,000", "1,000,000"], answer: 0, explain: "log₂(1,000,000) ≈ 20." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Menebak jawaban dengan membagi dua rentangnya, selama pertanyaan 'cukup?' hanya berubah sekali.", en: "Finding an answer by halving its range, as long as the 'is it enough?' question flips only once." },
  minutes: 9,
  level: "menengah",
  Body,
};
