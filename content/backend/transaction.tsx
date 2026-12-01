import { RaceFigure } from "@/figures/b2/Figures";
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
          <p>Race condition terjadi saat dua request membaca data yang sama, lalu masing-masing menulis berdasarkan apa yang ia baca. Yang menulis belakangan menimpa yang lain, dan hasilnya salah tanpa error. Perbaikannya: jadikan "periksa lalu ubah" satu langkah yang tidak bisa disela. Caranya dengan UPDATE atomik, mengunci baris (SELECT … FOR UPDATE), atau constraint di database.</p>,
          <p>A race condition happens when two requests read the same data, then each writes based on what it read. The later write overwrites the other, and the result is wrong with no error. The fix: make "check, then change" a single step nothing can interrupt. You do that with an atomic UPDATE, by locking the row (SELECT … FOR UPDATE), or with a database constraint.</p>,
        )}
      </Gist>

      <RaceFigure lang={lang} />

      <h2>{t("Kenapa tidak terlihat saat development", "Why you don't see it in development")}</h2>
      {t(
        <p>
          Di laptop Anda, request datang satu per satu, jadi celah antara membaca dan menulis tidak pernah terisi. Di production, ratusan request berjalan bersamaan di banyak proses. Saat flash sale atau rilis tiket konser, ribuan orang menekan tombol di detik yang sama, dan celah yang hanya beberapa milidetik itu terisi berkali-kali. Bug ini muncul sebagai stok minus, saldo yang salah, atau kupon yang terpakai dua kali.
        </p>,
        <p>
          On your laptop, requests come one at a time, so the gap between reading and writing never gets filled. In production, hundreds of requests run at once across many processes. During a flash sale or a concert ticket release, thousands of people press the button in the same second, and that gap of a few milliseconds gets filled over and over. The bug shows up as negative stock, wrong balances, or a coupon used twice.
        </p>,
      )}
      <Code caption={t("Bug: baca, lalu tulis", "The bug: read, then write")}>{`
const { stock } = await db.ticket.findUnique({ where: { id } });
if (stock > 0) {
  // another request can run right here and also see stock = 1
  await db.ticket.update({ where: { id }, data: { stock: stock - 1 } });
  await createOrder(userId, id);
}`}</Code>

      <h2>{t("Tiga perbaikan", "Three fixes")}</h2>
      <Code caption={t("1. UPDATE atomik: periksa dan ubah dalam satu perintah", "1. An atomic UPDATE: check and change in one statement")}>{`
const { count } = await db.ticket.updateMany({
  where: { id, stock: { gt: 0 } },
  data: { stock: { decrement: 1 } },
});
if (count === 0) throw new Error("sold out");
// SQL: UPDATE tickets SET stock = stock - 1 WHERE id = $1 AND stock > 0`}</Code>
      <Code caption={t("2. Kunci baris di dalam transaksi", "2. Lock the row inside a transaction")}>{`
BEGIN;
SELECT stock FROM tickets WHERE id = 7 FOR UPDATE;  -- others wait here
-- check in code, then:
UPDATE tickets SET stock = stock - 1 WHERE id = 7;
INSERT INTO orders (user_id, ticket_id) VALUES (42, 7);
COMMIT;                                             -- the lock is released`}</Code>
      <Code caption={t("3. Biarkan database menolak data yang salah", "3. Let the database refuse bad data")}>{`
ALTER TABLE tickets ADD CONSTRAINT stock_not_negative CHECK (stock >= 0);
ALTER TABLE coupon_uses ADD CONSTRAINT one_use UNIQUE (coupon_id, user_id);`}</Code>

      <h2>{t("Apa itu transaksi", "What a transaction is")}</h2>
      {t(
        <p>
          Transaksi mengelompokkan beberapa perintah menjadi satu: semuanya berhasil, atau semuanya dibatalkan (ROLLBACK). Mengurangi stok dan membuat pesanan harus satu transaksi; kalau pembuatan pesanan gagal, stok tidak boleh terlanjur berkurang. Tapi transaksi saja tidak otomatis mencegah race condition. Di level isolasi default PostgreSQL (READ COMMITTED), dua transaksi tetap bisa membaca stok yang sama. Anda tetap butuh salah satu dari tiga perbaikan di atas.
        </p>,
        <p>
          A transaction groups several statements into one: all of them succeed, or all of them are undone (ROLLBACK). Decrementing stock and creating the order must be one transaction; if creating the order fails, the stock mustn't have dropped. But a transaction alone doesn't automatically prevent race conditions. At PostgreSQL's default isolation level (READ COMMITTED), two transactions can still read the same stock. You still need one of the three fixes above.
        </p>,
      )}

      <Note title={t("Saat review kode", "When reviewing code")}>
        {t(
          "Cari pola 'baca nilai, cek di kode, tulis nilai baru' untuk apa pun yang bisa diubah dua orang bersamaan: stok, saldo, kuota, jumlah peserta, status pesanan. Kode buatan AI hampir selalu menulis versi baca-lalu-tulis karena paling mudah dibaca. Tanyakan: apa yang terjadi kalau dua request menjalankan baris ini bersamaan?",
          "Look for the 'read a value, check it in code, write a new value' pattern on anything two people can change at once: stock, balances, quotas, attendee counts, order status. AI-written code almost always uses the read-then-write version because it reads most simply. Ask: what happens if two requests run this line at the same time?",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Kenapa race condition jarang terlihat saat development?", options: ["Database development berbeda", "Request jarang berjalan bersamaan di laptop", "Karena ORM", "Bug-nya di frontend"], answer: 1, explain: "Celah antara baca dan tulis hanya terisi saat ada request lain yang berjalan bersamaan." },
            { q: "Mana yang mencegah dua orang membeli tiket terakhir?", options: ["SELECT stock lalu UPDATE stock = stock_lama - 1", "UPDATE … SET stock = stock - 1 WHERE stock > 0, lalu cek jumlah baris berubah", "Menambah cache", "Retry otomatis"], answer: 1, explain: "Pemeriksaan dan pengurangan terjadi di satu perintah yang dikunci database." },
            { q: "Apakah membungkus kode baca-lalu-tulis dengan BEGIN/COMMIT saja sudah cukup di PostgreSQL default?", options: ["Ya, selalu", "Tidak, dua transaksi READ COMMITTED tetap bisa membaca nilai yang sama", "Ya, kalau pakai ORM", "Tergantung index"], answer: 1, explain: "Tambahkan FOR UPDATE, UPDATE atomik, atau level isolasi yang lebih ketat." },
          ],
          [
            { q: "Why do race conditions rarely show up in development?", options: ["The dev database is different", "Requests rarely run at the same time on a laptop", "Because of the ORM", "The bug is in the frontend"], answer: 1, explain: "The gap between read and write only gets filled when another request runs at the same moment." },
            { q: "Which stops two people buying the last ticket?", options: ["SELECT stock, then UPDATE stock = old_stock - 1", "UPDATE … SET stock = stock - 1 WHERE stock > 0, then check the rows changed", "Adding a cache", "Automatic retries"], answer: 1, explain: "The check and the decrement happen in one statement the database locks." },
            { q: "In default PostgreSQL, is wrapping read-then-write code in BEGIN/COMMIT enough on its own?", options: ["Yes, always", "No, two READ COMMITTED transactions can still read the same value", "Yes, with an ORM", "Depends on indexes"], answer: 1, explain: "Add FOR UPDATE, an atomic UPDATE, or a stricter isolation level." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Dua request, satu data: kenapa baca-lalu-tulis gagal, dan tiga cara memperbaikinya.", en: "Two requests, one piece of data: why read-then-write fails, and three ways to fix it." },
  minutes: 11,
  level: "lanjut",
  Body,
};
