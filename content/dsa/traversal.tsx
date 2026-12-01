import { TraversalFigure } from "@/figures/m6/Figures";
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
          <p>Tree adalah data yang bercabang: satu akar, setiap node punya anak, dan tidak ada jalur yang memutar balik. Menelusuri tree berarti mengunjungi setiap node tepat sekali. Ada dua keluarga: depth-first (turun sedalam mungkin dulu, biasanya dengan rekursi) dan breadth-first (tingkat demi tingkat, dengan antrean).</p>,
          <p>A tree is branching data: one root, every node has children, and no path loops back. Traversing a tree means visiting every node exactly once. There are two families: depth-first (go as deep as possible first, usually with recursion) and breadth-first (level by level, with a queue).</p>,
        )}
      </Gist>

      <TraversalFigure lang={lang} />

      <h2>{t("Tree ada di mana-mana", "Trees are everywhere")}</h2>
      {t(
        <>
          <p>Anda memakai tree setiap hari tanpa menyebutnya begitu:</p>
          <ul>
            <li>Folder di komputer: folder berisi file dan folder lain.</li>
            <li>Halaman web: DOM adalah tree, dengan <code>&lt;html&gt;</code> sebagai akarnya.</li>
            <li>Komentar dengan balasan, menu bertingkat, struktur organisasi, JSON bersarang.</li>
          </ul>
          <p>Beberapa istilah: <strong>akar</strong> (root) adalah node paling atas, <strong>daun</strong> (leaf) adalah node tanpa anak, dan <strong>tinggi</strong> adalah jumlah tingkat dari akar sampai daun terjauh. Di <em>binary tree</em>, setiap node punya paling banyak dua anak: kiri dan kanan.</p>
        </>,
        <>
          <p>You use trees every day without calling them that:</p>
          <ul>
            <li>Folders on your computer: a folder holds files and other folders.</li>
            <li>Web pages: the DOM is a tree, with <code>&lt;html&gt;</code> as its root.</li>
            <li>Comments with replies, nested menus, org charts, nested JSON.</li>
          </ul>
          <p>Some terms: the <strong>root</strong> is the top node, a <strong>leaf</strong> is a node with no children, and the <strong>height</strong> is the number of levels from the root to the furthest leaf. In a <em>binary tree</em>, every node has at most two children: left and right.</p>
        </>,
      )}

      <h2>{t("Depth-first: tiga urutan", "Depth-first: three orders")}</h2>
      {t(
        <p>
          Ketiganya berjalan dengan cara yang sama: turun ke kiri, lalu ke kanan. Bedanya hanya <em>kapan</em> node dicatat. Coba ketiga tombolnya di figure dan perhatikan baris urutan di depan.
        </p>,
        <p>
          All three walk the same way: down the left, then the right. The only difference is <em>when</em> a node is recorded. Try all three buttons in the figure and watch the order row in front.
        </p>,
      )}
      <Code caption={t("Satu fungsi, tiga posisi untuk visit", "One function, three places to visit")}>{`
function walk(node, visit) {
  if (!node) return;              // base case: an empty spot
  // visit(node);                 // pre-order: before the children
  walk(node.left, visit);
  // visit(node);                 // in-order: between left and right
  walk(node.right, visit);
  // visit(node);                 // post-order: after both children
}`}</Code>
      {t(
        <ul>
          <li><strong>Pre-order</strong>: induk sebelum anak. Dipakai untuk menyalin atau mencetak struktur, misalnya menampilkan isi folder dengan indentasi.</li>
          <li><strong>In-order</strong>: di binary search tree, hasilnya urut dari kecil ke besar.</li>
          <li><strong>Post-order</strong>: anak sebelum induk. Dipakai saat induk butuh hasil dari anak-anaknya: ukuran folder, atau menghapus folder beserta isinya.</li>
        </ul>,
        <ul>
          <li><strong>Pre-order</strong>: parent before children. Used to copy or print a structure, such as listing a folder with indentation.</li>
          <li><strong>In-order</strong>: on a binary search tree, it comes out sorted, smallest to largest.</li>
          <li><strong>Post-order</strong>: children before parent. Used when a parent needs its children's results: a folder's size, or deleting a folder and everything in it.</li>
        </ul>,
      )}

      <h2>{t("Breadth-first: tingkat demi tingkat", "Breadth-first: level by level")}</h2>
      {t(
        <p>
          Level-order memakai antrean (Modul 1): ambil node dari depan, catat, lalu masukkan anak-anaknya ke belakang. Karena antrean adil (yang masuk dulu keluar dulu), semua node di tingkat 1 diproses sebelum tingkat 2. Pilih ini kalau Anda mencari sesuatu yang paling dekat dengan akar, misalnya komentar balasan tingkat pertama.
        </p>,
        <p>
          Level-order uses a queue (Module 1): take a node from the front, record it, then add its children to the back. Because a queue is fair (first in, first out), every node on level 1 is handled before level 2. Choose this when you want whatever is nearest the root, such as first-level replies to a comment.
        </p>,
      )}
      <Code caption="Level-order">{`
function levelOrder(root) {
  const out = [], queue = [root];
  while (queue.length) {
    const node = queue.shift();       // for big trees use a real queue: shift() is O(n)
    out.push(node.value);
    if (node.left) queue.push(node.left);
    if (node.right) queue.push(node.right);
  }
  return out;
}`}</Code>

      <Note title={t("Biayanya", "The cost")}>
        {t(
          "Semua penelusuran mengunjungi setiap node sekali: O(n). Bedanya di memori. Depth-first menyimpan satu jalur di call stack, sebanyak tinggi tree. Breadth-first menyimpan satu tingkat penuh di antrean, yang untuk tree lebar bisa sangat besar. Tree yang sangat dalam (misalnya JSON bersarang 10.000 tingkat) bisa membuat versi rekursif kena stack overflow.",
          "Every traversal visits each node once: O(n). The difference is memory. Depth-first keeps one path on the call stack, as long as the tree is tall. Breadth-first keeps a whole level in the queue, which can be huge for a wide tree. A very deep tree (say JSON nested 10,000 levels) can make the recursive version overflow the stack.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Menghitung ukuran total folder (isi + subfolder). Urutan mana yang paling cocok?", options: ["Pre-order", "In-order", "Post-order", "Level-order"], answer: 2, explain: "Ukuran folder baru bisa dihitung setelah ukuran semua anaknya diketahui." },
            { q: "In-order traversal pada binary search tree menghasilkan…", options: ["Urutan acak", "Angka terurut dari kecil ke besar", "Akar dulu", "Tingkat demi tingkat"], answer: 1, explain: "Kiri (lebih kecil), node, kanan (lebih besar), berulang di setiap node." },
            { q: "Struktur data apa yang dipakai level-order traversal?", options: ["Stack", "Queue", "Hash map", "Array terurut"], answer: 1, explain: "Antrean memastikan node di tingkat atas diproses sebelum tingkat di bawahnya." },
          ],
          [
            { q: "Working out a folder's total size (files + subfolders). Which order fits best?", options: ["Pre-order", "In-order", "Post-order", "Level-order"], answer: 2, explain: "A folder's size can only be worked out once all its children's sizes are known." },
            { q: "In-order traversal of a binary search tree gives…", options: ["A random order", "The numbers sorted smallest to largest", "The root first", "Level by level"], answer: 1, explain: "Left (smaller), the node, right (bigger), repeated at every node." },
            { q: "Which data structure does level-order traversal use?", options: ["A stack", "A queue", "A hash map", "A sorted array"], answer: 1, explain: "A queue makes sure nodes on a higher level are handled before the levels below." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Data yang bercabang, dan empat cara mengunjungi setiap node sekali.", en: "Branching data, and four ways to visit every node once." },
  minutes: 10,
  level: "menengah",
  Body,
};
