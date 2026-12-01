import { SumFigure } from "@/figures/m3/Figures";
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
          <p>Hampir semua yang bisa ditulis dengan rekursi juga bisa ditulis dengan loop, dan sebaliknya. Rekursi sering lebih mudah dibaca untuk data yang bercabang; loop lebih hemat memori dan tidak bisa kena stack overflow.</p>,
          <p>Almost anything written with recursion can also be written with a loop, and the other way round. Recursion is often easier to read for branching data; loops use less memory and can't hit a stack overflow.</p>,
        )}
      </Gist>

      <SumFigure lang={lang} />

      <h2>{t("Dua cara menaiki tangga", "Two ways to climb stairs")}</h2>
      {t(
        <p>
          Cara pertama, rekursi: "untuk naik ke anak tangga 5, naiklah ke anak tangga 4 dulu, lalu satu langkah lagi", dan setiap anak tangga mengingat bahwa ia masih menunggu. Cara kedua, loop: "mulai dari bawah, naik satu langkah, ulangi sampai lima". Hasilnya sama-sama sampai di atas. Bedanya, cara pertama membawa catatan untuk setiap anak tangga; cara kedua cukup tahu sedang di anak tangga berapa.
        </p>,
        <p>
          The first way, recursion: "to reach step 5, first reach step 4, then take one more step", with every step remembering that it is still waiting. The second way, a loop: "start at the bottom, take a step, repeat until five". Both get you to the top. The first carries a note for every step; the second only needs to know which step it is on.
        </p>,
      )}
      {t(<p>Di figure, keduanya menghitung 1 + 2 + 3 + 4 + 5 = 15. Perhatikan angka memori di pojok kanan bawah.</p>, <p>In the figure, both work out 1 + 2 + 3 + 4 + 5 = 15. Watch the memory number in the bottom-right corner.</p>)}

      <Code caption={t("Hasil sama, memori berbeda", "Same answer, different memory")}>{`
// Recursion: n calls wait on the stack, O(n) memory
function sumRec(n) {
  if (n === 0) return 0;
  return n + sumRec(n - 1);
}

// Loop: two variables, O(1) memory
function sumLoop(n) {
  let total = 0;
  for (let i = 1; i <= n; i++) total += i;
  return total;
}`}</Code>

      <h2>{t("Jadi pilih yang mana?", "So which do you pick?")}</h2>
      {t(
        <ul>
          <li>
            <strong>Pilih rekursi</strong> kalau datanya bercabang (tree, folder, JSON bersarang) dan kedalamannya wajar. Kodenya biasanya lebih pendek dan lebih mirip cara kita memikirkan masalahnya.
          </li>
          <li>
            <strong>Pilih loop</strong> kalau datanya panjang dan lurus (daftar, linked list, angka sampai jutaan), atau kedalamannya tidak bisa Anda kendalikan, misalnya data dari pengguna.
          </li>
          <li>
            <strong>Untuk data bercabang yang bisa sangat dalam</strong>, loop tetap bisa dipakai: simpan sendiri pekerjaan yang menunggu di sebuah stack (array). Begitulah DFS biasanya ditulis tanpa rekursi.
          </li>
        </ul>,
        <ul>
          <li>
            <strong>Pick recursion</strong> when the data branches (trees, folders, nested JSON) and its depth is reasonable. The code is usually shorter and closer to how we think about the problem.
          </li>
          <li>
            <strong>Pick a loop</strong> when the data is long and straight (lists, linked lists, numbers into the millions), or when you don't control the depth, such as data from users.
          </li>
          <li>
            <strong>For branching data that can be very deep</strong>, a loop still works: keep the waiting work yourself on a stack (an array). That is how DFS is usually written without recursion.
          </li>
        </ul>,
      )}

      <Note title={t("Tail call", "Tail calls")}>
        {t(
          "Beberapa bahasa bisa mengubah rekursi tertentu menjadi loop secara otomatis (tail call optimization). JavaScript di sebagian besar browser tidak melakukannya, jadi jangan mengandalkannya.",
          "Some languages can turn certain recursion into a loop automatically (tail call optimization). JavaScript in most browsers doesn't, so don't count on it.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "sumRec(10000) di atas berisiko stack overflow, sumLoop(10000) tidak. Kenapa?", options: ["Loop lebih cepat menghitung", "Rekursi menumpuk 10.000 panggilan di call stack; loop hanya memakai dua variabel", "Loop memakai angka yang lebih kecil", "Rekursi tidak bisa menjumlahkan"], answer: 1, explain: "Setiap panggilan rekursif yang menunggu memakan tempat di call stack." },
            { q: "Berapa memori tambahan sumLoop(n)?", options: ["O(1)", "O(n)", "O(n²)", "O(log n)"], answer: 0, explain: "Hanya total dan i, berapa pun n." },
            { q: "Menelusuri struktur folder yang kedalamannya wajar paling enak ditulis dengan…", options: ["Rekursi", "Hanya loop", "Binary search", "Queue saja"], answer: 0, explain: "Folder berisi folder: rekursi mengikuti bentuk datanya secara alami." },
          ],
          [
            { q: "sumRec(10000) above risks a stack overflow, sumLoop(10000) doesn't. Why?", options: ["The loop adds faster", "Recursion piles 10,000 calls on the call stack; the loop uses two variables", "The loop uses smaller numbers", "Recursion can't add"], answer: 1, explain: "Every waiting recursive call takes room on the call stack." },
            { q: "How much extra memory does sumLoop(n) use?", options: ["O(1)", "O(n)", "O(n²)", "O(log n)"], answer: 0, explain: "Just total and i, whatever n is." },
            { q: "Walking a folder structure of reasonable depth is most naturally written with…", options: ["Recursion", "Only a loop", "Binary search", "Just a queue"], answer: 0, explain: "Folders inside folders: recursion follows the shape of the data naturally." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Dua cara menyelesaikan masalah yang sama: kapan rekursi lebih jelas, dan kapan loop lebih aman.", en: "Two ways to solve the same problem: when recursion is clearer, and when a loop is safer." },
  minutes: 7,
  level: "dasar",
  Body,
};
