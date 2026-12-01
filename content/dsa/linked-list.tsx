import { LinkedListFigure } from "@/figures/m1/Figures";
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
          <p>Linked list adalah rantai: setiap elemen (node) menyimpan nilainya dan petunjuk ke elemen berikutnya. Menyambung atau memutus rantai itu cepat, tapi untuk sampai ke elemen tertentu Anda harus menelusuri dari awal.</p>,
          <p>A linked list is a chain: every element (node) holds its value and a pointer to the next element. Joining or breaking the chain is quick, but to reach a particular element you have to walk from the start.</p>,
        )}
      </Gist>

      <LinkedListFigure lang={lang} />

      <h2>{t("Seperti permainan mencari harta karun", "Like a treasure hunt")}</h2>
      {t(
        <>
          <p>
            Di setiap pos ada hadiah dan secarik kertas bertuliskan "pos berikutnya ada di …". Anda hanya diberi tahu letak pos pertama. Untuk sampai ke pos kelima, Anda harus melewati pos satu sampai empat dan membaca petunjuknya satu per satu.
          </p>
          <p>
            Tapi menambah pos baru di tengah gampang. Buat pos baru, tulis petunjuk ke pos yang tadinya berikutnya, lalu ubah petunjuk di pos sebelumnya supaya menunjuk ke pos baru. Pos lain tidak perlu dipindahkan. Itulah yang terlihat di figure.
          </p>
        </>,
        <>
          <p>
            At every stop there is a prize and a note saying "the next stop is at …". You are only told where the first stop is. To reach the fifth stop you have to pass stops one to four and read each note in turn.
          </p>
          <p>
            Adding a new stop in the middle is easy, though. Make the new stop, write a note pointing to the stop that used to come next, then change the note at the previous stop to point to the new one. No other stop has to move. That is what the figure shows.
          </p>
        </>,
      )}

      <h2>{t("Untung dan ruginya", "The trade-off")}</h2>
      <div className="table-scroll">
        <table className="bo-table">
          <thead>
            <tr>
              <th scope="col">{t("Operasi", "Operation")}</th>
              <th scope="col">Linked list</th>
              <th scope="col">Array</th>
            </tr>
          </thead>
          <tbody>
            {(
              t(
                [
                  ["Membaca elemen ke-i", "O(n), harus berjalan", "O(1), langsung"],
                  ["Menambah di depan", "O(1)", "O(n), semua bergeser"],
                  ["Menyisipkan setelah node yang sudah dipegang", "O(1)", "O(n)"],
                  ["Mencari nilai", "O(n)", "O(n)"],
                ],
                [
                  ["Reading element i", "O(n), has to walk", "O(1), direct"],
                  ["Adding at the front", "O(1)", "O(n), everything shifts"],
                  ["Inserting after a node you already hold", "O(1)", "O(n)"],
                  ["Finding a value", "O(n)", "O(n)"],
                ],
              ) as string[][]
            ).map(([op, ll, arr]) => (
              <tr key={op}>
                <th scope="row">{op}</th>
                <td>{ll}</td>
                <td>{arr}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {t(
        <p>Perhatikan kata "sudah dipegang". Menyisipkannya sendiri O(1), tapi kalau Anda harus mencari posisinya dulu, pencarian itu tetap O(n). Di figure, menyisipkan setelah posisi 3 butuh 4 langkah berjalan, baru 2 perubahan penunjuk.</p>,
        <p>Note the words "already hold". The insert itself is O(1), but if you first have to find the spot, that search is still O(n). In the figure, inserting after position 3 takes 4 steps of walking, then 2 pointer changes.</p>,
      )}

      <Code caption={t("Node dan cara menyisipkan setelahnya", "A node, and inserting after it")}>{`
class Node {
  constructor(value, next = null) {
    this.value = value;
    this.next = next;        // the pointer to the next node
  }
}

function insertAfter(node, value) {
  node.next = new Node(value, node.next);   // two pointers change, nothing moves
}`}</Code>

      <Note title={t("Di dunia nyata", "In the real world")}>
        {t(
          "Linked list jarang dipakai langsung di kode aplikasi, karena array biasanya lebih cepat (lihat topik berikutnya). Tapi idenya ada di mana-mana: riwayat undo, daftar di dalam hash map, cache LRU, dan rantai blok di blockchain.",
          "Linked lists are rarely used directly in application code, because arrays are usually faster (see the next topic). But the idea is everywhere: undo history, the chains inside hash maps, LRU caches, and the chain of blocks in a blockchain.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Linked list berisi 1.000 node. Berapa langkah untuk membaca node ke-800?", options: ["1", "Sekitar 800", "Sekitar 10", "1.000 × 1.000"], answer: 1, explain: "Harus berjalan dari head, mengikuti penunjuk satu per satu." },
            { q: "Menambah node baru di depan linked list butuh…", options: ["O(1)", "O(n)", "O(log n)", "O(n²)"], answer: 0, explain: "Node baru menunjuk ke head lama, lalu menjadi head. Tidak ada yang digeser." },
            { q: "Kapan linked list lebih unggul dari array?", options: ["Saat sering membaca elemen di posisi acak", "Saat sering menyisipkan atau menghapus di tempat yang sudah kita pegang", "Saat mengurutkan data", "Saat datanya sedikit"], answer: 1, explain: "Menyambung dan memutus rantai cepat; membaca posisi acak justru lambat." },
          ],
          [
            { q: "A linked list has 1,000 nodes. How many steps to read node 800?", options: ["1", "About 800", "About 10", "1,000 × 1,000"], answer: 1, explain: "You have to walk from head, following the pointers one by one." },
            { q: "Adding a new node at the front of a linked list takes…", options: ["O(1)", "O(n)", "O(log n)", "O(n²)"], answer: 0, explain: "The new node points to the old head and becomes the head. Nothing shifts." },
            { q: "When does a linked list beat an array?", options: ["When you often read random positions", "When you often insert or remove at a spot you already hold", "When you sort data", "When the data is small"], answer: 1, explain: "Joining and breaking the chain is quick; reading random positions is slow." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Rantai node yang saling menunjuk: mudah disambung dan diputus, tapi harus ditelusuri dari awal.", en: "A chain of nodes pointing at each other: easy to join and break, but walked from the start." },
  minutes: 8,
  level: "dasar",
  Body,
};
