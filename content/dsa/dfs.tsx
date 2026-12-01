import { DfsFigure } from "@/figures/m8/Figures";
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
          <p>Depth-first search (DFS) mengikuti satu jalur sejauh mungkin, dan baru mundur saat buntu. Ia memakai stack, biasanya call stack lewat rekursi. DFS tidak memberi rute terpendek, tapi sangat cocok untuk pertanyaan seperti "apakah ada jalan?", "apakah ada siklus?", dan "kelompok mana saja yang terpisah?".</p>,
          <p>Depth-first search (DFS) follows one path as far as it goes, and only backs up at a dead end. It uses a stack, usually the call stack via recursion. DFS doesn't give shortest routes, but it's a great fit for questions like "is there a path?", "is there a cycle?" and "which groups are separate?".</p>,
        )}
      </Gist>

      <DfsFigure lang={lang} />

      <h2>{t("Seperti menjelajah gua", "Like exploring a cave")}</h2>
      {t(
        <p>
          Di gua dengan banyak lorong, Anda masuk ke lorong pertama dan terus berjalan. Di setiap percabangan, pilih satu dan lanjutkan. Kalau buntu, kembali ke percabangan terakhir dan coba lorong yang belum dimasuki. Tali yang Anda bentangkan dari pintu masuk adalah stack: ia mencatat jalan pulang.
        </p>,
        <p>
          In a cave with many tunnels, you go into the first tunnel and keep walking. At every fork, pick one and carry on. At a dead end, go back to the last fork and try a tunnel you haven't entered. The rope you've laid out from the entrance is the stack: it records the way back.
        </p>,
      )}
      <Code caption={t("DFS rekursif", "Recursive DFS")}>{`
function dfs(graph, start) {
  const seen = new Set();
  const order = [];
  (function visit(v) {
    seen.add(v);
    order.push(v);
    for (const u of graph.get(v) ?? []) {
      if (!seen.has(u)) visit(u);   // go deeper before trying the next neighbour
    }
  })(start);
  return order;
}`}</Code>

      <h2>{t("BFS atau DFS", "BFS or DFS")}</h2>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th />
              <th>BFS</th>
              <th>DFS</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{t("Alat", "Tool")}</td>
              <td>queue</td>
              <td>{t("stack (atau rekursi)", "stack (or recursion)")}</td>
            </tr>
            <tr>
              <td>{t("Rute terpendek (tanpa bobot)", "Shortest route (unweighted)")}</td>
              <td>{t("Ya", "Yes")}</td>
              <td>{t("Tidak", "No")}</td>
            </tr>
            <tr>
              <td>{t("Memori", "Memory")}</td>
              <td>{t("Selebar satu lapis", "As wide as a layer")}</td>
              <td>{t("Sedalam jalur terpanjang", "As deep as the longest path")}</td>
            </tr>
            <tr>
              <td>{t("Cocok untuk", "Good for")}</td>
              <td>{t("jarak, 'terdekat'", "distances, 'nearest'")}</td>
              <td>{t("siklus, keterhubungan, urutan ketergantungan", "cycles, connectivity, dependency order")}</td>
            </tr>
          </tbody>
        </table>
      </div>
      {t(
        <p>Keduanya mengunjungi setiap node dan edge sekali: O(V + E).</p>,
        <p>Both visit every node and edge once: O(V + E).</p>,
      )}

      <h2>{t("Mendeteksi siklus", "Detecting a cycle")}</h2>
      {t(
        <p>
          Di graph berarah, beri tiga warna pada node: belum dikunjungi, sedang di jalur (masih di stack), dan selesai. Kalau DFS menemukan edge ke node yang <em>sedang di jalur</em>, Anda sudah berputar kembali ke diri sendiri: ada siklus. Begitulah bundler melaporkan circular import, dan migrasi database menolak ketergantungan yang melingkar.
        </p>,
        <p>
          In a directed graph, give nodes three colours: not visited, on the current path (still on the stack), and finished. If DFS finds an edge to a node that is <em>on the current path</em>, you've looped back to yourself: there's a cycle. That's how bundlers report circular imports, and database migration tools reject circular dependencies.
        </p>,
      )}

      <Note title={t("Hati-hati dengan rekursi", "Careful with recursion")}>
        {t(
          "DFS rekursif di graph yang dalam (misalnya rantai 100.000 node) bisa membuat call stack penuh. Untuk data besar, tulis versi dengan stack eksplisit: sebuah array yang Anda push dan pop sendiri. Urutannya sedikit berbeda, tapi tetap DFS.",
          "Recursive DFS on a deep graph (say a chain of 100,000 nodes) can fill the call stack. For big data, write a version with an explicit stack: an array you push to and pop from yourself. The order differs slightly, but it's still DFS.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Apa yang dilakukan DFS saat menemui jalan buntu?", options: ["Berhenti total", "Mundur ke percabangan terakhir yang belum dicoba", "Mulai dari awal", "Melompat ke node acak"], answer: 1, explain: "Stack menyimpan jalur, jadi DFS tinggal mengambil node teratas untuk mundur." },
            { q: "Anda butuh rute dengan langkah paling sedikit di labirin. Pilih…", options: ["DFS", "BFS", "Keduanya sama", "Sorting"], answer: 1, explain: "DFS bisa menemukan jalan yang sangat memutar lebih dulu." },
            { q: "Di DFS graph berarah, edge ke node yang masih 'sedang di jalur' berarti…", options: ["Node itu selesai", "Ada siklus", "Graph tidak terhubung", "Tidak ada arti"], answer: 1, explain: "Jalur kembali ke node yang masih menunggu: lingkaran." },
          ],
          [
            { q: "What does DFS do at a dead end?", options: ["Stops completely", "Backs up to the last fork it hasn't tried", "Starts over", "Jumps to a random node"], answer: 1, explain: "The stack holds the path, so DFS just takes the top node to back up." },
            { q: "You need the route with the fewest moves through a maze. Choose…", options: ["DFS", "BFS", "Either", "Sorting"], answer: 1, explain: "DFS may find a long, winding path first." },
            { q: "In a DFS of a directed graph, an edge to a node still 'on the current path' means…", options: ["That node is finished", "There's a cycle", "The graph is disconnected", "Nothing"], answer: 1, explain: "The path leads back to a node that is still waiting: a loop." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Masuk sedalam mungkin, mundur saat buntu: untuk siklus, keterhubungan, dan urutan.", en: "Go as deep as possible, back up at dead ends: for cycles, connectivity and ordering." },
  minutes: 9,
  level: "menengah",
  Body,
};
