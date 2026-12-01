import { TopKFigure } from "@/figures/m7/Figures";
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
          <p>Untuk mencari K terbesar dari n data, Anda tidak perlu mengurutkan semuanya. Simpan min-heap berisi K angka. Puncaknya adalah "batas masuk": angka baru yang lebih kecil langsung diabaikan, yang lebih besar menggantikan puncak. Biayanya O(n log K) dan memorinya hanya K. Heap yang sama juga bisa mengurutkan seluruh array: heap sort.</p>,
          <p>To find the K largest of n items, you don't need to sort them all. Keep a min-heap of K numbers. Its top is the "entry bar": a new number below it is skipped straight away, a bigger one replaces the top. That costs O(n log K) with only K in memory. The same heap can also sort a whole array: heap sort.</p>,
        )}
      </Gist>

      <TopKFigure lang={lang} />

      <h2>{t("Kenapa min-heap untuk mencari yang terbesar", "Why a min-heap to find the largest")}</h2>
      {t(
        <p>
          Kedengarannya terbalik, tapi masuk akal. Bayangkan papan peringkat 10 besar. Yang perlu Anda bandingkan dengan skor baru adalah peringkat ke-10, yaitu yang paling lemah di antara 10 besar. Kalau skor baru tidak mengalahkannya, skor itu tidak masuk. Min-heap menaruh yang paling lemah itu di puncak, siap dibandingkan dalam satu langkah.
        </p>,
        <p>
          It sounds backwards, but it makes sense. Picture a top-10 leaderboard. What you compare a new score against is 10th place, the weakest of the top 10. If the new score doesn't beat it, it's out. A min-heap keeps that weakest one on top, ready to compare in one step.
        </p>,
      )}
      <Code caption={t("K terbesar dengan min-heap", "The K largest with a min-heap")}>{`
// MinHeap from the previous topic
function topK(stream, k) {
  const heap = new MinHeap();
  for (const x of stream) {
    if (heap.a.length < k) heap.push(x);
    else if (x > heap.peek()) {     // beats the weakest of the top k
      heap.pop();
      heap.push(x);
    }                               // otherwise: one comparison, then skip
  }
  return heap.a.sort((a, b) => b - a);
}`}</Code>

      <h2>{t("Dibanding mengurutkan semuanya", "Compared with sorting everything")}</h2>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>{t("Cara", "Approach")}</th>
              <th>{t("Waktu", "Time")}</th>
              <th>{t("Memori", "Memory")}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{t("Urutkan semua, ambil K pertama", "Sort everything, take the first K")}</td>
              <td>O(n log n)</td>
              <td>O(n)</td>
            </tr>
            <tr>
              <td>{t("Min-heap berisi K", "Min-heap of K")}</td>
              <td>O(n log K)</td>
              <td>O(K)</td>
            </tr>
          </tbody>
        </table>
      </div>
      {t(
        <p>
          Waktunya mirip kalau K besar. Bedanya yang paling terasa adalah memori: heap tidak perlu menyimpan seluruh data. Itu sebabnya cara ini cocok untuk aliran data yang tidak pernah berhenti, seperti log request, di mana Anda tidak bisa "mengurutkan semuanya" karena datanya terus datang.
        </p>,
        <p>
          The time is similar when K is large. The difference you really feel is memory: the heap never holds all the data. That's why this suits streams that never stop, like request logs, where you can't "sort everything" because the data keeps coming.
        </p>,
      )}

      <h2>{t("Heap sort", "Heap sort")}</h2>
      {t(
        <p>
          Ubah seluruh array menjadi max-heap (bisa dilakukan di tempat dalam O(n)), lalu berulang kali tukar puncak dengan elemen terakhir dan perkecil heap satu. Yang terbesar berkumpul di belakang dalam urutan. Hasilnya O(n log n) di kasus terburuk dan tanpa memori tambahan, tapi tidak stabil dan dalam praktik lebih lambat dari quick sort karena sering melompat-lompat di memori. Ia dipakai sebagai cadangan di introsort, saat quick sort mulai memburuk.
        </p>,
        <p>
          Turn the whole array into a max-heap (doable in place in O(n)), then repeatedly swap the top with the last element and shrink the heap by one. The largest pile up at the back in order. That's O(n log n) in the worst case with no extra memory, but it isn't stable, and in practice it's slower than quick sort because it jumps around in memory. It's used as the fallback in introsort when quick sort starts going badly.
        </p>,
      )}

      <Note title={t("Di sistem sungguhan", "In real systems")}>
        {t(
          "'10 produk terlaris', '5 endpoint paling lambat', 'lagu paling sering diputar minggu ini'. Di database, ORDER BY … LIMIT 10 sering dijalankan dengan cara yang sama: PostgreSQL memakai top-N heapsort sehingga tidak perlu mengurutkan seluruh hasil.",
          "'Top 10 best-selling products', 'the 5 slowest endpoints', 'most played songs this week'. In databases, ORDER BY … LIMIT 10 often runs the same way: PostgreSQL uses a top-N heapsort so it never sorts the whole result.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Untuk mencari 10 angka terbesar, heap jenis apa yang disimpan?", options: ["Max-heap berisi semua data", "Min-heap berisi 10 angka", "Max-heap berisi 10 angka", "Hash map"], answer: 1, explain: "Puncak min-heap adalah yang terlemah di antara 10 besar, yaitu batas yang harus dikalahkan angka baru." },
            { q: "Data 1 miliar baris, K = 100. Berapa memori yang dibutuhkan heap?", options: ["1 miliar angka", "100 angka", "log(1 miliar)", "1 angka"], answer: 1, explain: "Heap tidak pernah menyimpan lebih dari K angka." },
            { q: "Apa kekurangan heap sort dibanding merge sort?", options: ["Lebih lambat secara Big-O", "Tidak stabil", "Butuh memori O(n)", "Tidak bisa untuk angka negatif"], answer: 1, explain: "Keduanya O(n log n). Heap sort hemat memori, tapi menukar elemen dari jauh sehingga tidak stabil." },
          ],
          [
            { q: "To find the 10 largest numbers, which heap do you keep?", options: ["A max-heap of all the data", "A min-heap of 10 numbers", "A max-heap of 10 numbers", "A hash map"], answer: 1, explain: "The min-heap's top is the weakest of the top 10, the bar a new number has to beat." },
            { q: "A billion rows, K = 100. How much memory does the heap need?", options: ["A billion numbers", "100 numbers", "log(a billion)", "1 number"], answer: 1, explain: "The heap never holds more than K numbers." },
            { q: "What is heap sort's drawback compared with merge sort?", options: ["Slower in Big-O", "It isn't stable", "It needs O(n) memory", "It can't handle negative numbers"], answer: 1, explain: "Both are O(n log n). Heap sort saves memory, but swaps elements from far away, so it isn't stable." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "K terbesar dari aliran data tanpa menyimpan semuanya, dan heap sort.", en: "The K largest of a stream without storing it all, and heap sort." },
  minutes: 9,
  level: "menengah",
  Body,
};
