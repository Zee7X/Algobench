import { QueueFigure } from "@/figures/b2/Figures";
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
          <p>Pekerjaan yang lambat dan tidak perlu ditunggu pengguna (mengirim email, membuat thumbnail, memanggil webhook, membuat laporan) tidak dikerjakan di dalam request. API menaruh "tugas" di message queue dan langsung menjawab. Proses terpisah bernama worker mengambil tugas dari antrean dan mengerjakannya. Lonjakan traffic hanya memperpanjang antrean, dan tugas yang gagal bisa dicoba ulang.</p>,
          <p>Slow work the user doesn't need to wait for (sending email, making thumbnails, calling webhooks, building reports) isn't done inside the request. The API puts a "job" on a message queue and answers right away. Separate processes called workers take jobs from the queue and do them. Traffic spikes only make the queue longer, and failed jobs can be retried.</p>,
        )}
      </Gist>

      <QueueFigure lang={lang} />

      <h2>{t("Seperti dapur restoran", "Like a restaurant kitchen")}</h2>
      {t(
        <p>
          Pelayan tidak berdiri di dapur menunggu setiap masakan matang. Ia menuliskan pesanan, menempelkannya di rel pesanan, lalu kembali melayani tamu. Juru masak mengambil kertas pesanan satu per satu. Kalau restoran ramai, rel pesanan makin panjang, tapi pelayan tetap bisa menerima tamu baru. Rel pesanan itu adalah queue (Modul 1): yang pertama masuk, pertama dikerjakan.
        </p>,
        <p>
          A waiter doesn't stand in the kitchen waiting for each dish. They write down the order, clip it to the ticket rail, and go back to the guests. Cooks take tickets one at a time. When the restaurant is busy, the rail gets longer, but the waiter can still seat new guests. That rail is a queue (Module 1): first in, first done.
        </p>,
      )}
      <Code caption={t("BullMQ di Node.js", "BullMQ in Node.js")}>{`
import { Queue, Worker } from "bullmq";
const emails = new Queue("emails", { connection: redis });

// in the API: enqueue and answer at once
app.post("/signup", async (req, res) => {
  const user = await db.user.create({ data: req.body });
  await emails.add("welcome", { userId: user.id }, {
    attempts: 5,
    backoff: { type: "exponential", delay: 2000 },   // 2s, 4s, 8s, ...
  });
  res.status(201).json(user);
});

// in a separate worker process
new Worker("emails", async (job) => {
  const user = await db.user.findUnique({ where: { id: job.data.userId } });
  await mailer.send(user.email, "Welcome!");
}, { connection: redis, concurrency: 5 });`}</Code>

      <h2>{t("Yang perlu dipikirkan", "Things to think about")}</h2>
      {t(
        <ul>
          <li><strong>Retry</strong>: layanan luar kadang gagal. Coba ulang dengan jeda yang makin panjang (exponential backoff), dan batasi jumlah percobaan.</li>
          <li><strong>Dead letter queue</strong>: tugas yang tetap gagal setelah semua percobaan dipindah ke antrean terpisah untuk diperiksa manusia, bukan dibuang diam-diam.</li>
          <li><strong>Setidaknya sekali</strong>: kebanyakan queue menjamin tugas dikirim <em>setidaknya</em> sekali. Kalau worker mati tepat setelah mengirim email tapi sebelum melapor selesai, tugas itu diulang dan email terkirim dua kali. Buat tugas yang aman dijalankan berulang (lihat topik idempotency).</li>
          <li><strong>Kirim id, bukan seluruh data</strong>: data bisa berubah antara saat tugas dibuat dan saat dikerjakan. Worker sebaiknya membaca ulang yang terbaru.</li>
        </ul>,
        <ul>
          <li><strong>Retries</strong>: outside services sometimes fail. Retry with longer and longer pauses (exponential backoff), and cap the number of attempts.</li>
          <li><strong>A dead letter queue</strong>: jobs that still fail after every attempt move to a separate queue for a human to inspect, instead of vanishing quietly.</li>
          <li><strong>At least once</strong>: most queues promise a job is delivered <em>at least</em> once. If a worker dies right after sending the email but before reporting done, the job runs again and the email goes out twice. Make jobs safe to run more than once (see the idempotency topic).</li>
          <li><strong>Send an id, not all the data</strong>: data can change between when a job is created and when it runs. The worker should read the latest.</li>
        </ul>,
      )}

      <Note title={t("Pilihan alat", "Tool choices")}>
        {t(
          "Untuk job di aplikasi: BullMQ (Redis), Sidekiq (Ruby), Celery (Python), atau tabel jobs di PostgreSQL (pg-boss, Graphile Worker) kalau Anda tidak mau menambah Redis. Untuk aliran event antar-layanan: RabbitMQ, Amazon SQS, atau Kafka, yang menyimpan riwayat pesan sehingga banyak konsumen bisa membacanya ulang.",
          "For app jobs: BullMQ (Redis), Sidekiq (Ruby), Celery (Python), or a jobs table in PostgreSQL (pg-boss, Graphile Worker) if you'd rather not add Redis. For event streams between services: RabbitMQ, Amazon SQS, or Kafka, which keeps a history of messages so many consumers can replay it.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Pekerjaan mana yang paling cocok dipindah ke queue?", options: ["Mengecek password saat login", "Membuat thumbnail dari foto yang diunggah", "Membaca profil untuk ditampilkan", "Validasi form"], answer: 1, explain: "Lambat, dan pengguna tidak perlu menunggunya selesai untuk melanjutkan." },
            { q: "Worker mati setelah mengirim email, sebelum menandai tugas selesai. Apa yang biasanya terjadi?", options: ["Email hilang", "Tugas diulang dan email bisa terkirim dua kali", "Queue rusak", "Pengguna mendapat error"], answer: 1, explain: "Queue menganggap tugas belum selesai dan memberikannya lagi: at-least-once delivery." },
            { q: "Apa fungsi dead letter queue?", options: ["Menghapus tugas lama", "Menyimpan tugas yang terus gagal untuk diperiksa", "Mempercepat worker", "Mengenkripsi pesan"], answer: 1, explain: "Tugas gagal tidak hilang diam-diam; ada tempat untuk melihat dan memprosesnya ulang." },
          ],
          [
            { q: "Which job fits a queue best?", options: ["Checking a password at login", "Making thumbnails from an uploaded photo", "Reading a profile to display", "Form validation"], answer: 1, explain: "It's slow, and the user doesn't need it finished to carry on." },
            { q: "A worker dies after sending an email but before marking the job done. What usually happens?", options: ["The email is lost", "The job runs again and the email may go out twice", "The queue breaks", "The user sees an error"], answer: 1, explain: "The queue thinks the job isn't done and hands it out again: at-least-once delivery." },
            { q: "What is a dead letter queue for?", options: ["Deleting old jobs", "Holding jobs that keep failing so someone can inspect them", "Speeding up workers", "Encrypting messages"], answer: 1, explain: "Failed jobs don't vanish quietly; there's a place to see and reprocess them." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Memindahkan pekerjaan lambat ke antrean dan worker, supaya pengguna tidak menunggu.", en: "Moving slow work onto a queue and workers, so users don't wait." },
  minutes: 9,
  level: "menengah",
  Body,
};
