import { NPlusOneFigure } from "@/figures/n-plus-one/NPlusOneFigure";
import { DATA, SIZE, SVG_BODY, TOTALS } from "@/figures/n-plus-one/geometry";
import { Code, Gist, Note } from "@/components/lesson/Code";
import { Quiz } from "@/components/lesson/Quiz";
import { pick, type Lesson } from "@/content/types";
import type { Lang } from "@/lib/i18n";

const T = TOTALS;

function Body({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const fmt = (ms: number) => (lang === "id" ? ms.toFixed(1).replace(".", ",") : ms.toFixed(1));
  const row = lang === "id" ? T.ROW_MS.toFixed(2).replace(".", ",") : T.ROW_MS.toFixed(2);
  const caption = t(
    `Setiap perjalanan kereta adalah satu permintaan (query) dari aplikasi ke database. N+1: 1 query untuk ${T.N} artikel, lalu ${T.N} query terpisah untuk penulis tiap artikel, total ${T.N + 1} query, sekitar ${fmt(T.nplus1)} ms. Eager loading: 1 query untuk artikel dan 1 query untuk semua penulisnya, total 2 query, sekitar ${fmt(T.eager)} ms. Asumsi: perjalanan bolak-balik ${fmt(T.RTT_MS)} ms, pengerjaan ${fmt(T.EXEC_MS)} ms per query, ${row} ms per baris data.`,
    `Every shuttle trip is one request (query) from the app to the database. N+1: 1 query for ${T.N} articles, then ${T.N} separate queries for each article's author, ${T.N + 1} queries in total, about ${fmt(T.nplus1)} ms. Eager loading: 1 query for the articles and 1 query for all their authors, 2 queries in total, about ${fmt(T.eager)} ms. Assumes a ${fmt(T.RTT_MS)} ms round trip, ${fmt(T.EXEC_MS)} ms of work per query and ${row} ms per row of data.`,
  );
  return (
    <>
      <Gist title={t("Intinya", "In short")}>
        {t(
          <>
            <p>N+1 terjadi saat aplikasi mengambil daftar data, lalu bolak-balik ke database sekali lagi untuk setiap barisnya.</p>
            <p>Perbaikannya: ambil semua data pendukung sekaligus, sehingga jumlah perjalanannya tetap 2, berapa pun panjang daftarnya.</p>
          </>,
          <>
            <p>N+1 happens when an app fetches a list, then goes back to the database once more for every row in it.</p>
            <p>The fix: fetch all the related data in one go, so the number of trips stays at 2, however long the list is.</p>
          </>,
        )}
      </Gist>

      <NPlusOneFigure svg={SVG_BODY} data={DATA} width={SIZE.width} height={SIZE.height} caption={caption} lang={lang} />

      <h2>{t("Seperti belanja yang bolak-balik", "Like shopping with too many trips")}</h2>
      {t(
        <>
          <p>
            Anda butuh 8 barang dari gudang. Cara pertama: ke gudang, ambil daftar barang, pulang. Lalu ke gudang lagi untuk barang pertama, pulang. Ke gudang lagi untuk barang kedua, pulang. Begitu terus sampai 8 kali. Total 9 perjalanan. Cara kedua: ke gudang membawa daftar lengkap, dan pulang membawa semuanya. Cukup 2 perjalanan.
          </p>
          <p>
            Di figure, gudangnya adalah <strong>database</strong>, kereta adalah satu <strong>query</strong> (permintaan data), dan rak di depan adalah halaman yang sedang disiapkan aplikasi. Setiap kali kereta berangkat, satu pin penghitung naik. Tekan kedua mode dan bandingkan jumlah pinnya.
          </p>
        </>,
        <>
          <p>
            You need 8 items from a warehouse. Option one: go to the warehouse, get the list, come home. Go back for the first item, come home. Go back for the second, come home. And so on, 8 times. Nine trips in all. Option two: go with the full list and come home with everything. Two trips.
          </p>
          <p>
            In the figure the warehouse is the <strong>database</strong>, the shuttle is one <strong>query</strong> (a request for data), and the tray at the front is the page the app is building. Every time the shuttle leaves, one counter pin goes up. Try both modes and compare the pins.
          </p>
        </>,
      )}

      <h2>{t("Bagaimana ini terjadi di kode", "How it happens in code")}</h2>
      {t(
        <p>
          Contohnya halaman blog yang menampilkan {T.N} artikel beserta nama penulisnya. Kode yang paling wajar ditulis terlihat tidak bersalah:
        </p>,
        <p>Take a blog page that shows {T.N} articles with their authors' names. The most natural code looks harmless:</p>,
      )}
      <Code caption={t("1 query untuk artikel, lalu 1 query lagi untuk setiap artikel", "1 query for the articles, then 1 more for every article")}>{`
const posts = await db.post.findMany({ take: 8 });     // trip 1: the list
for (const post of posts) {
  const author = await db.author.findUnique({          // trips 2 to 9: one per post
    where: { id: post.authorId },
  });
  console.log(post.title, author.name);
}`}</Code>
      {t(
        <p>
          Setiap query harus menempuh perjalanan ke database dan kembali, sekecil apa pun datanya. Untuk {T.N} artikel bedanya {fmt(T.nplus1)} ms lawan {fmt(T.eager)} ms. Untuk 100 artikel: <strong>{fmt(T.at100.nplus1)} ms</strong> lawan <strong>{fmt(T.at100.eager)} ms</strong>. Yang mahal bukan isinya, tapi jumlah perjalanannya.
        </p>,
        <p>
          Every query has to travel to the database and back, however little data it carries. For {T.N} articles the difference is {fmt(T.nplus1)} ms against {fmt(T.eager)} ms. For 100 articles: <strong>{fmt(T.at100.nplus1)} ms</strong> against <strong>{fmt(T.at100.eager)} ms</strong>. What costs is not the load, but the number of trips.
        </p>,
      )}
      {t(
        <p>Masalah ini sering lolos karena di laptop database-nya dekat dan datanya sedikit. Di server sungguhan dengan ribuan pengunjung, perjalanan kecil itu menumpuk.</p>,
        <p>It often slips through because on a laptop the database is close and the data is small. On a real server with thousands of visitors, those little trips pile up.</p>,
      )}

      <h2>{t("Perbaikannya: ambil sekaligus", "The fix: fetch it all at once")}</h2>
      {t(
        <p>
          Hampir semua ORM (library yang menghubungkan kode ke database) punya cara untuk bilang "sekalian ambil penulisnya". Istilahnya <strong>eager loading</strong>.
        </p>,
        <p>
          Almost every ORM (the library that connects your code to the database) has a way to say "fetch the authors too while you're at it". It is called <strong>eager loading</strong>.
        </p>,
      )}
      <Code caption={t("2 query, berapa pun jumlah artikelnya", "2 queries, however many articles")}>{`
const posts = await db.post.findMany({
  take: 8,
  include: { author: true },   // one extra query fetches every author at once
});`}</Code>
      <div className="table-scroll">
        <table className="bo-table">
          <thead>
            <tr>
              <th scope="col">Framework</th>
              <th scope="col">Eager loading</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Prisma", "include: { author: true }"],
              ["Rails (ActiveRecord)", "Post.includes(:author)"],
              ["Django", 'Post.objects.select_related("author")'],
              ["Laravel (Eloquent)", "Post::with('author')"],
              ["Sequelize", "include: [Author]"],
              ["GraphQL", "DataLoader"],
            ].map(([fw, code]) => (
              <tr key={fw}>
                <th scope="row">{fw}</th>
                <td>
                  <code>{code}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {t(<p>Tanpa ORM, idenya sama: kumpulkan semua id penulis, ambil semuanya dengan satu query, lalu cocokkan di aplikasi.</p>, <p>Without an ORM the idea is the same: collect every author id, fetch them all in one query, then match them up in the app.</p>)}
      <Code caption={t("Satu query untuk semua penulis, lalu dicocokkan dengan Map", "One query for every author, then matched with a Map")}>{`
const posts = await sql\`SELECT * FROM posts ORDER BY id LIMIT 8\`;
const ids = [...new Set(posts.map((p) => p.author_id))];
const authors = await sql\`SELECT * FROM authors WHERE id = ANY(\${ids})\`;
const byId = new Map(authors.map((a) => [a.id, a]));    // instant lookup by id
for (const post of posts) console.log(post.title, byId.get(post.author_id).name);`}</Code>

      <Note title={t("Cara menemukannya", "How to spot it")}>
        {t(
          <>
            Nyalakan log query saat development dan lihat apa yang dikirim ke database untuk satu halaman. Kalau ada query yang sama berulang dan hanya id-nya yang berbeda (<code>WHERE id = 3</code>, <code>WHERE id = 8</code>, …), hampir pasti itu N+1. Di kode, cari <code>await</code> yang memanggil database di dalam <code>for</code> atau <code>map</code>.
          </>,
          <>
            Turn on query logging in development and look at what one page sends to the database. If the same query repeats with only the id changing (<code>WHERE id = 3</code>, <code>WHERE id = 8</code>, …), it is almost always N+1. In code, look for an <code>await</code> that calls the database inside a <code>for</code> or <code>map</code>.
          </>,
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Halaman menampilkan 50 komentar beserta penulisnya, dan penulis diambil satu per satu. Berapa query yang dikirim?", options: ["2", "50", "51", "100"], answer: 2, explain: "1 query untuk daftar komentar, lalu 1 query untuk penulis setiap komentar: 1 + 50 = 51." },
            { q: "Dengan eager loading, berapa query untuk 50 komentar beserta penulisnya?", options: ["Sekitar 2", "26", "50", "51"], answer: 0, explain: "Satu query untuk komentar dan satu query untuk semua penulisnya sekaligus." },
            { q: "Kenapa N+1 lambat padahal setiap query-nya cepat?", options: ["Database tidak bisa mengerjakan query kecil", "Setiap query butuh perjalanan bolak-balik ke database, dan perjalanannya terlalu banyak", "Query kecil tidak memakai index", "ORM selalu menambah jeda"], answer: 1, explain: "Seratus perjalanan kecil tetap seratus perjalanan. Yang mahal adalah jumlahnya." },
            { q: "Setelah mengambil semua penulis dalam satu query, struktur data apa yang membuat pencocokannya cepat?", options: ["Array yang dicari dengan find", "Map dari id ke penulis", "Stack", "Queue"], answer: 1, explain: "Map dibuat sekali, lalu setiap artikel langsung menemukan penulisnya berdasarkan id." },
          ],
          [
            { q: "A page shows 50 comments with their authors, and authors are fetched one at a time. How many queries are sent?", options: ["2", "50", "51", "100"], answer: 2, explain: "1 query for the list of comments, then 1 query for each comment's author: 1 + 50 = 51." },
            { q: "With eager loading, how many queries for 50 comments and their authors?", options: ["About 2", "26", "50", "51"], answer: 0, explain: "One query for the comments and one query for all their authors at once." },
            { q: "Why is N+1 slow when every single query is fast?", options: ["Databases can't handle small queries", "Every query needs a round trip to the database, and there are too many trips", "Small queries don't use indexes", "ORMs always add a delay"], answer: 1, explain: "A hundred small trips are still a hundred trips. What costs is how many there are." },
            { q: "After fetching every author in one query, which data structure makes matching them fast?", options: ["An array searched with find", "A Map from id to author", "A stack", "A queue"], answer: 1, explain: "The Map is built once, then each article finds its author by id straight away." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Satu permintaan untuk daftar, lalu satu lagi untuk setiap barisnya: kenapa itu lambat, dan cara mengambil semuanya sekaligus.", en: "One request for the list, then one more for every row: why that is slow, and how to fetch everything at once." },
  minutes: 10,
  level: "dasar",
  Body,
};
