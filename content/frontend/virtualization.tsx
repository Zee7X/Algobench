import { VirtualFigure } from "@/figures/f1/Figures";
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
          <p>Daftar dengan ribuan baris membuat ribuan elemen DOM, padahal layar hanya menampilkan belasan. Virtualization (atau windowing) hanya membuat baris yang terlihat ditambah sedikit cadangan, dan menggantikan sisanya dengan ruang kosong setinggi yang sama. Saat pengguna scroll, jendela itu bergeser: ini sliding window (Modul 5) di antarmuka. Jumlah elemen DOM tetap kecil berapa pun panjang daftarnya.</p>,
          <p>A list with thousands of rows creates thousands of DOM elements, though the screen only shows a dozen or so. Virtualization (or windowing) creates only the visible rows plus a few spares, and replaces the rest with empty space of the same height. As the user scrolls, that window slides: this is a sliding window (Module 5) in the UI. The number of DOM elements stays small however long the list is.</p>,
        )}
      </Gist>

      <VirtualFigure lang={lang} />

      <h2>{t("Kenapa banyak elemen itu lambat", "Why lots of elements are slow")}</h2>
      {t(
        <p>
          Setiap elemen DOM memakan memori, harus diberi gaya (style), dihitung posisinya (layout), dan digambar. Daftar 10.000 baris dengan 5 elemen per baris adalah 50.000 elemen. Render pertama bisa butuh beberapa detik, setiap perubahan kecil memicu layout ulang yang mahal, dan di ponsel murah scroll tersendat. Google menyarankan halaman tidak lebih dari sekitar 1.400 elemen DOM.
        </p>,
        <p>
          Every DOM element uses memory and has to be styled, laid out and painted. A 10,000-row list with 5 elements per row is 50,000 elements. The first render can take seconds, every small change triggers expensive relayout, and scrolling stutters on cheap phones. Google suggests keeping a page under roughly 1,400 DOM elements.
        </p>,
      )}

      <h2>{t("Cara kerjanya", "How it works")}</h2>
      {t(
        <ol>
          <li>Ketahui tinggi setiap baris (atau ukur saat pertama tampil).</li>
          <li>Dari posisi scroll, hitung baris pertama yang terlihat: <code>Math.floor(scrollTop / rowHeight)</code>.</li>
          <li>Render hanya baris itu sampai baris terakhir yang muat di layar, ditambah beberapa baris cadangan (overscan) supaya scroll cepat tidak menampilkan celah kosong.</li>
          <li>Taruh baris-baris itu di dalam kontainer setinggi seluruh daftar, digeser dengan <code>transform</code>, supaya scrollbar tetap benar.</li>
        </ol>,
        <ol>
          <li>Know every row's height (or measure it the first time it shows).</li>
          <li>From the scroll position, work out the first visible row: <code>Math.floor(scrollTop / rowHeight)</code>.</li>
          <li>Render only from that row to the last one that fits on screen, plus a few spare rows (overscan) so fast scrolling doesn't flash empty gaps.</li>
          <li>Put those rows inside a container as tall as the whole list, shifted with <code>transform</code>, so the scrollbar stays right.</li>
        </ol>,
      )}
      <Code caption={t("Dengan TanStack Virtual", "With TanStack Virtual")}>{`
import { useVirtualizer } from "@tanstack/react-virtual";

function BigList({ rows }) {
  const parentRef = useRef(null);
  const v = useVirtualizer({
    count: rows.length,                 // 10,000 rows
    getScrollElement: () => parentRef.current,
    estimateSize: () => 36,             // px per row
    overscan: 5,
  });
  return (
    <div ref={parentRef} style={{ height: 400, overflow: "auto" }}>
      <div style={{ height: v.getTotalSize(), position: "relative" }}>
        {v.getVirtualItems().map((item) => (
          <div key={item.key} style={{ position: "absolute", top: 0, width: "100%",
                                       transform: \`translateY(\${item.start}px)\` }}>
            {rows[item.index].name}
          </div>
        ))}
      </div>
    </div>
  );
}`}</Code>

      <Note title={t("Apa yang hilang", "What you give up")}>
        {t(
          "Baris yang tidak dirender tidak ada di DOM, jadi Ctrl+F di browser tidak menemukannya, dan pembaca layar tidak tahu ada berapa baris. Sediakan pencarian sendiri dan atribut aria-rowcount / aria-setsize. Untuk daftar di bawah beberapa ratus baris, sering cukup dengan pagination atau CSS content-visibility: auto, yang membuat browser melewati render bagian di luar layar.",
          "Rows that aren't rendered aren't in the DOM, so the browser's Ctrl+F can't find them, and screen readers don't know how many rows there are. Provide your own search and aria-rowcount / aria-setsize attributes. For lists under a few hundred rows, pagination or CSS content-visibility: auto, which lets the browser skip rendering off-screen parts, is often enough.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Daftar 50.000 baris, layar muat 10, overscan 3. Kira-kira berapa baris di DOM dengan virtualization?", options: ["50.000", "16", "10", "3"], answer: 1, explain: "10 yang terlihat + 3 di atas + 3 di bawah." },
            { q: "Kenapa kontainer dibuat setinggi seluruh daftar?", options: ["Supaya cantik", "Supaya scrollbar mencerminkan panjang daftar yang sebenarnya", "Untuk SEO", "Supaya lebih cepat"], answer: 1, explain: "Tanpa itu, scrollbar hanya mencerminkan beberapa baris yang dirender." },
            { q: "Apa kelemahan virtualization?", options: ["Render pertama lebih lambat", "Ctrl+F browser tidak menemukan baris yang tidak dirender", "Butuh server", "Tidak bisa di React"], answer: 1, explain: "Baris di luar jendela memang tidak ada di DOM." },
          ],
          [
            { q: "A 50,000-row list, 10 rows fit on screen, overscan 3. Roughly how many rows are in the DOM with virtualization?", options: ["50,000", "16", "10", "3"], answer: 1, explain: "10 visible + 3 above + 3 below." },
            { q: "Why is the container made as tall as the whole list?", options: ["To look nice", "So the scrollbar reflects the real length of the list", "For SEO", "To be faster"], answer: 1, explain: "Otherwise the scrollbar would only reflect the few rows rendered." },
            { q: "What's a downside of virtualization?", options: ["A slower first render", "The browser's Ctrl+F can't find rows that aren't rendered", "It needs a server", "It doesn't work in React"], answer: 1, explain: "Rows outside the window really aren't in the DOM." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Hanya membuat baris yang terlihat: sliding window untuk daftar ribuan baris.", en: "Creating only the visible rows: a sliding window for lists of thousands." },
  minutes: 9,
  level: "menengah",
  Body,
};
