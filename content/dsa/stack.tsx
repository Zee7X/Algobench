import { StackFigure } from "@/figures/stack/StackFigure";
import { BracketChecker } from "@/figures/stack/BracketChecker";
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
          <p>Stack adalah tumpukan: barang terakhir yang ditaruh adalah barang pertama yang diambil. Hanya bagian paling atas yang bisa disentuh.</p>,
          <p>A stack is a pile: the last thing you put on is the first thing you take off. Only the top can be touched.</p>,
        )}
      </Gist>

      <StackFigure lang={lang} />

      <h2>{t("Seperti tumpukan piring", "Like a pile of plates")}</h2>
      {t(
        <>
          <p>
            Di warung makan, piring bersih ditumpuk. Piring baru ditaruh di atas, dan orang yang butuh piring mengambil yang paling atas. Tidak ada yang menarik piring dari tengah tumpukan.
          </p>
          <p>Stack di program bekerja persis begitu, dengan tiga gerakan:</p>
          <ol className="steps">
            <li>
              <strong>push</strong>: taruh satu barang di atas.
            </li>
            <li>
              <strong>pop</strong>: ambil barang paling atas.
            </li>
            <li>
              <strong>peek</strong>: lihat barang paling atas tanpa mengambilnya.
            </li>
          </ol>
          <p>
            Aturan ini disebut <strong>LIFO</strong> (<em>last in, first out</em>): yang terakhir masuk, pertama keluar. Coba tekan push dan pop di figure. Untuk mengambil piring ketiga dari atas, dua piring di atasnya harus diambil dulu.
          </p>
        </>,
        <>
          <p>In a canteen, clean plates are piled up. New plates go on top, and whoever needs one takes the top plate. Nobody pulls a plate from the middle.</p>
          <p>A stack in a program works exactly like that, with three moves:</p>
          <ol className="steps">
            <li>
              <strong>push</strong>: put one item on top.
            </li>
            <li>
              <strong>pop</strong>: take the top item off.
            </li>
            <li>
              <strong>peek</strong>: look at the top item without taking it.
            </li>
          </ol>
          <p>
            The rule is called <strong>LIFO</strong> (<em>last in, first out</em>). Try push and pop in the figure. To reach the third plate from the top, the two plates above it have to come off first.
          </p>
        </>,
      )}

      <h2>{t("Kenapa cepat", "Why it is fast")}</h2>
      {t(
        <p>Karena semua gerakan terjadi di bagian atas, tumpukan sebesar apa pun tidak membuat push atau pop lebih lambat. Menaruh piring ke-1.000 sama mudahnya dengan menaruh piring ke-2. Dalam bahasa Big-O, ketiganya O(1).</p>,
        <p>Because every move happens at the top, a bigger pile never makes push or pop slower. Adding the 1,000th plate is as easy as adding the 2nd. In Big-O terms, all three are O(1).</p>,
      )}
      <Code caption={t("Di JavaScript, array biasa sudah bisa dipakai sebagai stack", "In JavaScript a plain array already works as a stack")}>{`
const stack = [];
stack.push(3);          // [3]
stack.push(8);          // [3, 8]   8 is on top
stack.at(-1);           // peek: 8
stack.pop();            // takes 8, leaves [3]
stack.length === 0;     // is it empty?`}</Code>
      <Note title={t("Jebakan kecil", "A small trap")}>
        {t(
          <>
            Pakai <code>push</code> dan <code>pop</code>, yang bekerja di ujung belakang array. <code>shift</code> dan <code>unshift</code> bekerja di depan, jadi semua isi array harus digeser setiap kali. Hasilnya sama, tapi jauh lebih lambat untuk data besar.
          </>,
          <>
            Use <code>push</code> and <code>pop</code>, which work at the end of the array. <code>shift</code> and <code>unshift</code> work at the front, so every element has to move each time. Same result, much slower on big data.
          </>,
        )}
      </Note>

      <h2>{t("Di mana Anda sudah memakainya", "Where you already use one")}</h2>
      {t(
        <ul>
          <li>
            <strong>Tombol undo.</strong> Setiap perubahan ditumpuk. Undo membatalkan yang paling akhir dulu.
          </li>
          <li>
            <strong>Tombol back di browser.</strong> Halaman yang Anda buka ditumpuk; back kembali ke yang terakhir.
          </li>
          <li>
            <strong>Pemanggilan fungsi.</strong> Saat fungsi A memanggil B, dan B memanggil C, komputer menumpuk ketiganya. C selesai dulu, lalu B, lalu A. Tumpukan ini disebut <em>call stack</em>. Kalau fungsi memanggil dirinya sendiri tanpa henti, tumpukannya penuh: itulah error <em>stack overflow</em>.
          </li>
          <li>
            <strong>Mengecek kurung.</strong> Editor kode memakai stack untuk tahu apakah setiap <code>(</code> punya pasangan <code>)</code>.
          </li>
        </ul>,
        <ul>
          <li>
            <strong>The undo button.</strong> Every change is piled up. Undo reverses the most recent one first.
          </li>
          <li>
            <strong>The browser back button.</strong> Pages you open pile up; back returns to the last one.
          </li>
          <li>
            <strong>Function calls.</strong> When function A calls B and B calls C, the computer piles up all three. C finishes first, then B, then A. That pile is the <em>call stack</em>. If a function calls itself forever, the pile fills up: that is the <em>stack overflow</em> error.
          </li>
          <li>
            <strong>Checking brackets.</strong> Code editors use a stack to know whether every <code>(</code> has a matching <code>)</code>.
          </li>
        </ul>,
      )}

      <h2>{t("Coba sendiri: cek pasangan kurung", "Try it: check matching brackets")}</h2>
      {t(
        <p>Setiap kurung buka ditaruh di tumpukan. Setiap kurung tutup harus cocok dengan kurung di paling atas, lalu keduanya dibuang. Kalau di akhir tumpukannya kosong, semua kurung punya pasangan.</p>,
        <p>Every opening bracket goes on the pile. Every closing bracket has to match the bracket on top, and then both are thrown away. If the pile is empty at the end, every bracket had a partner.</p>,
      )}
      <BracketChecker lang={lang} />
      <Code caption={t("Kodenya hanya beberapa baris", "The code is only a few lines")}>{`
function balanced(text) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = [];
  for (const ch of text) {
    if ("([{".includes(ch)) stack.push(ch);          // opening: put it on the pile
    else if (ch in pairs) {
      if (stack.pop() !== pairs[ch]) return false;   // closing: must match the top
    }
  }
  return stack.length === 0;                         // nothing left over
}`}</Code>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Tumpukan berisi [1, 2, 3] dengan 3 paling atas. Setelah push(4), pop(), pop(), apa isinya?", options: ["[1, 2]", "[2, 3]", "[1, 2, 3]", "[3, 4]"], answer: 0, explain: "push(4) menjadi [1, 2, 3, 4]. pop() mengambil 4, lalu pop() mengambil 3. Tersisa [1, 2]." },
            { q: "Tumpukan berisi 1.000 piring. Seberapa lama pop() dibanding saat isinya 10 piring?", options: ["Sama cepatnya", "100 kali lebih lama", "10 kali lebih lama", "Tergantung isinya"], answer: 0, explain: "pop hanya mengambil yang paling atas, jadi isi di bawahnya tidak berpengaruh. O(1)." },
            { q: 'Teks "([)]" dicek dengan tumpukan. Di mana pengecekan gagal?', options: ["Di ')' karena yang paling atas adalah '['", "Di ']' terakhir", "Di akhir, karena tumpukan tidak kosong", "Tidak gagal, teksnya seimbang"], answer: 0, explain: "Setelah '(' dan '[' masuk, yang paling atas adalah '['. Kurung ')' butuh '(' di atas, jadi tidak cocok." },
            { q: "Fitur mana yang paling cocok dibuat dengan stack?", options: ["Antrean printer", "Undo di editor teks", "Membagi pengunjung ke beberapa server", "Mencari kata di kamus"], answer: 1, explain: "Undo membatalkan perubahan terakhir lebih dulu. Antrean printer justru melayani yang pertama datang (queue)." },
          ],
          [
            { q: "A pile holds [1, 2, 3] with 3 on top. After push(4), pop(), pop(), what is left?", options: ["[1, 2]", "[2, 3]", "[1, 2, 3]", "[3, 4]"], answer: 0, explain: "push(4) makes [1, 2, 3, 4]. pop() takes 4, then pop() takes 3. [1, 2] is left." },
            { q: "A pile holds 1,000 plates. How long does pop() take compared with a pile of 10?", options: ["Just as fast", "100 times longer", "10 times longer", "It depends on the contents"], answer: 0, explain: "pop only takes the top item, so what is underneath doesn't matter. O(1)." },
            { q: 'The text "([)]" is checked with a stack. Where does the check fail?', options: ["At ')' because the top is '['", "At the final ']'", "At the end, because the pile isn't empty", "It doesn't fail, the text is balanced"], answer: 0, explain: "After '(' and '[' go in, the top is '['. A ')' needs '(' on top, so it doesn't match." },
            { q: "Which feature is the best fit for a stack?", options: ["A printer queue", "Undo in a text editor", "Spreading visitors across servers", "Looking up a word in a dictionary"], answer: 1, explain: "Undo reverses the most recent change first. A printer queue serves whoever came first (a queue)." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Tumpukan yang hanya bisa disentuh dari atas: yang terakhir masuk, pertama keluar.", en: "A pile you can only touch from the top: last in, first out." },
  minutes: 8,
  level: "dasar",
  Body,
};
