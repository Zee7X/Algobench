import { AutocompleteFigure } from "@/figures/f2/Figures";
import { Code, Gist, Note } from "@/components/lesson/Code";
import { Quiz } from "@/components/lesson/Quiz";
import { TopicRef } from "@/components/lesson/TopicRef";
import { pick, type Lesson } from "@/content/types";
import type { Lang } from "@/lib/i18n";

function Body({ lang }: { lang: Lang }) {
  const t = pick(lang);
  return (
    <>
      <Gist title={t("Intinya", "In short")}>
        {t(
          <p>Autocomplete menyatukan beberapa topik sebelumnya. <strong>Trie</strong> (Modul 6) menemukan semua kata dengan awalan tertentu dalam langkah sebanyak huruf yang diketik. <strong>Top-K</strong> (Modul 7) memilih beberapa saran terpopuler. <strong>Debounce</strong> (<TopicRef id="frontend/debounce-throttle" lang={lang} />) dan pembatalan request menjaga server tidak kebanjiran. Hasilnya terasa instan berapa pun banyaknya data.</p>,
          <p>Autocomplete brings several earlier topics together. A <strong>trie</strong> (Module 6) finds every word with a given prefix in as many steps as letters typed. <strong>Top-K</strong> (Module 7) picks the few most popular suggestions. <strong>Debounce</strong> (<TopicRef id="frontend/debounce-throttle" lang={lang} />) and request cancelling keep the server from being flooded. The result feels instant however much data there is.</p>,
        )}
      </Gist>

      <AutocompleteFigure lang={lang} />

      <h2>{t("Di browser atau di server", "In the browser or on the server")}</h2>
      {t(
        <ul>
          <li><strong>Daftar kecil (sampai ribuan)</strong>: kirim semuanya ke browser sekali, lalu cari di sana. Tanpa network per ketikan, jadi saran muncul seketika. Untuk beberapa ribu item, bahkan filter biasa sudah cukup cepat.</li>
          <li><strong>Daftar besar (jutaan produk, alamat)</strong>: cari di server dengan index khusus, misalnya trie atau index prefix di Elasticsearch, Meilisearch, atau PostgreSQL (<code>LIKE 'ban%'</code> dengan index B-tree, atau pg_trgm untuk pencocokan di tengah kata).</li>
        </ul>,
        <ul>
          <li><strong>Small lists (up to thousands)</strong>: send them all to the browser once, then search there. No network per keystroke, so suggestions appear instantly. For a few thousand items, even a plain filter is fast enough.</li>
          <li><strong>Large lists (millions of products, addresses)</strong>: search on the server with a dedicated index, such as a trie or a prefix index in Elasticsearch, Meilisearch or PostgreSQL (<code>LIKE 'ban%'</code> with a B-tree index, or pg_trgm for matching mid-word).</li>
        </ul>,
      )}
      <Code caption={t("Kotak pencarian yang sopan ke server", "A search box that's polite to the server")}>{`
function useSuggestions(text) {
  const q = useDebounced(text.trim().toLowerCase(), 200);    // wait for a pause
  return useQuery({
    queryKey: ["suggest", q],                                // each prefix cached once
    queryFn: ({ signal }) =>                                 // signal cancels stale requests
      fetch(\`/api/suggest?q=\${encodeURIComponent(q)}\`, { signal }).then((r) => r.json()),
    enabled: q.length >= 2,                                  // skip one-letter searches
    staleTime: 5 * 60_000,
  });
}`}</Code>

      <h2>{t("Detail yang membuatnya terasa benar", "Details that make it feel right")}</h2>
      {t(
        <ul>
          <li><strong>Normalisasi</strong>: huruf kecil, hapus spasi di ujung, dan samakan aksen ("é" dan "e") di data maupun di input.</li>
          <li><strong>Urutan</strong>: popularitas, riwayat pengguna, atau kedekatan lokasi. Simpan top-K di setiap node trie supaya tidak perlu menelusuri seluruh cabang.</li>
          <li><strong>Keyboard dan aksesibilitas</strong>: panah atas/bawah, Enter, Escape, dan pola ARIA combobox (<code>role="combobox"</code>, <code>aria-activedescendant</code>).</li>
          <li><strong>Sorot bagian yang cocok</strong> di setiap saran, supaya pengguna langsung melihat kenapa saran itu muncul.</li>
        </ul>,
        <ul>
          <li><strong>Normalise</strong>: lowercase, trim spaces, and fold accents ("é" and "e") in both the data and the input.</li>
          <li><strong>Ordering</strong>: popularity, the user's history, or nearness. Store a top-K at each trie node so you never walk a whole branch.</li>
          <li><strong>Keyboard and accessibility</strong>: up/down arrows, Enter, Escape, and the ARIA combobox pattern (<code>role="combobox"</code>, <code>aria-activedescendant</code>).</li>
          <li><strong>Highlight the matching part</strong> of each suggestion, so users see straight away why it appeared.</li>
        </ul>,
      )}

      <Note title={t("Balasan yang terlambat", "Late replies")}>
        {t(
          "Tanpa pembatalan, balasan untuk 'ba' bisa tiba setelah balasan untuk 'ban' dan menimpanya: pengguna mengetik 'ban' tapi melihat saran untuk 'ba'. AbortController (lewat signal di contoh di atas) membatalkan request lama begitu ada yang baru.",
          "Without cancelling, the reply for 'ba' can arrive after the reply for 'ban' and overwrite it: the user typed 'ban' but sees suggestions for 'ba'. An AbortController (through the signal in the example above) cancels the old request as soon as there's a new one.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Kenapa trie cocok untuk autocomplete?", options: ["Hemat memori", "Mencari semua kata berawalan tertentu sebanyak huruf yang diketik", "Mengurutkan otomatis", "Bekerja tanpa JavaScript"], answer: 1, explain: "Ikuti satu jalur sepanjang awalan; semua di bawahnya cocok." },
            { q: "Daftar 300 nama negara. Pilihan paling sederhana yang tetap cepat?", options: ["Server dengan Elasticsearch", "Kirim ke browser dan filter di sana", "Trie di server", "Request per ketikan tanpa debounce"], answer: 1, explain: "300 item difilter dalam mikrodetik, tanpa network sama sekali." },
            { q: "Pengguna mengetik 'ban' tapi melihat saran untuk 'ba'. Penyebabnya?", options: ["Trie salah", "Balasan request lama tiba belakangan dan menimpa yang baru", "Cache terlalu besar", "Debounce terlalu pendek"], answer: 1, explain: "Batalkan request lama, atau abaikan balasan yang bukan untuk teks terakhir." },
          ],
          [
            { q: "Why does a trie suit autocomplete?", options: ["It saves memory", "It finds every word with a prefix in as many steps as letters typed", "It sorts automatically", "It works without JavaScript"], answer: 1, explain: "Follow one path along the prefix; everything below it matches." },
            { q: "A list of 300 country names. The simplest option that's still fast?", options: ["A server with Elasticsearch", "Send it to the browser and filter there", "A trie on the server", "A request per keystroke with no debounce"], answer: 1, explain: "300 items filter in microseconds, with no network at all." },
            { q: "The user typed 'ban' but sees suggestions for 'ba'. The cause?", options: ["A broken trie", "An old request's reply arrived late and overwrote the new one", "A cache that's too big", "A debounce that's too short"], answer: 1, explain: "Cancel the old request, or ignore replies that aren't for the latest text." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Trie, top-K, dan debounce bersama-sama: saran yang muncul di setiap ketikan.", en: "A trie, top-K and debounce together: suggestions on every keystroke." },
  minutes: 9,
  level: "menengah",
  Body,
};
