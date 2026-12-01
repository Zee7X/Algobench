import { BtreeFigure } from "@/figures/m6/Figures";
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
          <p>B-tree adalah tree seimbang yang setiap node-nya berisi banyak kunci urut, sering ratusan. Karena node-nya lebar, tree-nya sangat pendek. Ini penting untuk data di disk, karena membaca satu node dari disk jauh lebih lambat daripada membandingkan kunci di memori. Hampir semua index database adalah B-tree.</p>,
          <p>A B-tree is a balanced tree where every node holds many sorted keys, often hundreds. Because the nodes are wide, the tree is very short. That matters for data on disk, because reading one node from disk is far slower than comparing keys in memory. Almost every database index is a B-tree.</p>,
        )}
      </Gist>

      <BtreeFigure lang={lang} />

      <h2>{t("Masalahnya adalah disk", "The problem is the disk")}</h2>
      {t(
        <p>
          Membandingkan dua angka di memori butuh sekitar satu nanodetik. Membaca dari SSD butuh puluhan sampai ratusan mikrodetik, ribuan kali lebih lama. Disk juga selalu membaca satu blok sekaligus (biasanya 4 KB sampai 16 KB), bukan satu angka. Jadi yang perlu dihemat adalah jumlah kali membaca disk, bukan jumlah perbandingan.
        </p>,
        <p>
          Comparing two numbers in memory takes around a nanosecond. Reading from an SSD takes tens to hundreds of microseconds, thousands of times longer. A disk also always reads a whole block at once (usually 4 KB to 16 KB), not a single number. So what you want to save is the number of disk reads, not the number of comparisons.
        </p>,
      )}

      <h2>{t("Node lebar, tree pendek", "Wide nodes, short tree")}</h2>
      {t(
        <>
          <p>
            Binary tree menaruh satu kunci per node, jadi untuk sejuta kunci tingginya sekitar 20: sampai 20 kali baca disk. B-tree mengisi satu blok disk penuh dengan kunci. Kalau satu node muat 500 kunci, maka:
          </p>
          <ul>
            <li>1 tingkat: 500 kunci</li>
            <li>2 tingkat: 500 × 500 = 250.000 kunci</li>
            <li>3 tingkat: sekitar 125 juta kunci</li>
          </ul>
          <p>Mencari satu baris di antara 125 juta hanya butuh 3 kali baca disk, dan akarnya biasanya sudah ada di memori.</p>
        </>,
        <>
          <p>
            A binary tree stores one key per node, so a million keys stand about 20 levels tall: up to 20 disk reads. A B-tree fills a whole disk block with keys. If one node holds 500 keys, then:
          </p>
          <ul>
            <li>1 level: 500 keys</li>
            <li>2 levels: 500 × 500 = 250,000 keys</li>
            <li>3 levels: about 125 million keys</li>
          </ul>
          <p>Finding one row among 125 million takes just 3 disk reads, and the root is usually already in memory.</p>
        </>,
      )}

      <h2>{t("Tetap seimbang dengan membelah", "Staying balanced by splitting")}</h2>
      {t(
        <p>
          Kunci baru selalu disisipkan ke node paling bawah. Kalau node itu sudah penuh, ia dibelah dua dan kunci tengahnya naik ke induk. Kalau induknya ikut penuh, ia juga dibelah, dan seterusnya. Tree hanya bertambah tinggi saat akarnya dibelah, jadi semua daun selalu berada di kedalaman yang sama. B-tree tidak pernah bisa menjadi rantai seperti BST biasa.
        </p>,
        <p>
          New keys always go into a bottom node. If that node is full, it splits in two and its middle key moves up to the parent. If the parent is full too, it splits as well, and so on. The tree only grows taller when the root splits, so every leaf is always at the same depth. A B-tree can never turn into a chain like a plain BST.
        </p>,
      )}
      <Code caption={t("Index yang Anda buat adalah B-tree", "The index you create is a B-tree")}>{`
-- PostgreSQL and MySQL (InnoDB) build a B-tree (strictly, a B+tree) by default
CREATE INDEX idx_orders_created ON orders (created_at);

-- Uses the index: walk down to the first key, then read along in order
SELECT * FROM orders
WHERE created_at BETWEEN '2026-03-01' AND '2026-03-15';

-- Can't use it well: the function hides the sorted key
SELECT * FROM orders WHERE date_trunc('day', created_at) = '2026-03-01';`}</Code>

      <Note title={t("B+tree", "B+trees")}>
        {t(
          "Database biasanya memakai varian B+tree: semua data ada di daun, dan daun-daun saling tersambung berurutan. Mencari rentang (BETWEEN, ORDER BY, LIMIT) jadi sangat murah: turun sekali ke awal rentang, lalu baca daun demi daun ke samping.",
          "Databases usually use the B+tree variant: all the data lives in the leaves, and the leaves are linked to each other in order. Range queries (BETWEEN, ORDER BY, LIMIT) become very cheap: go down once to the start of the range, then read leaf after leaf sideways.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Kenapa B-tree menaruh banyak kunci di satu node?", options: ["Supaya kodenya lebih pendek", "Supaya tree pendek dan butuh lebih sedikit baca disk", "Supaya tidak perlu urut", "Supaya muat di CPU cache"], answer: 1, explain: "Satu kali baca disk mengambil satu blok penuh, jadi lebih baik blok itu berisi banyak kunci." },
            { q: "Satu node muat 100 kunci. Kira-kira berapa kunci yang bisa dijangkau dengan 3 tingkat?", options: ["300", "10.000", "1.000.000", "100"], answer: 2, explain: "100 × 100 × 100 = 1.000.000." },
            { q: "Query WHERE created_at BETWEEN … memakai index B-tree dengan baik karena…", options: ["B-tree memakai hash", "Kunci di B-tree urut, jadi rentang bisa dibaca berurutan", "Database membaca seluruh tabel", "Index selalu di memori"], answer: 1, explain: "Turun sekali ke awal rentang, lalu baca ke samping sampai akhir rentang." },
          ],
          [
            { q: "Why does a B-tree put many keys in one node?", options: ["To keep the code short", "So the tree is short and needs fewer disk reads", "So nothing needs to be sorted", "To fit in the CPU cache"], answer: 1, explain: "One disk read fetches a whole block, so that block should hold many keys." },
            { q: "One node holds 100 keys. Roughly how many keys can 3 levels reach?", options: ["300", "10,000", "1,000,000", "100"], answer: 2, explain: "100 × 100 × 100 = 1,000,000." },
            { q: "A query with WHERE created_at BETWEEN … uses a B-tree index well because…", options: ["B-trees use hashing", "Keys in a B-tree are sorted, so a range can be read in order", "The database reads the whole table", "Indexes are always in memory"], answer: 1, explain: "Go down once to the start of the range, then read sideways to its end." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Tree dengan node lebar yang sangat pendek: struktur di balik index database.", en: "A very short tree with wide nodes: the structure behind database indexes." },
  minutes: 10,
  level: "lanjut",
  Body,
};
