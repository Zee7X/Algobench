import { StampedeFigure } from "@/figures/b1/Figures";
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
          <p>Cache yang tidak pernah diperbarui akan menyajikan data basi. Ada dua cara utama menjaganya: <strong>TTL</strong> (data kedaluwarsa sendiri setelah sekian detik) dan <strong>invalidation</strong> (hapus cache saat data asli berubah). Bahaya terbesar muncul saat key populer kedaluwarsa dan ribuan request mengisi ulang bersamaan: cache stampede. Solusinya: biarkan hanya satu request yang mengisi ulang.</p>,
          <p>A cache that's never refreshed serves stale data. There are two main ways to keep it fresh: a <strong>TTL</strong> (data expires on its own after some seconds) and <strong>invalidation</strong> (delete the cache entry when the real data changes). The biggest danger comes when a popular key expires and thousands of requests refill it at once: a cache stampede. The fix: let only one request do the refill.</p>,
        )}
      </Gist>

      <StampedeFigure lang={lang} />

      <h2>{t("TTL: kedaluwarsa sendiri", "TTL: expiring on its own")}</h2>
      {t(
        <p>
          TTL adalah tanggal kedaluwarsa di kemasan susu. Sederhana dan aman: paling lama, data basi selama TTL-nya. Pilihannya adalah tawar-menawar. TTL pendek berarti data segar tapi lebih banyak query ke database. TTL panjang berarti database lebih santai tapi pengguna bisa melihat harga lama. Untuk harga atau stok, beberapa detik. Untuk daftar kategori, beberapa jam.
        </p>,
        <p>
          A TTL is the use-by date on a milk carton. Simple and safe: at worst, data is stale for as long as the TTL. Choosing one is a trade-off. A short TTL means fresh data but more database queries. A long TTL means a calmer database but users may see old prices. For prices or stock, seconds. For a category list, hours.
        </p>,
      )}

      <h2>{t("Invalidation: hapus saat berubah", "Invalidation: delete on change")}</h2>
      {t(
        <p>
          Saat admin mengubah harga, hapus key cache-nya sekalian. Request berikutnya miss dan mengambil harga baru. Kedengarannya mudah, tapi Anda harus tahu <em>semua</em> key yang memuat data itu: halaman produk, daftar kategori, hasil pencarian, rekomendasi. Melewatkan satu berarti data basi yang tidak pernah hilang sampai TTL-nya habis. Itu sebabnya invalidation hampir selalu dipasangkan dengan TTL sebagai jaring pengaman.
        </p>,
        <p>
          When an admin changes a price, delete its cache key at the same time. The next request misses and fetches the new price. It sounds easy, but you need to know <em>every</em> key that holds that data: the product page, the category list, search results, recommendations. Missing one means stale data that only goes away when its TTL runs out. That's why invalidation is almost always paired with a TTL as a safety net.
        </p>,
      )}
      <Code caption={t("Ubah database dulu, lalu hapus cache", "Update the database first, then delete the cache")}>{`
async function updatePrice(id, price) {
  await db.product.update({ where: { id }, data: { price } });
  await redis.del(\`product:\${id}\`);   // delete, don't overwrite:
}                                         // the next read refills it from the source`}</Code>

      <h2>{t("Cache stampede", "Cache stampedes")}</h2>
      {t(
        <>
          <p>Pilih "tanpa perlindungan" di figure. Key populer kedaluwarsa, dan setiap request yang datang di detik itu melihat cache kosong dan pergi ke database. Tiga cara umum mencegahnya:</p>
          <ul>
            <li><strong>Single-flight / lock</strong>: request pertama memasang kunci dan mengisi ulang; yang lain menunggu hasilnya.</li>
            <li><strong>Stale-while-revalidate</strong>: tetap sajikan nilai lama sebentar sambil satu proses mengisi ulang di belakang.</li>
            <li><strong>TTL dengan jitter</strong>: tambahkan beberapa detik acak ke TTL supaya ribuan key tidak kedaluwarsa bersamaan.</li>
          </ul>
        </>,
        <>
          <p>Choose "no protection" in the figure. A popular key expires, and every request arriving in that second sees an empty cache and goes to the database. Three common ways to prevent it:</p>
          <ul>
            <li><strong>Single-flight / lock</strong>: the first request takes a lock and refills; the others wait for its result.</li>
            <li><strong>Stale-while-revalidate</strong>: keep serving the old value briefly while one process refills in the background.</li>
            <li><strong>TTL with jitter</strong>: add a few random seconds to each TTL so thousands of keys don't expire together.</li>
          </ul>
        </>,
      )}
      <Code caption={t("Single-flight di dalam satu proses", "Single-flight within one process")}>{`
const inFlight = new Map();   // key -> promise of the value being fetched

async function getOnce(key, load) {
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached);
  if (inFlight.has(key)) return inFlight.get(key);   // someone is already loading it

  const p = load()
    .then(async (v) => { await redis.set(key, JSON.stringify(v), "EX", 60 + Math.random() * 10); return v; })
    .finally(() => inFlight.delete(key));
  inFlight.set(key, p);
  return p;
}
// across many servers, use a short Redis lock (SET key NX EX 5) instead`}</Code>

      <Note title={t("Kalimat terkenal", "A famous saying")}>
        {t(
          "\"Hanya ada dua hal sulit dalam ilmu komputer: cache invalidation dan memberi nama.\" (Phil Karlton). Setiap cache adalah janji bahwa Anda tahu kapan data berubah. Sebelum menambah cache, tanyakan: berapa lama data ini boleh basi, dan siapa yang akan menghapusnya?",
          "\"There are only two hard things in computer science: cache invalidation and naming things.\" (Phil Karlton). Every cache is a promise that you know when the data changes. Before adding one, ask: how stale may this data be, and who will delete it?",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Apa yang dimaksud cache stampede?", options: ["Cache terlalu besar", "Banyak request mengisi ulang key yang sama bersamaan setelah kedaluwarsa", "Cache tidak pernah kedaluwarsa", "Redis mati"], answer: 1, explain: "Semua melihat cache kosong di detik yang sama dan menghantam database bersama-sama." },
            { q: "Harga diubah. Mana yang lebih aman setelah update database?", options: ["Tulis harga baru ke cache", "Hapus key cache-nya", "Tunggu TTL", "Restart server"], answer: 1, explain: "Menghapus memaksa pembacaan berikutnya mengambil dari sumber. Menulis langsung bisa berbalapan dengan request lain dan menyimpan nilai yang salah." },
            { q: "Kenapa menambahkan jitter acak ke TTL?", options: ["Supaya data lebih segar", "Supaya banyak key tidak kedaluwarsa di detik yang sama", "Untuk keamanan", "Supaya Redis lebih cepat"], answer: 1, explain: "Key yang diisi bersamaan (misalnya setelah deploy) akan kedaluwarsa bersamaan tanpa jitter." },
          ],
          [
            { q: "What is a cache stampede?", options: ["A cache that's too big", "Many requests refilling the same key at once after it expires", "A cache that never expires", "Redis going down"], answer: 1, explain: "They all see the empty cache in the same second and hit the database together." },
            { q: "A price changes. What is safer after updating the database?", options: ["Write the new price into the cache", "Delete the cache key", "Wait for the TTL", "Restart the server"], answer: 1, explain: "Deleting forces the next read to go to the source. Writing directly can race with other requests and store the wrong value." },
            { q: "Why add random jitter to TTLs?", options: ["Fresher data", "So many keys don't expire in the same second", "Security", "A faster Redis"], answer: 1, explain: "Keys filled together (say right after a deploy) would otherwise expire together." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "TTL, menghapus cache saat data berubah, dan mencegah ribuan request mengisi ulang bersamaan.", en: "TTLs, deleting cache entries when data changes, and stopping thousands of requests refilling at once." },
  minutes: 10,
  level: "lanjut",
  Body,
};
