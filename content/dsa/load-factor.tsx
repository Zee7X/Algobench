import { LoadFactorFigure } from "@/figures/m2/Figures";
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
          <p>Load factor adalah rata-rata isi per laci: jumlah data dibagi jumlah laci. Kalau terlalu tinggi, laci mulai sesak dan pencarian melambat. Hash map lalu menggandakan jumlah lacinya dan memindahkan semua data. Ini disebut rehash.</p>,
          <p>The load factor is the average load per drawer: the number of items divided by the number of drawers. When it gets too high, drawers get crowded and lookups slow down. The hash map then doubles its drawers and moves everything over. That is a rehash.</p>,
        )}
      </Gist>

      <LoadFactorFigure lang={lang} />

      <h2>{t("Seperti lemari arsip yang makin penuh", "Like a filing cabinet that keeps filling up")}</h2>
      {t(
        <>
          <p>
            Lemari arsip dengan 4 laci masih nyaman untuk 3 map. Dengan 30 map, setiap laci berisi rata-rata 7 map, dan mencari satu map berarti membolak-balik isi laci. Hash map menghadapi hal yang sama: makin banyak data per laci, makin panjang rantai yang harus diperiksa.
          </p>
          <p>
            Jadi hash map terus memantau load factor. Saat melewati batas, biasanya 0,75, ia membeli lemari baru dengan laci dua kali lebih banyak. Karena nomor laci dihitung dari <em>sisa bagi</em> jumlah laci, setiap data harus dihitung ulang dan dipindah ke laci barunya. Perhatikan di figure: setelah rehash, data yang tadinya bertumpuk menyebar.
          </p>
        </>,
        <>
          <p>
            A filing cabinet with 4 drawers is fine for 3 folders. With 30 folders, each drawer holds 7 on average, and finding one means flipping through the drawer. A hash map faces the same thing: the more items per drawer, the longer the chains to check.
          </p>
          <p>
            So the hash map keeps watching its load factor. When it passes a limit, usually 0.75, it gets a new cabinet with twice as many drawers. Because a drawer number comes from the <em>remainder</em> after dividing by the number of drawers, every item has to be worked out again and moved to its new drawer. Watch the figure: after a rehash, items that were piled up spread out.
          </p>
        </>,
      )}

      <h2>{t("Mahal, tapi jarang", "Expensive, but rare")}</h2>
      {t(
        <p>
          Satu rehash memindahkan semua data: O(n). Tapi karena jumlah laci selalu digandakan, rehash makin lama makin jarang. Persis seperti dynamic array, biayanya kalau dirata-rata ke semua penyimpanan tetap kecil, sehingga menyimpan data tetap O(1) rata-rata.
        </p>,
        <p>
          One rehash moves every item: O(n). But because the number of drawers always doubles, rehashes get rarer and rarer. Just like a dynamic array, the cost spread over all the inserts stays small, so storing an item is still O(1) on average.
        </p>,
      )}

      <Note title={t("Tips praktis", "A practical tip")}>
        {t(
          "Kalau Anda tahu akan memasukkan sangat banyak data, beberapa bahasa memungkinkan memesan kapasitas di awal (misalnya new HashMap<>(kapasitas) di Java atau reserve di C++). Itu menghindari rehash berulang.",
          "If you know a lot of data is coming, some languages let you reserve capacity up front (for example new HashMap<>(capacity) in Java, or reserve in C++). That avoids repeated rehashes.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Hash map punya 16 laci dan 12 data. Berapa load factor-nya?", options: ["0,75", "1,33", "12", "4"], answer: 0, explain: "12 dibagi 16 = 0,75." },
            { q: "Kenapa setiap data harus dihitung ulang saat rehash?", options: ["Karena datanya berubah", "Karena nomor laci bergantung pada jumlah laci, dan jumlahnya berubah", "Karena fungsi hash-nya diganti", "Tidak perlu, data tetap di laci lama"], answer: 1, explain: "Nomor laci = angka hash dibagi jumlah laci, ambil sisanya. Jumlah laci berubah, nomornya ikut berubah." },
            { q: "Kenapa rehash tidak membuat hash map lambat secara keseluruhan?", options: ["Karena rehash gratis", "Karena laci digandakan, sehingga rehash makin jarang dan biayanya tersebar", "Karena rehash hanya memindah satu data", "Karena rehash terjadi di server lain"], answer: 1, explain: "Seperti dynamic array: setiap kali pindah, kapasitasnya dua kali lipat, jadi pindahan berikutnya baru terjadi jauh kemudian." },
          ],
          [
            { q: "A hash map has 16 drawers and 12 items. What is its load factor?", options: ["0.75", "1.33", "12", "4"], answer: 0, explain: "12 divided by 16 = 0.75." },
            { q: "Why does every item have to be worked out again during a rehash?", options: ["Because the data changed", "Because a drawer number depends on how many drawers there are, and that changed", "Because the hash function was replaced", "It doesn't, items stay in their old drawers"], answer: 1, explain: "Drawer number = hash divided by number of drawers, keep the remainder. Change the number of drawers and the numbers change." },
            { q: "Why doesn't rehashing make the hash map slow overall?", options: ["Rehashing is free", "Drawers double, so rehashes get rarer and their cost spreads out", "A rehash only moves one item", "Rehashing happens on another server"], answer: 1, explain: "Like a dynamic array: every move doubles the capacity, so the next move happens much later." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Kapan laci hash map dianggap terlalu penuh, dan kenapa menggandakan lacinya tetap murah kalau dirata-rata.", en: "When a hash map's drawers count as too full, and why doubling them stays cheap on average." },
  minutes: 7,
  level: "dasar",
  Body,
};
