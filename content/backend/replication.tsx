import { ReplicaFigure } from "@/figures/b3/Figures";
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
          <p>Replication menyalin database ke beberapa server. Biasanya satu <strong>primary</strong> menerima semua tulisan, dan beberapa <strong>replica</strong> menyalin perubahannya dan melayani bacaan. Ini menambah kapasitas baca dan menyediakan cadangan kalau primary mati. Bayarannya: replica selalu sedikit tertinggal (replication lag), jadi data yang baru ditulis mungkin belum terlihat di replica. Itulah eventual consistency.</p>,
          <p>Replication copies a database onto several servers. Usually one <strong>primary</strong> takes every write, and some <strong>replicas</strong> copy its changes and serve reads. That adds read capacity and gives you a standby if the primary dies. The price: replicas are always slightly behind (replication lag), so freshly written data may not show on a replica yet. That's eventual consistency.</p>,
        )}
      </Gist>

      <ReplicaFigure lang={lang} />

      <h2>{t("Seperti papan pengumuman cabang", "Like branch notice boards")}</h2>
      {t(
        <p>
          Kantor pusat menulis pengumuman, lalu kurir membawanya ke papan di setiap cabang. Ada jeda: cabang terdekat menerimanya dalam beberapa menit, cabang terjauh dalam satu jam. Selama jeda itu, orang yang membaca papan cabang melihat versi lama. Pada akhirnya semua papan sama, tapi tidak seketika.
        </p>,
        <p>
          Head office writes a notice, then a courier carries it to the board at each branch. There's a delay: the nearest branch gets it in minutes, the furthest in an hour. During that gap, anyone reading a branch board sees the old version. In the end every board matches, but not instantly.
        </p>,
      )}

      <h2>{t("Masalah yang muncul karena lag", "Problems lag causes")}</h2>
      {t(
        <ul>
          <li><strong>Tidak melihat tulisan sendiri</strong>: pengguna menyimpan profil, halaman dimuat ulang dari replica, dan perubahannya belum ada (lihat figure).</li>
          <li><strong>Data mundur</strong>: request pertama dibaca dari replica yang sudah terbaru, request berikutnya dari replica yang lebih tertinggal. Komentar yang baru terlihat tiba-tiba hilang lagi.</li>
          <li><strong>Cek-lalu-tulis yang salah</strong>: "apakah username ini sudah dipakai?" dibaca dari replica yang belum tahu tentang pendaftaran barusan.</li>
        </ul>,
        <ul>
          <li><strong>Not seeing your own write</strong>: a user saves their profile, the page reloads from a replica, and the change isn't there yet (see the figure).</li>
          <li><strong>Going back in time</strong>: one request reads from an up-to-date replica, the next from one further behind. A comment that just appeared suddenly vanishes again.</li>
          <li><strong>Wrong check-then-write</strong>: "is this username taken?" is read from a replica that hasn't heard about a sign-up a moment ago.</li>
        </ul>,
      )}
      <Code caption={t("Arahkan bacaan sensitif ke primary", "Send sensitive reads to the primary")}>{`
// after a write, pin this user's reads to the primary for a few seconds
async function updateProfile(userId, data) {
  await primary.user.update({ where: { id: userId }, data });
  await redis.set(\`pin:\${userId}\`, "1", "EX", 5);
}

async function dbFor(userId) {
  return (await redis.get(\`pin:\${userId}\`)) ? primary : replica;
}

// checks that must be exact (unique usernames, balances) always read the primary,
// or better, rely on a UNIQUE constraint on the primary`}</Code>

      <h2>{t("Sinkron atau asinkron", "Synchronous or asynchronous")}</h2>
      {t(
        <p>
          Dengan replication <strong>asinkron</strong> (default di PostgreSQL dan MySQL), primary langsung menjawab "berhasil" lalu mengirim perubahan ke replica. Cepat, tapi kalau primary mati sebelum perubahan terkirim, tulisan terakhir hilang. Dengan replication <strong>sinkron</strong>, primary menunggu setidaknya satu replica mengonfirmasi. Tidak ada yang hilang, tapi setiap tulisan lebih lambat, dan kalau replica itu macet, tulisan ikut macet.
        </p>,
        <p>
          With <strong>asynchronous</strong> replication (the default in PostgreSQL and MySQL), the primary answers "done" at once, then sends the change to replicas. Fast, but if the primary dies before the change goes out, the last writes are lost. With <strong>synchronous</strong> replication, the primary waits for at least one replica to confirm. Nothing is lost, but every write is slower, and if that replica stalls, writes stall too.
        </p>,
      )}

      <Note title={t("Yang perlu dipantau", "What to watch")}>
        {t(
          "Pantau replication lag (di PostgreSQL: pg_stat_replication, kolom replay_lag) dan pasang alarm. Lag yang biasanya 10 ms bisa naik ke menit saat ada migrasi besar atau query berat di replica, dan semua masalah di atas tiba-tiba menjadi sering.",
          "Monitor replication lag (in PostgreSQL: pg_stat_replication, the replay_lag column) and set an alert. Lag that's normally 10 ms can climb to minutes during a big migration or a heavy query on a replica, and every problem above suddenly becomes common.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Pengguna mengubah nama, memuat ulang, dan melihat nama lama. Penyebab paling mungkin?", options: ["Bug di frontend", "Halaman membaca dari replica yang tertinggal", "Database rusak", "Cache browser"], answer: 1, explain: "Tulisan masuk ke primary; replica belum menerima perubahan." },
            { q: "Pengecekan 'apakah username sudah dipakai' sebaiknya…", options: ["Dibaca dari replica mana saja", "Mengandalkan constraint UNIQUE di primary", "Disimpan di localStorage", "Dilewati"], answer: 1, explain: "Replica bisa tertinggal; constraint di primary selalu benar." },
            { q: "Apa risiko replication asinkron?", options: ["Bacaan lebih lambat", "Tulisan terakhir bisa hilang kalau primary mati mendadak", "Tidak bisa punya replica", "Index rusak"], answer: 1, explain: "Primary menjawab sebelum replica menerima perubahan." },
          ],
          [
            { q: "A user changes their name, reloads, and sees the old name. Most likely cause?", options: ["A frontend bug", "The page read from a lagging replica", "A broken database", "The browser cache"], answer: 1, explain: "The write went to the primary; the replica hasn't received it yet." },
            { q: "A check for 'is this username taken' should…", options: ["Read from any replica", "Rely on a UNIQUE constraint on the primary", "Live in localStorage", "Be skipped"], answer: 1, explain: "Replicas can lag; a constraint on the primary is always right." },
            { q: "What's the risk with asynchronous replication?", options: ["Slower reads", "The last writes can be lost if the primary dies suddenly", "No replicas allowed", "Broken indexes"], answer: 1, explain: "The primary answers before the replicas have the change." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Primary dan replica, replication lag, dan cara agar pengguna tetap melihat tulisannya sendiri.", en: "Primaries and replicas, replication lag, and how users keep seeing their own writes." },
  minutes: 10,
  level: "lanjut",
  Body,
};
