import { QueueFigure } from "@/figures/queue/QueueFigure";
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
          <p>Queue adalah antrean: yang datang pertama dilayani pertama. Data masuk dari belakang dan keluar dari depan.</p>,
          <p>A queue is a line: whoever arrives first is served first. Items join at the back and leave from the front.</p>,
        )}
      </Gist>

      <QueueFigure lang={lang} />

      <h2>{t("Seperti antrean di kasir", "Like the line at a checkout")}</h2>
      {t(
        <>
          <p>Orang baru berdiri di paling belakang. Kasir melayani orang di paling depan. Tidak ada yang boleh menyerobot. Queue di program bekerja sama, dengan dua gerakan:</p>
          <ol className="steps">
            <li>
              <strong>enqueue</strong>: masuk ke antrean, di belakang. Posisinya disebut <em>tail</em> (ekor).
            </li>
            <li>
              <strong>dequeue</strong>: keluar dari antrean, dari depan. Posisinya disebut <em>head</em> (kepala).
            </li>
          </ol>
          <p>
            Aturan ini disebut <strong>FIFO</strong> (<em>first in, first out</em>): yang pertama masuk, pertama keluar. Ini kebalikan dari stack, di mana yang terakhir masuk justru keluar pertama.
          </p>
        </>,
        <>
          <p>New people stand at the very back. The cashier serves the person at the front. No cutting in. A queue in a program works the same way, with two moves:</p>
          <ol className="steps">
            <li>
              <strong>enqueue</strong>: join the line at the back. That spot is called the <em>tail</em>.
            </li>
            <li>
              <strong>dequeue</strong>: leave the line from the front. That spot is called the <em>head</em>.
            </li>
          </ol>
          <p>
            The rule is called <strong>FIFO</strong> (<em>first in, first out</em>). It is the opposite of a stack, where the last one in leaves first.
          </p>
        </>,
      )}

      <h2>{t("Masalah yang tidak kelihatan: menggeser semua orang", "The hidden problem: shuffling everyone forward")}</h2>
      {t(
        <>
          <p>
            Cara paling mudah membuat antrean di JavaScript adalah <code>push</code> untuk masuk dan <code>shift</code> untuk keluar. Hasilnya benar, tapi ada biaya tersembunyi. Setiap kali orang di depan pergi, <code>shift</code> memindahkan semua orang lain satu langkah ke depan.
          </p>
          <p>Bayangkan kasir yang menyuruh seratus orang maju satu langkah setiap kali satu orang selesai bayar. Dengan sedikit orang tidak terasa. Dengan jutaan pekerjaan dalam antrean, waktunya habis untuk menggeser.</p>
        </>,
        <>
          <p>
            The easiest queue in JavaScript is <code>push</code> to join and <code>shift</code> to leave. It gives the right answer, but there is a hidden cost. Every time the person at the front leaves, <code>shift</code> moves everyone else one step forward.
          </p>
          <p>Picture a cashier who makes a hundred people step forward every time one person pays. With a few people you won't notice. With millions of jobs in the queue, all the time goes into shuffling.</p>
        </>,
      )}
      <Code caption={t("Benar, tapi lambat untuk antrean besar", "Correct, but slow for big queues")}>{`
const queue = [];
queue.push("a");      // join at the back
queue.push("b");
queue.shift();        // "a" leaves, and "b" is moved to the front`}</Code>

      <h2>{t("Solusinya: antrean yang melingkar", "The fix: a queue that goes round in a circle")}</h2>
      {t(
        <>
          <p>
            Figure di atas tidak pernah menggeser barang. Barangnya diam di kantong masing-masing; yang bergerak hanya dua penunjuk. Lengan <em>head</em> maju setiap ada yang keluar, dan lengan <em>tail</em> maju setiap ada yang masuk. Setelah kantong terakhir, keduanya kembali ke kantong 0, seperti jarum jam.
          </p>
          <p>Ini disebut <strong>circular queue</strong>. Masuk dan keluar sama-sama cepat, berapa pun panjang antreannya.</p>
        </>,
        <>
          <p>
            The figure above never moves an item. Items stay in their pockets; only two pointers move. The <em>head</em> arm steps forward every time something leaves, and the <em>tail</em> arm steps forward every time something joins. After the last pocket, both wrap back to pocket 0, like the hand of a clock.
          </p>
          <p>This is a <strong>circular queue</strong>. Joining and leaving are both fast, however long the line is.</p>
        </>,
      )}
      <Code caption={t("Circular queue: yang bergerak hanya head dan size", "A circular queue: only head and size move")}>{`
class CircularQueue {
  constructor(capacity) {
    this.slots = new Array(capacity);
    this.head = 0;   // where the next item leaves
    this.size = 0;   // how many are waiting
  }
  enqueue(x) {
    if (this.size === this.slots.length) throw new Error("full");
    const tail = (this.head + this.size) % this.slots.length;   // % wraps back to 0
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
      <Note title={t("Kalau antreannya bisa penuh", "If the queue can fill up")}>
        {t(
          "Versi di atas punya jumlah kantong tetap. Kalau perlu lebih, buat wadah dua kali lebih besar dan pindahkan isinya sekali. Pemindahan itu jarang terjadi, jadi rata-ratanya tetap cepat.",
          "The version above has a fixed number of pockets. If you need more, make a container twice as big and move everything over once. That move is rare, so on average it stays fast.",
        )}
      </Note>

      <h2>{t("Di mana antrean dipakai", "Where queues are used")}</h2>
      {t(
        <ul>
          <li>
            <strong>Pekerjaan di belakang layar</strong>, seperti mengirim email atau membuat laporan: semua dikerjakan sesuai urutan masuk.
          </li>
          <li>
            <strong>Browser</strong> mengantrekan hal-hal yang harus dikerjakan (klik, timer, jawaban dari server) dan memprosesnya satu per satu.
          </li>
          <li>
            <strong>Membagi pengunjung ke beberapa server</strong> secara bergiliran, seperti lengan yang berputar di baki.
          </li>
          <li>
            <strong>Streaming video dan musik</strong> menampung potongan data dalam antrean melingkar supaya pemutaran tidak tersendat.
          </li>
        </ul>,
        <ul>
          <li>
            <strong>Background work</strong>, like sending emails or building reports: everything is done in the order it arrived.
          </li>
          <li>
            <strong>Browsers</strong> queue up things to do (clicks, timers, replies from the server) and handle them one at a time.
          </li>
          <li>
            <strong>Spreading visitors across servers</strong> in turn, like the arm going round the tray.
          </li>
          <li>
            <strong>Video and music streaming</strong> holds chunks of data in a circular queue so playback doesn't stutter.
          </li>
        </ul>,
      )}

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Antrean kosong. Setelah enqueue(1), enqueue(2), enqueue(3), lalu dequeue(), apa yang keluar?", options: ["1", "2", "3", "Tidak ada"], answer: 0, explain: "Yang pertama masuk (1) adalah yang pertama keluar." },
            { q: "Kenapa array.shift() lambat untuk antrean besar?", options: ["shift() mengubah urutan data", "shift() memindahkan semua isi lain satu langkah ke depan", "shift() hanya bisa dipakai sekali", "shift() membuat salinan antrean"], answer: 1, explain: "Setiap kali yang depan keluar, sisanya digeser. Makin panjang antrean, makin banyak yang digeser." },
            { q: "Antrean melingkar punya 8 kantong (0 sampai 7). Head di kantong 6 dan ada 3 barang. Di kantong mana barang berikutnya masuk?", options: ["9", "1", "0", "3"], answer: 1, explain: "Barangnya ada di kantong 6, 7, dan 0 (melingkar). Kantong kosong berikutnya adalah 1." },
            { q: "Mana yang paling cocok dibuat dengan queue?", options: ["Tombol undo", "Antrean cetak di printer", "Tombol back di browser", "Mengecek pasangan kurung"], answer: 1, explain: "Printer mencetak sesuai urutan dokumen dikirim: yang pertama dikirim, pertama dicetak. Tiga lainnya memakai stack." },
          ],
          [
            { q: "An empty queue gets enqueue(1), enqueue(2), enqueue(3), then dequeue(). What comes out?", options: ["1", "2", "3", "Nothing"], answer: 0, explain: "The first one in (1) is the first one out." },
            { q: "Why is array.shift() slow for a big queue?", options: ["shift() changes the order", "shift() moves everything else one step forward", "shift() can only be used once", "shift() copies the queue"], answer: 1, explain: "Every time the front item leaves, the rest are shuffled forward. The longer the line, the more there is to shuffle." },
            { q: "A circular queue has 8 pockets (0 to 7). Head is at pocket 6 and 3 items are waiting. Which pocket does the next item go into?", options: ["9", "1", "0", "3"], answer: 1, explain: "The items sit in pockets 6, 7 and 0 (it wraps round). The next empty pocket is 1." },
            { q: "Which is the best fit for a queue?", options: ["The undo button", "A printer's print queue", "The browser back button", "Checking matching brackets"], answer: 1, explain: "A printer prints in the order documents were sent: first sent, first printed. The other three use a stack." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Antrean dengan dua ujung: yang datang pertama dilayani pertama, tanpa perlu menggeser siapa pun.", en: "A line with two ends: first come, first served, without shuffling anyone forward." },
  minutes: 9,
  level: "dasar",
  Body,
};
