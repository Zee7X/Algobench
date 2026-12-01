import { WaterfallFigure } from "@/figures/f2/Figures";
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
          <p>Request waterfall terjadi saat request dikirim satu per satu padahal tidak saling membutuhkan, sehingga waktu totalnya menjadi jumlah semua request. Kalau request yang tidak bergantung dijalankan bersamaan, waktu total turun menjadi panjang rantai ketergantungan terpanjang. Ini topological sort (Modul 8) di halaman web: jalankan semua yang sudah siap secara paralel.</p>,
          <p>A request waterfall happens when requests go out one at a time though they don't need each other, so the total time is the sum of them all. Run the independent ones together and the total drops to the length of the longest dependency chain. This is a topological sort (Module 8) on a web page: run everything that's ready in parallel.</p>,
        )}
      </Gist>

      <WaterfallFigure lang={lang} />

      <h2>{t("Bagaimana ini terjadi", "How it happens")}</h2>
      {t(
        <p>
          <code>await</code> membuat kode terbaca rapi dari atas ke bawah, dan justru itu masalahnya: setiap <code>await</code> menghentikan baris berikutnya sampai selesai. Empat <code>await</code> berturut-turut berarti empat perjalanan bolak-balik ke server, meski hanya satu yang benar-benar membutuhkan hasil sebelumnya.
        </p>,
        <p>
          <code>await</code> makes code read neatly top to bottom, and that's exactly the problem: each <code>await</code> holds the next line until it's done. Four <code>await</code>s in a row means four round trips to the server, even if only one really needs the result before it.
        </p>,
      )}
      <Code caption={t("Berurutan, lalu paralel", "Serial, then parallel")}>{`
// waterfall: 4 × 300 ms = 1200 ms
const user = await getUser();
const orders = await getOrders(user.id);
const products = await getProducts();
const alerts = await getAlerts();

// parallel where possible: 2 × 300 ms = 600 ms
const userP = getUser();                               // start, don't wait yet
const [user, products, alerts] = await Promise.all([userP, getProducts(), getAlerts()]);
const orders = await getOrders(user.id);               // the only real dependency`}</Code>

      <h2>{t("Waterfall yang tersembunyi", "Hidden waterfalls")}</h2>
      {t(
        <ul>
          <li><strong>Komponen bersarang</strong>: induk mengambil data di useEffect, lalu anaknya baru muncul dan mengambil datanya sendiri, lalu cucunya. Setiap tingkat menunggu tingkat di atasnya selesai render.</li>
          <li><strong>Lazy loading berantai</strong>: halaman diunduh, lalu komponennya diunduh, lalu komponen itu baru meminta data.</li>
          <li><strong>Font dan gambar</strong> yang baru ditemukan browser setelah CSS diunduh.</li>
        </ul>,
        <ul>
          <li><strong>Nested components</strong>: a parent fetches in a useEffect, then its child only appears and fetches its own data, then the grandchild. Each level waits for the one above to finish rendering.</li>
          <li><strong>Chained lazy loading</strong>: the page downloads, then its component downloads, then that component finally asks for data.</li>
          <li><strong>Fonts and images</strong> the browser only discovers after the CSS has downloaded.</li>
        </ul>,
      )}
      {t(
        <p>Perbaikannya sama: mulai semua yang bisa dimulai sedini mungkin. Ambil data di level route (loader di React Router atau Remix, Server Component di Next.js), prefetch saat pengguna mengarahkan kursor ke link, dan pakai <code>&lt;link rel="preload"&gt;</code> untuk aset penting.</p>,
        <p>The fix is the same: start everything that can start as early as possible. Fetch at the route level (loaders in React Router or Remix, Server Components in Next.js), prefetch when the user hovers a link, and use <code>&lt;link rel="preload"&gt;</code> for important assets.</p>,
      )}

      <Note title={t("Cara melihatnya", "How to see it")}>
        {t(
          "Buka tab Network di DevTools dan lihat kolom Waterfall. Batang yang berjajar miring seperti tangga, masing-masing mulai tepat saat yang sebelumnya selesai, adalah tanda waterfall. Batang yang mulai bersamaan berarti paralel.",
          "Open the Network tab in DevTools and look at the Waterfall column. Bars stepping down like a staircase, each starting just as the last one ends, are the sign of a waterfall. Bars starting together mean parallel.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Tiga request 200 ms yang tidak saling bergantung, ditulis dengan await berurutan. Berapa waktunya?", options: ["200 ms", "600 ms", "400 ms", "0 ms"], answer: 1, explain: "Setiap await menunggu yang sebelumnya selesai: 3 × 200 ms." },
            { q: "Dengan Promise.all, tiga request yang sama butuh…", options: ["Sekitar 200 ms", "600 ms", "Tergantung urutan", "1 detik"], answer: 0, explain: "Ketiganya berjalan bersamaan, jadi waktunya sepanjang yang paling lambat." },
            { q: "orders butuh user.id. Apa waktu minimum memuat user dan orders (masing-masing 300 ms)?", options: ["300 ms", "600 ms", "0 ms", "900 ms"], answer: 1, explain: "Ketergantungan nyata tidak bisa diparalelkan: user dulu, baru orders." },
          ],
          [
            { q: "Three independent 200 ms requests, written as awaits in a row. How long does it take?", options: ["200 ms", "600 ms", "400 ms", "0 ms"], answer: 1, explain: "Each await waits for the one before: 3 × 200 ms." },
            { q: "With Promise.all, the same three requests take…", options: ["About 200 ms", "600 ms", "It depends on order", "1 second"], answer: 0, explain: "They run together, so it takes as long as the slowest one." },
            { q: "orders needs user.id. What's the minimum time to load user and orders (300 ms each)?", options: ["300 ms", "600 ms", "0 ms", "900 ms"], answer: 1, explain: "A real dependency can't be parallelised: user first, then orders." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Request yang tidak perlu saling menunggu, dan cara menjalankannya bersamaan.", en: "Requests that don't need to wait for each other, and how to run them together." },
  minutes: 8,
  level: "dasar",
  Body,
};
