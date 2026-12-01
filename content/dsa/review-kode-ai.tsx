import { ReviewFigure } from "@/figures/m10/Figures";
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
          <p>Kode dari asisten AI biasanya rapi, lulus contoh, dan terlihat meyakinkan. Bug-nya jarang di bagian yang jelas; ia bersembunyi di batas loop, kasus tepi, dan biaya yang tidak terlihat. Topik ini adalah latihan: baca setiap potongan kode, cari bug-nya sebelum membuka jawaban, lalu pakai daftar periksa yang sama di pekerjaan Anda.</p>,
          <p>Code from an AI assistant is usually tidy, passes the examples, and looks convincing. Its bugs are rarely in the obvious parts; they hide in loop bounds, edge cases and hidden costs. This topic is practice: read each snippet, find the bug before revealing the answer, then use the same checklist in your own work.</p>,
        )}
      </Gist>

      <ReviewFigure lang={lang} />

      <h2>{t("Daftar periksa review", "The review checklist")}</h2>
      {t(
        <ol>
          <li><strong>Batas loop</strong>: <code>&lt;</code> atau <code>&lt;=</code>? Elemen pertama dan terakhir ikut diperiksa? Lihat <TopicRef id="dsa/invariant" lang={lang} />.</li>
          <li><strong>Kasus tepi</strong>: kosong, satu, nol, negatif, duplikat, sangat besar. Lihat <TopicRef id="dsa/kasus-tepi" lang={lang} />.</li>
          <li><strong>Biaya tersembunyi</strong>: <code>includes</code>, <code>indexOf</code>, atau query di dalam loop? Lihat <TopicRef id="dsa/biaya-tersembunyi" lang={lang} /> dan <TopicRef id="backend/n-plus-one" lang={lang} />.</li>
          <li><strong>Struktur data</strong>: array dipakai untuk pencarian yang seharusnya Set atau Map? Lihat <TopicRef id="dsa/hash-set" lang={lang} />.</li>
          <li><strong>Asumsi tersembunyi</strong>: kode menganggap data sudah urut, unik, atau tidak null?</li>
          <li><strong>Angka</strong>: uang dalam float, ID besar sebagai number, pembagian dengan nol? Lihat <TopicRef id="dsa/floating-point" lang={lang} />.</li>
        </ol>,
        <ol>
          <li><strong>Loop bounds</strong>: <code>&lt;</code> or <code>&lt;=</code>? Are the first and last elements checked? See <TopicRef id="dsa/invariant" lang={lang} />.</li>
          <li><strong>Edge cases</strong>: empty, one, zero, negative, duplicates, very large. See <TopicRef id="dsa/kasus-tepi" lang={lang} />.</li>
          <li><strong>Hidden costs</strong>: <code>includes</code>, <code>indexOf</code> or a query inside a loop? See <TopicRef id="dsa/biaya-tersembunyi" lang={lang} /> and <TopicRef id="backend/n-plus-one" lang={lang} />.</li>
          <li><strong>Data structures</strong>: an array used for lookups that should be a Set or Map? See <TopicRef id="dsa/hash-set" lang={lang} />.</li>
          <li><strong>Hidden assumptions</strong>: does the code assume the data is sorted, unique, or never null?</li>
          <li><strong>Numbers</strong>: money in floats, big IDs as numbers, division by zero? See <TopicRef id="dsa/floating-point" lang={lang} />.</li>
        </ol>,
      )}

      <h2>{t("Latihan 1: binary search", "Practice 1: binary search")}</h2>
      {t(<p>Ini kode yang ada di figure. Ia lulus untuk sebagian besar target. Di mana bug-nya?</p>, <p>This is the code from the figure. It works for most targets. Where's the bug?</p>)}
      <Code caption={t("Buatan AI", "Written by AI")}>{`
function indexOf(sorted, target) {
  let lo = 0, hi = sorted.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (sorted[mid] === target) return mid;
    if (sorted[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`}</Code>
      <details className="hm-panel">
        <summary>{t("Lihat jawaban", "Show the answer")}</summary>
        {t(
          <p>Saat rentang tinggal satu elemen (lo === hi), loop berhenti tanpa memeriksanya. Target di posisi itu tidak pernah ditemukan, termasuk array berisi satu elemen. Perbaikannya: <code>while (lo &lt;= hi)</code>. Invariant-nya ("kalau target ada, ia di antara lo dan hi, inklusif") langsung menunjukkan bahwa rentang satu elemen masih harus diperiksa.</p>,
          <p>When the range is down to one element (lo === hi), the loop stops without checking it. A target in that spot is never found, including in a one-element array. The fix: <code>while (lo &lt;= hi)</code>. The invariant ("if the target exists, it's between lo and hi, inclusive") shows right away that a one-element range still needs checking.</p>,
        )}
      </details>

      <h2>{t("Latihan 2: menghapus duplikat", "Practice 2: removing duplicates")}</h2>
      <Code caption={t("Buatan AI", "Written by AI")}>{`
function unique(emails) {
  const out = [];
  for (const e of emails) {
    if (!out.includes(e)) out.push(e);
  }
  return out;
}`}</Code>
      <details className="hm-panel">
        <summary>{t("Lihat jawaban", "Show the answer")}</summary>
        {t(
          <p>Hasilnya benar, tapi <code>out.includes</code> memeriksa seluruh array di setiap putaran: O(n²). Untuk 100.000 email, itu sekitar 5 miliar perbandingan. Pakai Set: <code>[...new Set(emails)]</code>, O(n). Ada juga pertanyaan kasus tepi: apakah <code>A@x.com</code> dan <code>a@x.com</code> dianggap sama? Kode ini menganggapnya berbeda.</p>,
          <p>The result is right, but <code>out.includes</code> scans the whole array on every pass: O(n²). For 100,000 emails, that's about 5 billion comparisons. Use a Set: <code>[...new Set(emails)]</code>, O(n). There's also an edge-case question: are <code>A@x.com</code> and <code>a@x.com</code> the same? This code treats them as different.</p>,
        )}
      </details>

      <h2>{t("Latihan 3: pagination", "Practice 3: pagination")}</h2>
      <Code caption={t("Buatan AI", "Written by AI")}>{`
// page starts at 1
function pageOf(items, page, size) {
  return items.slice(page * size, page * size + size);
}`}</Code>
      <details className="hm-panel">
        <summary>{t("Lihat jawaban", "Show the answer")}</summary>
        {t(
          <p>Off-by-one: komentarnya bilang halaman dimulai dari 1, tapi <code>page * size</code> menganggap mulai dari 0. Halaman 1 melewati <code>size</code> item pertama, dan item itu tidak pernah tampil. Perbaikannya: <code>(page - 1) * size</code>. Cek juga: page 0, page negatif, size 0.</p>,
          <p>Off-by-one: the comment says pages start at 1, but <code>page * size</code> assumes they start at 0. Page 1 skips the first <code>size</code> items, which never appear. The fix: <code>(page - 1) * size</code>. Also check: page 0, a negative page, size 0.</p>,
        )}
      </details>

      <h2>{t("Latihan 4: total belanja", "Practice 4: a cart total")}</h2>
      <Code caption={t("Buatan AI", "Written by AI")}>{`
function cartTotal(items) {
  let total = 0;
  for (const it of items) total += it.price * it.qty;   // price like 19.99
  return Math.round(total * 100) / 100;
}`}</Code>
      <details className="hm-panel">
        <summary>{t("Lihat jawaban", "Show the answer")}</summary>
        {t(
          <p>Harga disimpan sebagai float, jadi totalnya membawa selisih kecil. <code>Math.round(x * 100) / 100</code> menyamarkannya hampir selalu, tapi tidak selalu: misalnya <code>1.005 * 100</code> adalah <code>100.49999999999999</code>, sehingga dibulatkan ke bawah. Simpan harga dalam sen (bilangan bulat) dari awal, dan totalnya tepat tanpa pembulatan.</p>,
          <p>Prices are stored as floats, so the total carries small errors. <code>Math.round(x * 100) / 100</code> hides them almost always, but not always: for example <code>1.005 * 100</code> is <code>100.49999999999999</code>, so it rounds down. Store prices as cents (whole numbers) from the start, and the total is exact with no rounding at all.</p>,
        )}
      </details>

      <Note title={t("Cara bekerja dengan AI", "How to work with AI")}>
        {t(
          "Minta AI menyertakan kasus tepi dan biaya Big-O di setiap jawabannya, lalu periksa keduanya. Kalau Anda menemukan bug, jangan hanya minta 'perbaiki'; minta juga tes yang akan gagal di kode lama dan lulus di kode baru. Tes itu yang mencegah bug yang sama kembali.",
          "Ask the AI to include edge cases and the Big-O cost with every answer, then check both. When you find a bug, don't just ask it to 'fix it'; ask for a test that fails on the old code and passes on the new. That test is what stops the same bug coming back.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Kode AI lulus semua contoh di prompt. Apa langkah berikutnya yang paling berguna?", options: ["Langsung merge", "Coba kasus tepi dan periksa biaya loop-nya", "Minta AI menulis ulang", "Tambah komentar"], answer: 1, explain: "Contoh biasanya kasus biasa. Bug tinggal di tepi dan di biaya yang tersembunyi." },
            { q: "while (lo < hi) di binary search inklusif paling mungkin gagal saat…", options: ["Array sangat besar", "Rentang tinggal satu elemen yang ternyata target", "Target di tengah", "Angka negatif"], answer: 1, explain: "Saat lo === hi, loop berhenti tanpa memeriksa elemen terakhir itu." },
            { q: "if (!out.includes(e)) out.push(e) di dalam loop. Apa masalahnya?", options: ["Salah hasil", "O(n²) untuk data besar", "Tidak jalan di browser", "Menghapus semua data"], answer: 1, explain: "includes memeriksa seluruh array setiap putaran. Pakai Set untuk O(n)." },
          ],
          [
            { q: "The AI's code passes every example in the prompt. The most useful next step?", options: ["Merge it straight away", "Try the edge cases and check the cost of its loops", "Ask the AI to rewrite it", "Add comments"], answer: 1, explain: "Examples are usually the ordinary case. Bugs live at the edges and in hidden costs." },
            { q: "while (lo < hi) in an inclusive binary search most likely fails when…", options: ["The array is huge", "The range is down to one element that is the target", "The target is in the middle", "Numbers are negative"], answer: 1, explain: "When lo === hi, the loop stops without checking that last element." },
            { q: "if (!out.includes(e)) out.push(e) inside a loop. What's the problem?", options: ["Wrong results", "O(n²) on big data", "It doesn't run in browsers", "It deletes all data"], answer: 1, explain: "includes scans the whole array on every pass. Use a Set for O(n)." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Latihan menemukan bug di kode buatan AI: batas loop, kasus tepi, dan biaya tersembunyi.", en: "Practice finding bugs in AI-written code: loop bounds, edge cases and hidden costs." },
  minutes: 14,
  level: "menengah",
  Body,
};
