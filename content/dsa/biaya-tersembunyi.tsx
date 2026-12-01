import { HiddenCostFigure } from "@/figures/m0/Figures";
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
          <p>Satu baris kode belum tentu satu langkah. Fungsi seperti includes, indexOf, find, dan shift diam-diam memeriksa atau menggeser seluruh daftar. Kalau dipanggil di dalam loop, kode yang terlihat O(n) sebenarnya O(n²).</p>,
          <p>One line of code isn't always one step. Functions such as includes, indexOf, find and shift quietly check or shift the whole list. Called inside a loop, code that looks O(n) is really O(n²).</p>,
        )}
      </Gist>

      <HiddenCostFigure lang={lang} />

      <h2>{t("Seperti bertanya \"sudah ada belum?\" ke seluruh kelas", "Like asking the whole room \"is this taken?\"")}</h2>
      {t(
        <p>
          Bayangkan Anda mencatat nama tamu tanpa duplikat. Setiap tamu datang, Anda membaca ulang seluruh daftar dari atas untuk memastikan namanya belum tertulis. Tamu ke-10 butuh 9 kali membaca, tamu ke-100 butuh 99. Kodenya terlihat sederhana, tapi pekerjaannya membengkak. Sekarang bayangkan buku tamu yang langsung memberi tahu "nama ini sudah ada" dalam sekali lihat. Itulah <code>Set</code>.
        </p>,
        <p>
          Picture writing down guests' names with no duplicates. Each time a guest arrives, you reread the whole list from the top to make sure the name isn't there yet. Guest 10 takes 9 reads, guest 100 takes 99. The method looks simple, but the work balloons. Now picture a guest book that tells you "already here" at a glance. That is a <code>Set</code>.
        </p>,
      )}
      {t(<p>Di figure, bandingkan jumlah pengecekan di pojok kanan bawah untuk kedua cara. Hasilnya sama, tapi kerjanya berbeda.</p>, <p>In the figure, compare the check count in the bottom-right corner for both ways. Same result, different amount of work.</p>)}

      <Code caption={t("Terlihat O(n), sebenarnya O(n²)", "Looks O(n), is really O(n²)")}>{`
function unique(list) {
  const result = [];
  for (const x of list) {
    if (!result.includes(x)) result.push(x);   // includes reads all of result
  }
  return result;
}`}</Code>
      <Code caption={t("Benar-benar O(n)", "Really O(n)")}>{`
function unique(list) {
  return [...new Set(list)];                    // each check is one step
}`}</Code>

      <h2>{t("Daftar fungsi yang perlu dicurigai", "Functions to be suspicious of")}</h2>
      <div className="table-scroll">
        <table className="bo-table">
          <thead>
            <tr>
              <th scope="col">{t("Kode", "Code")}</th>
              <th scope="col">{t("Yang terjadi di dalamnya", "What happens inside")}</th>
            </tr>
          </thead>
          <tbody>
            {(
              t(
                [
                  ["list.includes / indexOf / find", "memeriksa satu per satu dari depan"],
                  ["list.shift / unshift", "menggeser semua elemen lain"],
                  ["list.splice di tengah", "menggeser semua elemen setelahnya"],
                  ["[...list] atau list.slice()", "menyalin seluruh daftar"],
                  ["str += x di dalam loop", "bisa membuat string baru setiap kali (tergantung bahasa)"],
                  ["await db.query di dalam loop", "satu perjalanan ke database per putaran (N+1)"],
                ],
                [
                  ["list.includes / indexOf / find", "checks item by item from the front"],
                  ["list.shift / unshift", "moves every other element"],
                  ["list.splice in the middle", "moves every element after it"],
                  ["[...list] or list.slice()", "copies the whole list"],
                  ["str += x inside a loop", "can build a new string each time (depends on the language)"],
                  ["await db.query inside a loop", "one trip to the database per iteration (N+1)"],
                ],
              ) as string[][]
            ).map(([code, what]) => (
              <tr key={code}>
                <th scope="row">
                  <code>{code}</code>
                </th>
                <td style={{ textAlign: "left", fontFamily: "inherit" }}>{what}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Note title={t("Bukan berarti dilarang", "That doesn't mean never use them")}>
        {t(
          "Semua fungsi ini wajar dipakai sesekali, atau pada daftar kecil yang ukurannya pasti. Masalahnya muncul saat dipanggil di dalam loop atas data yang bisa membesar.",
          "Every one of these is fine once in a while, or on small lists of known size. The trouble starts when they are called inside a loop over data that can grow.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Kode: for (const x of a) { if (b.includes(x)) count++ }. a dan b masing-masing berisi n data. Berapa Big-O-nya?", options: ["O(n)", "O(n²)", "O(1)", "O(log n)"], answer: 1, explain: "Loop berjalan n kali, dan setiap includes memeriksa sampai n data: n × n." },
            { q: "Bagaimana membuat kode di soal sebelumnya menjadi O(n)?", options: ["Ganti for dengan while", "Buat new Set(b) sekali, lalu pakai set.has(x)", "Urutkan a dulu", "Pakai b.indexOf(x)"], answer: 1, explain: "Set dibuat sekali dalam O(n), lalu setiap pengecekan satu langkah. Total O(n)." },
            { q: "Kenapa queue.shift() di dalam loop bisa lambat?", options: ["shift membuat salinan", "shift menggeser semua elemen yang tersisa setiap kali", "shift mengurutkan ulang", "shift memanggil database"], answer: 1, explain: "Setelah elemen depan diambil, semua elemen lain dipindah satu posisi." },
          ],
          [
            { q: "Code: for (const x of a) { if (b.includes(x)) count++ }. a and b each hold n items. What is its Big-O?", options: ["O(n)", "O(n²)", "O(1)", "O(log n)"], answer: 1, explain: "The loop runs n times, and every includes checks up to n items: n × n." },
            { q: "How do you make the previous code O(n)?", options: ["Replace for with while", "Build new Set(b) once, then use set.has(x)", "Sort a first", "Use b.indexOf(x)"], answer: 1, explain: "The Set is built once in O(n), then each check is one step. O(n) in total." },
            { q: "Why can queue.shift() inside a loop be slow?", options: ["shift makes a copy", "shift moves every remaining element each time", "shift re-sorts the list", "shift calls the database"], answer: 1, explain: "After the front element is taken, every other element moves one place." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Satu baris kode belum tentu satu langkah: fungsi yang diam-diam membaca seluruh daftar, dan cara mengenalinya.", en: "One line of code isn't always one step: the functions that quietly read a whole list, and how to spot them." },
  minutes: 8,
  level: "dasar",
  Body,
};
