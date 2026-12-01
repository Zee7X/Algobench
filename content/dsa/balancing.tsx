import { BalanceFigure } from "@/figures/m6/Figures";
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
          <p>Bentuk BST tergantung urutan data masuk. Data acak biasanya menghasilkan tree yang rimbun dan cepat. Data yang sudah urut menghasilkan satu garis lurus, dan pencarian jatuh dari O(log n) ke O(n). Tree yang menyeimbangkan diri (AVL, red-black) memperbaiki bentuknya setiap kali disisipi.</p>,
          <p>A BST's shape depends on the order data arrives in. Random data usually gives a bushy, fast tree. Sorted data gives a straight line, and search drops from O(log n) to O(n). Self-balancing trees (AVL, red-black) repair their shape on every insert.</p>,
        )}
      </Gist>

      <BalanceFigure lang={lang} />

      <h2>{t("Kenapa data urut merusak tree", "Why sorted data breaks the tree")}</h2>
      {t(
        <p>
          Sisipkan 1, lalu 2. Karena 2 lebih besar, ia jadi anak kanan. Lalu 3, lebih besar dari keduanya, jadi anak kanan dari 2. Setiap angka baru selalu yang terbesar, jadi selalu pergi ke kanan. Hasilnya bukan tree yang bercabang, tapi rantai. Mencari 7 berarti melewati ketujuh node, sama seperti linked list.
        </p>,
        <p>
          Insert 1, then 2. Since 2 is bigger, it becomes the right child. Then 3, bigger than both, so it's 2's right child. Every new number is the biggest so far, so it always goes right. The result isn't a branching tree but a chain. Finding 7 means walking all seven nodes, just like a linked list.
        </p>,
      )}
      {t(
        <p>
          Ini bukan kasus langka. ID yang bertambah otomatis, timestamp, dan nomor urut pesanan semuanya datang dalam urutan naik. BST biasa yang diisi data seperti itu selalu menjadi rantai.
        </p>,
        <p>
          This isn't a rare case. Auto-incrementing IDs, timestamps and order numbers all arrive in ascending order. A plain BST filled with data like that always turns into a chain.
        </p>,
      )}

      <h2>{t("Tree yang menjaga bentuknya", "Trees that keep their shape")}</h2>
      {t(
        <>
          <p>
            Solusinya: setelah menyisipkan, periksa apakah satu sisi terlalu tinggi dibanding sisi lain. Kalau ya, lakukan <strong>rotasi</strong>: angkat anak menjadi induk, dan jadikan induk lama sebagai anaknya. Aturan BST (kiri kecil, kanan besar) tetap terjaga, tapi tingginya berkurang.
          </p>
          <ul>
            <li><strong>AVL tree</strong>: tinggi kiri dan kanan di setiap node beda paling banyak 1. Sangat rapi, cepat untuk dibaca.</li>
            <li><strong>Red-black tree</strong>: aturan yang lebih longgar, jadi lebih sedikit rotasi saat menyisipkan. Dipakai di Java TreeMap, C++ std::map, dan penjadwal proses Linux.</li>
          </ul>
          <p>Keduanya menjamin tinggi tetap sekitar log n, apa pun urutan datanya.</p>
        </>,
        <>
          <p>
            The fix: after inserting, check whether one side has become too tall compared with the other. If so, do a <strong>rotation</strong>: lift a child up to be the parent, and make the old parent its child. The BST rule (small left, big right) still holds, but the height goes down.
          </p>
          <ul>
            <li><strong>AVL tree</strong>: at every node, the left and right heights differ by at most 1. Very tidy, fast to read.</li>
            <li><strong>Red-black tree</strong>: looser rules, so fewer rotations on insert. Used in Java's TreeMap, C++'s std::map and the Linux process scheduler.</li>
          </ul>
          <p>Both guarantee the height stays around log n, whatever order the data comes in.</p>
        </>,
      )}
      <Code caption={t("Rotasi kiri: 1-2-3 menjadi 2 dengan anak 1 dan 3", "A left rotation: 1-2-3 becomes 2 with children 1 and 3")}>{`
//   1                 2
//    \\               / \\
//     2      ->     1   3
//      \\
//       3
function rotateLeft(x) {
  const y = x.right;
  x.right = y.left;   // y's left subtree is bigger than x, so it moves under x
  y.left = x;
  return y;           // y is the new root of this part
}`}</Code>

      <Note title={t("Dalam pekerjaan sehari-hari", "In everyday work")}>
        {t(
          "Anda hampir tidak pernah menulis AVL atau red-black tree sendiri. Yang penting adalah tahu bahwa struktur 'tree' di pustaka standar sudah seimbang, sedangkan BST buatan sendiri (atau buatan AI) yang tidak punya rotasi akan lambat begitu diberi data urut. Saat menguji, selalu coba data yang sudah urut.",
          "You'll almost never write an AVL or red-black tree yourself. What matters is knowing that 'tree' structures in standard libraries are already balanced, while a home-made (or AI-written) BST without rotations goes slow the moment it gets sorted data. When testing, always try already sorted input.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Sisipkan 10, 20, 30, 40, 50 ke BST biasa yang kosong. Berapa tingginya?", options: ["3", "5", "2", "1"], answer: 1, explain: "Setiap angka lebih besar dari sebelumnya, jadi semuanya ke kanan: rantai setinggi 5." },
            { q: "Apa yang dilakukan rotasi?", options: ["Mengurutkan ulang semua node", "Mengangkat anak menjadi induk sambil menjaga aturan BST", "Menghapus node", "Membalik kiri dan kanan"], answer: 1, explain: "Rotasi hanya mengubah beberapa penunjuk, jadi biayanya O(1)." },
            { q: "Data mana yang paling berisiko untuk BST yang tidak seimbang?", options: ["Nama acak", "ID yang bertambah otomatis", "Hasil lempar dadu", "Data yang sudah diacak"], answer: 1, explain: "ID otomatis selalu naik, jadi setiap sisipan pergi ke kanan." },
          ],
          [
            { q: "Insert 10, 20, 30, 40, 50 into an empty plain BST. How tall is it?", options: ["3", "5", "2", "1"], answer: 1, explain: "Each number is bigger than the last, so all go right: a chain 5 tall." },
            { q: "What does a rotation do?", options: ["Re-sorts every node", "Lifts a child up to parent while keeping the BST rule", "Deletes a node", "Swaps left and right"], answer: 1, explain: "A rotation only changes a few pointers, so it costs O(1)." },
            { q: "Which data is riskiest for an unbalanced BST?", options: ["Random names", "Auto-incrementing IDs", "Dice rolls", "Shuffled data"], answer: 1, explain: "Auto IDs always go up, so every insert goes to the right." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Data urut mengubah BST menjadi rantai; tree yang seimbang memperbaikinya dengan rotasi.", en: "Sorted data turns a BST into a chain; balanced trees fix that with rotations." },
  minutes: 9,
  level: "lanjut",
  Body,
};
