import { FloatFigure } from "@/figures/m10/Figures";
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
          <p>Angka desimal di komputer (floating point) disimpan dalam biner dengan presisi terbatas, jadi kebanyakan pecahan desimal hanya bisa disimpan mendekati. <code>0.1 + 0.2</code> menjadi <code>0.30000000000000004</code>. Ini bukan bug JavaScript; semua bahasa yang memakai standar IEEE 754 begitu. Untuk uang, simpan bilangan bulat (sen) atau pakai tipe desimal.</p>,
          <p>Decimal numbers in a computer (floating point) are stored in binary with limited precision, so most decimal fractions can only be stored approximately. <code>0.1 + 0.2</code> becomes <code>0.30000000000000004</code>. This isn't a JavaScript bug; every language using the IEEE 754 standard does it. For money, store whole numbers (cents) or use a decimal type.</p>,
        )}
      </Gist>

      <FloatFigure lang={lang} />

      <h2>{t("Seperti 1/3 di desimal", "Like 1/3 in decimal")}</h2>
      {t(
        <p>
          Coba tulis 1/3 dalam desimal: 0,3333… dan tidak pernah selesai. Kalau Anda hanya punya 5 digit, Anda menulis 0,33333, dan 3 × 0,33333 = 0,99999, bukan 1. Komputer mengalami hal yang sama dengan 0,1 dalam biner: 0,0001100110011… berulang tanpa akhir. Angka 64-bit menyimpan sekitar 15 sampai 17 digit desimal, lalu membulatkan. Selisih kecil itu ikut terbawa setiap kali Anda menjumlah.
        </p>,
        <p>
          Try writing 1/3 in decimal: 0.3333… and it never ends. With only 5 digits you write 0.33333, and 3 × 0.33333 = 0.99999, not 1. Computers hit the same thing with 0.1 in binary: 0.0001100110011… repeating forever. A 64-bit number keeps about 15 to 17 decimal digits, then rounds. That tiny error carries along every time you add.
        </p>,
      )}

      <h2>{t("Yang perlu Anda lakukan", "What to do about it")}</h2>
      {t(
        <ul>
          <li><strong>Jangan bandingkan dengan ===</strong>. Cek apakah selisihnya cukup kecil.</li>
          <li><strong>Uang dalam bilangan bulat</strong>: simpan Rp15.000 sebagai 15000, atau $12.34 sebagai 1234 sen. Bagi dengan 100 hanya saat menampilkan. Stripe dan sebagian besar payment gateway bekerja dengan cara ini.</li>
          <li><strong>Di database</strong>: pakai <code>DECIMAL(12, 2)</code> atau <code>NUMERIC</code> untuk uang, bukan <code>FLOAT</code>.</li>
          <li><strong>Bulatkan di akhir</strong>, sekali, saat menampilkan. Jangan bulatkan di setiap langkah perhitungan.</li>
          <li><strong>Bilangan bulat besar</strong>: JavaScript hanya tepat sampai 2^53 (sekitar 9 × 10^15). ID 64-bit dari database atau Twitter harus dikirim sebagai string atau BigInt.</li>
        </ul>,
        <ul>
          <li><strong>Don't compare with ===</strong>. Check whether the difference is small enough.</li>
          <li><strong>Money as whole numbers</strong>: store $12.34 as 1234 cents. Divide by 100 only when displaying. Stripe and most payment gateways work this way.</li>
          <li><strong>In databases</strong>: use <code>DECIMAL(12, 2)</code> or <code>NUMERIC</code> for money, not <code>FLOAT</code>.</li>
          <li><strong>Round at the end</strong>, once, for display. Don't round at every step of a calculation.</li>
          <li><strong>Big integers</strong>: JavaScript is only exact up to 2^53 (about 9 × 10^15). 64-bit IDs from a database or Twitter must travel as strings or BigInt.</li>
        </ul>,
      )}
      <Code caption={t("Membandingkan dan menghitung uang", "Comparing, and counting money")}>{`
0.1 + 0.2 === 0.3;                                  // false
Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON;         // true: close enough

// money: whole cents, divide only for display
const priceCents = 1999;                            // $19.99
const totalCents = priceCents * 3;                  // 5997, exact
const label = (totalCents / 100).toFixed(2);        // "59.97"

// big IDs
Number("9007199254740993");                         // 9007199254740992 (wrong!)
BigInt("9007199254740993");                         // 9007199254740993n`}</Code>

      <Note title={t("Bug yang nyata", "A real bug")}>
        {t(
          "Diskon 10% dari Rp19.990 dihitung sebagai float, dibulatkan di setiap baris item, lalu dijumlahkan. Total di keranjang berbeda Rp1 dari total di invoice, dan tim finance menghabiskan seminggu mencari 'uang yang hilang'. Bulatkan sekali, di tempat yang disepakati, dengan aturan pembulatan yang tertulis.",
          "A 10% discount on 19.99 is computed as a float, rounded on every line item, then summed. The cart total differs by one cent from the invoice total, and the finance team spends a week hunting for the 'missing money'. Round once, in an agreed place, with a written rounding rule.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Kenapa 0.1 + 0.2 tidak tepat 0.3?", options: ["Bug di JavaScript", "0.1 dan 0.2 tidak bisa disimpan tepat dalam biner", "CPU-nya lambat", "Karena tipe string"], answer: 1, explain: "Seperti 1/3 di desimal, 0,1 berulang tanpa akhir di biner, jadi dibulatkan." },
            { q: "Cara terbaik menyimpan harga Rp15.500,50 di database?", options: ["FLOAT", "DECIMAL atau bilangan bulat (1550050 dalam satuan sen)", "String bebas", "Dua kolom float"], answer: 1, explain: "DECIMAL dan bilangan bulat menyimpan nilai uang dengan tepat." },
            { q: "API mengirim id: 9007199254740993 sebagai angka JSON. Apa risikonya di JavaScript?", options: ["Tidak ada", "Nilainya bisa berubah karena melebihi 2^53", "JSON error", "Menjadi negatif"], answer: 1, explain: "Di atas 2^53, tidak semua bilangan bulat bisa disimpan; kirim sebagai string." },
          ],
          [
            { q: "Why isn't 0.1 + 0.2 exactly 0.3?", options: ["A JavaScript bug", "0.1 and 0.2 can't be stored exactly in binary", "A slow CPU", "Because of strings"], answer: 1, explain: "Like 1/3 in decimal, 0.1 repeats forever in binary, so it gets rounded." },
            { q: "The best way to store a price of $15.50 in a database?", options: ["FLOAT", "DECIMAL, or a whole number (1550 cents)", "Free-form text", "Two float columns"], answer: 1, explain: "DECIMAL and whole numbers store money values exactly." },
            { q: "An API sends id: 9007199254740993 as a JSON number. What's the risk in JavaScript?", options: ["None", "The value may change because it's above 2^53", "A JSON error", "It turns negative"], answer: 1, explain: "Above 2^53, not every integer can be stored; send it as a string." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Kenapa 0.1 + 0.2 bukan 0.3, dan cara aman menghitung uang dan ID besar.", en: "Why 0.1 + 0.2 isn't 0.3, and how to handle money and big IDs safely." },
  minutes: 8,
  level: "dasar",
  Body,
};
