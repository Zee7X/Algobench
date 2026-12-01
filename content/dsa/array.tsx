import { DynamicArrayFigure } from "@/figures/m1/Figures";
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
          <p>Array menyimpan data berderet dan bernomor, sehingga elemen ke berapa pun bisa dibaca dalam satu langkah. Array yang bisa bertambah panjang (dynamic array) diam-diam pindah ke tempat yang lebih besar saat penuh.</p>,
          <p>An array keeps data in a numbered row, so any element can be read in one step. An array that can grow (a dynamic array) quietly moves to a bigger place when it fills up.</p>,
        )}
      </Gist>

      <DynamicArrayFigure lang={lang} />

      <h2>{t("Seperti deretan loker bernomor", "Like a row of numbered lockers")}</h2>
      {t(
        <p>
          Bayangkan deretan loker yang berdempetan, diberi nomor mulai dari 0. Untuk membuka loker nomor 500, Anda tidak perlu melewati loker 0 sampai 499: Anda tahu persis letaknya. Komputer melakukan hal yang sama dengan array. Karena semua elemen berdempetan dan ukurannya sama, letak elemen ke-i bisa dihitung langsung. Itulah kenapa <code>list[500]</code> secepat <code>list[0]</code>: <strong>O(1)</strong>.
        </p>,
        <p>
          Picture a row of lockers right next to each other, numbered from 0. To open locker 500 you don't walk past lockers 0 to 499: you know exactly where it is. A computer does the same with an array. Because the elements sit side by side and are the same size, the place of element i can be worked out directly. That's why <code>list[500]</code> is as fast as <code>list[0]</code>: <strong>O(1)</strong>.
        </p>,
      )}

      <h2>{t("Kalau lokernya penuh", "When the lockers run out")}</h2>
      {t(
        <>
          <p>
            Deretan loker punya panjang tetap. Kalau Anda butuh tempat lagi, tidak bisa begitu saja menyambung di ujung, karena di sebelahnya mungkin sudah ada barang lain. Solusinya: sewa deretan baru yang <strong>dua kali lebih panjang</strong>, pindahkan semua barang, lalu lanjutkan. Inilah yang terjadi di balik <code>push</code> di JavaScript, <code>append</code> di Python, atau <code>ArrayList</code> di Java.
          </p>
          <p>Tekan Maju di figure. Kebanyakan push hanya mengisi tempat kosong. Sesekali terjadi pindahan besar, tapi karena ukurannya selalu dilipatgandakan, pindahan itu makin lama makin jarang. Kalau dirata-rata, setiap push tetap O(1).</p>
        </>,
        <>
          <p>
            A row of lockers has a fixed length. If you need more room you can't just extend the end, because something else may already sit next to it. The fix: rent a new row <strong>twice as long</strong>, move everything over, and carry on. That is what happens behind <code>push</code> in JavaScript, <code>append</code> in Python or <code>ArrayList</code> in Java.
          </p>
          <p>Press Step in the figure. Most pushes just fill a free slot. Now and then there is a big move, but because the size always doubles, the moves get rarer and rarer. Averaged out, each push is still O(1).</p>
        </>,
      )}

      <h2>{t("Yang cepat dan yang lambat", "What is fast and what is slow")}</h2>
      <div className="table-scroll">
        <table className="bo-table">
          <thead>
            <tr>
              <th scope="col">{t("Operasi", "Operation")}</th>
              <th scope="col">Big-O</th>
              <th scope="col">{t("Kenapa", "Why")}</th>
            </tr>
          </thead>
          <tbody>
            {(
              t(
                [
                  ["list[i]", "O(1)", "letaknya bisa dihitung"],
                  ["push / pop di belakang", "O(1) rata-rata", "hanya mengisi atau mengosongkan ujung"],
                  ["unshift / shift di depan", "O(n)", "semua elemen digeser"],
                  ["menyisipkan di tengah", "O(n)", "elemen setelahnya digeser"],
                  ["mencari nilai (includes)", "O(n)", "diperiksa satu per satu"],
                ],
                [
                  ["list[i]", "O(1)", "its place can be worked out"],
                  ["push / pop at the end", "O(1) on average", "only fills or empties the end"],
                  ["unshift / shift at the front", "O(n)", "every element shifts"],
                  ["inserting in the middle", "O(n)", "the elements after it shift"],
                  ["finding a value (includes)", "O(n)", "checked one by one"],
                ],
              ) as string[][]
            ).map(([op, o, why]) => (
              <tr key={op}>
                <th scope="row">
                  <code>{op}</code>
                </th>
                <td>{o}</td>
                <td style={{ textAlign: "left", fontFamily: "inherit" }}>{why}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Code caption={t("Indeks mulai dari 0", "Indexes start at 0")}>{`
const list = [10, 20, 30];
list[0];          // 10, the first element
list[2];          // 30, the last element
list[3];          // undefined: there is no fourth
list.push(40);    // [10, 20, 30, 40]`}</Code>

      <Note title={t("Kalau ukurannya sudah diketahui", "If you already know the size")}>
        {t(
          "Banyak bahasa memungkinkan Anda memesan kapasitas di awal (misalnya new Array(n) atau reserve di C++). Itu menghindari pindahan berulang saat Anda tahu akan memasukkan banyak data.",
          "Many languages let you reserve capacity up front (for example new Array(n), or reserve in C++). That avoids repeated moves when you know a lot of data is coming.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Kenapa list[999] secepat list[0]?", options: ["Karena komputer sangat cepat", "Karena letak elemen bisa dihitung langsung dari nomornya", "Karena array selalu kecil", "Karena hasilnya disimpan di cache"], answer: 1, explain: "Elemen array berdempetan dengan ukuran sama, jadi letak elemen ke-i = awal + i × ukuran." },
            { q: "Dynamic array berkapasitas 4 sudah penuh. Apa yang terjadi saat push berikutnya?", options: ["Error", "Elemen paling lama dibuang", "Dibuat tempat baru (biasanya 2× lebih besar) dan semua isi disalin", "Elemen disimpan di tempat lain tanpa disalin"], answer: 2, explain: "Array pindah ke tempat yang lebih besar, menyalin isinya sekali, lalu push berikutnya kembali cepat." },
            { q: "Menyisipkan elemen di posisi 0 pada array berisi n elemen butuh…", options: ["O(1)", "O(log n)", "O(n)", "O(n²)"], answer: 2, explain: "Semua elemen lain harus bergeser satu tempat ke kanan." },
          ],
          [
            { q: "Why is list[999] as fast as list[0]?", options: ["Because computers are very fast", "Because the element's place can be worked out straight from its number", "Because arrays are always small", "Because the result is cached"], answer: 1, explain: "Array elements sit side by side and are the same size, so element i is at start + i × size." },
            { q: "A dynamic array with capacity 4 is full. What happens on the next push?", options: ["An error", "The oldest element is dropped", "New storage (usually 2× bigger) is made and everything is copied over", "The element is stored elsewhere without copying"], answer: 2, explain: "The array moves to bigger storage, copies its contents once, and the next pushes are fast again." },
            { q: "Inserting an element at position 0 of an array with n elements takes…", options: ["O(1)", "O(log n)", "O(n)", "O(n²)"], answer: 2, explain: "Every other element has to shift one place to the right." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Deretan bernomor yang bisa dibaca di posisi mana pun dalam satu langkah, dan apa yang terjadi saat deretannya penuh.", en: "A numbered row you can read at any position in one step, and what happens when the row fills up." },
  minutes: 8,
  level: "dasar",
  Body,
};
