import { GreedyFigure } from "@/figures/m5/Figures";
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
          <p>Algoritma greedy mengambil pilihan yang paling bagus saat ini, lalu tidak pernah mengubahnya. Cepat dan sederhana. Tapi ia hanya benar untuk masalah tertentu, dan untuk masalah lain hasilnya terlihat masuk akal padahal salah.</p>,
          <p>A greedy algorithm takes the best-looking choice right now and never changes it. It is fast and simple. But it is only correct for certain problems, and for others it gives an answer that looks reasonable and is wrong.</p>,
        )}
      </Gist>

      <GreedyFigure lang={lang} />

      <h2>{t("Kasir yang memberi kembalian", "A cashier giving change")}</h2>
      {t(
        <p>
          Kasir memberi kembalian Rp1.800. Tanpa berpikir panjang ia mengambil Rp1.000, lalu Rp500, lalu Rp200, lalu Rp100. Empat koin, dan itu memang paling sedikit. Untuk pecahan rupiah, aturan "ambil yang terbesar dulu" selalu benar.
        </p>,
        <p>
          A cashier gives 1,800 rupiah in change. Without much thought they take 1,000, then 500, then 200, then 100. Four coins, and that really is the fewest. For rupiah denominations, "biggest first" is always right.
        </p>,
      )}
      {t(
        <p>
          Sekarang bayangkan koin bernilai 1, 3, dan 4, dan kembaliannya 6. Greedy mengambil 4, lalu 1, lalu 1: tiga koin. Padahal 3 + 3 hanya dua koin. Pilih contoh kedua di figure. Mengambil 4 terlihat paling bagus di awal, tapi justru menutup jalan ke jawaban terbaik.
        </p>,
        <p>
          Now picture coins worth 1, 3 and 4, and change of 6. Greedy takes 4, then 1, then 1: three coins. But 3 + 3 is only two. Choose the second example in the figure. Taking 4 looks best at the start, but it shuts the door on the best answer.
        </p>,
      )}
      <Code caption={t("Kembalian greedy", "Greedy change")}>{`
function greedyChange(coins, amount) {
  const sorted = [...coins].sort((a, b) => b - a);   // biggest first
  const taken = [];
  for (const c of sorted) {
    while (amount >= c) { taken.push(c); amount -= c; }
  }
  return taken;
}

greedyChange([100, 200, 500, 1000], 1800);  // [1000, 500, 200, 100]  fewest
greedyChange([1, 3, 4], 6);                 // [4, 1, 1]  but [3, 3] is better`}</Code>

      <h2>{t("Kapan greedy bisa dipercaya", "When greedy can be trusted")}</h2>
      {t(
        <>
          <p>Greedy benar kalau Anda bisa menjelaskan kenapa pilihan terbaik saat ini tidak pernah merugikan langkah berikutnya. Beberapa contoh yang sudah terbukti:</p>
          <ul>
            <li><strong>Jadwal rapat terbanyak di satu ruangan</strong>: selalu pilih rapat yang selesai paling awal.</li>
            <li><strong>Dijkstra</strong> (Modul 8): selalu proses tempat terdekat yang belum dikunjungi.</li>
            <li><strong>Huffman coding</strong>, dasar kompresi ZIP: selalu gabungkan dua simbol yang paling jarang.</li>
          </ul>
          <p>Kalau Anda tidak bisa menjelaskan alasannya, cari contoh kecil yang membuatnya gagal, seperti koin 1, 3, 4 tadi. Kalau ketemu, Anda butuh dynamic programming (Modul 9), yang mencoba semua kemungkinan secara efisien.</p>
        </>,
        <>
          <p>Greedy is correct when you can explain why the best choice now never hurts the steps after it. Some proven examples:</p>
          <ul>
            <li><strong>Most meetings in one room</strong>: always pick the meeting that ends earliest.</li>
            <li><strong>Dijkstra</strong> (Module 8): always process the nearest place not yet visited.</li>
            <li><strong>Huffman coding</strong>, the basis of ZIP compression: always merge the two rarest symbols.</li>
          </ul>
          <p>If you can't explain why, look for a small example that breaks it, like the 1, 3, 4 coins. If you find one, you need dynamic programming (Module 9), which tries every possibility efficiently.</p>
        </>,
      )}

      <Note title={t("Saat membaca kode dari AI", "When reading AI-written code")}>
        {t(
          "Asisten AI sering menulis solusi greedy karena kodenya pendek dan lulus contoh di soal. Tanyakan: 'adakah input kecil yang membuat pilihan terbaik sekarang menjadi salah nanti?' Coba dua atau tiga input buatan sendiri sebelum menerimanya.",
          "AI assistants often write greedy solutions because the code is short and passes the examples in the prompt. Ask: 'is there a small input where the best choice now turns out wrong later?' Try two or three inputs of your own before accepting it.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Apa ciri algoritma greedy?", options: ["Mencoba semua kemungkinan", "Mengambil pilihan terbaik saat ini dan tidak pernah mengubahnya", "Selalu memakai rekursi", "Selalu memberi jawaban optimal"], answer: 1, explain: "Greedy tidak mundur atau membandingkan jalur lain." },
            { q: "Koin 1, 5, 6 dan kembalian 10. Apa hasil greedy, dan apakah optimal?", options: ["6 + 1 + 1 + 1 + 1, tidak optimal (5 + 5 cukup)", "5 + 5, optimal", "6 + 4, optimal", "10, optimal"], answer: 0, explain: "Greedy mengambil 6 dulu, lalu sisa 4 hanya bisa diisi koin 1. Dua koin 5 lebih sedikit." },
            { q: "Greedy gagal untuk suatu masalah. Pendekatan yang biasanya dipakai?", options: ["Greedy dengan urutan terbalik", "Dynamic programming", "Sorting", "Binary search"], answer: 1, explain: "DP mempertimbangkan semua pilihan dan menyimpan hasil antara, sehingga tetap efisien." },
          ],
          [
            { q: "What marks a greedy algorithm?", options: ["It tries every possibility", "It takes the best choice right now and never changes it", "It always uses recursion", "It always gives the optimal answer"], answer: 1, explain: "Greedy never goes back or compares other paths." },
            { q: "Coins 1, 5, 6 and change of 10. What does greedy give, and is it optimal?", options: ["6 + 1 + 1 + 1 + 1, not optimal (5 + 5 works)", "5 + 5, optimal", "6 + 4, optimal", "10, optimal"], answer: 0, explain: "Greedy takes 6 first, and the remaining 4 can only be filled with 1s. Two 5s is fewer." },
            { q: "Greedy fails for a problem. What is the usual approach instead?", options: ["Greedy in reverse order", "Dynamic programming", "Sorting", "Binary search"], answer: 1, explain: "DP considers every choice and stores intermediate results, so it stays efficient." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Ambil yang terbaik sekarang dan jangan menoleh: kapan benar, dan kapan diam-diam salah.", en: "Take the best now and never look back: when it is right, and when it is quietly wrong." },
  minutes: 9,
  level: "menengah",
  Body,
};
