import { MemoryFigure } from "@/figures/m0/Figures";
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
          <p>Selain waktu, algoritma juga memakan tempat: memori tambahan yang dibutuhkan selama bekerja. Big-O bisa dipakai untuk keduanya. Sering kali Anda bisa menukar yang satu dengan yang lain.</p>,
          <p>Besides time, an algorithm also takes up room: the extra memory it needs while it works. Big-O describes both. Often you can trade one for the other.</p>,
        )}
      </Gist>

      <MemoryFigure lang={lang} />

      <h2>{t("Seperti membalik urutan buku di rak", "Like reversing the books on a shelf")}</h2>
      {t(
        <>
          <p>Ada dua cara membalik urutan buku di rak:</p>
          <ul>
            <li>
              <strong>Pakai rak kedua.</strong> Ambil buku dari ujung kanan satu per satu dan susun di rak kosong. Gampang, tapi Anda butuh rak kedua sepanjang rak pertama.
            </li>
            <li>
              <strong>Tukar di tempat.</strong> Tukar buku paling kiri dengan paling kanan, lalu yang kedua dengan yang kedua dari kanan, dan seterusnya sampai bertemu di tengah. Anda hanya butuh tangan kosong untuk memegang satu buku sementara.
            </li>
          </ul>
          <p>Coba kedua cara di figure dan lihat angka "memori tambahan" di pojok kanan bawah.</p>
        </>,
        <>
          <p>There are two ways to reverse the books on a shelf:</p>
          <ul>
            <li>
              <strong>Use a second shelf.</strong> Take books from the right end one by one and line them up on an empty shelf. Easy, but you need a second shelf as long as the first.
            </li>
            <li>
              <strong>Swap in place.</strong> Swap the leftmost book with the rightmost, then the second with the second from the right, and so on until you meet in the middle. You only need one free hand to hold a book for a moment.
            </li>
          </ul>
          <p>Try both in the figure and watch the "extra memory" number in the bottom-right corner.</p>
        </>,
      )}

      <h2>{t("Kompleksitas memori", "Space complexity")}</h2>
      {t(
        <p>
          Cara rak kedua butuh tempat sebanyak jumlah bukunya: <strong>O(n)</strong> memori tambahan. Cara tukar hanya butuh satu tempat sementara, berapa pun jumlah bukunya: <strong>O(1)</strong>. Waktunya sama-sama O(n), karena setiap buku tetap disentuh.
        </p>,
        <p>
          The second-shelf way needs as much room as there are books: <strong>O(n)</strong> extra memory. Swapping needs one temporary slot, however many books there are: <strong>O(1)</strong>. Both take O(n) time, because every book still gets touched.
        </p>,
      )}
      <Code caption={t("Dua cara membalik daftar", "Two ways to reverse a list")}>{`
// A copy: easy to read, uses O(n) extra memory
const reversed = [...list].reverse();

// In place: O(1) extra memory, but it changes the original list
function reverseInPlace(list) {
  for (let lo = 0, hi = list.length - 1; lo < hi; lo++, hi--) {
    [list[lo], list[hi]] = [list[hi], list[lo]];
  }
}`}</Code>

      <h2>{t("Menukar waktu dengan memori", "Trading time for memory")}</h2>
      {t(
        <p>
          Banyak trik untuk mempercepat program bekerja dengan memakai memori lebih banyak. Menyimpan hasil yang sudah dihitung (cache) membuat pencarian berikutnya instan, tapi butuh tempat untuk menyimpannya. Membuat <code>Set</code> dari sebuah daftar butuh memori O(n), tapi setiap pengecekan setelahnya jadi instan. Pilihan mana yang tepat tergantung mana yang lebih langka: waktu atau memori.
        </p>,
        <p>
          Many tricks that speed programs up work by using more memory. Keeping results you already worked out (a cache) makes the next lookup instant, but needs room to keep them. Building a <code>Set</code> from a list costs O(n) memory, but every check after that is instant. Which choice is right depends on which is scarcer: time or memory.
        </p>,
      )}

      <Note title={t("Hati-hati dengan versi di tempat", "Careful with in-place versions")}>
        {t(
          "Cara di tempat mengubah data aslinya. Kalau bagian lain dari program masih memakai daftar itu, ia akan ikut berubah. Di JavaScript, list.reverse() dan list.sort() bekerja di tempat; list.toReversed() dan list.toSorted() membuat salinan.",
          "In-place methods change the original data. If another part of the program still uses that list, it changes there too. In JavaScript, list.reverse() and list.sort() work in place; list.toReversed() and list.toSorted() make a copy.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Membalik daftar 1.000 angka dengan membuat salinan. Berapa memori tambahan yang dibutuhkan?", options: ["1 tempat", "Sekitar 1.000 tempat", "Sekitar 10 tempat", "Tidak ada"], answer: 1, explain: "Salinannya sepanjang daftar aslinya: O(n)." },
            { q: "Membalik daftar dengan menukar ujung-ujungnya. Berapa memori tambahannya?", options: ["O(1)", "O(n)", "O(n²)", "O(log n)"], answer: 0, explain: "Hanya satu tempat sementara untuk menukar, berapa pun panjang daftarnya." },
            { q: "Membuat Set dari daftar supaya pengecekan berikutnya cepat adalah contoh…", options: ["Menukar memori dengan waktu", "Menghemat memori", "Kasus terburuk", "Algoritma di tempat"], answer: 0, explain: "Set memakai memori tambahan O(n), sebagai gantinya setiap pengecekan jadi instan." },
          ],
          [
            { q: "Reversing a list of 1,000 numbers by making a copy. How much extra memory?", options: ["1 slot", "About 1,000 slots", "About 10 slots", "None"], answer: 1, explain: "The copy is as long as the original: O(n)." },
            { q: "Reversing a list by swapping its ends. How much extra memory?", options: ["O(1)", "O(n)", "O(n²)", "O(log n)"], answer: 0, explain: "Just one temporary slot for the swap, however long the list is." },
            { q: "Building a Set from a list so later checks are fast is an example of…", options: ["Trading memory for time", "Saving memory", "The worst case", "An in-place algorithm"], answer: 0, explain: "The Set uses O(n) extra memory, and in return every check becomes instant." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Algoritma tidak hanya butuh waktu, tapi juga tempat, dan sering kali yang satu bisa ditukar dengan yang lain.", en: "Algorithms don't only need time, they also need room, and often one can be traded for the other." },
  minutes: 7,
  level: "dasar",
  Body,
};
