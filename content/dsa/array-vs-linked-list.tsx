import { AccessFigure } from "@/figures/m1/Figures";
import { Gist, Note } from "@/components/lesson/Code";
import { Quiz } from "@/components/lesson/Quiz";
import { pick, type Lesson } from "@/content/types";
import type { Lang } from "@/lib/i18n";

function Body({ lang }: { lang: Lang }) {
  const t = pick(lang);
  return (
    <>
      <Gist title={t("Intinya", "In short")}>
        {t(
          <p>Di atas kertas, linked list unggul untuk menyisipkan dan menghapus. Di komputer sungguhan, array hampir selalu lebih cepat, karena datanya berdempetan dan komputer bisa membacanya dalam satu tarikan.</p>,
          <p>On paper, linked lists win at inserting and removing. On a real computer, arrays are almost always faster, because their data sits side by side and the computer can read it in one go.</p>,
        )}
      </Gist>

      <AccessFigure lang={lang} />

      <h2>{t("Satu lemari vs rumah-rumah tersebar", "One cupboard vs houses all over town")}</h2>
      {t(
        <>
          <p>
            Array seperti satu lemari dengan rak berderet: ambil satu buku, buku-buku di sebelahnya ikut terlihat dan mudah dijangkau. Linked list seperti buku yang dititipkan di rumah-rumah berbeda di seluruh kota, dan setiap rumah memberi tahu alamat rumah berikutnya. Untuk membaca semuanya Anda harus berkeliling kota.
          </p>
          <p>
            Komputer bekerja mirip. Saat membaca satu data dari memori, ia sekaligus mengambil potongan di sekitarnya ke tempat penyimpanan kecil yang sangat cepat (cache). Pada array, data berikutnya biasanya sudah ikut terambil. Pada linked list, setiap node bisa berada di tempat lain, jadi komputer sering harus "jalan jauh" lagi.
          </p>
        </>,
        <>
          <p>
            An array is like one cupboard with shelves in a row: take one book and the books next to it are right there. A linked list is like books left at different houses all over town, with every house giving the address of the next. To read them all you have to drive around town.
          </p>
          <p>
            Computers work much the same way. When they read one piece of data from memory, they pull the area around it into a small, very fast store (the cache). With an array the next item has usually come along already. With a linked list every node can be somewhere else, so the computer often has to make the long trip again.
          </p>
        </>,
      )}

      <h2>{t("Jadi kapan memakai yang mana?", "So when do you use which?")}</h2>
      {t(
        <ul>
          <li>
            <strong>Pakai array</strong> untuk hampir semua hal: daftar, antrean dengan circular buffer, tumpukan, hasil query. Membaca berurutan dan membaca posisi acak sama-sama cepat.
          </li>
          <li>
            <strong>Pertimbangkan linked list</strong> kalau Anda terus-menerus menyisipkan dan menghapus di tengah data besar, dan Anda sudah memegang node-nya (misalnya lewat hash map). Cache LRU adalah contoh klasiknya.
          </li>
          <li>
            <strong>Kalau ragu, ukur.</strong> Big-O yang sama belum tentu kecepatannya sama. Array dengan pergeseran O(n) sering tetap mengalahkan linked list untuk data hingga ribuan elemen.
          </li>
        </ul>,
        <ul>
          <li>
            <strong>Use an array</strong> for almost everything: lists, queues as circular buffers, stacks, query results. Reading in order and reading random positions are both fast.
          </li>
          <li>
            <strong>Consider a linked list</strong> when you keep inserting and removing in the middle of large data, and you already hold the node (through a hash map, say). An LRU cache is the classic example.
          </li>
          <li>
            <strong>When in doubt, measure.</strong> The same Big-O doesn't mean the same speed. An array with O(n) shifting often still beats a linked list for data up to thousands of elements.
          </li>
        </ul>,
      )}

      <Note title={t("Pelajaran yang lebih luas", "The wider lesson")}>
        {t(
          "Big-O memberi tahu bagaimana kerja tumbuh, bukan seberapa cepat setiap langkah. Dua algoritma O(n) bisa berbeda 10 kali lipat kecepatannya karena cara mereka memakai memori.",
          "Big-O tells you how work grows, not how fast each step is. Two O(n) algorithms can differ tenfold in speed because of how they use memory.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Kenapa membaca array dari awal sampai akhir biasanya lebih cepat daripada linked list dengan jumlah elemen sama?", options: ["Karena array memakai lebih sedikit memori", "Karena data array berdempetan, jadi data berikutnya sering sudah ada di cache", "Karena linked list tidak bisa dibaca berurutan", "Karena array selalu terurut"], answer: 1, explain: "Komputer mengambil potongan memori sekaligus. Data array yang berdempetan ikut terambil; node linked list bisa tersebar." },
            { q: "Membaca elemen di indeks 4: berapa langkah untuk array, dan untuk linked list?", options: ["1 dan 1", "1 dan 5", "5 dan 1", "5 dan 5"], answer: 1, explain: "Array langsung menghitung letaknya. Linked list berjalan dari head: posisi 0, 1, 2, 3, 4." },
            { q: "Pilihan default yang paling masuk akal untuk menyimpan daftar data di aplikasi adalah…", options: ["Linked list", "Array", "Hash set", "Tergantung warna datanya"], answer: 1, explain: "Array cepat untuk hampir semua kebutuhan sehari-hari. Linked list dipakai untuk kasus khusus." },
          ],
          [
            { q: "Why is reading an array from start to end usually faster than a linked list with the same number of elements?", options: ["Arrays use less memory", "Array data sits side by side, so the next item is often already in the cache", "Linked lists can't be read in order", "Arrays are always sorted"], answer: 1, explain: "Computers fetch memory in chunks. Side-by-side array data comes along; linked-list nodes can be scattered." },
            { q: "Reading the element at index 4: how many steps for an array, and for a linked list?", options: ["1 and 1", "1 and 5", "5 and 1", "5 and 5"], answer: 1, explain: "The array works out the place directly. The linked list walks from head: positions 0, 1, 2, 3, 4." },
            { q: "The most sensible default for storing a list of data in an app is…", options: ["A linked list", "An array", "A hash set", "It depends on the data's colour"], answer: 1, explain: "Arrays are fast for nearly every everyday need. Linked lists are for special cases." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Kenapa array hampir selalu menang di komputer sungguhan, walaupun linked list terlihat unggul di atas kertas.", en: "Why arrays almost always win on real computers, even though linked lists look better on paper." },
  minutes: 7,
  level: "dasar",
  Body,
};
