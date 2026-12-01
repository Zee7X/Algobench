import { TrieFigure } from "@/figures/m6/Figures";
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
          <p>Trie menyimpan kata huruf demi huruf: setiap node satu huruf, dan kata yang awalnya sama berbagi jalur. Mencari kata butuh langkah sebanyak hurufnya, berapa pun banyaknya kata yang disimpan. Kekuatan utamanya adalah awalan: "semua kata yang diawali ca" tinggal mengambil semua yang ada di bawah node "ca".</p>,
          <p>A trie stores words letter by letter: every node is one letter, and words that start the same share a path. Looking up a word takes one step per letter, however many words are stored. Its real strength is prefixes: "every word starting with ca" is just everything below the "ca" node.</p>,
        )}
      </Gist>

      <TrieFigure lang={lang} />

      <h2>{t("Seperti kamus tebal", "Like a thick dictionary")}</h2>
      {t(
        <p>
          Mencari "kucing" di kamus kertas: buka bagian K, lalu cari yang diawali "ku", lalu "kuc". Setiap huruf mempersempit halaman yang perlu dilihat. Trie bekerja persis seperti itu, tapi setiap huruf langsung membawa Anda ke cabang yang tepat, tanpa membalik-balik halaman.
        </p>,
        <p>
          Looking up "kitten" in a paper dictionary: open the K section, then find words starting with "ki", then "kit". Each letter narrows down the pages to look at. A trie works exactly like that, except each letter takes you straight to the right branch, with no page-flipping.
        </p>,
      )}

      <h2>{t("Akhir kata perlu ditandai", "Word ends need a marker")}</h2>
      {t(
        <p>
          Pilih "kata ca" di figure. Jalur c-a ada, karena car dan cat lewat sana, tapi "ca" sendiri tidak pernah disimpan. Itu sebabnya setiap node punya penanda "di sini sebuah kata berakhir". Tanpa penanda itu, trie tidak bisa membedakan kata yang tersimpan dari awalan kata lain. "do" dan "dog" keduanya tersimpan: node "o" ditandai, dan jalurnya tetap berlanjut ke "g".
        </p>,
        <p>
          Choose "word ca" in the figure. The c-a path exists, because car and cat pass through it, but "ca" itself was never stored. That's why every node has a "a word ends here" marker. Without it, a trie couldn't tell a stored word from the start of another word. "do" and "dog" are both stored: the "o" node is marked, and the path still carries on to "g".
        </p>,
      )}
      <Code caption={t("Trie sederhana", "A simple trie")}>{`
class Trie {
  root = { children: new Map(), end: false };

  insert(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.children.has(ch)) node.children.set(ch, { children: new Map(), end: false });
      node = node.children.get(ch);
    }
    node.end = true;                    // mark: a stored word ends here
  }

  startsWith(prefix) {                  // every stored word that begins with prefix
    let node = this.root;
    for (const ch of prefix) {
      node = node.children.get(ch);
      if (!node) return [];             // no branch: nothing starts this way
    }
    const out = [];
    const collect = (n, word) => {
      if (n.end) out.push(word);
      for (const [ch, child] of n.children) collect(child, word + ch);
    };
    collect(node, prefix);
    return out;
  }
}`}</Code>

      <h2>{t("Di mana Anda menemuinya", "Where you meet it")}</h2>
      {t(
        <ul>
          <li><strong>Autocomplete</strong> di kotak pencarian dan di editor kode.</li>
          <li><strong>Router</strong> di web framework: <code>/api/users/:id</code> dan <code>/api/users/me</code> berbagi awalan <code>/api/users/</code>. Router seperti find-my-way (Fastify) memakai tree awalan semacam ini.</li>
          <li><strong>Routing IP</strong>: router jaringan mencari awalan alamat terpanjang yang cocok.</li>
          <li><strong>Pemeriksa ejaan</strong> dan filter kata.</li>
        </ul>,
        <ul>
          <li><strong>Autocomplete</strong> in search boxes and code editors.</li>
          <li><strong>Routers</strong> in web frameworks: <code>/api/users/:id</code> and <code>/api/users/me</code> share the prefix <code>/api/users/</code>. Routers like find-my-way (Fastify) use this kind of prefix tree.</li>
          <li><strong>IP routing</strong>: network routers look for the longest matching address prefix.</li>
          <li><strong>Spell checkers</strong> and word filters.</li>
        </ul>,
      )}

      <Note title={t("Biayanya", "The cost")}>
        {t(
          "Trie memakai banyak memori: setiap huruf adalah node dengan tabel anak sendiri. Untuk sekadar 'apakah kata ini ada?', hash set lebih hemat dan sama cepatnya. Pakai trie saat Anda butuh pertanyaan tentang awalan. Versi yang lebih hemat (radix tree) menggabungkan rantai node yang tidak bercabang menjadi satu node.",
          "A trie uses a lot of memory: every letter is a node with its own table of children. For plain 'is this word there?', a hash set is leaner and just as fast. Use a trie when you need to ask about prefixes. A leaner version (a radix tree) merges chains of non-branching nodes into one node.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Trie berisi 1 juta kata. Berapa langkah untuk mengecek kata 'kopi'?", options: ["Sekitar 20", "4", "1 juta", "Tergantung jumlah kata"], answer: 1, explain: "Satu langkah per huruf. Jumlah kata yang tersimpan tidak berpengaruh." },
            { q: "Kenapa node perlu penanda 'akhir kata'?", options: ["Supaya lebih cepat", "Untuk membedakan kata tersimpan dari awalan kata lain", "Untuk menghemat memori", "Tidak perlu"], answer: 1, explain: "Tanpa penanda, menyimpan 'cat' akan membuat 'ca' terlihat seperti kata juga." },
            { q: "Kapan hash set lebih tepat daripada trie?", options: ["Autocomplete", "Cari semua kata berawalan 'pro'", "Hanya mengecek apakah sebuah kata ada", "Routing URL"], answer: 2, explain: "Untuk cek keberadaan saja, hash set lebih hemat memori dan sama cepat." },
          ],
          [
            { q: "A trie holds 1 million words. How many steps to check the word 'tea'?", options: ["About 20", "3", "1 million", "Depends on the number of words"], answer: 1, explain: "One step per letter. The number of stored words makes no difference." },
            { q: "Why do nodes need a 'word ends here' marker?", options: ["To be faster", "To tell stored words apart from prefixes of other words", "To save memory", "They don't"], answer: 1, explain: "Without it, storing 'cat' would make 'ca' look like a word too." },
            { q: "When is a hash set a better fit than a trie?", options: ["Autocomplete", "Finding every word starting with 'pro'", "Just checking whether a word exists", "URL routing"], answer: 2, explain: "For a plain existence check, a hash set uses less memory and is just as fast." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Kata disimpan huruf demi huruf, sehingga pencarian awalan dan autocomplete jadi murah.", en: "Words stored letter by letter, which makes prefix search and autocomplete cheap." },
  minutes: 9,
  level: "menengah",
  Body,
};
