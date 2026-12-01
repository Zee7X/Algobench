import { HashFunctionFigure } from "@/figures/m2/Figures";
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
          <p>Fungsi hash mengubah data apa pun (teks, angka, objek) menjadi sebuah angka. Syarat utamanya dua: input yang sama selalu menghasilkan angka yang sama, dan input yang berbeda sebisa mungkin menghasilkan angka yang berbeda dan tersebar rata.</p>,
          <p>A hash function turns any data (text, numbers, objects) into a number. It has two main jobs: the same input always gives the same number, and different inputs should give different numbers, spread out evenly.</p>,
        )}
      </Gist>

      <HashFunctionFigure lang={lang} />

      <h2>{t("Seperti sidik jari", "Like a fingerprint")}</h2>
      {t(
        <p>
          Sidik jari orang yang sama selalu sama, dan sidik jari dua orang yang berbeda hampir pasti berbeda. Fungsi hash memberi setiap data "sidik jari" berupa angka. Hash map lalu memakai angka itu untuk memilih laci, dan banyak sistem lain memakainya untuk mengenali data dengan cepat.
        </p>,
        <p>
          The same person always has the same fingerprint, and two different people almost certainly have different ones. A hash function gives every piece of data a "fingerprint" in the form of a number. A hash map uses that number to pick a drawer, and many other systems use it to recognise data quickly.
        </p>,
      )}

      <h2>{t("Kenapa urutan penting", "Why order matters")}</h2>
      {t(
        <>
          <p>
            Cara paling sederhana adalah menjumlahkan kode setiap huruf. Masalahnya, <code>listen</code> dan <code>silent</code> berisi huruf yang sama, jadi jumlahnya sama dan keduanya selalu masuk laci yang sama. Semua kata yang hurufnya sama akan bertabrakan.
          </p>
          <p>
            Perbaikannya: sebelum menambah huruf berikutnya, kalikan dulu hasil sementara dengan sebuah angka (sering 31). Sekarang posisi huruf ikut berpengaruh. Coba keduanya di figure. Java memakai cara persis ini untuk <code>String.hashCode()</code>.
          </p>
        </>,
        <>
          <p>
            The simplest method is to add up every letter's code. The trouble: <code>listen</code> and <code>silent</code> contain the same letters, so their sums are equal and they always land in the same drawer. Every set of words with the same letters collides.
          </p>
          <p>
            The fix: before adding the next letter, multiply the running total by a number (often 31). Now a letter's position matters. Try both in the figure. Java uses exactly this for <code>String.hashCode()</code>.
          </p>
        </>,
      )}
      <Code caption={t("Dua fungsi hash sederhana", "Two simple hash functions")}>{`
const sumHash  = (s) => [...s].reduce((h, c) => h + c.charCodeAt(0), 0);
const polyHash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 0);

sumHash("listen") === sumHash("silent");    // true: a collision
polyHash("listen") === polyHash("silent");  // false`}</Code>

      <h2>{t("Ciri fungsi hash yang baik", "What makes a good hash function")}</h2>
      {t(
        <ul>
          <li>
            <strong>Konsisten:</strong> input sama, angka sama. Kalau tidak, data yang disimpan tidak akan pernah ketemu lagi.
          </li>
          <li>
            <strong>Tersebar:</strong> input yang mirip (misalnya user1 dan user2) menghasilkan angka yang jauh berbeda, supaya laci terisi rata.
          </li>
          <li>
            <strong>Cepat:</strong> dihitung setiap kali menyimpan dan mencari, jadi tidak boleh lambat.
          </li>
        </ul>,
        <ul>
          <li>
            <strong>Consistent:</strong> same input, same number. Otherwise stored data can never be found again.
          </li>
          <li>
            <strong>Spread out:</strong> similar inputs (say user1 and user2) give very different numbers, so the drawers fill evenly.
          </li>
          <li>
            <strong>Fast:</strong> it runs on every store and every lookup, so it can't be slow.
          </li>
        </ul>,
      )}

      <Note title={t("Hash untuk hash map ≠ hash untuk password", "Hashing for a hash map ≠ hashing passwords")}>
        {t(
          "Fungsi hash untuk hash map harus cepat. Untuk menyimpan password, Anda justru butuh fungsi hash yang sengaja lambat dan dirancang untuk keamanan, seperti bcrypt atau argon2. Jangan pernah memakai fungsi hash sederhana untuk password.",
          "A hash map's hash function must be fast. For storing passwords you want the opposite: a deliberately slow hash built for security, such as bcrypt or argon2. Never use a simple hash for passwords.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Apa syarat yang paling wajib dipenuhi fungsi hash?", options: ["Selalu menghasilkan angka genap", "Input yang sama selalu menghasilkan angka yang sama", "Angkanya tidak boleh lebih dari 100", "Setiap input harus menghasilkan angka yang berbeda tanpa kecuali"], answer: 1, explain: "Kalau input yang sama bisa menghasilkan angka berbeda, data yang disimpan tidak akan bisa dicari lagi." },
            { q: "Kenapa menjumlahkan kode huruf adalah fungsi hash yang buruk?", options: ["Karena terlalu lambat", "Karena kata dengan huruf yang sama tapi urutan berbeda selalu bertabrakan", "Karena hasilnya terlalu besar", "Karena tidak konsisten"], answer: 1, explain: "Penjumlahan tidak peduli urutan, jadi listen, silent, dan enlist semuanya mendapat angka yang sama." },
            { q: "Untuk menyimpan password pengguna, sebaiknya memakai…", options: ["Fungsi hash tercepat yang ada", "Menjumlahkan kode huruf", "Fungsi khusus password yang sengaja lambat, seperti bcrypt atau argon2", "Tidak perlu di-hash"], answer: 2, explain: "Fungsi yang lambat membuat penyerang butuh waktu sangat lama untuk menebak password." },
          ],
          [
            { q: "What is the one rule a hash function must follow?", options: ["Always return an even number", "The same input always gives the same number", "The number must stay under 100", "Every input must get a different number, no exceptions"], answer: 1, explain: "If the same input could give different numbers, stored data could never be found again." },
            { q: "Why is adding up letter codes a poor hash function?", options: ["It is too slow", "Words with the same letters in a different order always collide", "The result is too big", "It isn't consistent"], answer: 1, explain: "Addition ignores order, so listen, silent and enlist all get the same number." },
            { q: "To store users' passwords you should use…", options: ["The fastest hash available", "Adding up letter codes", "A password hash that is slow on purpose, like bcrypt or argon2", "No hashing at all"], answer: 2, explain: "A slow function means an attacker needs a very long time to guess passwords." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Mengubah data menjadi angka yang konsisten dan tersebar rata, dan kenapa urutan huruf harus ikut dihitung.", en: "Turning data into a number that is consistent and evenly spread, and why letter order has to count." },
  minutes: 8,
  level: "dasar",
  Body,
};
