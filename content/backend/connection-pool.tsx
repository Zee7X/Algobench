import { PoolFigure } from "@/figures/b1/Figures";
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
          <p>Membuka koneksi ke database itu mahal (handshake jaringan, TLS, login) dan database hanya mengizinkan sejumlah koneksi sekaligus. Connection pool membuka beberapa koneksi sekali di awal, lalu meminjamkannya bergantian ke setiap request. Request yang datang saat semua koneksi dipakai menunggu di antrean. Ukuran pool yang tepat biasanya jauh lebih kecil dari yang orang kira.</p>,
          <p>Opening a database connection is expensive (a network handshake, TLS, a login) and a database only allows so many connections at once. A connection pool opens a few connections once at the start, then lends them out in turn to each request. Requests arriving while every connection is busy wait in a queue. The right pool size is usually much smaller than people expect.</p>,
        )}
      </Gist>

      <PoolFigure lang={lang} />

      <h2>{t("Seperti taksi di bandara", "Like taxis at an airport")}</h2>
      {t(
        <p>
          Bayangkan setiap penumpang harus membeli mobil baru untuk satu perjalanan, lalu membuangnya. Mahal dan lambat. Di bandara, sejumlah taksi menunggu di antrean; penumpang naik, diantar, taksi kembali. Kalau semua taksi sedang jalan, penumpang berikutnya menunggu sebentar. Pool adalah antrean taksi itu.
        </p>,
        <p>
          Imagine every passenger had to buy a new car for one trip, then scrap it. Expensive and slow. At the airport, a fleet of taxis waits in a rank; passengers get in, get dropped off, the taxi comes back. If every taxi is out, the next passenger waits a little. A pool is that taxi rank.
        </p>,
      )}

      <h2>{t("Kenapa jumlah koneksi dibatasi", "Why connections are limited")}</h2>
      {t(
        <p>
          Di PostgreSQL setiap koneksi adalah proses tersendiri yang memakai memori (beberapa MB). Default <code>max_connections</code> adalah 100. Lebih banyak koneksi juga tidak berarti lebih cepat: CPU dan disk database terbatas, jadi 500 query yang berjalan bersamaan saling berebut dan semuanya melambat. Antrean pendek di depan sejumlah kecil koneksi biasanya memberi throughput yang lebih tinggi.
        </p>,
        <p>
          In PostgreSQL every connection is its own process using memory (a few MB). The default <code>max_connections</code> is 100. More connections don't mean more speed either: the database has limited CPU and disk, so 500 queries running at once fight each other and all slow down. A short queue in front of a small number of connections usually gives higher throughput.
        </p>,
      )}
      <Code caption={t("Pool di Node.js dengan pg", "A pool in Node.js with pg")}>{`
import { Pool } from "pg";

const pool = new Pool({
  max: 10,                       // at most 10 open connections from this process
  idleTimeoutMillis: 30_000,     // close connections idle for 30 s
  connectionTimeoutMillis: 2_000 // give up if no connection frees up within 2 s
});

// every query borrows a connection and returns it automatically
const { rows } = await pool.query("SELECT * FROM users WHERE id = $1", [42]);`}</Code>

      <h2>{t("Jebakan yang umum", "Common traps")}</h2>
      {t(
        <ul>
          <li><strong>Banyak server, satu database</strong>: 20 instance × pool 20 = 400 koneksi, padahal database hanya mengizinkan 100. Hitung totalnya, bukan per server.</li>
          <li><strong>Serverless</strong>: setiap fungsi Lambda atau Vercel bisa membuka koneksi sendiri. Pakai pooler eksternal (PgBouncer, RDS Proxy, Supabase pooler).</li>
          <li><strong>Koneksi yang tidak dikembalikan</strong>: <code>pool.connect()</code> tanpa <code>release()</code> di jalur error membuat pool habis pelan-pelan, sampai semua request menunggu selamanya.</li>
          <li><strong>Transaksi panjang</strong>: koneksi yang dipegang selama memanggil API lain atau menunggu pengguna tidak bisa dipakai request lain.</li>
        </ul>,
        <ul>
          <li><strong>Many servers, one database</strong>: 20 instances × a pool of 20 = 400 connections, but the database only allows 100. Count the total, not per server.</li>
          <li><strong>Serverless</strong>: every Lambda or Vercel function can open its own connection. Use an external pooler (PgBouncer, RDS Proxy, the Supabase pooler).</li>
          <li><strong>Connections never returned</strong>: <code>pool.connect()</code> without <code>release()</code> on the error path drains the pool slowly, until every request waits forever.</li>
          <li><strong>Long transactions</strong>: a connection held while calling another API or waiting on a user can't serve anyone else.</li>
        </ul>,
      )}

      <Note title={t("Ukuran pool", "Pool size")}>
        {t(
          "Titik awal yang sering dipakai (dari dokumentasi HikariCP): koneksi kira-kira = jumlah core CPU database × 2 + jumlah disk. Untuk server database 4 core, itu sekitar 10, dibagi ke semua instance aplikasi. Lalu ukur: kalau request sering menunggu koneksi tapi CPU database santai, naikkan sedikit; kalau CPU database penuh, menambah koneksi justru memperburuk.",
          "A common starting point (from the HikariCP docs): connections roughly = database CPU cores × 2 + number of disks. For a 4-core database server that's about 10, shared across every app instance. Then measure: if requests often wait for a connection while the database CPU is relaxed, raise it a little; if the database CPU is maxed out, more connections make things worse.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Apa keuntungan utama connection pool?", options: ["Query jadi lebih pendek", "Tidak perlu membuka koneksi baru setiap request, dan jumlah koneksi terkendali", "Data jadi ter-cache", "Tidak butuh index"], answer: 1, explain: "Koneksi dibuka sekali dan dipakai ulang; pool juga membatasi berapa banyak yang terbuka." },
            { q: "10 server aplikasi, masing-masing pool 15. Database max_connections 100. Apa yang terjadi saat ramai?", options: ["Aman", "Bisa butuh 150 koneksi, sebagian ditolak", "Pool otomatis berbagi", "Database menambah batas sendiri"], answer: 1, explain: "Setiap proses punya pool-nya sendiri; totalnya yang penting." },
            { q: "Pool habis dan semua request menunggu, padahal traffic normal. Penyebab yang paling mungkin?", options: ["Database terlalu cepat", "Koneksi tidak dikembalikan (release) di suatu jalur kode", "Index kurang", "TTL cache terlalu pendek"], answer: 1, explain: "Koneksi yang bocor tidak pernah kembali ke pool, sampai pool kosong." },
          ],
          [
            { q: "What's the main benefit of a connection pool?", options: ["Shorter queries", "No new connection per request, and a controlled number of connections", "Cached data", "No need for indexes"], answer: 1, explain: "Connections are opened once and reused; the pool also caps how many are open." },
            { q: "10 app servers, each with a pool of 15. The database's max_connections is 100. What happens under load?", options: ["It's fine", "Up to 150 connections may be needed, and some get refused", "Pools share automatically", "The database raises its own limit"], answer: 1, explain: "Each process has its own pool; the total is what counts." },
            { q: "The pool is exhausted and every request waits, though traffic is normal. Most likely cause?", options: ["The database is too fast", "Connections aren't released on some code path", "Missing indexes", "A short cache TTL"], answer: 1, explain: "A leaked connection never returns to the pool, until the pool is empty." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Meminjamkan sedikit koneksi database bergantian, daripada membuka baru setiap request.", en: "Lending a few database connections in turn, instead of opening a new one per request." },
  minutes: 9,
  level: "menengah",
  Body,
};
