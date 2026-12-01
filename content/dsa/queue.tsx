import { QueueFigure } from "@/figures/queue/QueueFigure";
import { Code, Note } from "@/components/lesson/Code";
import { Quiz } from "@/components/lesson/Quiz";
import type { Lesson } from "@/content/types";

function Body() {
  return (
    <>
      <QueueFigure />

      <h2>Antrean: yang pertama masuk, pertama keluar</h2>
      <p>
        Queue (antrean) punya dua ujung. Data masuk di belakang (<strong>enqueue</strong>, di <em>tail</em>) dan keluar dari depan (<strong>dequeue</strong>, di <em>head</em>). Aturan ini disebut FIFO, <em>first in, first out</em>, kebalikan dari stack.
      </p>

      <h2>Jebakan: array.shift()</h2>
      <p>
        Cara paling mudah membuat queue di JavaScript adalah <code>push</code> untuk masuk dan <code>shift</code> untuk keluar. Masalahnya, <code>shift</code> mengambil elemen pertama lalu menggeser semua elemen lain satu posisi ke depan. Itu O(n) per operasi, dan untuk antrean berisi jutaan pekerjaan totalnya menjadi O(n²).
      </p>
      <Code caption="Sederhana, tapi dequeue-nya O(n)">{`
const antrean = [];
antrean.push("a");      // enqueue
antrean.push("b");
antrean.shift();        // dequeue: "a", lalu "b" digeser ke indeks 0`}</Code>

      <h2>Solusi: circular queue</h2>
      <p>
        Figure di atas tidak pernah menggeser barang. Yang bergerak hanya dua penunjuk: <em>head</em> maju setiap dequeue, <em>tail</em> maju setiap enqueue. Setelah kantong terakhir, penunjuk kembali ke kantong 0 dengan operasi modulo. Enqueue dan dequeue sama-sama O(1).
      </p>
      <Code caption="Circular queue dengan kapasitas tetap">{`
class CircularQueue {
  constructor(kapasitas) {
    this.slot = new Array(kapasitas);
    this.head = 0;
    this.size = 0;
  }
  enqueue(x) {
    if (this.size === this.slot.length) throw new Error("penuh");
    const tail = (this.head + this.size) % this.slot.length;
    this.slot[tail] = x;
    this.size++;
  }
  dequeue() {
    if (this.size === 0) return undefined;
    const x = this.slot[this.head];
    this.slot[this.head] = undefined;
    this.head = (this.head + 1) % this.slot.length;
    this.size--;
    return x;
  }
}`}</Code>
      <Note title="Kalau kapasitasnya tidak boleh terbatas">
        Gandakan array saat penuh dan salin isinya mulai dari head. Seperti dynamic array, biaya penyalinan itu terbagi rata sehingga rata-rata tetap O(1) per operasi.
      </Note>

      <h2>Di mana queue dipakai</h2>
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
      </ul>

      <Quiz
        questions={[
          {
            q: "Queue kosong. Setelah enqueue(1), enqueue(2), enqueue(3), dequeue(), apa yang keluar?",
            options: ["1", "2", "3", "Tidak ada"],
            answer: 0,
            explain: "FIFO: yang pertama masuk (1) adalah yang pertama keluar.",
          },
          {
            q: "Kenapa array.shift() kurang cocok untuk antrean besar?",
            options: ["shift() mengubah urutan data", "shift() menggeser semua elemen lain, O(n) per panggilan", "shift() hanya bisa dipakai sekali", "shift() lebih lambat dari pop() karena alasan memori saja"],
            answer: 1,
            explain: "Setelah elemen pertama diambil, elemen lain dipindahkan satu posisi ke depan. Untuk n elemen, itu n langkah.",
          },
          {
            q: "Circular queue kapasitas 8, head = 6, size = 3. Di indeks mana enqueue berikutnya ditulis?",
            options: ["9", "1", "0", "3"],
            answer: 1,
            explain: "tail = (head + size) % kapasitas = (6 + 3) % 8 = 1.",
          },
          {
            q: "Struktur data mana yang dipakai BFS untuk menyimpan simpul yang akan dikunjungi?",
            options: ["Stack", "Queue", "Hash set saja", "Heap"],
            answer: 1,
            explain: "BFS mengunjungi simpul sesuai urutan ditemukannya, tingkat demi tingkat: FIFO. DFS memakai stack.",
          },
        ]}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: "Antrean dengan dua ujung: yang pertama masuk adalah yang pertama keluar, tanpa menggeser data.",
  minutes: 9,
  level: "dasar",
  Body,
};
