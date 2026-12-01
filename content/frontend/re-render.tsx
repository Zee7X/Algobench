import { RenderFigure } from "@/figures/f1/Figures";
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
          <p>Di React, saat state sebuah komponen berubah, komponen itu dan <em>semua</em> keturunannya dijalankan ulang (re-render), meski props-nya tidak berubah. Biasanya ini cepat dan tidak masalah. Saat terasa lambat, ada dua alat: pindahkan state lebih dekat ke tempat ia dipakai, atau pakai memoization (<code>React.memo</code>, <code>useMemo</code>, <code>useCallback</code>) supaya komponen dengan props yang sama melewati render.</p>,
          <p>In React, when a component's state changes, that component and <em>all</em> of its descendants run again (re-render), even if their props didn't change. Usually that's fast and fine. When it does feel slow, you have two tools: move state closer to where it's used, or use memoization (<code>React.memo</code>, <code>useMemo</code>, <code>useCallback</code>) so components with the same props skip rendering.</p>,
        )}
      </Gist>

      <RenderFigure lang={lang} />

      <h2>{t("Render bukan berarti DOM berubah", "A render isn't a DOM change")}</h2>
      {t(
        <p>
          Re-render berarti React menjalankan fungsi komponen lagi dan membandingkan hasilnya (topik sebelumnya). Kalau hasilnya sama, DOM tidak disentuh. Jadi render yang tidak perlu membuang waktu CPU, bukan menggambar ulang layar. Untuk komponen kecil, waktunya mikrodetik. Masalah muncul saat ada ratusan komponen berat yang render di setiap ketikan.
        </p>,
        <p>
          A re-render means React runs the component function again and compares the result (previous topic). If the result is the same, the DOM isn't touched. So needless renders waste CPU time, not screen repaints. For small components that's microseconds. Trouble starts when hundreds of heavy components render on every keystroke.
        </p>,
      )}

      <h2>{t("Memoization untuk komponen", "Memoization for components")}</h2>
      {t(
        <p>
          <code>React.memo</code> adalah memoization (Modul 9) untuk komponen: ingat hasil render terakhir, dan pakai lagi kalau props sama. "Sama" berarti <code>Object.is</code> untuk setiap prop, yaitu perbandingan referensi. Objek, array, dan fungsi yang dibuat baru di setiap render selalu berbeda, jadi memo tidak bekerja kecuali Anda menstabilkannya.
        </p>,
        <p>
          <code>React.memo</code> is memoization (Module 9) for components: remember the last render and reuse it when props are the same. "The same" means <code>Object.is</code> on each prop, a reference comparison. Objects, arrays and functions created fresh on every render are always different, so memo doesn't help unless you stabilise them.
        </p>,
      )}
      <Code caption={t("Memo yang benar-benar bekerja", "Memo that actually works")}>{`
const Row = React.memo(function Row({ item, onSelect }) {
  return <li onClick={() => onSelect(item.id)}>{item.name}</li>;
});

function List({ items, query }) {
  const visible = useMemo(                                    // same array while inputs are equal
    () => items.filter((i) => i.name.includes(query)), [items, query]);
  const onSelect = useCallback((id) => select(id), []);       // same function every render
  return visible.map((item) => <Row key={item.id} item={item} onSelect={onSelect} />);
}

// without useCallback, onSelect is a new function each render and every Row re-renders anyway`}</Code>

      <h2>{t("Sebelum memakai memo", "Before reaching for memo")}</h2>
      {t(
        <ul>
          <li><strong>Ukur dulu</strong> dengan React DevTools Profiler ("Highlight updates when components render"). Jangan menebak.</li>
          <li><strong>Pindahkan state ke bawah</strong>: kalau hanya kotak pencarian yang butuh query, simpan state di komponen kotak pencarian, bukan di App. Komponen lain tidak ikut render.</li>
          <li><strong>Angkat konten ke atas</strong>: berikan komponen yang berat sebagai <code>children</code>. Children dibuat oleh induk, jadi tidak render ulang saat state pembungkusnya berubah.</li>
          <li><strong>React Compiler</strong> (stabil sejak 2025) menambahkan memoization otomatis saat build, sehingga sebagian besar useMemo dan useCallback manual tidak lagi diperlukan.</li>
        </ul>,
        <ul>
          <li><strong>Measure first</strong> with the React DevTools Profiler ("Highlight updates when components render"). Don't guess.</li>
          <li><strong>Move state down</strong>: if only the search box needs the query, keep that state in the search box component, not in App. Nothing else re-renders.</li>
          <li><strong>Lift content up</strong>: pass heavy components in as <code>children</code>. Children are created by the parent, so they don't re-render when their wrapper's state changes.</li>
          <li><strong>The React Compiler</strong> (stable since 2025) adds memoization automatically at build time, so most hand-written useMemo and useCallback are no longer needed.</li>
        </ul>,
      )}

      <Note title={t("Memo juga punya biaya", "Memo has a cost too")}>
        {t(
          "Setiap memo menyimpan hasil lama dan membandingkan props di setiap render. Untuk komponen kecil yang props-nya hampir selalu berubah, memo justru menambah kerja. Pakai di tempat yang terbukti lambat, sama seperti cache di backend.",
          "Every memo keeps an old result and compares props on every render. For small components whose props nearly always change, memo just adds work. Use it where things are proven slow, just like a cache on the backend.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "State di App berubah. Komponen mana yang render ulang (tanpa memo)?", options: ["Hanya App", "App dan semua keturunannya", "Hanya komponen yang memakai state itu", "Tidak ada"], answer: 1, explain: "Render mengalir ke bawah ke seluruh subtree." },
            { q: "<Row style={{ color: 'red' }} /> dibungkus React.memo. Kenapa tetap render setiap kali?", options: ["Bug di React", "Objek style baru dibuat di setiap render, jadi props dianggap berbeda", "Karena warna merah", "memo hanya untuk class"], answer: 1, explain: "Perbandingan referensi: {} === {} bernilai false." },
            { q: "Cara termurah mengurangi render yang tidak perlu karena state query di App?", options: ["Bungkus semuanya dengan memo", "Pindahkan state query ke komponen yang memakainya", "Pakai Redux", "Matikan StrictMode"], answer: 1, explain: "Kalau state ada di bawah, hanya subtree kecil itu yang render." },
          ],
          [
            { q: "App's state changes. Which components re-render (with no memo)?", options: ["Only App", "App and all its descendants", "Only components that use that state", "None"], answer: 1, explain: "Rendering flows down through the whole subtree." },
            { q: "<Row style={{ color: 'red' }} /> is wrapped in React.memo. Why does it still render every time?", options: ["A React bug", "A new style object is made every render, so props count as different", "Because it's red", "memo is only for classes"], answer: 1, explain: "A reference comparison: {} === {} is false." },
            { q: "The cheapest way to cut needless renders caused by query state in App?", options: ["Wrap everything in memo", "Move the query state into the component that uses it", "Use Redux", "Turn off StrictMode"], answer: 1, explain: "With the state lower down, only that small subtree renders." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Kenapa satu perubahan state membuat seluruh subtree render, dan kapan memo membantu.", en: "Why one state change re-renders a whole subtree, and when memo helps." },
  minutes: 10,
  level: "menengah",
  Body,
};
