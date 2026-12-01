import { BundleFigure } from "@/figures/f2/Figures";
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
          <p>Bundler (Vite, webpack, Turbopack, esbuild) membaca setiap <code>import</code> di kode Anda dan membangun graph modul. Dari graph itu ia menghasilkan file JavaScript yang diunduh browser. <strong>Code splitting</strong> memotong graph menjadi beberapa chunk supaya halaman hanya mengunduh kode yang dibutuhkannya. <strong>Tree shaking</strong> membuang fungsi yang di-export tapi tidak pernah di-import siapa pun.</p>,
          <p>A bundler (Vite, webpack, Turbopack, esbuild) reads every <code>import</code> in your code and builds a module graph. From that graph it produces the JavaScript files the browser downloads. <strong>Code splitting</strong> cuts the graph into several chunks so a page only downloads the code it needs. <strong>Tree shaking</strong> drops functions that are exported but never imported by anyone.</p>,
        )}
      </Gist>

      <BundleFigure lang={lang} />

      <h2>{t("Kenapa ukuran JavaScript penting", "Why JavaScript size matters")}</h2>
      {t(
        <p>
          JavaScript lebih mahal dari gambar dengan ukuran yang sama. Setelah diunduh, ia harus di-parse, dikompilasi, dan dijalankan di main thread, dan selama itu halaman tidak merespons (topik event loop). Di ponsel kelas menengah, 400 KB JavaScript bisa butuh beberapa detik sebelum halaman bisa diklik.
        </p>,
        <p>
          JavaScript costs more than an image of the same size. Once downloaded it has to be parsed, compiled and run on the main thread, and the page doesn't respond meanwhile (see the event loop topic). On a mid-range phone, 400 KB of JavaScript can take seconds before the page responds to taps.
        </p>,
      )}

      <h2>{t("Code splitting", "Code splitting")}</h2>
      {t(
        <p>
          <code>import()</code> dinamis memberi tahu bundler: "potong graph di sini". Semua yang hanya bisa dicapai lewat import itu masuk ke chunk terpisah yang baru diunduh saat dipanggil. Framework seperti Next.js dan React Router memotong per route secara otomatis. Modul yang dipakai banyak chunk (seperti React) ditaruh di chunk bersama supaya tidak diunduh dua kali.
        </p>,
        <p>
          A dynamic <code>import()</code> tells the bundler "cut the graph here". Everything only reachable through that import goes into a separate chunk that's downloaded when it's called. Frameworks like Next.js and React Router split per route automatically. Modules used by many chunks (like React) go into a shared chunk so they aren't downloaded twice.
        </p>,
      )}
      <Code caption={t("Memuat library berat hanya saat dibutuhkan", "Loading a heavy library only when needed")}>{`
// the chart library (160 KB) is not in the main bundle
const Chart = lazy(() => import("./Chart"));

function Dashboard() {
  return (
    <Suspense fallback={<ChartSkeleton />}>
      <Chart data={data} />
    </Suspense>
  );
}

// or on demand, e.g. when the user clicks Export
button.onclick = async () => {
  const { exportPdf } = await import("./export-pdf");
  exportPdf(report);
};`}</Code>

      <h2>{t("Tree shaking", "Tree shaking")}</h2>
      {t(
        <p>
          Bundler menelusuri graph dari titik masuk dan hanya menyimpan export yang benar-benar dicapai, seperti DFS (Modul 8) yang menandai node yang dikunjungi. Sisanya dibuang. Ini hanya bekerja dengan ES module (<code>import</code>/<code>export</code>) yang bisa dianalisis saat build, dan hanya kalau modul tidak punya efek samping saat di-import.
        </p>,
        <p>
          The bundler walks the graph from the entry point and keeps only the exports actually reached, like a DFS (Module 8) marking visited nodes. The rest is dropped. This only works with ES modules (<code>import</code>/<code>export</code>) that can be analysed at build time, and only if modules have no side effects when imported.
        </p>,
      )}
      <Code caption={t("Import yang bisa dan tidak bisa di-shake", "Imports that can and can't be shaken")}>{`
import _ from "lodash";             // the whole library (~70 KB): CommonJS, not shakeable
import debounce from "lodash/debounce";  // just one function
import { debounce } from "lodash-es";  // ES modules: unused functions are dropped

import * as icons from "./icons";   // fine if you only use icons.Search...
icons[name];                        // ...but a dynamic lookup keeps them all`}</Code>

      <Note title={t("Ukur dulu", "Measure first")}>
        {t(
          "Pakai rollup-plugin-visualizer (Vite) atau @next/bundle-analyzer untuk melihat apa yang ada di setiap chunk; biasanya satu atau dua library besar yang mendominasi. Lalu periksa skor di Lighthouse dan bandingkan sebelum dan sesudah. Memotong terlalu kecil juga merugikan: ratusan chunk kecil berarti ratusan request.",
          "Use rollup-plugin-visualizer (Vite) or @next/bundle-analyzer to see what's in each chunk; usually one or two big libraries dominate. Then check Lighthouse and compare before and after. Cutting too finely hurts too: hundreds of tiny chunks mean hundreds of requests.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Apa yang dilakukan import() dinamis bagi bundler?", options: ["Membuat kode lebih cepat dijalankan", "Memotong graph modul menjadi chunk terpisah yang diunduh saat dipanggil", "Menghapus kode", "Mengompres gambar"], answer: 1, explain: "Semua yang hanya bisa dicapai lewat import() masuk ke chunk sendiri." },
            { q: "Kenapa import _ from 'lodash' membuat bundle besar?", options: ["Lodash lambat", "Paket CommonJS tidak bisa di-tree-shake, jadi seluruh library ikut", "Karena underscore", "Tidak benar"], answer: 1, explain: "Pakai lodash-es atau import per fungsi." },
            { q: "Kenapa 400 KB JavaScript lebih mahal dari 400 KB gambar?", options: ["Tidak benar", "JavaScript harus di-parse dan dijalankan di main thread", "Gambar tidak diunduh", "JavaScript tidak bisa di-cache"], answer: 1, explain: "Selama JavaScript dijalankan, halaman tidak bisa merespons." },
          ],
          [
            { q: "What does a dynamic import() do for the bundler?", options: ["Makes code run faster", "Cuts the module graph into a separate chunk downloaded when called", "Deletes code", "Compresses images"], answer: 1, explain: "Everything only reachable through the import() gets its own chunk." },
            { q: "Why does import _ from 'lodash' make a big bundle?", options: ["Lodash is slow", "A CommonJS package can't be tree-shaken, so the whole library comes along", "Because of the underscore", "It doesn't"], answer: 1, explain: "Use lodash-es or per-function imports." },
            { q: "Why is 400 KB of JavaScript costlier than a 400 KB image?", options: ["It isn't", "JavaScript has to be parsed and run on the main thread", "Images aren't downloaded", "JavaScript can't be cached"], answer: 1, explain: "While JavaScript runs, the page can't respond." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Graph modul, memotongnya per halaman, dan membuang kode yang tidak pernah dipakai.", en: "The module graph, cutting it per page, and dropping code that's never used." },
  minutes: 9,
  level: "menengah",
  Body,
};
