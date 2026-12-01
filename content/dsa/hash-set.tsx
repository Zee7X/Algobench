import { HashSetFigure } from "@/figures/m2/Figures";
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
          <p>Hash set adalah hash map tanpa isi: ia hanya menyimpan key. Gunanya untuk satu pertanyaan yang sangat sering muncul, "apakah ini sudah ada?", yang dijawabnya dalam satu langkah.</p>,
          <p>A hash set is a hash map without values: it only keeps keys. It exists for one very common question, "is this already here?", which it answers in one step.</p>,
        )}
      </Gist>

      <HashSetFigure lang={lang} />

      <h2>{t("Seperti daftar tamu dengan stempel", "Like a guest list with a stamp")}</h2>
      {t(
        <p>
          Di pintu acara, setiap tamu dicap tangannya. Saat seseorang mau masuk lagi, petugas cukup melihat ada cap atau tidak; ia tidak perlu membaca ulang seluruh daftar tamu. Set bekerja seperti itu. Di figure, setiap angka dicek di Set dalam satu langkah, lalu ditambahkan. Begitu ada angka yang sudah tercap, kita tahu itulah angka pertama yang berulang.
        </p>,
        <p>
          At an event's door, every guest gets a stamp on their hand. When someone wants back in, the staff just check for the stamp; they don't reread the whole guest list. A Set works like that. In the figure, each number is checked in the Set in one step, then added. As soon as a number is already stamped, we know it is the first repeat.
        </p>,
      )}

      <h2>{t("Pola yang sering dipakai", "Patterns you will use often")}</h2>
      <Code caption={t("Menghapus duplikat", "Removing duplicates")}>{`
const unique = [...new Set([3, 1, 3, 2, 1])];   // [3, 1, 2]`}</Code>
      <Code caption={t("Angka pertama yang berulang", "The first repeated number")}>{`
function firstRepeat(list) {
  const seen = new Set();
  for (const x of list) {
    if (seen.has(x)) return x;   // one step
    seen.add(x);                 // one step
  }
  return null;
}`}</Code>
      <Code caption={t("Apakah ada dua angka yang jumlahnya target?", "Do any two numbers add up to target?")}>{`
function hasPair(list, target) {
  const seen = new Set();
  for (const x of list) {
    if (seen.has(target - x)) return true;   // its partner came earlier
    seen.add(x);
  }
  return false;
}`}</Code>
      {t(
        <p>Ketiganya O(n): setiap elemen dilihat sekali, dan setiap pengecekan satu langkah. Tanpa Set, ketiganya biasanya ditulis dengan loop di dalam loop, O(n²).</p>,
        <p>All three are O(n): each element is seen once, and each check is one step. Without a Set they are usually written with a loop inside a loop, O(n²).</p>,
      )}

      <Note title={t("Yang tidak bisa dilakukan Set", "What a Set can't do")}>
        {t(
          "Set tidak menyimpan urutan berdasarkan nilai, tidak menyimpan berapa kali sesuatu muncul, dan tidak bisa menjawab 'angka terkecil berapa' dengan cepat. Untuk menghitung kemunculan, pakai Map; untuk urutan, pakai array yang diurutkan atau heap.",
          "A Set doesn't keep things sorted by value, doesn't count how often something appears, and can't answer 'what is the smallest' quickly. To count occurrences, use a Map; for order, use a sorted array or a heap.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Apa yang disimpan hash set?", options: ["Pasangan key dan value", "Key saja", "Value saja, terurut", "Jumlah kemunculan setiap key"], answer: 1, explain: "Set hanya mengingat apakah sebuah key ada atau tidak." },
            { q: "Mencari angka pertama yang berulang di 1 juta angka dengan Set butuh…", options: ["O(n²)", "O(n)", "O(log n)", "O(1)"], answer: 1, explain: "Setiap angka dilihat sekali dan dicek dalam satu langkah." },
            { q: "Untuk menghitung berapa kali setiap kata muncul, struktur yang tepat adalah…", options: ["Set", "Map", "Stack", "Queue"], answer: 1, explain: "Set hanya tahu ada atau tidak. Map bisa menyimpan jumlahnya sebagai value." },
          ],
          [
            { q: "What does a hash set store?", options: ["Key and value pairs", "Keys only", "Values only, sorted", "How many times each key appears"], answer: 1, explain: "A Set only remembers whether a key is there or not." },
            { q: "Finding the first repeated number among 1 million numbers with a Set takes…", options: ["O(n²)", "O(n)", "O(log n)", "O(1)"], answer: 1, explain: "Each number is seen once and checked in one step." },
            { q: "To count how often each word appears, the right structure is…", options: ["A Set", "A Map", "A stack", "A queue"], answer: 1, explain: "A Set only knows yes or no. A Map can keep the count as the value." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Hash map tanpa isi, untuk menjawab 'sudah pernah lihat?' dalam satu langkah.", en: "A hash map without values, for answering 'seen it before?' in one step." },
  minutes: 6,
  level: "dasar",
  Body,
};
