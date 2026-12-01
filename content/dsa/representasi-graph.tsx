import { RepresentFigure } from "@/figures/m8/Figures";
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
          <p>Graph adalah sekumpulan node (titik) yang dihubungkan edge (garis). Berbeda dengan tree, graph boleh punya siklus dan tidak punya akar. Ada dua cara umum menyimpannya: <strong>adjacency list</strong> (setiap node menyimpan daftar tetangganya) dan <strong>adjacency matrix</strong> (tabel node × node). Hampir selalu yang dipakai adalah list.</p>,
          <p>A graph is a set of nodes (points) joined by edges (lines). Unlike a tree, a graph may have cycles and has no root. There are two common ways to store one: an <strong>adjacency list</strong> (each node keeps a list of its neighbours) and an <strong>adjacency matrix</strong> (a nodes × nodes table). The list is almost always the one used.</p>,
        )}
      </Gist>

      <RepresentFigure lang={lang} />

      <h2>{t("Graph ada di mana-mana", "Graphs are everywhere")}</h2>
      {t(
        <ul>
          <li>Peta: kota adalah node, jalan adalah edge, panjang jalan adalah <em>bobot</em>.</li>
          <li>Media sosial: orang adalah node, pertemanan adalah edge. "Mengikuti" adalah edge <em>berarah</em>: A mengikuti B tidak berarti B mengikuti A.</li>
          <li>Ketergantungan: paket npm, tugas CI, tabel dengan foreign key.</li>
          <li>Jaringan: server dan koneksinya, halaman web dan link-nya.</li>
        </ul>,
        <ul>
          <li>Maps: cities are nodes, roads are edges, road length is a <em>weight</em>.</li>
          <li>Social networks: people are nodes, friendships are edges. "Following" is a <em>directed</em> edge: A following B doesn't mean B follows A.</li>
          <li>Dependencies: npm packages, CI tasks, tables with foreign keys.</li>
          <li>Networks: servers and their connections, web pages and their links.</li>
        </ul>,
      )}

      <h2>{t("List atau matrix", "List or matrix")}</h2>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th />
              <th>Adjacency list</th>
              <th>Adjacency matrix</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{t("Memori", "Memory")}</td>
              <td>{t("V + E (node + edge)", "V + E (nodes + edges)")}</td>
              <td>V²</td>
            </tr>
            <tr>
              <td>{t("Apakah A dan B terhubung?", "Are A and B connected?")}</td>
              <td>{t("Telusuri tetangga A", "Walk A's neighbours")}</td>
              <td>O(1)</td>
            </tr>
            <tr>
              <td>{t("Semua tetangga A", "All of A's neighbours")}</td>
              <td>{t("Sebanyak tetangganya", "As many as it has")}</td>
              <td>{t("Selalu V", "Always V")}</td>
            </tr>
          </tbody>
        </table>
      </div>
      {t(
        <p>
          Graph di dunia nyata biasanya <strong>jarang</strong> (sparse): setiap node hanya terhubung ke sedikit node lain. Satu juta pengguna dengan rata-rata 200 teman berarti sekitar 200 juta isian di list. Sebagai matrix, itu satu triliun kotak, hampir semuanya 0. Matrix hanya masuk akal untuk graph kecil atau yang hampir semua node-nya saling terhubung.
        </p>,
        <p>
          Real-world graphs are usually <strong>sparse</strong>: each node connects to only a few others. A million users with 200 friends each on average is about 200 million list entries. As a matrix, that's a trillion cells, almost all of them 0. A matrix only makes sense for small graphs, or ones where nearly every node connects to every other.
        </p>,
      )}
      <Code caption={t("Adjacency list dengan Map", "An adjacency list with a Map")}>{`
const graph = new Map();           // node -> array of [neighbour, length]

function addRoad(a, b, length) {
  if (!graph.has(a)) graph.set(a, []);
  if (!graph.has(b)) graph.set(b, []);
  graph.get(a).push([b, length]);
  graph.get(b).push([a, length]); // leave this line out for a directed graph
}

addRoad("A", "B", 4);
addRoad("A", "C", 1);
graph.get("A");                    // [["B", 4], ["C", 1]]`}</Code>

      <Note title={t("Di database", "In databases")}>
        {t(
          "Tabel relasi seperti friendships(user_id, friend_id) adalah adjacency list yang disimpan sebagai baris. Index di user_id membuat 'semua teman user 42' cepat. Pertanyaan yang lebih dalam, seperti 'teman dari teman', butuh join berulang atau query rekursif (WITH RECURSIVE), dan di situlah algoritma graph seperti BFS masuk.",
          "A relation table like friendships(user_id, friend_id) is an adjacency list stored as rows. An index on user_id makes 'all of user 42's friends' fast. Deeper questions, such as 'friends of friends', need repeated joins or a recursive query (WITH RECURSIVE), and that's where graph algorithms like BFS come in.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Graph 10.000 node, masing-masing sekitar 5 tetangga. Mana yang lebih hemat memori?", options: ["Adjacency matrix", "Adjacency list", "Sama saja", "Tergantung bahasa"], answer: 1, explain: "List: sekitar 50.000 isian. Matrix: 100 juta kotak." },
            { q: "Apa keunggulan adjacency matrix?", options: ["Hemat memori", "Cek 'apakah A dan B terhubung' dalam O(1)", "Mudah ditambah node", "Cocok untuk graph jarang"], answer: 1, explain: "Cukup lihat satu kotak di baris A, kolom B." },
            { q: "'A mengikuti B' di media sosial paling tepat dimodelkan sebagai…", options: ["Edge tidak berarah", "Edge berarah", "Bobot", "Tree"], answer: 1, explain: "Arah penting: B belum tentu mengikuti A." },
          ],
          [
            { q: "A graph with 10,000 nodes, each with about 5 neighbours. Which uses less memory?", options: ["Adjacency matrix", "Adjacency list", "The same", "Depends on the language"], answer: 1, explain: "List: about 50,000 entries. Matrix: 100 million cells." },
            { q: "What is the adjacency matrix good at?", options: ["Saving memory", "Checking 'are A and B connected' in O(1)", "Adding nodes easily", "Sparse graphs"], answer: 1, explain: "Just look at one cell, row A, column B." },
            { q: "'A follows B' on social media is best modelled as…", options: ["An undirected edge", "A directed edge", "A weight", "A tree"], answer: 1, explain: "Direction matters: B doesn't necessarily follow A." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Node, edge, dan dua cara menyimpannya: daftar tetangga atau tabel.", en: "Nodes, edges, and two ways to store them: neighbour lists or a table." },
  minutes: 8,
  level: "menengah",
  Body,
};
