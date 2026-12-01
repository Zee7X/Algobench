import { CacheFigure } from "@/figures/b1/Figures";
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
          <p>Cache menyimpan hasil yang mahal (query database, panggilan API) di tempat yang cepat, biasanya memori. Karena memori terbatas, cache harus membuang sesuatu saat penuh. LRU (least recently used) membuang yang paling lama tidak dipakai, dengan anggapan yang baru dipakai akan dipakai lagi. LRU dibangun dari hash map ditambah linked list, sehingga get dan set sama-sama O(1).</p>,
          <p>A cache keeps expensive results (database queries, API calls) somewhere fast, usually memory. Because memory is limited, a cache has to evict something when full. LRU (least recently used) evicts whatever has gone unused the longest, on the bet that recently used things get used again. LRU is built from a hash map plus a linked list, so get and set are both O(1).</p>,
        )}
      </Gist>

      <CacheFigure lang={lang} />

      <h2>{t("Seperti meja kerja", "Like a desk")}</h2>
      {t(
        <p>
          Lemari arsip menyimpan semua dokumen, tapi jauh. Meja Anda hanya muat tiga map. Map yang sedang dipakai ada di meja; kalau butuh map keempat, salah satu dikembalikan ke lemari. Pilihan paling masuk akal: map yang paling lama tidak Anda sentuh. Itulah LRU. Lemari adalah database, meja adalah cache.
        </p>,
        <p>
          The filing cabinet holds every document, but it's far away. Your desk fits only three folders. The ones in use sit on the desk; if you need a fourth, one goes back to the cabinet. The sensible choice: the folder you haven't touched for the longest. That's LRU. The cabinet is the database; the desk is the cache.
        </p>,
      )}

      <h2>{t("Hash map + linked list", "Hash map + linked list")}</h2>
      {t(
        <>
          <p>LRU butuh dua hal cepat sekaligus:</p>
          <ul>
            <li>Menemukan item berdasarkan key: hash map, O(1).</li>
            <li>Memindahkan item ke depan dan membuang item paling belakang: doubly linked list, O(1) karena hanya mengubah penunjuk.</li>
          </ul>
          <p>Hash map menyimpan penunjuk langsung ke node di list. Di JavaScript, <code>Map</code> mengingat urutan sisip, jadi trik "hapus lalu set ulang" cukup untuk memindahkan item ke belakang (paling baru).</p>
        </>,
        <>
          <p>LRU needs two things to be fast at once:</p>
          <ul>
            <li>Finding an item by key: a hash map, O(1).</li>
            <li>Moving an item to the front and dropping the last one: a doubly linked list, O(1) because only pointers change.</li>
          </ul>
          <p>The hash map holds a pointer straight to the item's list node. In JavaScript, <code>Map</code> remembers insertion order, so "delete then set again" is enough to move an item to the end (the newest).</p>
        </>,
      )}
      <Code caption={t("LRU cache dengan Map", "An LRU cache with a Map")}>{`
class LRU {
  constructor(capacity) { this.capacity = capacity; this.map = new Map(); }

  get(key) {
    if (!this.map.has(key)) return undefined;   // miss
    const value = this.map.get(key);
    this.map.delete(key);                       // move to the end = most recent
    this.map.set(key, value);
    return value;
  }

  set(key, value) {
    this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.capacity) {
      const oldest = this.map.keys().next().value;  // first key = least recent
      this.map.delete(oldest);
    }
  }
}`}</Code>

      <h2>{t("Cache-aside, pola yang paling umum", "Cache-aside, the most common pattern")}</h2>
      <Code caption={t("Cek cache dulu, isi kalau miss", "Check the cache first, fill it on a miss")}>{`
async function getProduct(id) {
  const key = \`product:\${id}\`;
  const hit = await redis.get(key);
  if (hit) return JSON.parse(hit);                         // fast path

  const product = await db.product.findUnique({ where: { id } });
  await redis.set(key, JSON.stringify(product), "EX", 300); // keep for 5 minutes
  return product;
}`}</Code>

      <Note title={t("Yang perlu diukur", "What to measure")}>
        {t(
          "Hit rate: berapa persen request yang dilayani cache. Cache dengan hit rate 20% hanya menambah kerumitan. Redis bisa dikonfigurasi memakai LRU lewat maxmemory-policy allkeys-lru; yang dipakai sebenarnya adalah perkiraan LRU dengan sampling, yang jauh lebih murah dan hampir sama bagusnya.",
          "Hit rate: the share of requests served by the cache. A cache with a 20% hit rate mostly adds complexity. Redis can be set to evict by LRU with maxmemory-policy allkeys-lru; what it actually runs is an approximate LRU based on sampling, which is far cheaper and almost as good.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Cache LRU penuh berisi [A, B, C] (A paling baru). Lalu get(C), lalu set(D). Mana yang dibuang?", options: ["A", "B", "C", "D"], answer: 1, explain: "Setelah get(C), urutannya C, A, B. B paling lama tidak dipakai." },
            { q: "Kenapa LRU memakai hash map DAN linked list?", options: ["Supaya hemat memori", "Hash map untuk mencari O(1), linked list untuk memindah dan membuang O(1)", "Linked list lebih cepat dari hash map", "Tidak perlu keduanya"], answer: 1, explain: "Masing-masing menyelesaikan satu operasi dalam O(1)." },
            { q: "Hit rate cache 15%. Apa artinya?", options: ["Cache bekerja sangat baik", "85% request tetap ke database; cache mungkin terlalu kecil atau key-nya terlalu bervariasi", "Database rusak", "Perlu TTL lebih pendek"], answer: 1, explain: "Cache hanya berguna kalau sebagian besar request bisa dilayani dari sana." },
          ],
          [
            { q: "A full LRU cache holds [A, B, C] (A newest). Then get(C), then set(D). What's evicted?", options: ["A", "B", "C", "D"], answer: 1, explain: "After get(C) the order is C, A, B. B has gone unused the longest." },
            { q: "Why does LRU use a hash map AND a linked list?", options: ["To save memory", "The hash map finds in O(1), the list moves and drops in O(1)", "Lists are faster than hash maps", "It doesn't need both"], answer: 1, explain: "Each handles one operation in O(1)." },
            { q: "A cache has a 15% hit rate. What does that mean?", options: ["It's working very well", "85% of requests still go to the database; the cache may be too small or the keys too varied", "The database is broken", "The TTL should be shorter"], answer: 1, explain: "A cache only pays off when most requests can be served from it." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Menyimpan hasil mahal di memori, dan cara LRU memilih apa yang dibuang.", en: "Keeping expensive results in memory, and how LRU picks what to throw out." },
  minutes: 10,
  level: "menengah",
  Body,
};
