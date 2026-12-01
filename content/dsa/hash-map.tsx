import { HashMapFigure } from "@/figures/hash-map/HashMapFigure";
import { Code, Note } from "@/components/lesson/Code";
import { Quiz } from "@/components/lesson/Quiz";
import { pick, type Lesson } from "@/content/types";
import type { Lang } from "@/lib/i18n";

function Body({ lang }: { lang: Lang }) {
  const t = pick(lang);
  return (
    <>
      <HashMapFigure lang={lang} />

      <h2>{t("Langsung ke tempatnya", "Straight to the right place")}</h2>
      {t(
        <p>
          Mencari satu nama di daftar berisi satu juta nama berarti membandingkan sampai satu juta kali. Hash map menghindarinya: sebuah <strong>fungsi hash</strong> mengubah key menjadi angka, lalu angka itu menentukan bucket (laci) tempat data disimpan. Saat mencari, fungsi yang sama menunjuk ke laci yang sama, jadi kita langsung ke sana tanpa memeriksa laci lain.
        </p>,
        <p>
          Finding one name in a list of a million names means up to a million comparisons. A hash map avoids that: a <strong>hash function</strong> turns the key into a number, and that number picks the bucket (the drawer) where the data lives. To look it up, the same function points at the same drawer, so you go straight there without opening any other.
        </p>,
      )}
      {t(
        <p>
          Karena itu get, set, dan delete rata-rata <strong>O(1)</strong>, berapa pun jumlah datanya.
        </p>,
        <p>
          That is why get, set and delete are <strong>O(1)</strong> on average, however much data there is.
        </p>,
      )}

      <h2>Collision</h2>
      {t(
        <p>
          Jumlah key yang mungkin jauh lebih banyak daripada jumlah bucket, jadi dua key pasti bisa mendapat bucket yang sama. Ini disebut <strong>collision</strong>. Di figure, <code>apel</code> dan <code>pisang</code> sama-sama masuk bucket 5. Cara paling umum menanganinya adalah <em>separate chaining</em>: setiap bucket menyimpan daftar kecil, dan key di dalamnya dibandingkan satu per satu.
        </p>,
        <p>
          There are far more possible keys than buckets, so two keys will sometimes get the same bucket. That is a <strong>collision</strong>. In the figure, <code>apel</code> (apple) and <code>pisang</code> (banana) both land in bucket 5. The most common fix is <em>separate chaining</em>: every bucket holds a short list, and the keys in it are compared one by one.
        </p>,
      )}
      {t(
        <p>
          Selama rantainya pendek, pekerjaannya tetap hampir O(1). Coba pilih <strong>fungsi hash buruk</strong> di figure: semua key dengan panjang sama menumpuk di satu bucket, dan pencarian kembali menjadi perbandingan satu per satu. Dalam kasus terburuk, semua key masuk satu bucket dan hash map menjadi O(n).
        </p>,
        <p>
          As long as the chains stay short, the work stays close to O(1). Pick the <strong>bad hash function</strong> in the figure: every key of the same length piles into one bucket, and a lookup turns back into one-by-one comparison. In the worst case every key lands in one bucket and the hash map becomes O(n).
        </p>,
      )}

      <h2>{t("Load factor dan rehash", "Load factor and rehashing")}</h2>
      {t(
        <p>
          <em>Load factor</em> adalah jumlah entri dibagi jumlah bucket. Kalau angkanya terlalu besar, rantai memanjang. Implementasi nyata menggandakan jumlah bucket saat load factor melewati batas (Java memakai 0,75) lalu memasukkan ulang semua entri. Rehash itu O(n), tapi jarang terjadi, sehingga rata-rata per operasi tetap O(1).
        </p>,
        <p>
          The <em>load factor</em> is the number of entries divided by the number of buckets. When it gets too high, chains grow. Real implementations double the bucket count when the load factor passes a threshold (Java uses 0.75) and insert every entry again. That rehash is O(n), but it is rare, so the average per operation stays O(1).
        </p>,
      )}

      <Code caption={t("Map di JavaScript: get, set, has, dan delete rata-rata O(1)", "Map in JavaScript: get, set, has and delete are O(1) on average")}>{`
const price = new Map();
price.set("apple", 12);
price.set("orange", 9);
price.get("apple");     // 12
price.has("durian");    // false
price.delete("orange");`}</Code>

      <Code caption={t("Pola paling sering: menghitung kemunculan dalam satu kali jalan, O(n)", "The most common pattern: counting occurrences in one pass, O(n)")}>{`
function countWords(text) {
  const counts = new Map();
  for (const word of text.split(/\\s+/)) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return counts;
}`}</Code>

      <Note title={t("Saat me-review kode", "When reviewing code")}>
        {t(
          <>
            Loop yang memanggil <code>array.find</code>, <code>includes</code>, atau <code>indexOf</code> di dalam loop lain adalah O(n²). Bangun <code>Map</code> atau <code>Set</code> sekali di awal (O(n)), lalu setiap pencarian menjadi O(1).
          </>,
          <>
            A loop that calls <code>array.find</code>, <code>includes</code> or <code>indexOf</code> inside another loop is O(n²). Build a <code>Map</code> or <code>Set</code> once up front (O(n)), and every lookup becomes O(1).
          </>,
        )}
      </Note>

      <h2>{t("Di mana hash map dipakai", "Where hash maps are used")}</h2>
      {t(
        <ul>
          <li>
            <strong>Cache</strong> (Redis, cache di memori): key adalah parameter, value adalah hasil yang sudah dihitung.
          </li>
          <li>
            <strong>Index</strong> untuk menghindari N+1: kelompokkan baris berdasarkan id, lalu cocokkan dalam O(1).
          </li>
          <li>
            <strong>Deduplikasi</strong> dengan Set.
          </li>
          <li>
            <strong>Sharding dan consistent hashing</strong>: fungsi hash menentukan server mana yang menyimpan data.
          </li>
        </ul>,
        <ul>
          <li>
            <strong>Caches</strong> (Redis, in-memory caches): the key is the input, the value is the result already computed.
          </li>
          <li>
            <strong>Indexes</strong> to avoid N+1: group rows by id, then match them in O(1).
          </li>
          <li>
            <strong>Deduplication</strong> with a Set.
          </li>
          <li>
            <strong>Sharding and consistent hashing</strong>: a hash function decides which server stores the data.
          </li>
        </ul>,
      )}

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Berapa kompleksitas rata-rata get pada hash map dengan fungsi hash yang baik?", options: ["O(1)", "O(log n)", "O(n)", "O(n²)"], answer: 0, explain: "Fungsi hash langsung menunjuk bucket-nya, dan rantai di setiap bucket rata-rata pendek." },
            { q: "Apa yang terjadi kalau semua key masuk ke bucket yang sama?", options: ["Hash map otomatis menolak data", "Pencarian menjadi O(n) karena semua key dibandingkan satu per satu", "Pencarian tetap O(1)", "Data lama tertimpa"], answer: 1, explain: "Satu bucket berisi n entri berarti satu rantai sepanjang n. Itulah kenapa kualitas fungsi hash penting." },
            { q: "Hash map dengan 8 bucket berisi 12 entri. Berapa load factor-nya?", options: ["0,67", "1,5", "12", "8"], answer: 1, explain: "Load factor = entri / bucket = 12 / 8 = 1,5. Banyak implementasi akan rehash jauh sebelum angka ini." },
            { q: "Kode mengecek apakah setiap pesanan punya pelanggan dengan pelanggan.find(p => p.id === pesanan.pelangganId) di dalam loop pesanan. Perbaikan terbaik?", options: ["Urutkan pesanan dulu", "Buat Map dari id pelanggan sekali, lalu pakai map.get di dalam loop", "Ganti find dengan filter", "Pakai loop while"], answer: 1, explain: "find di dalam loop adalah O(p × q). Map dibangun sekali dalam O(p), lalu setiap pencarian O(1), total O(p + q)." },
          ],
          [
            { q: "What is the average complexity of get on a hash map with a good hash function?", options: ["O(1)", "O(log n)", "O(n)", "O(n²)"], answer: 0, explain: "The hash function points straight at the bucket, and the chain in each bucket is short on average." },
            { q: "What happens if every key lands in the same bucket?", options: ["The hash map refuses the data", "Lookups become O(n) because every key is compared one by one", "Lookups stay O(1)", "Old data gets overwritten"], answer: 1, explain: "One bucket with n entries is one chain of length n. That is why the quality of the hash function matters." },
            { q: "A hash map with 8 buckets holds 12 entries. What is its load factor?", options: ["0.67", "1.5", "12", "8"], answer: 1, explain: "Load factor = entries / buckets = 12 / 8 = 1.5. Most implementations rehash well before that." },
            { q: "Code checks that every order has a customer with customers.find(c => c.id === order.customerId) inside the loop over orders. Best fix?", options: ["Sort the orders first", "Build a Map of customers by id once, then use map.get in the loop", "Replace find with filter", "Use a while loop"], answer: 1, explain: "find inside the loop is O(c × o). The Map is built once in O(c), then every lookup is O(1): O(c + o) in total." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Mengubah key menjadi nomor laci supaya pencarian langsung ke tempatnya, dan apa yang terjadi saat dua key berebut laci yang sama.", en: "Turning a key into a drawer number so a lookup goes straight to it, and what happens when two keys want the same drawer." },
  minutes: 12,
  level: "dasar",
  Body,
};
