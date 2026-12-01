import { UnionFindFigure } from "@/figures/m8/Figures";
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
          <p>Union-find (disjoint set) melacak kelompok yang terus bergabung. Ia menjawab dua hal: "gabungkan kelompok A dan B" (union) dan "apakah A dan B satu kelompok?" (find). Setiap kelompok punya satu ketua; dua orang satu kelompok kalau ketuanya sama. Dengan dua trik kecil, kedua operasi hampir O(1).</p>,
          <p>Union-find (a disjoint set) keeps track of groups that keep merging. It answers two things: "merge the groups of A and B" (union) and "are A and B in the same group?" (find). Every group has one leader; two people are in the same group if they share a leader. With two small tricks, both operations are close to O(1).</p>,
        )}
      </Gist>

      <UnionFindFigure lang={lang} />

      <h2>{t("Ketua kelompok", "Group leaders")}</h2>
      {t(
        <p>
          Bayangkan setiap orang hanya tahu siapa "atasannya". Untuk tahu ketua kelompok, tanya atasan, lalu atasannya atasan, sampai ketemu orang yang atasannya dirinya sendiri. Menggabungkan dua kelompok cukup dengan menyuruh satu ketua melapor ke ketua yang lain. Satu penunjuk berubah, berapa pun besar kelompoknya.
        </p>,
        <p>
          Picture everyone knowing only who their "boss" is. To find a group's leader, ask your boss, then your boss's boss, until you reach someone who is their own boss. Merging two groups just means telling one leader to report to the other. One pointer changes, however big the groups are.
        </p>,
      )}

      <h2>{t("Dua trik yang membuatnya cepat", "Two tricks that make it fast")}</h2>
      {t(
        <ul>
          <li>
            <strong>Union by size</strong>: saat bergabung, ketua kelompok kecil melapor ke ketua kelompok besar, bukan sebaliknya. Pilih "tanpa aturan" di figure: tanpa trik ini tree bisa menjadi rantai setinggi 5, dan find berjalan seperti linked list.
          </li>
          <li>
            <strong>Path compression</strong>: setelah find menemukan ketua, semua orang yang dilewati langsung diarahkan ke ketua itu. Pertanyaan berikutnya cukup satu langkah.
          </li>
        </ul>,
        <ul>
          <li>
            <strong>Union by size</strong>: when merging, the smaller group's leader reports to the bigger group's leader, not the other way round. Choose "no rule" in the figure: without this trick the tree can become a chain 5 tall, and find walks it like a linked list.
          </li>
          <li>
            <strong>Path compression</strong>: once find reaches the leader, everyone it passed is pointed straight at that leader. The next question takes one step.
          </li>
        </ul>,
      )}
      {t(
        <p>Dengan keduanya, biaya per operasi praktis konstan: secara teori tumbuh sangat lambat (fungsi Ackermann terbalik), di bawah 5 untuk ukuran data apa pun yang mungkin ada.</p>,
        <p>With both, the cost per operation is constant in practice: in theory it grows extremely slowly (the inverse Ackermann function), below 5 for any data size that could exist.</p>,
      )}
      <Code caption="Union-find">{`
class UnionFind {
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i);  // everyone leads themselves
    this.size = Array(n).fill(1);
  }
  find(x) {
    if (this.parent[x] !== x) this.parent[x] = this.find(this.parent[x]); // path compression
    return this.parent[x];
  }
  union(a, b) {
    let ra = this.find(a), rb = this.find(b);
    if (ra === rb) return false;                          // already one group
    if (this.size[ra] < this.size[rb]) [ra, rb] = [rb, ra];
    this.parent[rb] = ra;                                 // small under big
    this.size[ra] += this.size[rb];
    return true;
  }
}`}</Code>

      <h2>{t("Di mana Anda menemuinya", "Where you meet it")}</h2>
      {t(
        <ul>
          <li>Menggabungkan akun duplikat: dua akun dengan email atau nomor telepon yang sama dianggap satu orang.</li>
          <li>Kruskal: membangun jaringan kabel termurah yang menghubungkan semua kota, dengan menolak kabel yang menghubungkan dua kota yang sudah terhubung.</li>
          <li>Mengelompokkan piksel yang bersentuhan di pengolahan gambar.</li>
          <li>Mendeteksi apakah menambah satu edge akan membuat siklus di graph tak berarah.</li>
        </ul>,
        <ul>
          <li>Merging duplicate accounts: two accounts sharing an email or phone number are treated as one person.</li>
          <li>Kruskal's algorithm: building the cheapest cable network that joins every city, rejecting any cable between two cities already connected.</li>
          <li>Grouping touching pixels in image processing.</li>
          <li>Detecting whether adding an edge would create a cycle in an undirected graph.</li>
        </ul>,
      )}

      <Note title={t("Batasannya", "Its limit")}>
        {t(
          "Union-find hanya bisa menggabungkan, tidak bisa memisahkan. Kalau dua orang berhenti berteman, Anda tidak bisa membatalkan union; struktur harus dibangun ulang. Ia juga tidak tahu rute di antara dua orang, hanya apakah mereka terhubung. Untuk rute, pakai BFS.",
          "Union-find can only merge, never split. If two people stop being friends, you can't undo the union; the structure has to be rebuilt. It also doesn't know the route between two people, only whether they're connected. For routes, use BFS.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Kapan dua orang dianggap satu kelompok?", options: ["Kalau saling menunjuk", "Kalau find keduanya menghasilkan ketua yang sama", "Kalau bersebelahan di array", "Kalau ukurannya sama"], answer: 1, explain: "Ketua adalah identitas kelompok." },
            { q: "Apa gunanya union by size?", options: ["Menghemat memori", "Menjaga tree tetap pendek", "Mengurutkan anggota", "Membuat union bisa dibatalkan"], answer: 1, explain: "Kelompok kecil di bawah kelompok besar membuat tinggi tree tumbuh sangat lambat." },
            { q: "Pertanyaan mana yang tidak bisa dijawab union-find?", options: ["Apakah A dan B terhubung?", "Berapa kelompok yang ada?", "Lewat siapa saja A terhubung ke B?", "Gabungkan kelompok A dan B"], answer: 2, explain: "Union-find hanya tahu keanggotaan kelompok, bukan rutenya." },
          ],
          [
            { q: "When are two people in the same group?", options: ["When they point at each other", "When find gives the same leader for both", "When they're next to each other in the array", "When their sizes match"], answer: 1, explain: "The leader is the group's identity." },
            { q: "What is union by size for?", options: ["Saving memory", "Keeping the trees short", "Sorting the members", "Making unions undoable"], answer: 1, explain: "Putting small groups under big ones makes tree height grow very slowly." },
            { q: "Which question can union-find not answer?", options: ["Are A and B connected?", "How many groups are there?", "Through whom is A connected to B?", "Merge the groups of A and B"], answer: 2, explain: "Union-find only knows group membership, not the route." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Kelompok yang terus bergabung, dan cara cepat bertanya 'apakah kita satu kelompok?'.", en: "Groups that keep merging, and a fast way to ask 'are we in the same group?'." },
  minutes: 9,
  level: "lanjut",
  Body,
};
