import { HeapFigure } from "@/figures/m7/Figures";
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
          <p>Heap adalah struktur yang selalu tahu elemen terkecil (min-heap) atau terbesar (max-heap). Melihat elemen itu O(1); menambah atau mengambilnya O(log n). Ia disimpan sebagai array biasa yang dibaca seperti tree. Heap adalah cara standar membuat <strong>priority queue</strong>: antrean yang melayani yang paling penting dulu, bukan yang datang lebih dulu.</p>,
          <p>A heap is a structure that always knows its smallest element (a min-heap) or largest (a max-heap). Looking at it is O(1); adding or removing is O(log n). It's stored as a plain array read as if it were a tree. A heap is the standard way to build a <strong>priority queue</strong>: a queue that serves the most important item first, not the one that arrived first.</p>,
        )}
      </Gist>

      <HeapFigure lang={lang} />

      <h2>{t("Seperti ruang IGD", "Like an emergency room")}</h2>
      {t(
        <p>
          Di IGD, pasien tidak dilayani menurut urutan datang. Yang paling gawat dilayani dulu, meski baru tiba. Petugas tidak perlu mengurutkan semua pasien setiap kali ada yang datang. Ia hanya perlu tahu satu hal: siapa yang paling gawat sekarang. Heap memberi persis itu, dengan biaya kecil setiap kali pasien datang atau dilayani.
        </p>,
        <p>
          In an emergency room, patients aren't seen in the order they arrive. The most urgent is seen first, even if they just came in. Staff don't need to sort every patient each time someone arrives. They only need to know one thing: who is most urgent right now. A heap gives exactly that, at a small cost each time a patient arrives or is seen.
        </p>,
      )}

      <h2>{t("Tree yang disimpan sebagai array", "A tree stored as an array")}</h2>
      {t(
        <>
          <p>Heap selalu berupa tree yang terisi rapat dari atas ke bawah, kiri ke kanan. Karena tidak ada lubang, ia bisa disimpan di array tanpa penunjuk:</p>
          <ul>
            <li>Anak dari posisi <code>i</code> ada di <code>2i + 1</code> dan <code>2i + 2</code>.</li>
            <li>Induk dari posisi <code>i</code> ada di <code>Math.floor((i − 1) / 2)</code>.</li>
          </ul>
          <p>Aturannya hanya satu: induk tidak lebih besar dari anak-anaknya. Berbeda dengan BST, kiri dan kanan tidak punya urutan. Itu sebabnya heap lebih murah dijaga: ia hanya menjamin yang terkecil ada di puncak.</p>
        </>,
        <>
          <p>A heap is always a tree filled tightly top to bottom, left to right. Since there are no gaps, it can live in an array with no pointers:</p>
          <ul>
            <li>The children of position <code>i</code> are at <code>2i + 1</code> and <code>2i + 2</code>.</li>
            <li>The parent of position <code>i</code> is at <code>Math.floor((i − 1) / 2)</code>.</li>
          </ul>
          <p>There's only one rule: a parent is not bigger than its children. Unlike a BST, left and right have no order. That's why a heap is cheaper to maintain: it only promises the smallest is on top.</p>
        </>,
      )}

      <h2>{t("Naik dan turun", "Up and down")}</h2>
      {t(
        <ul>
          <li><strong>Menambah</strong>: taruh di ujung array, lalu tukar dengan induknya selama ia lebih kecil (<em>sift up</em>).</li>
          <li><strong>Mengambil yang terkecil</strong>: ambil puncak, pindahkan elemen terakhir ke puncak, lalu tukar dengan anak yang lebih kecil selama ia lebih besar (<em>sift down</em>).</li>
        </ul>,
        <ul>
          <li><strong>Adding</strong>: put it at the end of the array, then swap it with its parent while it's smaller (<em>sift up</em>).</li>
          <li><strong>Taking the smallest</strong>: take the top, move the last element to the top, then swap it with its smaller child while it's bigger (<em>sift down</em>).</li>
        </ul>,
      )}
      {t(<p>Keduanya paling banyak menempuh satu jalur dari puncak ke dasar. Tree yang rapat selalu seimbang, jadi tingginya log n.</p>, <p>Both travel at most one path between the top and the bottom. A tightly packed tree is always balanced, so its height is log n.</p>)}
      <Code caption="Min-heap">{`
class MinHeap {
  a = [];
  peek() { return this.a[0]; }                 // O(1)

  push(x) {                                    // O(log n)
    const a = this.a;
    a.push(x);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p] <= a[i]) break;
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }

  pop() {                                      // O(log n)
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        let s = i;
        if (l < a.length && a[l] < a[s]) s = l;
        if (r < a.length && a[r] < a[s]) s = r;
        if (s === i) break;
        [a[i], a[s]] = [a[s], a[i]];
        i = s;
      }
    }
    return top;
  }
}`}</Code>

      <Note title={t("Di mana Anda menemuinya", "Where you meet it")}>
        {t(
          "Antrean job dengan prioritas (BullMQ dan Sidekiq mendukung prioritas), timer di runtime (setTimeout berikutnya yang harus dijalankan), penjadwal tugas di sistem operasi, dan Dijkstra di Modul 8. JavaScript tidak punya heap bawaan; Python punya heapq, Java punya PriorityQueue.",
          "Job queues with priorities (BullMQ and Sidekiq support them), timers in a runtime (the next setTimeout due to fire), task schedulers in operating systems, and Dijkstra in Module 8. JavaScript has no built-in heap; Python has heapq, Java has PriorityQueue.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Di min-heap, di mana elemen terkecil?", options: ["Di ujung array", "Di posisi 0, puncak", "Di daun paling kiri", "Bisa di mana saja"], answer: 1, explain: "Setiap induk tidak lebih besar dari anaknya, jadi yang terkecil pasti di puncak." },
            { q: "Node di posisi 4. Di mana anak-anaknya?", options: ["5 dan 6", "8 dan 9", "9 dan 10", "2 dan 3"], answer: 2, explain: "2 × 4 + 1 = 9 dan 2 × 4 + 2 = 10." },
            { q: "Apa yang tidak dijamin heap?", options: ["Yang terkecil di puncak", "Induk tidak lebih besar dari anak", "Isi array terurut", "Tree terisi rapat"], answer: 2, explain: "Kiri dan kanan bebas. [2, 5, 3] adalah heap yang sah, tapi tidak urut." },
          ],
          [
            { q: "In a min-heap, where is the smallest element?", options: ["At the end of the array", "At position 0, the top", "At the leftmost leaf", "Anywhere"], answer: 1, explain: "Every parent is not bigger than its children, so the smallest must be on top." },
            { q: "A node is at position 4. Where are its children?", options: ["5 and 6", "8 and 9", "9 and 10", "2 and 3"], answer: 2, explain: "2 × 4 + 1 = 9 and 2 × 4 + 2 = 10." },
            { q: "What does a heap not promise?", options: ["The smallest is on top", "Parent not bigger than child", "The array is sorted", "The tree is tightly packed"], answer: 2, explain: "Left and right are free. [2, 5, 3] is a valid heap, but not sorted." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Selalu tahu yang terkecil (atau terbesar) dengan biaya log n: dasar dari priority queue.", en: "Always knowing the smallest (or largest) at log n cost: the basis of priority queues." },
  minutes: 10,
  level: "menengah",
  Body,
};
