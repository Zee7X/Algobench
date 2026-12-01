import { NPlusOneFigure } from "@/figures/n-plus-one/NPlusOneFigure";
import { DATA, SIZE, SVG_BODY, TOTALS } from "@/figures/n-plus-one/geometry";
import { Code, Note } from "@/components/lesson/Code";
import { Quiz } from "@/components/lesson/Quiz";
import type { Lesson } from "@/content/types";

const fmt = (ms: number) => ms.toFixed(1).replace(".", ",");
const T = TOTALS;
const caption = `Kereta adalah satu round trip dari app ke database. N+1: 1 query mengambil ${T.N} post, lalu ${T.N} query terpisah untuk author tiap post, total ${T.N + 1} query, sekitar ${fmt(T.nplus1)} ms. Eager loading: 1 query post dan 1 query authors WHERE id IN (...), total 2 query, sekitar ${fmt(T.eager)} ms. Asumsi: round trip ${fmt(T.RTT_MS)} ms, eksekusi ${fmt(T.EXEC_MS)} ms per query, ${T.ROW_MS.toFixed(2).replace(".", ",")} ms per baris.`;

function Body() {
  return (
    <>
      <NPlusOneFigure svg={SVG_BODY} data={DATA} width={SIZE.width} height={SIZE.height} caption={caption} />

      <h2>Masalahnya: query di dalam loop</h2>
      <p>
        Halaman menampilkan {T.N} post beserta nama penulisnya. Kode yang paling wajar ditulis adalah: ambil semua post, lalu untuk setiap post ambil author-nya. Hasilnya <strong>1 query</strong> untuk post dan <strong>N query</strong> untuk author: N+1.
      </p>
      <Code caption="Tampak tidak bersalah: tiap post.author memicu satu query">{`
const posts = await db.post.findMany({ take: 8 });     // 1 query
for (const post of posts) {
  const author = await db.author.findUnique({          // N query
    where: { id: post.authorId },
  });
  console.log(post.title, author.name);
}`}</Code>
      <p>
        Setiap query membayar round trip ke database, berapa pun kecil hasilnya. Untuk {T.N} post bedanya {fmt(T.nplus1)} ms lawan {fmt(T.eager)} ms. Untuk 100 post: <strong>{fmt(T.at100.nplus1)} ms</strong> lawan <strong>{fmt(T.at100.eager)} ms</strong>. Biayanya tumbuh O(n) dalam jumlah round trip, padahal bisa tetap 2.
      </p>

      <h2>Perbaikannya: ambil sekaligus</h2>
      <Code caption="Eager loading: 2 query, berapa pun jumlah post">{`
const posts = await db.post.findMany({
  take: 8,
  include: { author: true },   // 1 query tambahan: WHERE id IN (...)
});`}</Code>
      <Code caption="Tanpa ORM: kumpulkan id, satu query, cocokkan dengan Map (O(1) per post)">{`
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
            ["Django", "Post.objects.select_related(\"author\")"],
            ["Laravel (Eloquent)", "Post::with('author')"],
            ["Sequelize", "include: [Author]"],
            ["GraphQL", "DataLoader (batch per request)"],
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

      <Note title="Cara menemukannya">
        Nyalakan log query di development dan hitung query per request. Pola yang berulang dengan hanya id yang berbeda (<code>WHERE id = 3</code>, <code>WHERE id = 8</code>, …) hampir pasti N+1. Di kode buatan AI, cari <code>await</code> di dalam <code>for</code> atau <code>map</code> yang memanggil database.
      </Note>

      <Quiz
        questions={[
          {
            q: "Halaman menampilkan 50 komentar beserta penulisnya dengan lazy loading. Berapa query yang dikirim?",
            options: ["2", "50", "51", "100"],
            answer: 2,
            explain: "1 query untuk komentar, lalu 1 query per komentar untuk penulisnya: 1 + 50 = 51.",
          },
          {
            q: "Dengan eager loading, berapa query untuk 50 komentar beserta penulisnya?",
            options: ["1 atau 2", "26", "50", "51"],
            answer: 0,
            explain: "Satu query untuk komentar dan satu query WHERE id IN (...) untuk semua penulis, atau satu JOIN.",
          },
          {
            q: "Kenapa N+1 lambat walaupun setiap query-nya cepat?",
            options: ["Database tidak bisa memproses query kecil", "Setiap query membayar round trip jaringan dan overhead eksekusi", "Query kecil tidak memakai index", "ORM selalu menambah delay"],
            answer: 1,
            explain: "Yang mahal adalah jumlah perjalanan, bukan isi tiap perjalanan. 100 round trip × 1,5 ms tetap 150 ms.",
          },
          {
            q: "Struktur data apa yang membuat pencocokan author ke post O(1) setelah query IN?",
            options: ["Array yang dicari dengan find", "Hash map (Map) dari id ke author", "Stack", "Linked list"],
            answer: 1,
            explain: "Map dibangun sekali dari hasil query, lalu setiap post mengambil author-nya dengan map.get dalam O(1).",
          },
        ]}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: "Satu query untuk daftar, lalu satu query lagi untuk setiap baris: kenapa itu lambat dan cara mengambil semuanya sekaligus.",
  minutes: 10,
  level: "dasar",
  Body,
};
