import { QueueFigure } from "@/figures/queue/QueueFigure";
import { Code, Note } from "@/components/lesson/Code";
import { Quiz } from "@/components/lesson/Quiz";
import { pick, type Lesson } from "@/content/types";
import type { Lang } from "@/lib/i18n";

function Body({ lang }: { lang: Lang }) {
  const t = pick(lang);
  return (
    <>
      <QueueFigure lang={lang} />

      <h2>{t("Antrean: yang pertama masuk, pertama keluar", "A line: first in, first out")}</h2>
      {t(
        <p>
          Queue (antrean) punya dua ujung. Data masuk di belakang (<strong>enqueue</strong>, di <em>tail</em>) dan keluar dari depan (<strong>dequeue</strong>, di <em>head</em>). Aturan ini disebut FIFO, <em>first in, first out</em>, kebalikan dari stack.
        </p>,
        <p>
          A queue has two ends. Items enter at the back (<strong>enqueue</strong>, at the <em>tail</em>) and leave from the front (<strong>dequeue</strong>, at the <em>head</em>). The rule is called FIFO, <em>first in, first out</em>: the opposite of a stack.
        </p>,
      )}

      <h2>{t("Jebakan: array.shift()", "The trap: array.shift()")}</h2>
      {t(
        <p>
          Cara paling mudah membuat queue di JavaScript adalah <code>push</code> untuk masuk dan <code>shift</code> untuk keluar. Masalahnya, <code>shift</code> mengambil elemen pertama lalu menggeser semua elemen lain satu posisi ke depan. Itu O(n) per operasi, dan untuk antrean berisi jutaan pekerjaan totalnya menjadi O(n²).
        </p>,
        <p>
          The easiest queue in JavaScript is <code>push</code> to enter and <code>shift</code> to leave. The problem: <code>shift</code> takes the first element and then moves every other element one place forward. That is O(n) per operation, and for a queue of millions of jobs the total becomes O(n²).
        </p>,
      )}
      <Code caption={t("Sederhana, tapi dequeue-nya O(n)", "Simple, but dequeue is O(n)")}>{`
const queue = [];
queue.push("a");      // enqueue
queue.push("b");
queue.shift();        // dequeue: "a", then "b" moves to index 0`}</Code>

      <h2>{t("Solusi: circular queue", "The fix: a circular queue")}</h2>
      {t(
        <p>
          Figure di atas tidak pernah menggeser barang. Yang bergerak hanya dua penunjuk: <em>head</em> maju setiap dequeue, <em>tail</em> maju setiap enqueue. Setelah kantong terakhir, penunjuk kembali ke kantong 0 dengan operasi modulo. Enqueue dan dequeue sama-sama O(1).
        </p>,
        <p>
          The figure above never moves an item. Only two pointers move: <em>head</em> advances on every dequeue, <em>tail</em> on every enqueue. After the last pocket they wrap back to pocket 0 with a modulo. Enqueue and dequeue are both O(1).
        </p>,
      )}
      <Code caption={t("Circular queue dengan kapasitas tetap", "A fixed-capacity circular queue")}>{`
class CircularQueue {
  constructor(capacity) {
    this.slots = new Array(capacity);
    this.head = 0;
    this.size = 0;
  }
  enqueue(x) {
    if (this.size === this.slots.length) throw new Error("full");
    const tail = (this.head + this.size) % this.slots.length;
    this.slots[tail] = x;
    this.size++;
  }
  dequeue() {
    if (this.size === 0) return undefined;
    const x = this.slots[this.head];
    this.slots[this.head] = undefined;
    this.head = (this.head + 1) % this.slots.length;
    this.size--;
    return x;
  }
}`}</Code>
      <Note title={t("Kalau kapasitasnya tidak boleh terbatas", "When the capacity can't be fixed")}>
        {t(
          "Gandakan array saat penuh dan salin isinya mulai dari head. Seperti dynamic array, biaya penyalinan itu terbagi rata sehingga rata-rata tetap O(1) per operasi.",
          "Double the array when it is full and copy the items starting from head. As with a dynamic array, the copying cost spreads out, so the average stays O(1) per operation.",
        )}
      </Note>

      <h2>{t("Di mana queue dipakai", "Where queues are used")}</h2>
      {t(
        <ul>
          <li>
            <strong>Message queue dan background job</strong> (RabbitMQ, SQS, BullMQ): pekerjaan diproses sesuai urutan masuk.
          </li>
          <li>
            <strong>Event loop di browser dan Node.js</strong>: callback menunggu di antrean task.
          </li>
          <li>
            <strong>Load balancer round robin</strong>: server diputar seperti kantong di baki.
          </li>
          <li>
            <strong>BFS</strong>: penelusuran graph per tingkat memakai queue.
          </li>
          <li>
            <strong>Buffer</strong> audio, video, dan jaringan: circular queue berkapasitas tetap.
          </li>
        </ul>,
        <ul>
          <li>
            <strong>Message queues and background jobs</strong> (RabbitMQ, SQS, BullMQ): work is processed in arrival order.
          </li>
          <li>
            <strong>The event loop in browsers and Node.js</strong>: callbacks wait in a task queue.
          </li>
          <li>
            <strong>Round-robin load balancers</strong>: servers take turns like the pockets on the tray.
          </li>
          <li>
            <strong>BFS</strong>: level-by-level graph search uses a queue.
          </li>
          <li>
            <strong>Audio, video and network buffers</strong>: fixed-capacity circular queues.
          </li>
        </ul>,
      )}

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Queue kosong. Setelah enqueue(1), enqueue(2), enqueue(3), dequeue(), apa yang keluar?", options: ["1", "2", "3", "Tidak ada"], answer: 0, explain: "FIFO: yang pertama masuk (1) adalah yang pertama keluar." },
            { q: "Kenapa array.shift() kurang cocok untuk antrean besar?", options: ["shift() mengubah urutan data", "shift() menggeser semua elemen lain, O(n) per panggilan", "shift() hanya bisa dipakai sekali", "shift() lebih lambat dari pop() karena alasan memori saja"], answer: 1, explain: "Setelah elemen pertama diambil, elemen lain dipindahkan satu posisi ke depan. Untuk n elemen, itu n langkah." },
            { q: "Circular queue kapasitas 8, head = 6, size = 3. Di indeks mana enqueue berikutnya ditulis?", options: ["9", "1", "0", "3"], answer: 1, explain: "tail = (head + size) % kapasitas = (6 + 3) % 8 = 1." },
            { q: "Struktur data mana yang dipakai BFS untuk menyimpan simpul yang akan dikunjungi?", options: ["Stack", "Queue", "Hash set saja", "Heap"], answer: 1, explain: "BFS mengunjungi simpul sesuai urutan ditemukannya, tingkat demi tingkat: FIFO. DFS memakai stack." },
          ],
          [
            { q: "An empty queue gets enqueue(1), enqueue(2), enqueue(3), then dequeue(). What comes out?", options: ["1", "2", "3", "Nothing"], answer: 0, explain: "FIFO: the first in (1) is the first out." },
            { q: "Why is array.shift() a poor fit for a large queue?", options: ["shift() changes the order of the data", "shift() moves every other element, O(n) per call", "shift() can only be used once", "shift() is slower than pop() for memory reasons only"], answer: 1, explain: "After the first element is taken, every other element moves one place forward. For n elements that is n steps." },
            { q: "A circular queue has capacity 8, head = 6, size = 3. At which index does the next enqueue write?", options: ["9", "1", "0", "3"], answer: 1, explain: "tail = (head + size) % capacity = (6 + 3) % 8 = 1." },
            { q: "Which data structure does BFS use to hold the nodes still to visit?", options: ["Stack", "Queue", "Just a hash set", "Heap"], answer: 1, explain: "BFS visits nodes in the order it finds them, level by level: FIFO. DFS uses a stack." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Antrean dengan dua ujung: yang pertama masuk adalah yang pertama keluar, tanpa menggeser data.", en: "A line with two ends: the first in is the first out, without moving any data." },
  minutes: 9,
  level: "dasar",
  Body,
};
