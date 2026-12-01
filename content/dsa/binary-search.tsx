import { BinarySearchFigure } from "@/figures/binary-search/BinarySearchFigure";
import { worstBinary } from "@/figures/binary-search/model";
import { Code, Gist, Note } from "@/components/lesson/Code";
import { Quiz } from "@/components/lesson/Quiz";
import { pick, type Lesson } from "@/content/types";
import type { Lang } from "@/lib/i18n";

function Body({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const nf = new Intl.NumberFormat(lang === "id" ? "id-ID" : "en-US");
  return (
    <>
      <Gist title={t("Intinya", "In short")}>
        {t(
          <>
            <p>Kalau datanya sudah urut, jangan diperiksa satu per satu. Lihat yang di tengah, lalu buang separuh yang pasti salah. Ulangi.</p>
            <p>Dengan cara ini, mencari satu dari sejuta data cukup sekitar 20 langkah.</p>
          </>,
          <>
            <p>If the data is already sorted, don't check it one by one. Look at the middle, throw away the half that can't be right, and repeat.</p>
            <p>That way, finding one item out of a million takes about 20 steps.</p>
          </>,
        )}
      </Gist>

      <BinarySearchFigure lang={lang} />

      <h2>{t("Seperti main tebak angka", "Like a number-guessing game")}</h2>
      {t(
        <>
          <p>
            Teman Anda memikirkan angka 1 sampai 100, dan hanya mau menjawab "lebih besar" atau "lebih kecil". Menebak 1, 2, 3, dan seterusnya bisa butuh 100 tebakan. Orang yang pintar main menebak 50 dulu. Kalau jawabannya "lebih besar", angka 1 sampai 50 langsung tidak perlu dipikirkan lagi. Tebakan berikutnya 75, lalu 63, dan seterusnya. Paling lama 7 tebakan.
          </p>
          <p>
            Itulah <strong>binary search</strong>. Di figure, balok-balok sudah diurutkan dari kecil ke besar. Tekan <em>Langkah</em> dan perhatikan: balok tengah dibandingkan dengan target, lalu separuh balok yang tidak mungkin berisi target meredup.
          </p>
        </>,
        <>
          <p>
            A friend thinks of a number from 1 to 100 and will only answer "higher" or "lower". Guessing 1, 2, 3 and so on can take 100 guesses. A smart player guesses 50 first. If the answer is "higher", 1 to 50 are gone in one go. The next guess is 75, then 63, and so on. Seven guesses at most.
          </p>
          <p>
            That is <strong>binary search</strong>. In the figure the blocks are sorted from small to large. Press <em>Step</em> and watch: the middle block is compared with the target, then the half that can't contain it dims.
          </p>
        </>,
      )}

      <h2>{t("Seberapa cepat?", "How fast is it?")}</h2>
      {t(
        <p>Setiap langkah membuang separuh. Jadi data dua kali lebih banyak hanya butuh satu langkah tambahan:</p>,
        <p>Every step throws away half. So twice as much data needs just one more step:</p>,
      )}
      <div className="table-scroll">
        <table className="bo-table">
          <thead>
            <tr>
              <th scope="col">{t("Jumlah data", "Items")}</th>
              <th scope="col">{t("Satu per satu (paling lama)", "One by one (worst case)")}</th>
              <th scope="col">{t("Binary search (paling lama)", "Binary search (worst case)")}</th>
            </tr>
          </thead>
          <tbody>
            {[16, 1000, 1e6, 1e9].map((n) => (
              <tr key={n}>
                <th scope="row">{nf.format(n)}</th>
                <td>{nf.format(n)}</td>
                <td>{worstBinary(n)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {t(
        <p>
          Dalam bahasa Big-O, memeriksa satu per satu adalah <strong>O(n)</strong> dan binary search adalah <strong>O(log n)</strong>.
        </p>,
        <p>
          In Big-O terms, checking one by one is <strong>O(n)</strong> and binary search is <strong>O(log n)</strong>.
        </p>,
      )}

      <h2>{t("Syaratnya: datanya harus urut", "The catch: the data must be sorted")}</h2>
      {t(
        <p>
          Membuang separuh hanya boleh kalau kita yakin semua yang di kiri lebih kecil dan semua yang di kanan lebih besar. Kalau datanya acak, binary search tetap memberi jawaban, tapi jawabannya bisa salah, dan tidak ada pesan error yang memperingatkan. Mengurutkan data dulu juga butuh waktu, jadi itu hanya sepadan kalau Anda akan mencari berkali-kali.
        </p>,
        <p>
          Throwing half away is only allowed if we are sure everything on the left is smaller and everything on the right is larger. On shuffled data, binary search still gives an answer, but it can be wrong, and no error warns you. Sorting first takes time too, so it only pays off when you will search many times.
        </p>,
      )}

      <Code caption={t("Binary search, dengan penjelasan per baris", "Binary search, explained line by line")}>{`
function binarySearch(list, target) {
  let lo = 0;                       // left edge of what is still possible
  let hi = list.length - 1;         // right edge
  while (lo <= hi) {                // stop when nothing is left
    const mid = lo + ((hi - lo) >> 1);   // the middle
    if (list[mid] === target) return mid;
    if (list[mid] < target) lo = mid + 1;   // too small: drop the left half
    else hi = mid - 1;                      // too big: drop the right half
  }
  return -1;                        // nothing left: it isn't there
}`}</Code>

      <Note title={t("Kesalahan yang sering terjadi", "Common mistakes")}>
        {t(
          <ul>
            <li>
              <strong>Lupa mengurutkan data.</strong> Hasilnya salah tanpa peringatan.
            </li>
            <li>
              <strong>Batas yang meleset satu.</strong> Batas baru harus <code>mid + 1</code> atau <code>mid - 1</code>. Kalau diisi <code>mid</code> saja, pencarian bisa berputar tanpa akhir. Kondisi loop juga harus <code>lo &lt;= hi</code>, supaya elemen terakhir ikut diperiksa.
            </li>
          </ul>,
          <ul>
            <li>
              <strong>Forgetting to sort.</strong> The result is wrong with no warning.
            </li>
            <li>
              <strong>Bounds that are off by one.</strong> The new bound must be <code>mid + 1</code> or <code>mid - 1</code>. With just <code>mid</code>, the search can loop forever. The loop condition must be <code>lo &lt;= hi</code>, so the last element still gets checked.
            </li>
          </ul>,
        )}
      </Note>

      <h2>{t("Di mana ide ini dipakai", "Where the idea is used")}</h2>
      {t(
        <ul>
          <li>
            <strong>Database</strong> menemukan satu baris dari jutaan baris dalam beberapa langkah, dengan cara mencari yang mirip ini (index).
          </li>
          <li>
            <strong>Mencari kapan bug muncul</strong>: git bisect menguji versi di tengah riwayat, lalu membuang separuhnya.
          </li>
          <li>
            <strong>Mencari batas</strong>, misalnya ukuran gambar terbesar yang masih muat, dengan menebak di tengah lalu menyempit.
          </li>
        </ul>,
        <ul>
          <li>
            <strong>Databases</strong> find one row among millions in a few steps, using a search much like this one (an index).
          </li>
          <li>
            <strong>Finding when a bug appeared</strong>: git bisect tests the version in the middle of the history, then throws half away.
          </li>
          <li>
            <strong>Finding a limit</strong>, such as the largest image size that still fits, by guessing in the middle and narrowing down.
          </li>
        </ul>,
      )}

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Apa syarat utama agar binary search memberi jawaban yang benar?", options: ["Datanya harus urut", "Jumlah datanya harus genap", "Datanya tidak boleh berisi angka negatif", "Datanya harus disimpan di hash map"], answer: 0, explain: "Membuang separuh hanya aman kalau yang di kiri pasti lebih kecil dan yang di kanan pasti lebih besar." },
            { q: "Paling banyak berapa langkah untuk mencari di 1.000 data urut?", options: ["10", "100", "500", "1.000"], answer: 0, explain: `Separuh demi separuh, 1.000 data habis dalam ${worstBinary(1000)} langkah.` },
            { q: "Nilai di tengah lebih kecil dari yang dicari. Apa langkah berikutnya?", options: ["Cari di separuh kiri", "Cari di separuh kanan, mulai setelah posisi tengah", "Mulai lagi dari awal", "Periksa nilai tengah sekali lagi"], answer: 1, explain: "Yang dicari lebih besar, jadi pasti ada di kanan. Nilai tengah sudah diperiksa, jadi mulai dari sebelah kanannya." },
            { q: "Ada 1 juta data acak, dan Anda hanya akan mencari satu kali. Pilihan terbaik?", options: ["Urutkan dulu, lalu binary search", "Periksa satu per satu", "Langsung binary search", "Ubah menjadi stack"], answer: 1, explain: "Mengurutkan butuh waktu lebih lama daripada satu kali memeriksa semuanya. Mengurutkan baru sepadan kalau pencariannya berulang." },
          ],
          [
            { q: "What must be true for binary search to give the right answer?", options: ["The data must be sorted", "There must be an even number of items", "The data can't contain negative numbers", "The data must be in a hash map"], answer: 0, explain: "Throwing half away is only safe if everything on the left is smaller and everything on the right is larger." },
            { q: "At most how many steps to search 1,000 sorted items?", options: ["10", "100", "500", "1,000"], answer: 0, explain: `Half after half, 1,000 items are used up in ${worstBinary(1000)} steps.` },
            { q: "The middle value is smaller than what you are looking for. What next?", options: ["Search the left half", "Search the right half, starting just after the middle", "Start again from the beginning", "Check the middle value again"], answer: 1, explain: "What you want is bigger, so it must be on the right. The middle was already checked, so start just to its right." },
            { q: "You have 1 million shuffled items and will search them only once. Best choice?", options: ["Sort first, then binary search", "Check them one by one", "Binary search straight away", "Turn them into a stack"], answer: 1, explain: "Sorting takes longer than checking everything once. Sorting only pays off when you search again and again." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Pada data yang urut, setiap tebakan membuang separuh kemungkinan: sejuta data cukup sekitar 20 langkah.", en: "On sorted data, every guess throws away half the possibilities: a million items take about 20 steps." },
  minutes: 10,
  level: "dasar",
  Body,
};
