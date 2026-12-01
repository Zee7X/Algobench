import { LoopFigure } from "@/figures/f1/Figures";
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
          <p>JavaScript di halaman web berjalan di satu thread. Kode yang sedang berjalan ada di <strong>call stack</strong> (sebuah stack). Callback yang menunggu giliran ada di dua antrean: <strong>microtask</strong> (Promise, await) dan <strong>task</strong> (setTimeout, klik, respons network). Event loop menjalankan kode sampai call stack kosong, mengosongkan semua microtask, lalu mengambil satu task. Kalau satu fungsi berjalan lama, semua yang lain menunggu, termasuk klik dan menggambar layar.</p>,
          <p>JavaScript on a web page runs on one thread. Code that's running sits on the <strong>call stack</strong> (a stack). Callbacks waiting their turn sit in two queues: <strong>microtasks</strong> (Promise, await) and <strong>tasks</strong> (setTimeout, clicks, network replies). The event loop runs code until the call stack is empty, drains every microtask, then takes one task. If one function runs for a long time, everything else waits, including clicks and painting the screen.</p>,
        )}
      </Gist>

      <LoopFigure lang={lang} />

      <h2>{t("Seperti satu kasir", "Like a single cashier")}</h2>
      {t(
        <p>
          Satu kasir melayani satu pembeli sampai selesai. Pembeli lain menunggu di antrean. Ada juga antrean prioritas (microtask): pembeli yang hanya "tinggal bayar sisa" dilayani dulu sebelum antrean biasa. Kalau satu pembeli membawa 300 barang, semua orang di belakangnya menunggu lama, sepenting apa pun mereka.
        </p>,
        <p>
          One cashier serves one shopper to the end. Everyone else waits in line. There's also a priority line (microtasks): shoppers who only need to "finish paying" are served before the normal line. If one shopper has 300 items, everyone behind waits a long time, however important they are.
        </p>,
      )}
      <Code caption={t("Urutan cetak", "Print order")}>{`
console.log("A");
setTimeout(() => console.log("B"), 0);   // task queue
Promise.resolve().then(() => console.log("C"));   // microtask queue
console.log("D");
// A, D, C, B

async function load() {
  console.log("1");
  await fetch("/api");    // everything after await becomes a microtask, later
  console.log("3");
}
load(); console.log("2");  // 1, 2, 3`}</Code>

      <h2>{t("Kenapa halaman terasa beku", "Why a page feels frozen")}</h2>
      {t(
        <p>
          Browser menggambar ulang layar sekitar 60 kali per detik, tapi hanya di antara task. Fungsi yang berjalan 500 ms berarti tidak ada gambar baru, tidak ada respons klik, dan tidak ada animasi selama setengah detik. Google mengukur ini sebagai INP (Interaction to Next Paint); di atas 200 ms dianggap perlu perbaikan.
        </p>,
        <p>
          The browser repaints about 60 times a second, but only between tasks. A function running for 500 ms means no new frame, no response to clicks and no animation for half a second. Google measures this as INP (Interaction to Next Paint); over 200 ms is rated as needing improvement.
        </p>,
      )}
      <Code caption={t("Memecah kerja berat", "Breaking up heavy work")}>{`
async function processAll(rows) {
  for (let i = 0; i < rows.length; i++) {
    process(rows[i]);
    if (i % 500 === 0) await new Promise((r) => setTimeout(r, 0)); // let clicks and paint in
  }
}

// or move it off the main thread entirely
const worker = new Worker(new URL("./filter.worker.js", import.meta.url));
worker.postMessage(rows);
worker.onmessage = (e) => render(e.data);`}</Code>

      <Note title={t("Jebakan: microtask yang tidak habis", "Trap: microtasks that never end")}>
        {t(
          "Event loop mengosongkan semua microtask sebelum menggambar. Microtask yang terus menjadwalkan microtask baru (misalnya rekursi dengan Promise.then) akan membekukan halaman sama seperti loop biasa. Untuk memberi jeda ke browser, pakai setTimeout atau scheduler.yield(), bukan Promise.resolve().",
          "The event loop drains every microtask before painting. A microtask that keeps scheduling new microtasks (say recursion through Promise.then) freezes the page just like a plain loop. To give the browser a breather, use setTimeout or scheduler.yield(), not Promise.resolve().",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "setTimeout(f, 0) dan Promise.resolve().then(g) dijadwalkan bersamaan. Mana yang jalan duluan?", options: ["f", "g", "Acak", "Bersamaan"], answer: 1, explain: "Promise adalah microtask, yang selalu dikosongkan sebelum task berikutnya." },
            { q: "Kenapa klik tidak bereaksi selama loop berat berjalan?", options: ["Browser rusak", "Klik menunggu di task queue sampai call stack kosong", "Klik hilang", "Karena CSS"], answer: 1, explain: "Satu thread: event klik baru diproses setelah kode yang sedang berjalan selesai." },
            { q: "Cara yang benar memberi kesempatan browser menggambar di tengah kerja berat?", options: ["await Promise.resolve()", "setTimeout atau scheduler.yield() di antara potongan kerja", "while (true)", "console.log"], answer: 1, explain: "Microtask tidak memberi jeda untuk menggambar; task baru memberinya." },
          ],
          [
            { q: "setTimeout(f, 0) and Promise.resolve().then(g) are scheduled together. Which runs first?", options: ["f", "g", "Random", "Both at once"], answer: 1, explain: "Promises are microtasks, which are always drained before the next task." },
            { q: "Why don't clicks respond while a heavy loop runs?", options: ["The browser is broken", "The click waits in the task queue until the call stack is empty", "The click is lost", "CSS"], answer: 1, explain: "One thread: a click is only handled once the running code finishes." },
            { q: "The right way to let the browser paint in the middle of heavy work?", options: ["await Promise.resolve()", "setTimeout or scheduler.yield() between chunks of work", "while (true)", "console.log"], answer: 1, explain: "A microtask gives no room to paint; a new task does." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Satu thread, satu stack, dua antrean: kenapa A, D, C, B, dan kenapa halaman bisa beku.", en: "One thread, one stack, two queues: why A, D, C, B, and why pages freeze." },
  minutes: 10,
  level: "menengah",
  Body,
};
