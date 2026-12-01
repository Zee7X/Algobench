import { PageFigure } from "@/figures/b1/Figures";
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
          <p>Pagination dengan <code>OFFSET</code> membuat database membaca lalu membuang semua baris sebelum halaman yang diminta, jadi halaman yang jauh makin lambat. Cursor pagination mengingat nilai terakhir yang sudah dikirim (misalnya id) dan meminta <code>WHERE id &gt; cursor</code>, sehingga setiap halaman sama cepatnya. Cursor juga tidak mengulang atau melewatkan baris saat data baru masuk.</p>,
          <p>Pagination with <code>OFFSET</code> makes the database read and throw away every row before the page you asked for, so far pages get slower and slower. Cursor pagination remembers the last value already sent (say an id) and asks for <code>WHERE id &gt; cursor</code>, so every page is equally fast. A cursor also doesn't repeat or skip rows when new data arrives.</p>,
        )}
      </Gist>

      <PageFigure lang={lang} />

      <h2>{t("Kenapa OFFSET makin lambat", "Why OFFSET gets slower")}</h2>
      {t(
        <p>
          <code>OFFSET 40000</code> tidak berarti "lompat ke baris 40.001". Database tidak tahu di mana baris itu tanpa menghitung. Ia membaca 40.000 baris, membuangnya, lalu mengirim 20 berikutnya. Seperti membaca buku dari halaman 1 setiap kali Anda ingin melanjutkan dari halaman 400. Halaman pertama cepat, halaman ke-2.000 butuh beberapa detik.
        </p>,
        <p>
          <code>OFFSET 40000</code> doesn't mean "jump to row 40,001". The database can't know where that row is without counting. It reads 40,000 rows, discards them, then sends the next 20. Like reading a book from page 1 every time you want to carry on from page 400. Page one is fast; page 2,000 takes seconds.
        </p>,
      )}

      <h2>{t("Masalah kedua: data yang bergeser", "The second problem: shifting data")}</h2>
      {t(
        <p>
          Pengguna membuka halaman 1 feed (urut terbaru). Sementara ia membaca, 3 postingan baru masuk. Ia membuka halaman 2 dengan <code>OFFSET 20</code>, tapi sekarang semua baris bergeser 3 posisi. Tiga postingan terakhir dari halaman 1 muncul lagi di atas halaman 2. Kalau ada yang dihapus, sebaliknya: baris dilewati tanpa pernah tampil. Cursor tidak punya masalah ini, karena ia bertanya "setelah postingan X", bukan "setelah 20 baris".
        </p>,
        <p>
          A user opens page 1 of a feed (newest first). While they read, 3 new posts arrive. They open page 2 with <code>OFFSET 20</code>, but every row has now shifted 3 places. The last three posts from page 1 show up again at the top of page 2. If something is deleted, the opposite happens: rows are skipped and never shown. A cursor doesn't have this problem, because it asks "after post X", not "after 20 rows".
        </p>,
      )}
      <Code caption={t("Offset dan cursor", "Offset and cursor")}>{`
-- offset: slower the deeper you go, shifts when data changes
SELECT * FROM posts ORDER BY created_at DESC, id DESC
LIMIT 20 OFFSET 40000;

-- cursor: the client sends back the last (created_at, id) it saw
SELECT * FROM posts
WHERE (created_at, id) < ('2026-11-20 10:15:00', 98231)
ORDER BY created_at DESC, id DESC
LIMIT 20;
-- needs: CREATE INDEX ON posts (created_at DESC, id DESC);`}</Code>
      {t(
        <p>Perhatikan <code>id</code> sebagai pemecah seri. Dua postingan bisa punya <code>created_at</code> yang sama persis; tanpa kolom unik, cursor bisa melewatkan salah satunya (lihat topik stabilitas sort).</p>,
        <p>Note <code>id</code> as the tie-breaker. Two posts can share the exact same <code>created_at</code>; without a unique column, the cursor can skip one of them (see the sort stability topic).</p>,
      )}

      <h2>{t("Kapan memakai yang mana", "When to use which")}</h2>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th />
              <th>OFFSET</th>
              <th>Cursor</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{t("Lompat ke halaman 37", "Jump to page 37")}</td>
              <td>{t("Bisa", "Yes")}</td>
              <td>{t("Tidak", "No")}</td>
            </tr>
            <tr>
              <td>{t("Halaman jauh", "Deep pages")}</td>
              <td>{t("Lambat", "Slow")}</td>
              <td>{t("Sama cepat", "Just as fast")}</td>
            </tr>
            <tr>
              <td>{t("Data berubah saat dibaca", "Data changing while paging")}</td>
              <td>{t("Baris terulang atau hilang", "Rows repeat or vanish")}</td>
              <td>{t("Aman", "Safe")}</td>
            </tr>
            <tr>
              <td>{t("Cocok untuk", "Good for")}</td>
              <td>{t("tabel admin kecil", "small admin tables")}</td>
              <td>{t("feed, infinite scroll, API publik, ekspor", "feeds, infinite scroll, public APIs, exports")}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <Note title={t("Di API sungguhan", "In real APIs")}>
        {t(
          "Stripe, GitHub, dan Slack memakai cursor: respons berisi next_cursor (biasanya string terenkode) yang dikirim balik untuk halaman berikutnya. Mengenkode cursor sebagai string acak membuat klien tidak bergantung pada isinya, sehingga Anda bebas mengubah kolom urutan nanti.",
          "Stripe, GitHub and Slack use cursors: the response includes a next_cursor (usually an encoded string) that you send back for the next page. Encoding the cursor as an opaque string keeps clients from depending on what's inside, so you're free to change the sort columns later.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "LIMIT 20 OFFSET 100000. Berapa baris yang kira-kira dibaca database?", options: ["20", "100.020", "100.000", "Tergantung index"], answer: 1, explain: "Semua baris sebelum offset dibaca lalu dibuang, ditambah 20 yang dikirim." },
            { q: "Kenapa feed dengan OFFSET kadang menampilkan postingan yang sama dua kali?", options: ["Bug di frontend", "Postingan baru menggeser posisi semua baris", "Cache", "Index rusak"], answer: 1, explain: "OFFSET menghitung posisi, dan posisi berubah saat data baru masuk." },
            { q: "Kenapa cursor biasanya menyertakan id selain created_at?", options: ["Supaya lebih pendek", "Sebagai pemecah seri untuk waktu yang sama", "Karena wajib di SQL", "Supaya aman"], answer: 1, explain: "Tanpa kolom unik, baris dengan created_at sama bisa terlewat di batas halaman." },
          ],
          [
            { q: "LIMIT 20 OFFSET 100000. Roughly how many rows does the database read?", options: ["20", "100,020", "100,000", "Depends on the index"], answer: 1, explain: "Every row before the offset is read and discarded, plus the 20 that are sent." },
            { q: "Why does an OFFSET feed sometimes show the same post twice?", options: ["A frontend bug", "New posts shift every row's position", "Caching", "A broken index"], answer: 1, explain: "OFFSET counts positions, and positions change when new data arrives." },
            { q: "Why does a cursor usually include id as well as created_at?", options: ["To be shorter", "As a tie-breaker for equal timestamps", "SQL requires it", "For security"], answer: 1, explain: "Without a unique column, rows sharing a created_at can be skipped at a page boundary." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Kenapa halaman yang jauh makin lambat dengan OFFSET, dan kenapa cursor tidak.", en: "Why deep pages get slower with OFFSET, and why cursors don't." },
  minutes: 9,
  level: "menengah",
  Body,
};
