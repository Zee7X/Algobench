import { DequeFigure } from "@/figures/m1/Figures";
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
          <p>Deque (dibaca "dek") adalah antrean dengan dua pintu: data bisa masuk dan keluar dari depan maupun belakang, semuanya cepat. Ia bisa dipakai sebagai stack, sebagai queue, atau keduanya sekaligus.</p>,
          <p>A deque (say "deck") is a line with two doors: items can join and leave at the front or the back, all quickly. It can act as a stack, as a queue, or both at once.</p>,
        )}
      </Gist>

      <DequeFigure lang={lang} />

      <h2>{t("Seperti gerbong kereta", "Like a train")}</h2>
      {t(
        <p>
          Gerbong bisa disambung atau dilepas di ujung depan maupun ujung belakang kereta, tapi tidak di tengah. Deque bekerja sama. Ada empat gerakan: <code>pushFront</code> dan <code>pushBack</code> untuk menambah, <code>popFront</code> dan <code>popBack</code> untuk mengambil. Tekan Maju di figure untuk melihat keempatnya.
        </p>,
        <p>
          Carriages can be coupled or uncoupled at the front or the back of a train, but not in the middle. A deque works the same way. There are four moves: <code>pushFront</code> and <code>pushBack</code> to add, <code>popFront</code> and <code>popBack</code> to take. Press Step in the figure to see all four.
        </p>,
      )}
      {t(
        <ul>
          <li>Pakai hanya bagian belakang: deque menjadi <strong>stack</strong>.</li>
          <li>Masuk di belakang, keluar di depan: deque menjadi <strong>queue</strong>.</li>
        </ul>,
        <ul>
          <li>Use only the back: the deque is a <strong>stack</strong>.</li>
          <li>Join at the back, leave at the front: the deque is a <strong>queue</strong>.</li>
        </ul>,
      )}

      <h2>{t("Kegunaan khasnya: jendela geser", "Its signature use: a sliding window")}</h2>
      {t(
        <p>
          Deque berguna saat Anda menelusuri data sambil menyimpan "beberapa yang terakhir". Misalnya, mencatat suhu tertinggi dalam 7 hari terakhir setiap hari: data baru masuk dari belakang, data yang sudah lebih dari 7 hari dibuang dari depan. Pola ini muncul lagi di topik sliding window.
        </p>,
        <p>
          A deque is handy when you walk through data while keeping "the last few". For example, tracking the highest temperature of the past 7 days, every day: new readings join at the back, readings older than 7 days drop off the front. You will meet this pattern again in the sliding-window topic.
        </p>,
      )}
      <Code caption={t("Riwayat 'terakhir dilihat' dengan batas 3", "A 'recently viewed' history capped at 3")}>{`
const recent = [];               // a deque: the back is the newest
function view(item) {
  recent.push(item);             // pushBack
  if (recent.length > 3) recent.shift();   // popFront the oldest
}
// For big deques use a circular buffer instead of shift, which is O(n).`}</Code>

      <Note title={t("Di bahasa lain", "In other languages")}>
        {t(
          "Python punya collections.deque, Java punya ArrayDeque, C++ punya std::deque. Semuanya O(1) di kedua ujung. JavaScript tidak punya bawaan, jadi untuk data besar dibuat sendiri dengan circular buffer seperti di topik queue.",
          "Python has collections.deque, Java has ArrayDeque, C++ has std::deque. All are O(1) at both ends. JavaScript has no built-in one, so for big data you build one with a circular buffer, as in the queue topic.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Deque berisi [5, 7]. Setelah pushFront(1) lalu popBack(), isinya?", options: ["[1, 5]", "[5, 7]", "[1, 5, 7]", "[7, 1]"], answer: 0, explain: "pushFront(1) menjadi [1, 5, 7]; popBack() membuang 7, tersisa [1, 5]." },
            { q: "Deque yang hanya memakai pushBack dan popBack bekerja seperti…", options: ["Queue", "Stack", "Hash map", "Array terurut"], answer: 1, explain: "Masuk dan keluar dari ujung yang sama: yang terakhir masuk, pertama keluar." },
            { q: "Untuk menyimpan 'tujuh hari terakhir' yang terus bergeser, struktur yang paling pas adalah…", options: ["Deque", "Linked list yang diurutkan", "Hash set", "Binary search"], answer: 0, explain: "Data baru masuk di belakang, data lama keluar dari depan: dua ujung yang dipakai bersamaan." },
          ],
          [
            { q: "A deque holds [5, 7]. After pushFront(1) then popBack(), what is left?", options: ["[1, 5]", "[5, 7]", "[1, 5, 7]", "[7, 1]"], answer: 0, explain: "pushFront(1) gives [1, 5, 7]; popBack() removes 7, leaving [1, 5]." },
            { q: "A deque that only uses pushBack and popBack behaves like…", options: ["A queue", "A stack", "A hash map", "A sorted array"], answer: 1, explain: "In and out at the same end: last in, first out." },
            { q: "To keep 'the last seven days' as time moves on, the best fit is…", options: ["A deque", "A sorted linked list", "A hash set", "Binary search"], answer: 0, explain: "New readings join at the back, old ones leave from the front: both ends in use at once." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Antrean dengan dua pintu: masuk dan keluar di kedua ujung, bisa menjadi stack atau queue.", en: "A line with two doors: in and out at both ends, able to act as a stack or a queue." },
  minutes: 6,
  level: "dasar",
  Body,
};
