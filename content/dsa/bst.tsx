import { BstFigure } from "@/figures/m6/Figures";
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
          <p>Binary search tree (BST) adalah binary tree dengan satu aturan: di setiap node, semua yang di kiri lebih kecil dan semua yang di kanan lebih besar. Aturan itu membuat mencari, menyisipkan, dan menghapus cukup melewati satu jalur dari akar, bukan seluruh data.</p>,
          <p>A binary search tree (BST) is a binary tree with one rule: at every node, everything on the left is smaller and everything on the right is bigger. That rule means searching, inserting and deleting only walk one path from the root, not the whole data set.</p>,
        )}
      </Gist>

      <BstFigure lang={lang} />

      <h2>{t("Binary search yang bisa bertambah", "Binary search that can grow")}</h2>
      {t(
        <>
          <p>
            Binary search di array urut sangat cepat untuk mencari, tapi menyisipkan angka baru di tengah array berarti menggeser semua yang di belakangnya: O(n). BST memecahkan masalah itu. Mencari tetap membuang separuh kemungkinan setiap langkah, dan menyisipkan cukup memasang node baru di tempat kosong yang ditemukan pencarian.
          </p>
          <p>Pilih "sisipkan 11" di figure: pencarian berakhir di tempat kosong, dan di situlah 11 dipasang. Tidak ada node lain yang berpindah.</p>
        </>,
        <>
          <p>
            Binary search in a sorted array is very fast for finding things, but inserting a new number in the middle of an array means shifting everything after it: O(n). A BST fixes that. Searching still drops half the possibilities at each step, and inserting just attaches a new node at the empty spot the search ends on.
          </p>
          <p>Choose "insert 11" in the figure: the search ends at an empty spot, and that's where 11 goes. No other node moves.</p>
        </>,
      )}
      <Code caption={t("Mencari dan menyisipkan", "Search and insert")}>{`
function find(node, x) {
  while (node) {
    if (x === node.value) return node;
    node = x < node.value ? node.left : node.right;   // pick one side, skip the other
  }
  return null;
}

function insert(node, x) {
  if (!node) return { value: x, left: null, right: null };  // the empty spot
  if (x < node.value) node.left = insert(node.left, x);
  else node.right = insert(node.right, x);
  return node;
}`}</Code>

      <h2>{t("Seberapa cepat", "How fast")}</h2>
      {t(
        <p>
          Biayanya sama dengan <strong>tinggi</strong> tree. Kalau tree-nya rimbun dan seimbang, tinggi untuk sejuta node hanya sekitar 20, jadi pencarian butuh sekitar 20 perbandingan. Tapi BST biasa tidak menjaga bentuknya sendiri. Topik berikutnya menunjukkan apa yang terjadi kalau datanya masuk dalam urutan yang buruk.
        </p>,
        <p>
          The cost equals the tree's <strong>height</strong>. If the tree is bushy and balanced, a million nodes are only about 20 levels tall, so a search needs about 20 comparisons. But a plain BST doesn't look after its own shape. The next topic shows what happens when data arrives in a bad order.
        </p>,
      )}

      <h2>{t("Menghapus", "Deleting")}</h2>
      {t(
        <ul>
          <li><strong>Daun</strong>: lepaskan saja.</li>
          <li><strong>Satu anak</strong>: sambungkan anaknya langsung ke induk.</li>
          <li><strong>Dua anak</strong>: ganti nilainya dengan angka terkecil di sisi kanan (penerusnya dalam urutan), lalu hapus penerus itu, yang paling banyak punya satu anak.</li>
        </ul>,
        <ul>
          <li><strong>A leaf</strong>: just remove it.</li>
          <li><strong>One child</strong>: connect the child straight to the parent.</li>
          <li><strong>Two children</strong>: replace the value with the smallest number on the right side (its successor in order), then delete that successor, which has at most one child.</li>
        </ul>,
      )}

      <Note title={t("Kapan dipakai dalam praktik", "When it's used in practice")}>
        {t(
          "Kalau Anda hanya butuh 'apakah X ada?', hash map lebih cepat (O(1)). BST unggul saat urutan penting: angka terkecil atau terbesar, 'semua pesanan antara tanggal A dan B', atau 'nilai terdekat yang lebih besar dari X'. Hash map tidak bisa menjawab pertanyaan seperti itu tanpa memeriksa semuanya. Di Java ini TreeMap, di C++ std::map.",
          "If all you need is 'is X there?', a hash map is faster (O(1)). A BST wins when order matters: the smallest or largest value, 'every order between date A and B', or 'the nearest value above X'. A hash map can't answer those without checking everything. In Java this is TreeMap, in C++ std::map.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Di BST, Anda mencari 7 dan sedang di node 10. Ke mana?", options: ["Kiri", "Kanan", "Kedua sisi", "Kembali ke akar"], answer: 0, explain: "7 < 10, jadi kalau ada, 7 pasti di sisi kiri." },
            { q: "Biaya mencari di BST sebanding dengan…", options: ["Jumlah node", "Tinggi tree", "Jumlah daun", "Selalu 1"], answer: 1, explain: "Pencarian melewati satu jalur dari akar ke bawah, paling panjang setinggi tree." },
            { q: "Pertanyaan mana yang lebih cocok untuk BST daripada hash map?", options: ["Apakah email ini sudah terdaftar?", "Semua transaksi antara Rp100.000 dan Rp500.000", "Ambil profil user id 42", "Hitung jumlah kunjungan per halaman"], answer: 1, explain: "Rentang butuh data yang urut. BST menyimpan urutan; hash map tidak." },
          ],
          [
            { q: "In a BST you are looking for 7 and are at node 10. Which way?", options: ["Left", "Right", "Both sides", "Back to the root"], answer: 0, explain: "7 < 10, so if 7 exists it must be on the left." },
            { q: "The cost of searching a BST is proportional to…", options: ["The number of nodes", "The tree's height", "The number of leaves", "Always 1"], answer: 1, explain: "A search walks one path down from the root, at most as long as the tree is tall." },
            { q: "Which question suits a BST better than a hash map?", options: ["Is this email already registered?", "Every transaction between 100 and 500", "Get the profile of user id 42", "Count visits per page"], answer: 1, explain: "A range needs ordered data. A BST keeps order; a hash map doesn't." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Kiri lebih kecil, kanan lebih besar: mencari dan menyisipkan lewat satu jalur.", en: "Smaller on the left, bigger on the right: search and insert along one path." },
  minutes: 9,
  level: "menengah",
  Body,
};
