import { NPlusOneFigure } from "@/figures/n-plus-one/NPlusOneFigure";
import { DATA, SIZE, SVG_BODY, TOTALS } from "@/figures/n-plus-one/geometry";
import { Code, Note } from "@/components/lesson/Code";
import { Quiz } from "@/components/lesson/Quiz";
import { pick, type Lesson } from "@/content/types";
import type { Lang } from "@/lib/i18n";

const T = TOTALS;

function Body({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const fmt = (ms: number) => (lang === "id" ? ms.toFixed(1).replace(".", ",") : ms.toFixed(1));
  const row = lang === "id" ? T.ROW_MS.toFixed(2).replace(".", ",") : T.ROW_MS.toFixed(2);
  const caption = t(
    `Kereta adalah satu round trip dari app ke database. N+1: 1 query mengambil ${T.N} post, lalu ${T.N} query terpisah untuk author tiap post, total ${T.N + 1} query, sekitar ${fmt(T.nplus1)} ms. Eager loading: 1 query post dan 1 query authors WHERE id IN (...), total 2 query, sekitar ${fmt(T.eager)} ms. Asumsi: round trip ${fmt(T.RTT_MS)} ms, eksekusi ${fmt(T.EXEC_MS)} ms per query, ${row} ms per baris.`,
    `The shuttle is one round trip from the app to the database. N+1: 1 query fetches ${T.N} posts, then ${T.N} separate queries fetch each post's author, ${T.N + 1} queries in total, about ${fmt(T.nplus1)} ms. Eager loading: 1 query for posts and 1 query for authors WHERE id IN (...), 2 queries in total, about ${fmt(T.eager)} ms. Assumes a ${fmt(T.RTT_MS)} ms round trip, ${fmt(T.EXEC_MS)} ms execution per query and ${row} ms per row.`,
  );
  return (
    <>
      <NPlusOneFigure svg={SVG_BODY} data={DATA} width={SIZE.width} height={SIZE.height} caption={caption} lang={lang} />

      <h2>{t("Masalahnya: query di dalam loop", "The problem: a query inside a loop")}</h2>
      {t(
        <p>
          Halaman menampilkan {T.N} post beserta nama penulisnya. Kode yang paling wajar ditulis adalah: ambil semua post, lalu untuk setiap post ambil author-nya. Hasilnya <strong>1 query</strong> untuk post dan <strong>N query</strong> untuk author: N+1.
        </p>,
        <p>
          A page shows {T.N} posts with their authors' names. The most natural code is: fetch the posts, then fetch the author for each post. That is <strong>1 query</strong> for the posts and <strong>N queries</strong> for the authors: N+1.
        </p>,
      )}
      <Code caption={t("Tampak tidak bersalah: tiap post.author memicu satu query", "Looks harmless: every post.author triggers a query")}>{`
const posts = await db.post.findMany({ take: 8 });     // 1 query
for (const post of posts) {
  const author = await db.author.findUnique({          // N queries
    where: { id: post.authorId },
  });
  console.log(post.title, author.name);
}`}</Code>
      {t(
        <p>
          Setiap query membayar round trip ke database, berapa pun kecil hasilnya. Untuk {T.N} post bedanya {fmt(T.nplus1)} ms lawan {fmt(T.eager)} ms. Untuk 100 post: <strong>{fmt(T.at100.nplus1)} ms</strong> lawan <strong>{fmt(T.at100.eager)} ms</strong>. Jumlah round trip tumbuh O(n), padahal bisa tetap 2.
        </p>,
        <p>
          Every query pays a round trip to the database, however small its result. For {T.N} posts the difference is {fmt(T.nplus1)} ms against {fmt(T.eager)} ms. For 100 posts: <strong>{fmt(T.at100.nplus1)} ms</strong> against <strong>{fmt(T.at100.eager)} ms</strong>. The number of round trips grows O(n), when it could stay at 2.
        </p>,
      )}

      <h2>{t("Perbaikannya: ambil sekaligus", "The fix: fetch it all at once")}</h2>
      <Code caption={t("Eager loading: 2 query, berapa pun jumlah post", "Eager loading: 2 queries, however many posts")}>{`
const posts = await db.post.findMany({
  take: 8,
  include: { author: true },   // 1 extra query: WHERE id IN (...)
});`}</Code>
      <Code caption={t("Tanpa ORM: kumpulkan id, satu query, cocokkan dengan Map (O(1) per post)", "Without an ORM: collect the ids, run one query, match with a Map (O(1) per post)")}>{`
const posts = await sql\`SELECT * FROM posts ORDER BY id LIMIT 8\`;
const ids = [...new Set(posts.map((p) => p.author_id))];
const authors = await sql\`SELECT * FROM authors WHERE id = ANY(\${ids})\`;
const byId = new Map(authors.map((a) => [a.id, a]));
for (const post of posts) console.log(post.title, byId.get(post.author_id).name);`}</Code>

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
            ["GraphQL", t("DataLoader (batch per request)", "DataLoader (batched per request)")],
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

      <Note title={t("Cara menemukannya", "How to spot it")}>
        {t(
          <>
            Nyalakan log query di development dan hitung query per request. Pola yang berulang dengan hanya id yang berbeda (<code>WHERE id = 3</code>, <code>WHERE id = 8</code>, …) hampir pasti N+1. Di kode buatan AI, cari <code>await</code> di dalam <code>for</code> atau <code>map</code> yang memanggil database.
          </>,
          <>
            Turn on query logging in development and count the queries per request. A repeating pattern where only the id changes (<code>WHERE id = 3</code>, <code>WHERE id = 8</code>, …) is almost always N+1. In AI-written code, look for an <code>await</code> inside a <code>for</code> or <code>map</code> that calls the database.
          </>,
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Halaman menampilkan 50 komentar beserta penulisnya dengan lazy loading. Berapa query yang dikirim?", options: ["2", "50", "51", "100"], answer: 2, explain: "1 query untuk komentar, lalu 1 query per komentar untuk penulisnya: 1 + 50 = 51." },
            { q: "Dengan eager loading, berapa query untuk 50 komentar beserta penulisnya?", options: ["1 atau 2", "26", "50", "51"], answer: 0, explain: "Satu query untuk komentar dan satu query WHERE id IN (...) untuk semua penulis, atau satu JOIN." },
            { q: "Kenapa N+1 lambat walaupun setiap query-nya cepat?", options: ["Database tidak bisa memproses query kecil", "Setiap query membayar round trip jaringan dan overhead eksekusi", "Query kecil tidak memakai index", "ORM selalu menambah delay"], answer: 1, explain: "Yang mahal adalah jumlah perjalanan, bukan isi tiap perjalanan. 100 round trip × 1,5 ms tetap 150 ms." },
            { q: "Struktur data apa yang membuat pencocokan author ke post O(1) setelah query IN?", options: ["Array yang dicari dengan find", "Hash map (Map) dari id ke author", "Stack", "Linked list"], answer: 1, explain: "Map dibangun sekali dari hasil query, lalu setiap post mengambil author-nya dengan map.get dalam O(1)." },
          ],
          [
            { q: "A page shows 50 comments with their authors using lazy loading. How many queries are sent?", options: ["2", "50", "51", "100"], answer: 2, explain: "1 query for the comments, then 1 query per comment for its author: 1 + 50 = 51." },
            { q: "With eager loading, how many queries for 50 comments and their authors?", options: ["1 or 2", "26", "50", "51"], answer: 0, explain: "One query for the comments and one WHERE id IN (...) query for all the authors, or a single JOIN." },
            { q: "Why is N+1 slow even when every query is fast?", options: ["Databases can't handle small queries", "Every query pays a network round trip and execution overhead", "Small queries don't use indexes", "ORMs always add delay"], answer: 1, explain: "What costs is the number of trips, not what each trip carries. 100 round trips × 1.5 ms is still 150 ms." },
            { q: "Which data structure makes matching authors to posts O(1) after the IN query?", options: ["An array searched with find", "A hash map (Map) from id to author", "A stack", "A linked list"], answer: 1, explain: "The Map is built once from the query result, then each post gets its author with map.get in O(1)." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Satu query untuk daftar, lalu satu query lagi untuk setiap baris: kenapa itu lambat dan cara mengambil semuanya sekaligus.", en: "One query for the list, then one more for every row: why that is slow, and how to fetch everything at once." },
  minutes: 10,
  level: "dasar",
  Body,
};
