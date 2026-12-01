import { HashMapFigure } from "@/figures/hash-map/HashMapFigure";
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
          <>
            <p>Hash map menyimpan pasangan "nama → isi" dan bisa menemukan isinya hampir seketika, berapa pun jumlah datanya.</p>
            <p>Caranya: nama diubah menjadi nomor laci, jadi kita langsung membuka laci yang tepat tanpa memeriksa laci lain.</p>
          </>,
          <>
            <p>A hash map stores "name → value" pairs and finds a value almost instantly, however much data there is.</p>
            <p>The trick: the name is turned into a drawer number, so you open the right drawer straight away without checking the others.</p>
          </>,
        )}
      </Gist>

      <HashMapFigure lang={lang} />

      <h2>{t("Seperti loker di kolam renang", "Like the lockers at a swimming pool")}</h2>
      {t(
        <>
          <p>
            Bayangkan loker dengan aturan sederhana: nama Anda dihitung menjadi sebuah nomor, dan barang Anda selalu masuk ke loker bernomor itu. Waktu mau mengambil barang, nama Anda dihitung lagi dengan cara yang sama, dan hasilnya pasti nomor yang sama. Tidak perlu membuka loker satu per satu.
          </p>
          <p>Di program, istilahnya begini:</p>
          <ul>
            <li>
              <strong>key</strong>: nama yang dipakai untuk mencari, misalnya <code>"apel"</code>.
            </li>
            <li>
              <strong>value</strong>: isi yang disimpan, misalnya harganya.
            </li>
            <li>
              <strong>bucket</strong>: lokernya.
            </li>
            <li>
              <strong>fungsi hash</strong>: "rumus" yang mengubah key menjadi nomor loker. Syaratnya, key yang sama selalu menghasilkan nomor yang sama.
            </li>
          </ul>
          <p>Ketik sebuah key di bawah figure. Anda bisa melihat angka hasil hitungannya dan loker mana yang dituju.</p>
        </>,
        <>
          <p>
            Picture lockers with one simple rule: your name is worked out into a number, and your things always go in the locker with that number. When you come back, your name is worked out the same way again, and you get the same number. No need to open the lockers one by one.
          </p>
          <p>In a program the words are:</p>
          <ul>
            <li>
              <strong>key</strong>: the name you look things up by, such as <code>"apple"</code>.
            </li>
            <li>
              <strong>value</strong>: what is stored, such as its price.
            </li>
            <li>
              <strong>bucket</strong>: the locker.
            </li>
            <li>
              <strong>hash function</strong>: the "formula" that turns a key into a locker number. The one rule: the same key always gives the same number.
            </li>
          </ul>
          <p>Type a key under the figure. You can see the number it works out to and which locker it points at.</p>
        </>,
      )}

      <h2>{t("Kalau dua nama mendapat loker yang sama", "When two names get the same locker")}</h2>
      {t(
        <>
          <p>
            Lokernya terbatas, sedangkan nama yang mungkin tak terbatas. Jadi kadang dua nama mendapat nomor yang sama. Ini disebut <strong>collision</strong>. Di figure, <code>apel</code> dan <code>pisang</code> sama-sama masuk loker 5.
          </p>
          <p>
            Solusinya sederhana: satu loker boleh berisi beberapa barang, dan saat mencari, isi loker itu diperiksa satu per satu. Selama tiap loker hanya berisi satu atau dua barang, pencarian tetap hampir seketika.
          </p>
          <p>
            Masalah muncul kalau rumusnya buruk. Pilih <strong>fungsi hash buruk</strong> di figure: rumusnya hanya melihat panjang nama, jadi semua nama berhuruf sama banyak menumpuk di satu loker. Pencarian kembali menjadi memeriksa satu per satu, dan keunggulan hash map hilang.
          </p>
        </>,
        <>
          <p>
            There are only so many lockers, but endless possible names. So sometimes two names get the same number. That is a <strong>collision</strong>. In the figure, <code>apel</code> (apple) and <code>pisang</code> (banana) both land in locker 5.
          </p>
          <p>The fix is simple: one locker may hold several things, and when you search, you check that locker's contents one by one. As long as each locker holds only one or two things, lookups stay almost instant.</p>
          <p>
            The trouble starts with a bad formula. Pick the <strong>bad hash function</strong> in the figure: it only looks at the length of the name, so every name with the same number of letters piles into one locker. Searching turns back into checking one by one, and the hash map loses its advantage.
          </p>
        </>,
      )}

      <Note title={t("Kalau lokernya mulai penuh", "When the lockers start to fill up")}>
        {t(
          "Hash map sungguhan mengawasi rata-rata isi per loker (load factor). Kalau sudah terlalu padat, ia menyiapkan loker dua kali lebih banyak dan memindahkan semua barang sekali. Pemindahan itu jarang terjadi, jadi rata-ratanya tetap cepat.",
          "Real hash maps keep an eye on the average number of things per locker (the load factor). When it gets too crowded, they set up twice as many lockers and move everything over once. That move is rare, so on average it stays fast.",
        )}
      </Note>

      <h2>{t("Memakainya di kode", "Using one in code")}</h2>
      {t(
        <p>
          Di JavaScript, hash map tersedia sebagai <code>Map</code> (dan <code>Set</code> untuk menyimpan key saja). Anda tidak perlu membuat fungsi hash sendiri.
        </p>,
        <p>
          In JavaScript a hash map comes ready-made as <code>Map</code> (and <code>Set</code> when you only need the keys). You never write the hash function yourself.
        </p>,
      )}
      <Code caption={t("Simpan, ambil, cek, hapus: semuanya hampir seketika", "Store, get, check, delete: all almost instant")}>{`
const price = new Map();
price.set("apple", 12);
price.set("orange", 9);
price.get("apple");     // 12
price.has("durian");    // false
price.delete("orange");`}</Code>
      <Code caption={t("Menghitung berapa kali setiap kata muncul, dalam sekali jalan", "Counting how often each word appears, in a single pass")}>{`
function countWords(text) {
  const counts = new Map();
  for (const word of text.split(/\\s+/)) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return counts;
}`}</Code>

      <Note title={t("Saat membaca kode", "When reading code")}>
        {t(
          <>
            Kalau Anda melihat <code>find</code>, <code>includes</code>, atau <code>indexOf</code> di dalam loop, kodenya memeriksa daftar satu per satu berulang kali. Biasanya bisa diganti: buat <code>Map</code> atau <code>Set</code> sekali di awal, lalu setiap pencarian di dalam loop menjadi hampir seketika.
          </>,
          <>
            If you see <code>find</code>, <code>includes</code> or <code>indexOf</code> inside a loop, the code is checking a list one by one, over and over. It can usually be swapped: build a <code>Map</code> or <code>Set</code> once up front, and every lookup inside the loop becomes almost instant.
          </>,
        )}
      </Note>

      <h2>{t("Di mana hash map dipakai", "Where hash maps are used")}</h2>
      {t(
        <ul>
          <li>
            <strong>Cache</strong>: menyimpan hasil yang sudah pernah dihitung supaya tidak dihitung ulang.
          </li>
          <li>
            <strong>Menghapus duplikat</strong>: <code>Set</code> otomatis hanya menyimpan satu salinan.
          </li>
          <li>
            <strong>Mencocokkan data</strong>, misalnya mencari penulis setiap artikel berdasarkan id tanpa bolak-balik ke database.
          </li>
          <li>
            <strong>Membagi data ke beberapa server</strong>: fungsi hash menentukan server mana yang menyimpan data tersebut.
          </li>
        </ul>,
        <ul>
          <li>
            <strong>Caches</strong>: keeping results you already worked out so you don't work them out again.
          </li>
          <li>
            <strong>Removing duplicates</strong>: a <code>Set</code> keeps only one copy of each.
          </li>
          <li>
            <strong>Matching data</strong>, such as finding each article's author by id without going back and forth to the database.
          </li>
          <li>
            <strong>Spreading data over servers</strong>: a hash function decides which server keeps which data.
          </li>
        </ul>,
      )}

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Kenapa hash map bisa menemukan data hampir seketika?", options: ["Karena datanya selalu diurutkan", "Karena key langsung diubah menjadi nomor loker tempat data disimpan", "Karena hash map hanya menyimpan sedikit data", "Karena datanya disimpan di server"], answer: 1, explain: "Fungsi hash langsung menunjuk loker yang tepat, jadi loker lain tidak perlu diperiksa." },
            { q: "Apa yang terjadi kalau semua key masuk ke loker yang sama?", options: ["Hash map menolak data baru", "Pencarian kembali lambat karena semua isi loker diperiksa satu per satu", "Pencarian tetap seketika", "Data lama tertimpa"], answer: 1, explain: "Satu loker berisi semua data berarti kita kembali memeriksa satu per satu. Itulah kenapa rumusnya harus menyebar key dengan rata." },
            { q: "8 loker berisi 12 barang. Berapa rata-rata isi per loker (load factor)?", options: ["0,67", "1,5", "12", "8"], answer: 1, explain: "12 dibagi 8 = 1,5. Hash map sungguhan biasanya menambah loker sebelum angkanya setinggi ini." },
            { q: "Kode mencari pelanggan setiap pesanan dengan pelanggan.find(...) di dalam loop pesanan. Perbaikan terbaik?", options: ["Urutkan pesanan dulu", "Buat Map pelanggan berdasarkan id sekali, lalu pakai map.get di dalam loop", "Ganti find dengan filter", "Pakai loop while"], answer: 1, explain: "find memeriksa daftar pelanggan dari awal untuk setiap pesanan. Dengan Map, daftar itu cukup dibaca sekali, dan setiap pencarian berikutnya hampir seketika." },
          ],
          [
            { q: "Why can a hash map find data almost instantly?", options: ["Because the data is always sorted", "Because the key is turned straight into the number of the locker it lives in", "Because a hash map only holds a little data", "Because the data is kept on a server"], answer: 1, explain: "The hash function points straight at the right locker, so no other locker needs checking." },
            { q: "What happens if every key lands in the same locker?", options: ["The hash map refuses new data", "Lookups get slow again because that locker is checked item by item", "Lookups stay instant", "Old data is overwritten"], answer: 1, explain: "One locker holding everything means checking one by one again. That is why the formula has to spread keys evenly." },
            { q: "8 lockers hold 12 things. What is the average per locker (the load factor)?", options: ["0.67", "1.5", "12", "8"], answer: 1, explain: "12 divided by 8 = 1.5. Real hash maps usually add lockers before it gets that high." },
            { q: "Code finds each order's customer with customers.find(...) inside the loop over orders. Best fix?", options: ["Sort the orders first", "Build a Map of customers by id once, then use map.get in the loop", "Replace find with filter", "Use a while loop"], answer: 1, explain: "find scans the customer list from the start for every order. With a Map the list is read once, and every lookup after that is almost instant." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Mengubah nama menjadi nomor laci supaya data langsung ketemu, dan apa yang terjadi saat dua nama berebut laci yang sama.", en: "Turning a name into a drawer number so data is found straight away, and what happens when two names want the same drawer." },
  minutes: 12,
  level: "dasar",
  Body,
};
