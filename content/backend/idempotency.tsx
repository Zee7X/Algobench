import { IdemFigure } from "@/figures/b3/Figures";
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
          <p>Operasi yang <strong>idempotent</strong> memberi hasil yang sama berapa kali pun dijalankan. Ini penting karena jaringan bisa kehilangan jawaban, sehingga klien, queue, dan load balancer akan mencoba ulang. Untuk operasi seperti pembayaran, klien mengirim <code>Idempotency-Key</code> yang unik; server menyimpan key itu (hash set atau tabel dengan kolom unik) bersama hasilnya, dan request berikutnya dengan key yang sama hanya mendapat hasil yang tersimpan.</p>,
          <p>An <strong>idempotent</strong> operation gives the same result however many times it runs. That matters because networks lose replies, so clients, queues and load balancers retry. For operations like payments, the client sends a unique <code>Idempotency-Key</code>; the server stores that key (in a hash set or a table with a unique column) along with the result, and any later request with the same key just gets the stored result.</p>,
        )}
      </Gist>

      <IdemFigure lang={lang} />

      <h2>{t("Kenapa retry tidak bisa dihindari", "Why retries can't be avoided")}</h2>
      {t(
        <p>
          Saat request gagal karena timeout, klien tidak tahu di mana kegagalannya terjadi: sebelum server menerima request, saat server memproses, atau saat jawaban dalam perjalanan pulang. Ketiganya terlihat sama dari sisi klien. Satu-satunya pilihan aman adalah mencoba lagi, dan itu hanya aman kalau server bisa mengenali request yang sama.
        </p>,
        <p>
          When a request times out, the client can't tell where it failed: before the server got it, while the server was working, or on the way back. All three look the same from the client's side. The only safe choice is to try again, and that's only safe if the server can recognise the same request.
        </p>,
      )}

      <h2>{t("Mana yang sudah idempotent", "What's idempotent already")}</h2>
      {t(
        <ul>
          <li><strong>GET</strong>, <strong>PUT</strong> ("set nama = Ana"), dan <strong>DELETE</strong> secara alami idempotent: menjalankannya dua kali memberi keadaan yang sama.</li>
          <li><strong>POST</strong> ("buat pesanan", "tagih kartu", "kirim pesan") tidak. Menjalankannya dua kali membuat dua.</li>
          <li><strong>Menambah</strong> ("saldo += 50") tidak idempotent; <strong>menetapkan</strong> ("saldo = 150") idempotent.</li>
        </ul>,
        <ul>
          <li><strong>GET</strong>, <strong>PUT</strong> ("set name = Ana") and <strong>DELETE</strong> are naturally idempotent: running them twice leaves the same state.</li>
          <li><strong>POST</strong> ("create an order", "charge a card", "send a message") isn't. Running it twice makes two.</li>
          <li><strong>Adding</strong> ("balance += 50") isn't idempotent; <strong>setting</strong> ("balance = 150") is.</li>
        </ul>,
      )}
      <Code caption={t("Idempotency key di server", "An idempotency key on the server")}>{`
-- CREATE TABLE idempotency (key text PRIMARY KEY, response jsonb, created_at timestamptz);

app.post("/payments", async (req, res) => {
  const key = req.get("Idempotency-Key");
  if (!key) return res.status(400).json({ error: "Idempotency-Key required" });

  const saved = await db.idempotency.findUnique({ where: { key } });
  if (saved) return res.json(saved.response);          // seen before: replay the answer

  const result = await db.$transaction(async (tx) => {
    await tx.idempotency.create({ data: { key } });      // unique key: a second racer fails here
    const charge = await payments.charge(req.body);
    await tx.idempotency.update({ where: { key }, data: { response: charge } });
    return charge;
  });
  res.json(result);
});`}</Code>
      {t(
        <p>Perhatikan bahwa key disimpan dengan constraint unik, bukan hanya dicek dengan SELECT. Dua retry yang datang bersamaan bisa sama-sama lolos pengecekan; constraint di database memastikan hanya satu yang berhasil (lihat topik race condition).</p>,
        <p>Notice the key is stored under a unique constraint, not just checked with a SELECT. Two retries arriving at once could both pass the check; the database constraint makes sure only one succeeds (see the race condition topic).</p>,
      )}

      <Note title={t("Di mana Anda menemuinya", "Where you meet it")}>
        {t(
          "Stripe, Adyen, dan banyak payment gateway menerima header Idempotency-Key dan menyimpannya 24 jam. Worker queue juga butuh pola ini: karena pengiriman pesan 'setidaknya sekali', worker sebaiknya mencatat id tugas yang sudah selesai sebelum melakukan efek samping seperti mengirim email.",
          "Stripe, Adyen and many payment gateways accept an Idempotency-Key header and keep it for 24 hours. Queue workers need the same pattern: since messages are delivered 'at least once', a worker should record finished job ids before doing side effects like sending email.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Request bayar timeout. Apa yang diketahui klien?", options: ["Pembayaran gagal", "Pembayaran berhasil", "Tidak tahu apakah sudah diproses", "Server mati"], answer: 2, explain: "Timeout bisa terjadi sebelum, saat, atau setelah server memproses." },
            { q: "Operasi mana yang idempotent?", options: ["POST /orders", "saldo = saldo + 50", "PUT /users/42 { name: 'Ana' }", "Kirim SMS"], answer: 2, explain: "Menetapkan nama ke nilai yang sama dua kali memberi keadaan yang sama." },
            { q: "Kenapa key disimpan dengan constraint unik, bukan hanya dicek dulu?", options: ["Lebih cepat", "Dua retry bersamaan bisa sama-sama lolos pengecekan", "Supaya bisa dihapus", "Wajib di SQL"], answer: 1, explain: "Cek-lalu-simpan punya celah race condition; constraint menutupnya." },
          ],
          [
            { q: "A payment request times out. What does the client know?", options: ["The payment failed", "The payment succeeded", "Not whether it was processed", "The server is down"], answer: 2, explain: "A timeout can happen before, during or after the server's work." },
            { q: "Which operation is idempotent?", options: ["POST /orders", "balance = balance + 50", "PUT /users/42 { name: 'Ana' }", "Send an SMS"], answer: 2, explain: "Setting the name to the same value twice leaves the same state." },
            { q: "Why store the key under a unique constraint instead of checking first?", options: ["It's faster", "Two simultaneous retries could both pass the check", "So it can be deleted", "SQL requires it"], answer: 1, explain: "Check-then-insert has a race condition gap; the constraint closes it." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Membuat retry aman: hasil yang sama berapa kali pun request dikirim.", en: "Making retries safe: the same result however many times a request is sent." },
  minutes: 9,
  level: "menengah",
  Body,
};
