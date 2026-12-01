import { InvariantFigure } from "@/figures/m10/Figures";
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
          <p>Invariant loop adalah satu kalimat tentang variabel Anda yang benar sebelum loop dimulai, tetap benar setelah setiap putaran, dan saat loop berhenti langsung memberi jawabannya. Kalau Anda bisa menuliskan kalimat itu, Anda bisa yakin loop-nya benar tanpa mencoba semua input. Kalau tidak bisa, kemungkinan besar loop-nya punya bug.</p>,
          <p>A loop invariant is one sentence about your variables that is true before the loop starts, stays true after every pass, and gives you the answer once the loop stops. If you can write that sentence, you can be confident the loop is right without trying every input. If you can't, the loop probably has a bug.</p>,
        )}
      </Gist>

      <InvariantFigure lang={lang} />

      <h2>{t("Tiga pertanyaan", "Three questions")}</h2>
      {t(
        <ol>
          <li><strong>Awal</strong>: apakah kalimatnya benar sebelum putaran pertama?</li>
          <li><strong>Setiap putaran</strong>: kalau benar di awal putaran, apakah tetap benar di akhirnya?</li>
          <li><strong>Akhir</strong>: saat loop berhenti, apakah kalimat itu ditambah kondisi berhenti memberi jawaban yang diminta?</li>
        </ol>,
        <ol>
          <li><strong>Start</strong>: is the sentence true before the first pass?</li>
          <li><strong>Every pass</strong>: if it's true at the start of a pass, is it still true at the end?</li>
          <li><strong>End</strong>: when the loop stops, do the sentence and the stopping condition together give the answer you want?</li>
        </ol>,
      )}
      {t(
        <p>Ini sama dengan menaiki tangga: kalau Anda bisa naik ke anak tangga pertama, dan dari anak tangga mana pun bisa naik satu lagi, maka Anda bisa mencapai puncak.</p>,
        <p>It's like climbing a ladder: if you can get onto the first rung, and from any rung you can reach the next, then you can reach the top.</p>,
      )}

      <h2>{t("Contoh: mencari yang terbesar", "Example: finding the largest")}</h2>
      {t(
        <p>
          Invariant: <em>best adalah yang terbesar di antara a[0] sampai a[i − 1]</em>. Pilih "best = 0" di figure. Daftarnya semua negatif, jadi sebelum putaran pertama pun kalimatnya sudah salah: 0 bukan elemen daftar. Loop tetap berjalan tanpa error dan mengembalikan 0. Pertanyaan pertama ("apakah benar di awal?") langsung menemukan bug ini, tanpa perlu menebak input yang membuatnya gagal.
        </p>,
        <p>
          Invariant: <em>best is the largest of a[0] to a[i − 1]</em>. Choose "best = 0" in the figure. The list is all negative, so even before the first pass the sentence is false: 0 isn't in the list. The loop still runs without errors and returns 0. The first question ("is it true at the start?") finds this bug right away, without having to guess an input that breaks it.
        </p>,
      )}
      <Code caption={t("Invariant ditulis sebagai komentar", "The invariant written as a comment")}>{`
function max(a) {
  if (a.length === 0) throw new Error("empty list");
  let best = a[0];
  // invariant: best is the largest of a[0..i-1]
  for (let i = 1; i < a.length; i++) {
    if (a[i] > best) best = a[i];
    // still true: best is the largest of a[0..i]
  }
  // loop ended with i = a.length, so best is the largest of the whole list
  return best;
}`}</Code>

      <h2>{t("Invariant di algoritma yang sudah Anda kenal", "Invariants in algorithms you've seen")}</h2>
      {t(
        <ul>
          <li><strong>Binary search</strong>: kalau target ada, ia selalu berada di antara lo dan hi.</li>
          <li><strong>Insertion sort</strong>: bagian a[0..i − 1] selalu sudah urut.</li>
          <li><strong>Two pointers</strong>: pasangan yang benar tidak pernah berada di luar lo dan hi.</li>
          <li><strong>Dijkstra</strong>: setiap tempat yang sudah selesai punya jarak terpendek yang benar.</li>
        </ul>,
        <ul>
          <li><strong>Binary search</strong>: if the target exists, it's always between lo and hi.</li>
          <li><strong>Insertion sort</strong>: the part a[0..i − 1] is always sorted.</li>
          <li><strong>Two pointers</strong>: the right pair is never outside lo and hi.</li>
          <li><strong>Dijkstra</strong>: every settled place has its true shortest distance.</li>
        </ul>,
      )}

      <Note title={t("Saat membaca kode AI", "When reading AI code")}>
        {t(
          "Minta AI menuliskan invariant setiap loop yang tidak sepele, atau tulis sendiri. Kalau kalimatnya tidak cocok dengan kode (misalnya invariant bilang 'target di antara lo dan hi' tapi kode membuat hi = mid − 1 padahal mid bisa jadi target), Anda menemukan bug sebelum menjalankan satu tes pun.",
          "Ask the AI to write the invariant for every non-trivial loop, or write it yourself. If the sentence doesn't match the code (say the invariant says 'the target is between lo and hi' but the code sets hi = mid − 1 when mid could be the target), you've found a bug before running a single test.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Invariant loop harus benar…", options: ["Hanya di akhir", "Sebelum loop dan setelah setiap putaran", "Hanya di putaran pertama", "Kalau tidak ada error"], answer: 1, explain: "Itulah yang membuatnya bisa dipakai sebagai bukti, seperti menaiki tangga." },
            { q: "Kode max() mulai dengan best = 0. Input mana yang membuatnya salah?", options: ["[3, 9, 2]", "[0, 5]", "[-4, -2, -8]", "[7]"], answer: 2, explain: "Semua negatif: 0 lebih besar dari semuanya, padahal 0 tidak ada di daftar." },
            { q: "Invariant insertion sort?", options: ["Array selalu urut", "a[0..i−1] selalu urut", "Elemen terbesar di depan", "Tidak ada"], answer: 1, explain: "Bagian kiri tumbuh satu elemen per putaran dan selalu urut. Di akhir, bagian kiri adalah seluruh array." },
          ],
          [
            { q: "A loop invariant must be true…", options: ["Only at the end", "Before the loop and after every pass", "Only on the first pass", "Whenever there's no error"], answer: 1, explain: "That's what lets it work as a proof, like climbing a ladder." },
            { q: "max() starts with best = 0. Which input breaks it?", options: ["[3, 9, 2]", "[0, 5]", "[-4, -2, -8]", "[7]"], answer: 2, explain: "All negative: 0 is bigger than all of them, yet 0 isn't in the list." },
            { q: "Insertion sort's invariant?", options: ["The array is always sorted", "a[0..i−1] is always sorted", "The largest element is first", "There isn't one"], answer: 1, explain: "The left part grows by one per pass and is always sorted. At the end, the left part is the whole array." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Satu kalimat yang tetap benar di setiap putaran, dan cara memakainya untuk membuktikan loop benar.", en: "One sentence that stays true on every pass, and how to use it to show a loop is right." },
  minutes: 9,
  level: "menengah",
  Body,
};
