import { BigOFigure } from "@/figures/big-o/BigOFigure";
import { Code, Gist, Note } from "@/components/lesson/Code";
import { Quiz } from "@/components/lesson/Quiz";
import { RATES, formatCount, formatTime, secondsOf } from "@/figures/big-o/model";
import { pick, type Lesson } from "@/content/types";
import type { Lang } from "@/lib/i18n";

const at = (id: string, n: number, lang: Lang) => {
  const rate = RATES.find((r) => r.id === id)!;
  return formatTime(secondsOf(rate.steps(n)), lang);
};

function Body({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const million = formatCount(1e6, lang);
  return (
    <>
      <Gist title={t("Intinya", "In short")}>
        {t(
          <>
            <p>Big-O menjawab satu pertanyaan: kalau datanya jadi jauh lebih banyak, kerjanya jadi berapa kali lebih banyak?</p>
            <p>Kode yang terasa cepat dengan 100 data bisa butuh berjam-jam dengan sejuta data. Big-O membantu Anda melihat itu sebelum terjadi.</p>
          </>,
          <>
            <p>Big-O answers one question: when there is much more data, how much more work does the code do?</p>
            <p>Code that feels instant with 100 items can take hours with a million. Big-O lets you see that coming.</p>
          </>,
        )}
      </Gist>

      <BigOFigure lang={lang} />

      <h2>{t("Bayangkan mencari teman di kelas", "Picture looking for a friend in a classroom")}</h2>
      {t(
        <>
          <p>Ada empat cara mencari, dan masing-masing tumbuh dengan cara berbeda saat kelasnya makin besar:</p>
          <ul>
            <li>
              <strong>Teman Anda selalu duduk di kursi paling depan.</strong> Anda langsung menuju kursi itu. Kelas berisi 10 atau 1.000 orang, kerjanya sama. Ini <strong>O(1)</strong>.
            </li>
            <li>
              <strong>Daftar hadirnya urut abjad.</strong> Anda buka di tengah, lihat apakah namanya sebelum atau sesudah, lalu buang separuh daftar. Untuk 1.000 orang cukup sekitar 10 kali melihat. Ini <strong>O(log n)</strong>.
            </li>
            <li>
              <strong>Anda menanyai orang satu per satu.</strong> Kelas dua kali lebih besar, kerjanya dua kali lebih banyak. Ini <strong>O(n)</strong>.
            </li>
            <li>
              <strong>Anda ingin tahu apakah ada dua orang yang ulang tahunnya sama</strong>, dan caranya membandingkan setiap orang dengan setiap orang lain. Kelas dua kali lebih besar, kerjanya empat kali lebih banyak. Ini <strong>O(n²)</strong>.
            </li>
          </ul>
          <p>
            Huruf <em>n</em> artinya "jumlah data". Big-O tidak peduli komputernya cepat atau lambat; yang dilihat hanya bagaimana kerjanya bertambah ketika n bertambah.
          </p>
        </>,
        <>
          <p>There are four ways to look, and each grows differently as the class gets bigger:</p>
          <ul>
            <li>
              <strong>Your friend always sits in the front seat.</strong> You walk straight there. Ten people or a thousand, the work is the same. That is <strong>O(1)</strong>.
            </li>
            <li>
              <strong>The register is sorted by name.</strong> You open it in the middle, see whether the name comes before or after, and throw away half. A thousand people take about 10 looks. That is <strong>O(log n)</strong>.
            </li>
            <li>
              <strong>You ask people one at a time.</strong> A class twice as big means twice the work. That is <strong>O(n)</strong>.
            </li>
            <li>
              <strong>You want to know whether two people share a birthday</strong>, and you do it by comparing everyone with everyone else. A class twice as big means four times the work. That is <strong>O(n²)</strong>.
            </li>
          </ul>
          <p>
            The letter <em>n</em> just means "how many items". Big-O ignores how fast the computer is; it only looks at how the work grows as n grows.
          </p>
        </>,
      )}

      <h2>{t("Kenapa ini penting", "Why it matters")}</h2>
      {t(
        <p>
          Geser n di figure. Dengan 100 data, kelima tiang masih jauh di bawah garis merah 1 detik, jadi semuanya terasa cepat. Dengan {million} data, O(n²) butuh sekitar <strong>{at("n2", 1e6, lang)}</strong>, padahal O(n log n) selesai dalam <strong>{at("nlog", 1e6, lang)}</strong>. Kodenya sama-sama benar; bedanya hanya cara kerjanya tumbuh. Inilah sebabnya program yang lancar di laptop dengan data contoh bisa macet di server sungguhan.
        </p>,
        <p>
          Move n in the figure. With 100 items all five pillars are far below the red 1-second line, so everything feels fast. With {million} items, O(n²) needs about <strong>{at("n2", 1e6, lang)}</strong>, while O(n log n) is done in <strong>{at("nlog", 1e6, lang)}</strong>. Both programs give the right answer; the only difference is how their work grows. That is why a program that runs smoothly on a laptop with sample data can grind to a halt on a real server.
        </p>,
      )}

      <div className="table-scroll">
        <table className="bo-table">
          <thead>
            <tr>
              <th scope="col">{t("Laju", "Rate")}</th>
              <th scope="col">{t("Data 10× lebih banyak, kerjanya…", "10× more data, the work…")}</th>
            </tr>
          </thead>
          <tbody>
            {(
              t(
                [
                  ["O(1)", "tetap sama"],
                  ["O(log n)", "bertambah beberapa langkah saja"],
                  ["O(n)", "10× lebih banyak"],
                  ["O(n log n)", "sedikit lebih dari 10×"],
                  ["O(n²)", "100× lebih banyak"],
                ],
                [
                  ["O(1)", "stays the same"],
                  ["O(log n)", "grows by a few steps"],
                  ["O(n)", "is 10× more"],
                  ["O(n log n)", "is a bit more than 10×"],
                  ["O(n²)", "is 100× more"],
                ],
              ) as string[][]
            ).map(([rate, grows]) => (
              <tr key={rate}>
                <th scope="row">{rate}</th>
                <td>{grows}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>{t("Seperti apa di dalam kode", "What it looks like in code")}</h2>
      <p>{t("Anda tidak perlu menghitung rumus. Biasanya cukup melihat bentuk loop-nya:", "You don't need formulas. Usually the shape of the loops tells you:")}</p>
      <Code caption={t("Tanpa loop: O(1)", "No loop: O(1)")}>{`
function first(list) {
  return list[0];          // one step, however long the list is
}`}</Code>
      <Code caption={t("Satu loop atas semua data: O(n)", "One loop over all the data: O(n)")}>{`
function total(list) {
  let sum = 0;
  for (const x of list) sum += x;   // one step per item
  return sum;
}`}</Code>
      <Code caption={t("Loop di dalam loop atas data yang sama: O(n²)", "A loop inside a loop over the same data: O(n²)")}>{`
function hasDuplicate(list) {
  for (let i = 0; i < list.length; i++)
    for (let j = i + 1; j < list.length; j++)   // every pair is compared
      if (list[i] === list[j]) return true;
  return false;
}`}</Code>
      <Code caption={t("Mengurutkan dengan sort bawaan: O(n log n)", "Sorting with the built-in sort: O(n log n)")}>{`
const sorted = [...list].sort((a, b) => a - b);`}</Code>

      <h2>{t("Cara cepat membacanya", "Quick rules of thumb")}</h2>
      {t(
        <ul>
          <li>
            <strong>Loop bersarang dikalikan.</strong> Loop di dalam loop atas data yang sama berarti n × n.
          </li>
          <li>
            <strong>Loop yang berurutan dijumlahkan.</strong> Dua loop terpisah tetap O(n), karena n + n hanya dua kali lipat.
          </li>
          <li>
            <strong>Angka pengali diabaikan.</strong> 3n dan n sama-sama O(n). Angka itu tetap berpengaruh di dunia nyata, tapi tidak mengubah apakah kodenya akan "meledak" saat data membesar.
          </li>
          <li>
            <strong>Yang paling besar yang menentukan.</strong> Kalau sebagian kode O(n²) dan sebagian O(n), totalnya O(n²).
          </li>
        </ul>,
        <ul>
          <li>
            <strong>Nested loops multiply.</strong> A loop inside a loop over the same data means n × n.
          </li>
          <li>
            <strong>Loops one after another add.</strong> Two separate loops are still O(n), because n + n is only double.
          </li>
          <li>
            <strong>Multipliers are ignored.</strong> 3n and n are both O(n). The number still matters in real life, but it doesn't change whether the code blows up as the data grows.
          </li>
          <li>
            <strong>The biggest part wins.</strong> If part of the code is O(n²) and part is O(n), the whole thing is O(n²).
          </li>
        </ul>,
      )}

      <Note title={t("Saat membaca kode buatan AI", "When reading AI-written code")}>
        {t(
          <>
            Loop yang tersembunyi paling sering terlewat. <code>includes</code>, <code>indexOf</code>, dan <code>find</code> terlihat seperti satu langkah, padahal di dalamnya mereka memeriksa daftar satu per satu. Kalau dipanggil di dalam loop, hasilnya O(n²).
          </>,
          <>
            Hidden loops are the ones people miss. <code>includes</code>, <code>indexOf</code> and <code>find</code> look like one step, but inside they check the list one item at a time. Call one inside a loop and you have O(n²).
          </>,
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Sebuah fungsi punya dua loop terpisah (bukan bersarang), masing-masing atas n data. Berapa Big-O-nya?", options: ["O(1)", "O(n)", "O(2n²)", "O(n²)"], answer: 1, explain: "Dua loop terpisah berarti n + n = 2n. Angka pengali diabaikan, jadi O(n)." },
            { q: `Mana yang paling lambat untuk ${million} data?`, options: ["O(n log n)", "O(n)", "O(n²)", "O(log n)"], answer: 2, explain: `O(n²) butuh sekitar ${at("n2", 1e6, lang)}, sedangkan O(n log n) sekitar ${at("nlog", 1e6, lang)}.` },
            { q: `Kira-kira berapa kali "melihat" yang dibutuhkan untuk mencari satu nama di daftar urut berisi ${million} nama, kalau setiap kali kita membuang separuh daftar?`, options: ["Sekitar 20", "Sekitar 1.000", "Sekitar 500.000", "Sekitar 1.000.000"], answer: 0, explain: "Separuh demi separuh: 1 juta, 500 ribu, 250 ribu, … sampai tersisa 1 hanya butuh sekitar 20 langkah." },
            { q: "Kode memanggil daftar.includes(x) di dalam loop for atas daftar yang sama. Berapa Big-O-nya?", options: ["O(n)", "O(log n)", "O(n²)", "O(1)"], answer: 2, explain: "includes memeriksa daftar satu per satu, dan dijalankan sekali untuk setiap elemen. n kali n = O(n²)." },
          ],
          [
            { q: "A function has two separate (not nested) loops, each over n items. What is its Big-O?", options: ["O(1)", "O(n)", "O(2n²)", "O(n²)"], answer: 1, explain: "Two separate loops make n + n = 2n. Multipliers are ignored, so O(n)." },
            { q: `Which is slowest for ${million} items?`, options: ["O(n log n)", "O(n)", "O(n²)", "O(log n)"], answer: 2, explain: `O(n²) needs about ${at("n2", 1e6, lang)}, while O(n log n) takes about ${at("nlog", 1e6, lang)}.` },
            { q: `Roughly how many "looks" does it take to find one name in a sorted list of ${million} names, if every look throws away half the list?`, options: ["About 20", "About 1,000", "About 500,000", "About 1,000,000"], answer: 0, explain: "Half after half: 1 million, 500 thousand, 250 thousand, … down to 1 takes only about 20 steps." },
            { q: "Code calls list.includes(x) inside a for loop over the same list. What is its Big-O?", options: ["O(n)", "O(log n)", "O(n²)", "O(1)"], answer: 2, explain: "includes checks the list item by item, and it runs once for every element. n times n = O(n²)." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Cara memperkirakan berapa kali lebih banyak kerja yang dilakukan kode ketika datanya bertambah banyak.", en: "A way to estimate how much more work code does when the data grows." },
  minutes: 10,
  level: "dasar",
  Body,
};
