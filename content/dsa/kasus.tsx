import { CasesFigure } from "@/figures/m0/Figures";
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
          <p>Algoritma yang sama bisa cepat atau lambat tergantung datanya. Kasus terbaik adalah saat datanya "beruntung", kasus terburuk saat datanya "sial". Yang biasanya kita pegang adalah kasus terburuk, karena itulah yang harus sanggup ditangani program.</p>,
          <p>The same algorithm can be fast or slow depending on the data. The best case is when the data is "lucky", the worst case when it is "unlucky". What we usually plan for is the worst case, because that is what the program has to survive.</p>,
        )}
      </Gist>

      <CasesFigure lang={lang} />

      <h2>{t("Seperti mencari kunci di laci", "Like looking for keys in a drawer")}</h2>
      {t(
        <p>Anda membuka laci satu per satu untuk mencari kunci. Kalau kuncinya di laci pertama, selesai dalam satu langkah. Kalau di laci terakhir, atau ternyata tidak ada di laci mana pun, semua laci harus dibuka. Caranya sama persis; yang berbeda hanya letak kuncinya.</p>,
        <p>You open drawers one by one looking for your keys. If they are in the first drawer, you're done in one step. If they are in the last one, or in none at all, every drawer gets opened. The method is exactly the same; only where the keys are changes.</p>,
      )}
      {t(<p>Pilih target yang berbeda di figure dan hitung langkahnya:</p>, <p>Pick different targets in the figure and count the steps:</p>)}
      {t(
        <ul>
          <li>
            <strong>Kasus terbaik</strong>: target di posisi pertama. 1 langkah.
          </li>
          <li>
            <strong>Kasus rata-rata</strong>: target di tempat acak. Rata-rata sekitar separuh daftar.
          </li>
          <li>
            <strong>Kasus terburuk</strong>: target di posisi terakhir atau tidak ada. Semua n langkah.
          </li>
        </ul>,
        <ul>
          <li>
            <strong>Best case</strong>: the target is first. 1 step.
          </li>
          <li>
            <strong>Average case</strong>: the target is somewhere random. About half the list, on average.
          </li>
          <li>
            <strong>Worst case</strong>: the target is last or missing. All n steps.
          </li>
        </ul>,
      )}

      <h2>{t("Kenapa yang dipegang kasus terburuk", "Why we plan for the worst case")}</h2>
      {t(
        <p>
          Kasus terbaik terdengar menyenangkan, tapi tidak bisa diandalkan. Pengguna akan mencari hal yang tidak ada, data akan datang dalam urutan yang aneh, dan kalau satu dari seribu permintaan kena kasus terburuk, server Anda tetap harus menanganinya. Karena itu, ketika orang bilang "linear search itu O(n)", maksudnya: dalam kasus terburuk, langkahnya tumbuh sebanding dengan n.
        </p>,
        <p>
          The best case sounds nice, but you can't rely on it. Users will search for things that aren't there, data will arrive in odd orders, and if one request in a thousand hits the worst case, your server still has to handle it. So when people say "linear search is O(n)", they mean: in the worst case, its steps grow in proportion to n.
        </p>,
      )}
      <Code caption={t("Linear search: cepat atau lambat tergantung letak target", "Linear search: fast or slow depending on where the target is")}>{`
function find(list, target) {
  for (let i = 0; i < list.length; i++) {
    if (list[i] === target) return i;   // best case: stops at i = 0
  }
  return -1;                            // worst case: checked everything
}`}</Code>

      <Note title={t("Kadang rata-rata lebih penting", "Sometimes the average matters more")}>
        {t(
          "Beberapa struktur, seperti hash map, punya kasus terburuk yang buruk tapi kasus rata-rata yang sangat cepat, dan kasus terburuknya hampir tidak pernah terjadi kalau dibuat dengan benar. Untuk struktur seperti itu, orang menyebut kasus rata-rata, dan biasanya menyebutnya terang-terangan.",
          "Some structures, such as hash maps, have a bad worst case but a very fast average case, and the worst case almost never happens when they are built well. For those, people quote the average case, and usually say so out loud.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Linear search pada 1.000 data. Berapa langkah dalam kasus terburuk?", options: ["1", "500", "1.000", "10"], answer: 2, explain: "Kasus terburuk: target di paling belakang atau tidak ada, jadi semua 1.000 data diperiksa." },
            { q: "Kenapa kita biasanya merencanakan untuk kasus terburuk?", options: ["Karena paling sering terjadi", "Karena program harus tetap sanggup ketika data tidak berpihak", "Karena lebih mudah dihitung", "Karena kasus terbaik tidak pernah terjadi"], answer: 1, explain: "Kasus terbaik bisa saja terjadi, tapi tidak bisa diandalkan. Program harus aman juga untuk data yang paling sial." },
            { q: "Rata-rata, berapa langkah linear search pada 1.000 data kalau targetnya pasti ada di posisi acak?", options: ["Sekitar 1", "Sekitar 500", "Sekitar 1.000", "Sekitar 10"], answer: 1, explain: "Kadang di depan, kadang di belakang. Rata-ratanya sekitar separuh daftar." },
          ],
          [
            { q: "Linear search on 1,000 items. How many steps in the worst case?", options: ["1", "500", "1,000", "10"], answer: 2, explain: "Worst case: the target is last or missing, so all 1,000 items are checked." },
            { q: "Why do we usually plan for the worst case?", options: ["Because it happens most often", "Because the program must still cope when the data isn't on its side", "Because it is easier to work out", "Because the best case never happens"], answer: 1, explain: "The best case can happen, but you can't count on it. The program has to be safe for the unluckiest data too." },
            { q: "On average, how many steps does linear search take on 1,000 items if the target is always there, at a random position?", options: ["About 1", "About 500", "About 1,000", "About 10"], answer: 1, explain: "Sometimes near the front, sometimes near the back. On average about half the list." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Algoritma yang sama bisa cepat atau lambat tergantung datanya, dan kenapa yang dipegang biasanya kasus terburuk.", en: "The same algorithm can be fast or slow depending on the data, and why the worst case is usually what counts." },
  minutes: 7,
  level: "dasar",
  Body,
};
