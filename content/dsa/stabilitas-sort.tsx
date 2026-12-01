import { StabilityFigure } from "@/figures/m4/Figures";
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
          <p>Sort yang <strong>stabil</strong> menjaga urutan asli data yang nilainya sama. Kalau Ana dan Dedi sama-sama punya skor 3 dan Ana datang lebih dulu, setelah diurutkan Ana tetap di depan Dedi. Ini penting setiap kali Anda mengurutkan menurut lebih dari satu kolom.</p>,
          <p>A <strong>stable</strong> sort keeps the original order of items whose values are equal. If Ana and Dedi both score 3 and Ana came first, Ana is still ahead of Dedi after sorting. This matters whenever you sort by more than one column.</p>,
        )}
      </Gist>

      <StabilityFigure lang={lang} />

      <h2>{t("Kenapa ini penting", "Why it matters")}</h2>
      {t(
        <p>
          Bayangkan tabel pesanan di aplikasi admin. Pengguna mengklik kolom "tanggal", lalu mengklik kolom "status". Ia berharap pesanan dikelompokkan menurut status, dan di dalam setiap status tetap urut menurut tanggal. Itu hanya terjadi kalau sort kedua stabil. Kalau tidak, urutan tanggal di dalam status yang sama menjadi acak, dan pengguna mengira ada data yang hilang.
        </p>,
        <p>
          Picture an orders table in an admin app. The user clicks the "date" column, then the "status" column. They expect orders grouped by status, and within each status still in date order. That only happens if the second sort is stable. If not, the date order within each status gets scrambled, and the user thinks data has gone missing.
        </p>,
      )}

      <h2>{t("Mana yang stabil", "Which sorts are stable")}</h2>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>{t("Stabil", "Stable")}</th>
              <th>{t("Tidak stabil", "Not stable")}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>insertion sort, bubble sort, merge sort, TimSort</td>
              <td>selection sort, quick sort, heap sort</td>
            </tr>
          </tbody>
        </table>
      </div>
      {t(
        <p>
          Polanya: sort yang hanya menukar tetangga, atau yang memilih sisi kiri saat nilainya sama (<code>&lt;=</code> di merge), bersifat stabil. Sort yang menukar data dari jauh, seperti selection sort, bisa melempar data melewati data lain yang nilainya sama.
        </p>,
        <p>
          The pattern: sorts that only swap neighbours, or that take the left side on a tie (<code>&lt;=</code> in merge), are stable. Sorts that swap items from far away, like selection sort, can throw an item past others with the same value.
        </p>,
      )}
      <Code caption={t("Mengurutkan menurut dua kolom", "Sorting by two columns")}>{`
// Since ES2019, Array.prototype.sort is guaranteed to be stable.
orders.sort((a, b) => a.date.localeCompare(b.date));     // first by date
orders.sort((a, b) => a.status.localeCompare(b.status)); // then by status:
// within each status, orders stay in date order

// Or do it in one pass with a tie-breaker:
orders.sort((a, b) =>
  a.status.localeCompare(b.status) || a.date.localeCompare(b.date));`}</Code>

      <Note title={t("Yang perlu diwaspadai", "What to watch for")}>
        {t(
          "Sort bawaan JavaScript stabil sejak ES2019, dan Python selalu stabil. Tapi sort di database tidak menjamin urutan untuk nilai yang sama: ORDER BY status saja bisa memberi urutan berbeda di setiap query, sehingga pagination melompati atau mengulang baris. Tambahkan kolom unik sebagai pemecah seri, misalnya ORDER BY status, id.",
          "JavaScript's built-in sort has been stable since ES2019, and Python's always has been. But database sorts make no promise about ties: ORDER BY status alone can return a different order on each query, so pagination skips or repeats rows. Add a unique column as a tie-breaker, such as ORDER BY status, id.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Apa arti sort yang stabil?", options: ["Tidak pernah error", "Data dengan nilai sama tetap dalam urutan aslinya", "Selalu O(n log n)", "Tidak memakai memori tambahan"], answer: 1, explain: "Stabil hanya berbicara tentang urutan data yang dianggap sama." },
            { q: "Mana yang tidak stabil?", options: ["Insertion sort", "Merge sort", "Selection sort", "TimSort"], answer: 2, explain: "Selection sort menukar elemen dari jauh, sehingga bisa melompati elemen lain yang bernilai sama." },
            { q: "Query ORDER BY status LIMIT 20 OFFSET 20 kadang mengulang baris dari halaman pertama. Perbaikannya?", options: ["Hapus LIMIT", "Tambahkan kolom unik sebagai pemecah seri: ORDER BY status, id", "Pakai OFFSET lebih besar", "Urutkan di frontend"], answer: 1, explain: "Tanpa pemecah seri, database bebas menyusun baris dengan status sama dalam urutan berbeda di setiap query." },
          ],
          [
            { q: "What does a stable sort mean?", options: ["It never errors", "Items with equal values keep their original order", "It is always O(n log n)", "It uses no extra memory"], answer: 1, explain: "Stability is only about the order of items considered equal." },
            { q: "Which one is not stable?", options: ["Insertion sort", "Merge sort", "Selection sort", "TimSort"], answer: 2, explain: "Selection sort swaps elements from far away, so it can jump an item over others with the same value." },
            { q: "A query with ORDER BY status LIMIT 20 OFFSET 20 sometimes repeats rows from page one. The fix?", options: ["Remove LIMIT", "Add a unique tie-breaker: ORDER BY status, id", "Use a bigger OFFSET", "Sort on the frontend"], answer: 1, explain: "Without a tie-breaker, the database is free to order rows with the same status differently on every query." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Apakah data yang nilainya sama tetap dalam urutan aslinya, dan kenapa itu penting untuk tabel dan pagination.", en: "Whether items with equal values keep their original order, and why that matters for tables and pagination." },
  minutes: 7,
  level: "menengah",
  Body,
};
