import { ShardFigure } from "@/figures/b3/Figures";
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
          <p>Sharding membagi satu tabel ke beberapa database, masing-masing memegang sebagian baris. Baris mana masuk shard mana ditentukan oleh <strong>kunci shard</strong>, misalnya <code>hash(user_id) % N</code>. Query yang memakai kunci itu hanya menyentuh satu shard; query lain harus bertanya ke semua shard. Memilih kunci shard adalah keputusan terbesar, dan paling sulit diubah nanti.</p>,
          <p>Sharding splits one table across several databases, each holding some of the rows. Which row goes to which shard is decided by the <strong>shard key</strong>, such as <code>hash(user_id) % N</code>. Queries using that key touch only one shard; other queries have to ask every shard. Choosing the shard key is the biggest decision, and the hardest to change later.</p>,
        )}
      </Gist>

      <ShardFigure lang={lang} />

      <h2>{t("Kapan sharding dibutuhkan", "When you need sharding")}</h2>
      {t(
        <p>
          Hampir tidak pernah di awal. Sebelum sharding, coba urutan ini: index yang benar, query yang lebih baik, cache, read replica, dan server database yang lebih besar. Satu server PostgreSQL modern bisa menangani terabyte data dan puluhan ribu query per detik. Sharding baru masuk akal saat <em>tulisan</em> atau ukuran data melebihi apa yang bisa ditangani satu mesin, karena replica hanya membantu bacaan.
        </p>,
        <p>
          Almost never at the start. Before sharding, try this order: the right indexes, better queries, caching, read replicas, and a bigger database server. One modern PostgreSQL server can handle terabytes of data and tens of thousands of queries a second. Sharding only makes sense when <em>writes</em> or data size outgrow one machine, because replicas only help with reads.
        </p>,
      )}

      <h2>{t("Memilih kunci shard", "Choosing a shard key")}</h2>
      {t(
        <ul>
          <li><strong>Dipakai di hampir setiap query</strong>: untuk aplikasi SaaS, biasanya <code>tenant_id</code> (id perusahaan pelanggan). Semua data satu perusahaan ada di satu shard, jadi JOIN dan transaksi tetap bekerja di dalamnya.</li>
          <li><strong>Membagi rata</strong>: kunci dengan sedikit nilai (negara, status) membuat shard timpang. Satu pelanggan raksasa juga bisa membuat satu shard "panas".</li>
          <li><strong>Tidak berubah</strong>: kalau kunci shard sebuah baris berubah, baris itu harus dipindah ke shard lain.</li>
        </ul>,
        <ul>
          <li><strong>Used in almost every query</strong>: for a SaaS app, usually <code>tenant_id</code> (the customer company's id). All of one company's data sits on one shard, so JOINs and transactions still work within it.</li>
          <li><strong>Spreads evenly</strong>: a key with few values (country, status) makes shards lopsided. One giant customer can also make one shard "hot".</li>
          <li><strong>Doesn't change</strong>: if a row's shard key changes, the row has to move to another shard.</li>
        </ul>,
      )}
      <Code caption={t("Memilih shard di aplikasi", "Picking a shard in the app")}>{`
const shards = [db0, db1, db2];

function shardFor(tenantId) {
  return shards[hash(tenantId) % shards.length];   // or a consistent-hashing ring
}

// one shard: fast, and transactions work as usual
const orders = await shardFor(tenantId).order.findMany({ where: { tenantId } });

// every shard: scatter, then gather, merge and sort in the app
const results = await Promise.all(shards.map((s) =>
  s.order.findMany({ where: { status: "late" }, orderBy: { createdAt: "desc" }, take: 20 })));
const latest = results.flat().sort((a, b) => b.createdAt - a.createdAt).slice(0, 20);`}</Code>

      <h2>{t("Apa yang hilang", "What you give up")}</h2>
      {t(
        <ul>
          <li>JOIN antar-shard dan transaksi antar-shard tidak lagi tersedia begitu saja.</li>
          <li>ID auto-increment per database bertabrakan; pakai UUID atau generator ID global (seperti Snowflake).</li>
          <li>Menambah shard berarti memindahkan data. Dengan <code>% N</code>, hampir semua data pindah; consistent hashing atau tabel pemetaan tenant ke shard mengurangi itu.</li>
          <li>Backup, migrasi skema, dan monitoring dikerjakan N kali.</li>
        </ul>,
        <ul>
          <li>JOINs and transactions across shards are no longer available for free.</li>
          <li>Per-database auto-increment ids collide; use UUIDs or a global id generator (like Snowflake).</li>
          <li>Adding a shard means moving data. With <code>% N</code>, nearly all of it moves; consistent hashing or a tenant-to-shard lookup table reduces that.</li>
          <li>Backups, schema migrations and monitoring happen N times.</li>
        </ul>,
      )}

      <Note title={t("Alat yang membantu", "Tools that help")}>
        {t(
          "Citus (ekstensi PostgreSQL) dan Vitess (untuk MySQL, dipakai YouTube dan Slack) menangani pemilihan shard dan query antar-shard untuk Anda. Database seperti CockroachDB, Spanner, dan DynamoDB membagi data secara otomatis, tapi pilihan kunci partisi tetap menentukan performanya.",
          "Citus (a PostgreSQL extension) and Vitess (for MySQL, used by YouTube and Slack) handle shard routing and cross-shard queries for you. Databases like CockroachDB, Spanner and DynamoDB split data automatically, but your choice of partition key still decides how they perform.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Tabel di-shard menurut user_id. Query mana yang paling mahal?", options: ["WHERE user_id = 5", "WHERE user_id = 5 AND status = 'paid'", "WHERE email = 'ana@x.com'", "INSERT pengguna baru"], answer: 2, explain: "Email bukan kunci shard, jadi semua shard harus ditanya." },
            { q: "Kunci shard yang buruk untuk aplikasi SaaS?", options: ["tenant_id", "country", "hash(tenant_id)", "Semua sama"], answer: 1, explain: "Sedikit nilai dan tidak rata: satu negara bisa memegang sebagian besar data." },
            { q: "Apa yang sebaiknya dicoba sebelum sharding?", options: ["Langsung sharding", "Index, query yang lebih baik, cache, read replica, server lebih besar", "Pindah ke NoSQL", "Menghapus data"], answer: 1, explain: "Sharding menambah kerumitan besar; banyak masalah performa selesai jauh sebelum itu." },
          ],
          [
            { q: "A table is sharded by user_id. Which query is most expensive?", options: ["WHERE user_id = 5", "WHERE user_id = 5 AND status = 'paid'", "WHERE email = 'ana@x.com'", "INSERT a new user"], answer: 2, explain: "Email isn't the shard key, so every shard has to be asked." },
            { q: "A bad shard key for a SaaS app?", options: ["tenant_id", "country", "hash(tenant_id)", "They're all the same"], answer: 1, explain: "Few values and uneven: one country could hold most of the data." },
            { q: "What should you try before sharding?", options: ["Shard straight away", "Indexes, better queries, caching, read replicas, a bigger server", "Switch to NoSQL", "Delete data"], answer: 1, explain: "Sharding adds a lot of complexity; many performance problems are solved long before it." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Membagi satu tabel ke beberapa database, dan kenapa kunci shard menentukan segalanya.", en: "Splitting one table across several databases, and why the shard key decides everything." },
  minutes: 10,
  level: "lanjut",
  Body,
};
