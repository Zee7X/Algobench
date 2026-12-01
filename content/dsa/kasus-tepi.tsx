import { EdgeCaseFigure } from "@/figures/m10/Figures";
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
          <p>Kasus tepi adalah input di batas: kosong, satu elemen, nol, negatif, sangat besar, duplikat, sudah urut. Contoh di soal atau di prompt hampir selalu kasus biasa, jadi kode yang lulus contoh belum tentu benar. Biasakan memeriksa daftar kasus tepi yang sama setiap kali, seperti pilot memeriksa daftar sebelum terbang.</p>,
          <p>Edge cases are inputs at the limits: empty, one element, zero, negative, very large, duplicates, already sorted. The example in a task or a prompt is almost always the ordinary case, so code that passes the example isn't necessarily right. Get used to checking the same edge-case list every time, like a pilot running a checklist before take-off.</p>,
        )}
      </Gist>

      <EdgeCaseFigure lang={lang} />

      <h2>{t("Daftar periksa", "The checklist")}</h2>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>{t("Kasus", "Case")}</th>
              <th>{t("Yang sering rusak", "What often breaks")}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{t("Kosong: [], \"\", null", "Empty: [], \"\", null")}</td>
              <td>{t("pembagian 0 / 0, a[0] yang undefined, reduce tanpa nilai awal", "0 / 0 division, a[0] being undefined, reduce with no initial value")}</td>
            </tr>
            <tr>
              <td>{t("Satu elemen", "One element")}</td>
              <td>{t("loop yang mulai dari 1, two pointers yang langsung bertemu", "loops starting at 1, two pointers that meet at once")}</td>
            </tr>
            <tr>
              <td>{t("Nol dan negatif", "Zero and negative")}</td>
              <td>{t("nilai awal 0 untuk max, % pada angka negatif, if (x) yang salah untuk 0", "a starting value of 0 for max, % on negatives, if (x) wrongly failing for 0")}</td>
            </tr>
            <tr>
              <td>{t("Sangat besar", "Very large")}</td>
              <td>{t("overflow ke Infinity, ID melebihi 2^53, waktu O(n²)", "overflow to Infinity, IDs beyond 2^53, O(n²) time")}</td>
            </tr>
            <tr>
              <td>{t("Duplikat", "Duplicates")}</td>
              <td>{t("binary search mengembalikan salah satu, Set membuang data", "binary search returning any one of them, a Set dropping data")}</td>
            </tr>
            <tr>
              <td>{t("Sudah urut atau terbalik", "Already sorted or reversed")}</td>
              <td>{t("quick sort O(n²), BST menjadi rantai", "quick sort at O(n²), a BST turning into a chain")}</td>
            </tr>
            <tr>
              <td>{t("Batas rentang", "Range edges")}</td>
              <td>{t("off-by-one: < atau <=, elemen pertama dan terakhir", "off-by-one: < or <=, the first and last element")}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>{t("Contoh: rata-rata", "Example: an average")}</h2>
      {t(
        <p>
          <code>sum / length</code> terlihat tidak mungkin salah. Tapi daftar kosong memberi <code>0 / 0 = NaN</code>, tanpa error. NaN lalu diam-diam muncul di dashboard sebagai "NaN%". Dua angka yang sangat besar membuat jumlahnya melebihi batas dan menjadi <code>Infinity</code>, padahal rata-ratanya biasa saja. Pilih "versi diperbaiki" di figure untuk melihat semuanya lulus.
        </p>,
        <p>
          <code>sum / length</code> looks impossible to get wrong. But an empty list gives <code>0 / 0 = NaN</code>, with no error. That NaN then quietly shows up on a dashboard as "NaN%". Two very large numbers push the sum past the limit into <code>Infinity</code>, though their average is perfectly ordinary. Choose "fixed version" in the figure to see everything pass.
        </p>,
      )}
      <Code caption={t("Rata-rata yang menangani tepi", "An average that handles the edges")}>{`
function average(a) {
  if (a.length === 0) return null;     // decide what 'no data' means, out loud
  let mean = 0;
  a.forEach((x, i) => {
    mean += (x - mean) / (i + 1);      // running mean: never builds a huge total
  });
  return mean;
}

// and pin the edges down as tests
test.each([
  [[4, 8, 6], 6],
  [[5], 5],
  [[], null],
  [[-2, 2], 0],
])("average(%j) = %j", (input, want) => expect(average(input)).toBe(want));`}</Code>

      <Note title={t("Kebiasaan yang membantu", "A habit that helps")}>
        {t(
          "Sebelum menulis atau menerima sebuah fungsi, tulis dulu tiga input tepi dan jawaban yang Anda harapkan. Sering kali pertanyaannya justru 'apa yang seharusnya terjadi?', misalnya apakah daftar kosong harus error, null, atau 0. Itu keputusan produk, bukan detail kode, dan harus dibuat dengan sengaja.",
          "Before writing or accepting a function, write down three edge inputs and the answers you expect. Often the real question is 'what should happen?', such as whether an empty list should throw, return null, or return 0. That's a product decision, not a code detail, and it should be made on purpose.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Apa hasil [].reduce((a, b) => a + b) di JavaScript?", options: ["0", "undefined", "TypeError", "NaN"], answer: 2, explain: "reduce tanpa nilai awal pada array kosong melempar TypeError. Tulis reduce((a, b) => a + b, 0)." },
            { q: "if (count) { … } salah untuk nilai apa?", options: ["1", "0", "-1", "100"], answer: 1, explain: "0 dianggap false, jadi hitungan yang memang nol diperlakukan seperti 'tidak ada'." },
            { q: "Kenapa contoh di soal jarang menemukan bug?", options: ["Contohnya salah", "Contoh biasanya kasus biasa, bug tinggal di batas", "Karena tidak dijalankan", "Bug tidak bisa dites"], answer: 1, explain: "Kode yang lulus kasus biasa tetap bisa rusak di kosong, nol, atau sangat besar." },
          ],
          [
            { q: "What does [].reduce((a, b) => a + b) give in JavaScript?", options: ["0", "undefined", "A TypeError", "NaN"], answer: 2, explain: "reduce with no initial value on an empty array throws a TypeError. Write reduce((a, b) => a + b, 0)." },
            { q: "if (count) { … } is wrong for which value?", options: ["1", "0", "-1", "100"], answer: 1, explain: "0 is falsy, so a count that really is zero gets treated like 'missing'." },
            { q: "Why do the examples in a task rarely find bugs?", options: ["The examples are wrong", "Examples are usually the ordinary case; bugs live at the edges", "Because they aren't run", "Bugs can't be tested"], answer: 1, explain: "Code that passes the ordinary case can still break on empty, zero or very large input." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Kosong, satu, nol, negatif, sangat besar: daftar periksa input yang sering merusak kode.", en: "Empty, one, zero, negative, very large: a checklist of the inputs that break code." },
  minutes: 9,
  level: "dasar",
  Body,
};
