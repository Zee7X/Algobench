import { IndexFigure } from "@/figures/b1/Figures";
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
          <p>Tanpa index, database mencari baris dengan membaca seluruh tabel. Index adalah salinan satu atau beberapa kolom yang disimpan urut dalam B-tree, masing-masing menunjuk ke barisnya. Pencarian, filter, dan ORDER BY pada kolom itu jadi O(log n). Bayarannya: ruang disk, dan setiap INSERT atau UPDATE juga harus memperbarui index.</p>,
          <p>Without an index, a database finds rows by reading the whole table. An index is a copy of one or more columns kept sorted in a B-tree, each entry pointing at its row. Lookups, filters and ORDER BY on those columns become O(log n). The price: disk space, and every INSERT or UPDATE has to update the index too.</p>,
        )}
      </Gist>

      <IndexFigure lang={lang} />

      <h2>{t("Seperti indeks di belakang buku", "Like the index at the back of a book")}</h2>
      {t(
        <p>
          Mencari "rekursi" di buku 500 halaman tanpa indeks berarti membalik setiap halaman. Indeks di belakang buku menyusun kata secara abjad, masing-masing dengan nomor halamannya. Anda menemukan kata itu dalam beberapa detik, lalu langsung membuka halamannya. Index database bekerja sama persis: urut, kecil, dan menunjuk ke tempat data sebenarnya.
        </p>,
        <p>
          Finding "recursion" in a 500-page book with no index means turning every page. The index at the back lists words alphabetically, each with its page numbers. You find the word in seconds, then go straight to the page. A database index works exactly the same way: sorted, small, and pointing at where the real data lives.
        </p>,
      )}

      <h2>{t("Kapan index dipakai", "When an index gets used")}</h2>
      {t(
        <ul>
          <li><strong>WHERE kolom = nilai</strong> dan rentang (<code>&gt;</code>, <code>&lt;</code>, <code>BETWEEN</code>).</li>
          <li><strong>ORDER BY kolom LIMIT n</strong>: data sudah urut di index, jadi tidak perlu sort.</li>
          <li><strong>JOIN</strong>: kolom foreign key seperti <code>orders.user_id</code> hampir selalu butuh index. PostgreSQL tidak membuatnya otomatis.</li>
        </ul>,
        <ul>
          <li><strong>WHERE column = value</strong> and ranges (<code>&gt;</code>, <code>&lt;</code>, <code>BETWEEN</code>).</li>
          <li><strong>ORDER BY column LIMIT n</strong>: the data is already sorted in the index, so no sort is needed.</li>
          <li><strong>JOIN</strong>: foreign key columns like <code>orders.user_id</code> almost always need an index. PostgreSQL doesn't create one for you.</li>
        </ul>,
      )}
      <Code caption={t("Membuat index, lalu memastikan ia dipakai", "Creating an index, then checking it's used")}>{`
CREATE INDEX idx_orders_user ON orders (user_id);

EXPLAIN ANALYZE
SELECT * FROM orders WHERE user_id = 42;
-- before: Seq Scan on orders  (rows=10000000)   ~1200 ms
-- after:  Index Scan using idx_orders_user      ~0.1 ms

-- composite index: filter by user, newest first
CREATE INDEX idx_orders_user_created ON orders (user_id, created_at DESC);`}</Code>

      <h2>{t("Kapan index tidak dipakai", "When an index doesn't get used")}</h2>
      {t(
        <ul>
          <li><strong>Kolom dibungkus fungsi</strong>: <code>WHERE lower(email) = …</code> tidak bisa memakai index biasa di <code>email</code>. Buat index pada <code>lower(email)</code>.</li>
          <li><strong>LIKE dengan wildcard di depan</strong>: <code>'%gmail.com'</code> tidak punya awalan untuk dicari di data urut.</li>
          <li><strong>Urutan kolom di index gabungan</strong>: index <code>(user_id, created_at)</code> membantu filter <code>user_id</code>, tapi tidak membantu filter <code>created_at</code> saja. Seperti buku telepon yang urut nama belakang lalu nama depan.</li>
          <li><strong>Hampir semua baris cocok</strong>: kalau query mengambil 60% tabel, membaca tabel langsung lebih cepat, dan database tahu itu.</li>
        </ul>,
        <ul>
          <li><strong>The column is wrapped in a function</strong>: <code>WHERE lower(email) = …</code> can't use a plain index on <code>email</code>. Index <code>lower(email)</code> instead.</li>
          <li><strong>LIKE with a leading wildcard</strong>: <code>'%gmail.com'</code> has no prefix to look up in sorted data.</li>
          <li><strong>Column order in a composite index</strong>: an index on <code>(user_id, created_at)</code> helps filtering by <code>user_id</code>, but not by <code>created_at</code> alone. Like a phone book sorted by surname, then first name.</li>
          <li><strong>Almost every row matches</strong>: if the query takes 60% of the table, reading the table directly is faster, and the database knows it.</li>
        </ul>,
      )}

      <Note title={t("Jangan index semuanya", "Don't index everything")}>
        {t(
          "Setiap index adalah B-tree tambahan yang harus diperbarui di setiap INSERT, UPDATE, dan DELETE. Tabel dengan 10 index menulis jauh lebih lambat dari tabel dengan 2. Buat index untuk query yang benar-benar berjalan sering, dan cek dengan EXPLAIN. pg_stat_user_indexes di PostgreSQL menunjukkan index yang tidak pernah dipakai.",
          "Every index is another B-tree that has to be updated on every INSERT, UPDATE and DELETE. A table with 10 indexes writes much more slowly than one with 2. Index the queries that really run often, and check with EXPLAIN. In PostgreSQL, pg_stat_user_indexes shows indexes that are never used.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Tabel 10 juta baris tanpa index pada user_id. Berapa baris yang dibaca WHERE user_id = 42?", options: ["Sekitar 23", "Sekitar 1.000", "Semua 10 juta", "Hanya yang cocok"], answer: 2, explain: "Tanpa index, database tidak tahu di mana baris itu, jadi semuanya dibaca (Seq Scan)." },
            { q: "Index pada (user_id, created_at). Query mana yang tidak terbantu?", options: ["WHERE user_id = 5", "WHERE user_id = 5 ORDER BY created_at", "WHERE created_at > '2026-01-01'", "WHERE user_id = 5 AND created_at > '2026-01-01'"], answer: 2, explain: "Index urut menurut user_id dulu. Tanpa user_id, created_at tersebar di seluruh index." },
            { q: "Apa biaya utama sebuah index?", options: ["SELECT jadi lebih lambat", "INSERT, UPDATE, DELETE lebih lambat dan butuh ruang disk", "Data jadi tidak urut", "Tidak ada"], answer: 1, explain: "Setiap perubahan data juga harus memperbarui setiap index-nya." },
          ],
          [
            { q: "A 10-million-row table with no index on user_id. How many rows does WHERE user_id = 42 read?", options: ["About 23", "About 1,000", "All 10 million", "Only the matches"], answer: 2, explain: "Without an index, the database doesn't know where those rows are, so it reads them all (a Seq Scan)." },
            { q: "An index on (user_id, created_at). Which query does it not help?", options: ["WHERE user_id = 5", "WHERE user_id = 5 ORDER BY created_at", "WHERE created_at > '2026-01-01'", "WHERE user_id = 5 AND created_at > '2026-01-01'"], answer: 2, explain: "The index is sorted by user_id first. Without user_id, created_at values are scattered across the whole index." },
            { q: "What is the main cost of an index?", options: ["SELECTs get slower", "INSERT, UPDATE and DELETE get slower, and it takes disk space", "The data stops being sorted", "None"], answer: 1, explain: "Every change to the data has to update every index too." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Kenapa query lambat membaca seluruh tabel, dan bagaimana index B-tree memperbaikinya.", en: "Why slow queries read the whole table, and how a B-tree index fixes it." },
  minutes: 10,
  level: "menengah",
  Body,
};
