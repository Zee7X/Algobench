import { StackFigure } from "@/figures/stack/StackFigure";
import { BracketChecker } from "@/figures/stack/BracketChecker";
import { Code, Note } from "@/components/lesson/Code";
import { Quiz } from "@/components/lesson/Quiz";
import type { Lesson } from "@/content/types";

function Body() {
  return (
    <>
      <StackFigure />

      <h2>Satu aturan: yang terakhir masuk, pertama keluar</h2>
      <p>
        Stack (tumpukan) hanya punya satu pintu: bagian atas. <strong>Push</strong> menaruh data di atas, <strong>pop</strong> mengambil data teratas, dan <strong>peek</strong> melihat data teratas tanpa mengambilnya. Aturan ini disebut LIFO, <em>last in, first out</em>.
      </p>
      <p>
        Pada figure, piring yang baru di-push langsung menjadi piring teratas. Untuk mengambil piring di bawahnya, semua piring di atasnya harus di-pop dulu. Ketiga operasi ini O(1): tidak peduli ada berapa piring, pekerjaannya sama.
      </p>

      <Code caption="Stack dengan array JavaScript: push dan pop di ujung array, keduanya O(1)">{`
const stack = [];
stack.push(3);          // [3]
stack.push(8);          // [3, 8]
stack.at(-1);           // peek: 8
stack.pop();            // 8, sisa [3]
stack.length === 0;     // kosong?`}</Code>

      <Note title="Jebakan performa">
        Jangan pakai <code>shift()</code> dan <code>unshift()</code> untuk stack. Keduanya bekerja di depan array, sehingga semua elemen lain harus digeser: O(n) per operasi.
      </Note>

      <h2>Di mana stack dipakai</h2>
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
      </ul>

      <h2>Coba: cek pasangan kurung</h2>
      <p>Kurung buka di-push. Kurung tutup harus cocok dengan kurung di atas stack, lalu di-pop. Teks seimbang jika di akhir stack kosong.</p>
      <BracketChecker />
      <Code caption="Implementasinya">{`
function seimbang(teks) {
  const pasangan = { ")": "(", "]": "[", "}": "{" };
  const stack = [];
  for (const ch of teks) {
    if ("([{".includes(ch)) stack.push(ch);
    else if (ch in pasangan) {
      if (stack.pop() !== pasangan[ch]) return false;
    }
  }
  return stack.length === 0;
}`}</Code>

      <Quiz
        questions={[
          {
            q: "Stack berisi [1, 2, 3] (3 teratas). Setelah push(4), pop(), pop(), apa isi stack?",
            options: ["[1, 2]", "[2, 3]", "[1, 2, 3]", "[3, 4]"],
            answer: 0,
            explain: "push(4) menjadi [1, 2, 3, 4]. pop() mengambil 4, pop() berikutnya mengambil 3. Sisa [1, 2].",
          },
          {
            q: "Berapa kompleksitas pop() pada stack berbasis array (dari ujung)?",
            options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
            answer: 0,
            explain: "Mengambil elemen terakhir array tidak menggeser elemen lain, jadi O(1).",
          },
          {
            q: "Teks \"([)]\" diperiksa dengan stack. Kapan pemeriksaan gagal?",
            options: ["Di karakter ')' karena atas stack adalah '['", "Di karakter ']' terakhir", "Di akhir, karena stack tidak kosong", "Tidak gagal, teks seimbang"],
            answer: 0,
            explain: "Setelah '(' dan '[' di-push, atas stack adalah '['. Karakter ')' butuh '(' di atas, jadi tidak cocok.",
          },
          {
            q: "Fitur mana yang paling alami diimplementasikan dengan stack?",
            options: ["Antrean printer", "Undo di editor teks", "Membagi beban ke beberapa server", "Mencari kata di kamus"],
            answer: 1,
            explain: "Undo membatalkan aksi terakhir lebih dulu: LIFO. Antrean printer adalah queue (FIFO).",
          },
        ]}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: "Tumpukan dengan satu pintu: yang terakhir masuk adalah yang pertama keluar.",
  minutes: 8,
  level: "dasar",
  Body,
};
