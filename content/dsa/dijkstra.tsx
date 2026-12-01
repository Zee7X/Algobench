import { DijkstraFigure } from "@/figures/m8/Figures";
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
          <p>Dijkstra mencari rute terpendek dari satu titik ke semua titik lain di graph yang jalannya punya panjang (bobot). Caranya: selalu proses tempat terdekat yang belum selesai, lalu perbarui jarak tetangganya. Dengan heap, biayanya O((V + E) log V). Syaratnya: tidak boleh ada panjang negatif.</p>,
          <p>Dijkstra finds the shortest route from one point to every other point in a graph whose roads have lengths (weights). The method: always process the nearest place not yet settled, then update its neighbours' distances. With a heap, it costs O((V + E) log V). The condition: no negative lengths.</p>,
        )}
      </Gist>

      <DijkstraFigure lang={lang} />

      <h2>{t("Jalan sedikit belum tentu dekat", "Fewer roads isn't always closer")}</h2>
      {t(
        <p>
          Pilih "jalan paling sedikit" di figure. BFS memilih A - B - D - F: hanya 3 jalan, tapi panjangnya 11. Dijkstra menemukan A - C - B - D - E - F: 5 jalan, panjangnya 7. Seperti di kehidupan nyata, jalan tol yang memutar sering lebih cepat dari jalan pintas yang macet.
        </p>,
        <p>
          Choose "fewest roads" in the figure. BFS picks A - B - D - F: only 3 roads, but 11 long. Dijkstra finds A - C - B - D - E - F: 5 roads, 7 long. As in real life, a longer highway often beats a congested shortcut.
        </p>,
      )}

      <h2>{t("Kenapa yang terdekat sudah pasti", "Why the nearest one is settled")}</h2>
      {t(
        <>
          <p>
            Setiap langkah, Dijkstra mengambil tempat dengan jarak sementara terkecil dari antrean. Jarak itu langsung dianggap final. Kenapa boleh? Rute lain menuju tempat itu harus lewat salah satu tempat lain di antrean, yang semuanya sudah sama jauh atau lebih jauh. Karena tidak ada jalan dengan panjang negatif, memutar lewat sana hanya bisa menambah jarak.
          </p>
          <p>Itulah sebabnya Dijkstra adalah algoritma greedy (Modul 5) yang terbukti benar, dan itulah sebabnya ia butuh heap (Modul 7): untuk mengambil yang terdekat dengan cepat.</p>
        </>,
        <>
          <p>
            At every step, Dijkstra takes the place with the smallest tentative distance from the queue. That distance is treated as final right away. Why is that allowed? Any other route to that place must go through one of the other places in the queue, all of which are at least as far. With no negative road lengths, a detour through them can only add distance.
          </p>
          <p>That's why Dijkstra is a greedy algorithm (Module 5) that is proven correct, and why it needs a heap (Module 7): to take the nearest one quickly.</p>
        </>,
      )}
      <Code caption={t("Dijkstra dengan min-heap", "Dijkstra with a min-heap")}>{`
// graph: Map node -> array of [neighbour, length]
// MinHeap of [distance, node] pairs, compared by distance
function dijkstra(graph, start) {
  const dist = new Map([[start, 0]]);
  const from = new Map();
  const heap = new MinHeap();
  heap.push([0, start]);
  while (heap.size) {
    const [d, v] = heap.pop();
    if (d > dist.get(v)) continue;           // an old, outdated entry: skip it
    for (const [u, len] of graph.get(v) ?? []) {
      const nd = d + len;
      if (nd < (dist.get(u) ?? Infinity)) {  // a shorter way to u, through v
        dist.set(u, nd);
        from.set(u, v);
        heap.push([nd, u]);
      }
    }
  }
  return { dist, from };
}`}</Code>

      <Note title={t("Panjang negatif", "Negative lengths")}>
        {t(
          "Kalau ada edge negatif (misalnya cashback yang mengurangi biaya), anggapan 'yang terdekat sudah pasti' runtuh: rute yang memutar bisa jadi lebih murah belakangan. Untuk itu ada Bellman-Ford, yang lebih lambat (O(V × E)) tapi menangani bobot negatif dan bisa mendeteksi siklus negatif.",
          "With negative edges (say a cashback that lowers a cost), the 'nearest is settled' argument falls apart: a detour can turn out cheaper later. For that there's Bellman-Ford, which is slower (O(V × E)) but handles negative weights and can detect negative cycles.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Setiap langkah, tempat mana yang diproses Dijkstra?", options: ["Yang ditemukan paling awal", "Yang jarak sementaranya paling kecil", "Yang punya tetangga paling banyak", "Secara acak"], answer: 1, explain: "Yang terdekat di antrean sudah pasti jaraknya, jadi aman untuk diselesaikan." },
            { q: "Kenapa Dijkstra memakai heap?", options: ["Untuk mengurutkan hasil akhir", "Untuk mengambil tempat terdekat berikutnya dengan cepat", "Untuk menyimpan graph", "Tidak perlu heap"], answer: 1, explain: "Tanpa heap, mencari yang terdekat butuh memeriksa semua tempat setiap langkah." },
            { q: "Kapan Dijkstra bisa memberi jawaban salah?", options: ["Graph berarah", "Ada edge dengan panjang negatif", "Graph besar", "Ada siklus"], answer: 1, explain: "Bobot negatif bisa membuat jarak yang 'sudah pasti' ternyata bisa diperpendek." },
          ],
          [
            { q: "At each step, which place does Dijkstra process?", options: ["The one found earliest", "The one with the smallest tentative distance", "The one with the most neighbours", "A random one"], answer: 1, explain: "The nearest in the queue has a final distance, so it's safe to settle." },
            { q: "Why does Dijkstra use a heap?", options: ["To sort the final result", "To take the next nearest place quickly", "To store the graph", "It doesn't need one"], answer: 1, explain: "Without a heap, finding the nearest means checking every place at every step." },
            { q: "When can Dijkstra give a wrong answer?", options: ["Directed graphs", "Edges with negative length", "Large graphs", "Graphs with cycles"], answer: 1, explain: "A negative weight can shorten a distance that was already 'settled'." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Rute terpendek menurut panjang jalan: selalu proses yang terdekat dulu.", en: "The shortest route by road length: always process the nearest first." },
  minutes: 11,
  level: "lanjut",
  Body,
};
