import { BfsFigure } from "@/figures/m8/Figures";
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
          <p>Breadth-first search (BFS) menjelajahi graph dari satu titik, lapis demi lapis: semua yang berjarak 1 edge, lalu semua yang berjarak 2, dan seterusnya. Ia memakai antrean dan menandai node yang sudah dilihat. Hasilnya: rute dengan jumlah edge paling sedikit ke setiap node, dalam O(V + E).</p>,
          <p>Breadth-first search (BFS) explores a graph from one starting point, layer by layer: everything 1 edge away, then everything 2 away, and so on. It uses a queue and marks nodes it has seen. The result: the route with the fewest edges to every node, in O(V + E).</p>,
        )}
      </Gist>

      <BfsFigure lang={lang} />

      <h2>{t("Seperti riak di kolam", "Like ripples in a pond")}</h2>
      {t(
        <p>
          Lempar batu ke kolam: riak pertama menyentuh semua yang dekat, riak kedua sedikit lebih jauh. Tidak ada titik di jarak 3 yang tersentuh sebelum semua titik di jarak 2. Antrean membuat BFS bekerja seperti itu: node yang ditemukan lebih dulu (lebih dekat) diproses lebih dulu.
        </p>,
        <p>
          Throw a stone into a pond: the first ripple reaches everything close by, the second a little further. Nothing 3 away is touched before everything 2 away. The queue makes BFS work that way: nodes found earlier (closer) are processed earlier.
        </p>,
      )}
      <Code caption={t("BFS dengan jarak dan rute", "BFS with distances and routes")}>{`
function bfs(graph, start) {
  const dist = new Map([[start, 0]]);
  const from = new Map();                 // who found each node
  const queue = [start];
  for (let i = 0; i < queue.length; i++) {   // reading by index avoids shift(), which is O(n)
    const v = queue[i];
    for (const u of graph.get(v) ?? []) {
      if (dist.has(u)) continue;          // seen already: skip, or we loop forever on cycles
      dist.set(u, dist.get(v) + 1);
      from.set(u, v);
      queue.push(u);
    }
  }
  return { dist, from };
}

// route to a target: follow 'from' backwards
function route(from, target) {
  const path = [target];
  while (from.has(path[0])) path.unshift(from.get(path[0]));
  return path;
}`}</Code>

      <h2>{t("Kenapa harus menandai yang sudah dilihat", "Why you must mark what you've seen")}</h2>
      {t(
        <p>
          Tree tidak punya siklus, jadi penelusuran pasti berhenti. Graph punya: A ke B, B ke C, C kembali ke A. Tanpa tanda "sudah dilihat", BFS akan memasukkan A lagi, lalu B lagi, selamanya. Tandai node saat ia <em>dimasukkan</em> ke antrean, bukan saat diambil, supaya satu node tidak masuk antrean berkali-kali.
        </p>,
        <p>
          A tree has no cycles, so a traversal always ends. A graph does: A to B, B to C, C back to A. Without a "seen" mark, BFS would add A again, then B again, forever. Mark a node when it's <em>added</em> to the queue, not when it's taken out, so no node is queued more than once.
        </p>,
      )}

      <h2>{t("Di mana Anda menemuinya", "Where you meet it")}</h2>
      {t(
        <ul>
          <li>"Teman dari teman" dan "orang yang mungkin Anda kenal": node berjarak 2.</li>
          <li>Jumlah langkah paling sedikit di game grid atau labirin.</li>
          <li>Web crawler yang menjelajah situs lapis demi lapis dari halaman utama.</li>
          <li>Mencari semua layanan yang terdampak kalau satu layanan mati.</li>
        </ul>,
        <ul>
          <li>"Friends of friends" and "people you may know": nodes 2 away.</li>
          <li>The fewest moves in a grid game or a maze.</li>
          <li>A web crawler exploring a site layer by layer from the home page.</li>
          <li>Finding every service affected when one service goes down.</li>
        </ul>,
      )}

      <Note title={t("Batasannya", "Its limit")}>
        {t(
          "BFS memberi rute dengan edge paling sedikit, bukan rute terpendek kalau edge punya panjang berbeda. Di figure, A - B - D - F hanya 3 jalan, tapi panjangnya 11. Untuk jalan dengan panjang, pakai Dijkstra (dua topik lagi).",
          "BFS gives the route with the fewest edges, not the shortest route when edges have different lengths. In the figure, A - B - D - F is only 3 roads, but its length is 11. For roads with lengths, use Dijkstra (two topics on).",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Struktur data apa yang membuat BFS menjelajah lapis demi lapis?", options: ["Stack", "Queue", "Heap", "Hash set saja"], answer: 1, explain: "Yang ditemukan lebih dulu diproses lebih dulu, jadi lapis dekat selesai sebelum lapis jauh." },
            { q: "Apa yang terjadi kalau BFS tidak menandai node yang sudah dilihat, di graph yang punya siklus?", options: ["Lebih cepat", "Berjalan selamanya atau memproses node berkali-kali", "Hasilnya sama", "Error compile"], answer: 1, explain: "Siklus membawa penelusuran kembali ke node lama berulang-ulang." },
            { q: "BFS di graph tanpa bobot memberi…", options: ["Rute terpanjang", "Rute dengan jumlah edge paling sedikit", "Urutan acak", "Rute terpendek berdasarkan panjang jalan"], answer: 1, explain: "Tanpa bobot, jumlah edge adalah jaraknya. Dengan bobot, butuh Dijkstra." },
          ],
          [
            { q: "Which data structure makes BFS explore layer by layer?", options: ["A stack", "A queue", "A heap", "Just a hash set"], answer: 1, explain: "Whatever was found first is processed first, so near layers finish before far ones." },
            { q: "What happens if BFS doesn't mark seen nodes, in a graph with a cycle?", options: ["It's faster", "It runs forever or processes nodes many times", "Same result", "A compile error"], answer: 1, explain: "A cycle leads the search back to old nodes again and again." },
            { q: "On an unweighted graph, BFS gives…", options: ["The longest route", "The route with the fewest edges", "A random order", "The shortest route by road length"], answer: 1, explain: "Without weights, the number of edges is the distance. With weights, you need Dijkstra." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Menjelajah graph lapis demi lapis dengan antrean: rute dengan edge paling sedikit.", en: "Exploring a graph layer by layer with a queue: the route with the fewest edges." },
  minutes: 9,
  level: "menengah",
  Body,
};
