import { StackFigure } from "@/figures/stack/StackFigure";
import { BracketChecker } from "@/figures/stack/BracketChecker";
import { Code, Note } from "@/components/lesson/Code";
import { Quiz } from "@/components/lesson/Quiz";
import { pick, type Lesson } from "@/content/types";
import type { Lang } from "@/lib/i18n";

function Body({ lang }: { lang: Lang }) {
  const t = pick(lang);
  return (
    <>
      <StackFigure lang={lang} />

      <h2>{t("Satu aturan: yang terakhir masuk, pertama keluar", "One rule: last in, first out")}</h2>
      {t(
        <p>
          Stack (tumpukan) hanya punya satu pintu: bagian atas. <strong>Push</strong> menaruh data di atas, <strong>pop</strong> mengambil data teratas, dan <strong>peek</strong> melihat data teratas tanpa mengambilnya. Aturan ini disebut LIFO, <em>last in, first out</em>.
        </p>,
        <p>
          A stack has a single door: the top. <strong>Push</strong> puts an item on top, <strong>pop</strong> takes the top item, and <strong>peek</strong> looks at the top item without taking it. The rule is called LIFO, <em>last in, first out</em>.
        </p>,
      )}
      {t(
        <p>Pada figure, piring yang baru di-push langsung menjadi piring teratas. Untuk mengambil piring di bawahnya, semua piring di atasnya harus di-pop dulu. Ketiga operasi ini O(1): tidak peduli ada berapa piring, pekerjaannya sama.</p>,
        <p>In the figure, a newly pushed plate becomes the top plate at once. To reach a plate further down, every plate above it has to be popped first. All three operations are O(1): however many plates there are, the work is the same.</p>,
      )}

      <Code caption={t("Stack dengan array JavaScript: push dan pop di ujung array, keduanya O(1)", "A stack with a JavaScript array: push and pop at the end, both O(1)")}>{`
const stack = [];
stack.push(3);          // [3]
stack.push(8);          // [3, 8]
stack.at(-1);           // peek: 8
stack.pop();            // 8, leaves [3]
stack.length === 0;     // empty?`}</Code>

      <Note title={t("Jebakan performa", "Performance trap")}>
        {t(
          <>
            Jangan pakai <code>shift()</code> dan <code>unshift()</code> untuk stack. Keduanya bekerja di depan array, sehingga semua elemen lain harus digeser: O(n) per operasi.
          </>,
          <>
            Don't use <code>shift()</code> and <code>unshift()</code> for a stack. They work at the front of the array, so every other element has to move: O(n) per operation.
          </>,
        )}
      </Note>

      <h2>{t("Di mana stack dipakai", "Where stacks are used")}</h2>
      {t(
        <ul>
          <li>
            <strong>Call stack.</strong> Setiap pemanggilan fungsi di-push, dan di-pop saat fungsi selesai. Rekursi yang tidak berhenti mengisi stack ini sampai penuh: <em>stack overflow</em>.
          </li>
          <li>
            <strong>Undo.</strong> Setiap aksi di-push; undo mem-pop aksi terakhir.
          </li>
          <li>
            <strong>Tombol back di browser.</strong> Halaman yang dikunjungi bertumpuk; back mengambil yang teratas.
          </li>
          <li>
            <strong>Parser dan validator.</strong> Mengecek pasangan kurung, tag HTML, atau ekspresi matematika.
          </li>
          <li>
            <strong>DFS.</strong> Penelusuran graph secara mendalam memakai stack (secara eksplisit atau lewat rekursi).
          </li>
        </ul>,
        <ul>
          <li>
            <strong>The call stack.</strong> Every function call is pushed and popped when the function returns. Recursion that never stops fills it up: a <em>stack overflow</em>.
          </li>
          <li>
            <strong>Undo.</strong> Every action is pushed; undo pops the last one.
          </li>
          <li>
            <strong>The browser back button.</strong> Visited pages pile up; back takes the top one.
          </li>
          <li>
            <strong>Parsers and validators.</strong> Checking matching brackets, HTML tags or math expressions.
          </li>
          <li>
            <strong>DFS.</strong> Depth-first graph search uses a stack, explicitly or through recursion.
          </li>
        </ul>,
      )}

      <h2>{t("Coba: cek pasangan kurung", "Try it: check matching brackets")}</h2>
      <p>{t("Kurung buka di-push. Kurung tutup harus cocok dengan kurung di atas stack, lalu di-pop. Teks seimbang jika di akhir stack kosong.", "Opening brackets are pushed. A closing bracket has to match the bracket on top of the stack, which is then popped. The text is balanced if the stack is empty at the end.")}</p>
      <BracketChecker lang={lang} />
      <Code caption={t("Implementasinya", "The implementation")}>{`
function balanced(text) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = [];
  for (const ch of text) {
    if ("([{".includes(ch)) stack.push(ch);
    else if (ch in pairs) {
      if (stack.pop() !== pairs[ch]) return false;
    }
  }
  return stack.length === 0;
}`}</Code>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Stack berisi [1, 2, 3] (3 teratas). Setelah push(4), pop(), pop(), apa isi stack?", options: ["[1, 2]", "[2, 3]", "[1, 2, 3]", "[3, 4]"], answer: 0, explain: "push(4) menjadi [1, 2, 3, 4]. pop() mengambil 4, pop() berikutnya mengambil 3. Sisa [1, 2]." },
            { q: "Berapa kompleksitas pop() pada stack berbasis array (dari ujung)?", options: ["O(1)", "O(log n)", "O(n)", "O(n²)"], answer: 0, explain: "Mengambil elemen terakhir array tidak menggeser elemen lain, jadi O(1)." },
            { q: 'Teks "([)]" diperiksa dengan stack. Kapan pemeriksaan gagal?', options: ["Di karakter ')' karena atas stack adalah '['", "Di karakter ']' terakhir", "Di akhir, karena stack tidak kosong", "Tidak gagal, teks seimbang"], answer: 0, explain: "Setelah '(' dan '[' di-push, atas stack adalah '['. Karakter ')' butuh '(' di atas, jadi tidak cocok." },
            { q: "Fitur mana yang paling alami diimplementasikan dengan stack?", options: ["Antrean printer", "Undo di editor teks", "Membagi beban ke beberapa server", "Mencari kata di kamus"], answer: 1, explain: "Undo membatalkan aksi terakhir lebih dulu: LIFO. Antrean printer adalah queue (FIFO)." },
          ],
          [
            { q: "A stack holds [1, 2, 3] (3 on top). After push(4), pop(), pop(), what is left?", options: ["[1, 2]", "[2, 3]", "[1, 2, 3]", "[3, 4]"], answer: 0, explain: "push(4) gives [1, 2, 3, 4]. pop() takes 4, the next pop() takes 3. [1, 2] is left." },
            { q: "What is the complexity of pop() on an array-backed stack (from the end)?", options: ["O(1)", "O(log n)", "O(n)", "O(n²)"], answer: 0, explain: "Taking the last element of an array moves nothing else, so O(1)." },
            { q: 'The text "([)]" is checked with a stack. Where does the check fail?', options: ["At ')' because the top of the stack is '['", "At the final ']'", "At the end, because the stack is not empty", "It doesn't fail, the text is balanced"], answer: 0, explain: "After '(' and '[' are pushed, the top is '['. A ')' needs '(' on top, so it doesn't match." },
            { q: "Which feature is most naturally built with a stack?", options: ["A printer queue", "Undo in a text editor", "Spreading load across servers", "Looking up a word in a dictionary"], answer: 1, explain: "Undo reverses the most recent action first: LIFO. A printer queue is a queue (FIFO)." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Tumpukan dengan satu pintu: yang terakhir masuk adalah yang pertama keluar.", en: "A pile with a single door: the last thing in is the first thing out." },
  minutes: 8,
  level: "dasar",
  Body,
};
