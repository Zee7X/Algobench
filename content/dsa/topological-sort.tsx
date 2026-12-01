import { TopoFigure } from "@/figures/m8/Figures";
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
          <p>Topological sort menyusun tugas sehingga setiap tugas muncul setelah semua tugas yang ia butuhkan. Cara paling mudah (algoritma Kahn): jalankan apa pun yang tidak menunggu siapa-siapa, coret panahnya, ulangi. Kalau macet sebelum semua tugas jalan, ada ketergantungan melingkar, dan memang tidak ada urutan yang sah.</p>,
          <p>A topological sort arranges tasks so that each task comes after every task it needs. The easiest method (Kahn's algorithm): run anything that waits on nobody, cross off its arrows, repeat. If you get stuck before every task has run, there's a circular dependency, and no valid order exists.</p>,
        )}
      </Gist>

      <TopoFigure lang={lang} />

      <h2>{t("Seperti berpakaian", "Like getting dressed")}</h2>
      {t(
        <p>
          Kaus kaki sebelum sepatu, celana sebelum sepatu, kaus sebelum jaket. Tidak ada aturan antara kaus kaki dan kaus, jadi keduanya boleh lebih dulu. Itu sebabnya topological sort sering punya lebih dari satu jawaban yang benar. Yang penting hanya satu: tidak ada yang dipakai sebelum yang harus ada di bawahnya.
        </p>,
        <p>
          Socks before shoes, trousers before shoes, shirt before jacket. There's no rule between socks and shirt, so either may come first. That's why a topological sort often has more than one correct answer. Only one thing matters: nothing goes on before whatever must be underneath it.
        </p>,
      )}
      <Code caption={t("Algoritma Kahn", "Kahn's algorithm")}>{`
// deps: Map task -> tasks that must run after it (arrows out)
function topoSort(deps) {
  const waits = new Map();                         // task -> how many it still waits on
  for (const [task, next] of deps) {
    if (!waits.has(task)) waits.set(task, 0);
    for (const n of next) waits.set(n, (waits.get(n) ?? 0) + 1);
  }
  const ready = [...waits].filter(([, w]) => w === 0).map(([task]) => task);
  const order = [];
  while (ready.length) {
    const task = ready.shift();
    order.push(task);
    for (const n of deps.get(task) ?? []) {
      waits.set(n, waits.get(n) - 1);
      if (waits.get(n) === 0) ready.push(n);
    }
  }
  if (order.length < waits.size) throw new Error("circular dependency");
  return order;
}`}</Code>

      <h2>{t("Di mana Anda menemuinya", "Where you meet it")}</h2>
      {t(
        <ul>
          <li><strong>Build tool dan monorepo</strong>: Turborepo dan Nx membangun paket yang dibutuhkan lebih dulu. Tugas yang tidak saling menunggu bisa jalan paralel.</li>
          <li><strong>Package manager</strong>: memasang dependensi sebelum paket yang memakainya.</li>
          <li><strong>Migrasi database</strong>: tabel yang dirujuk foreign key dibuat lebih dulu.</li>
          <li><strong>Spreadsheet</strong>: sel dihitung ulang setelah semua sel yang dirujuknya.</li>
          <li><strong>Pipeline CI</strong>: <code>needs:</code> di GitHub Actions membentuk graph seperti di figure.</li>
        </ul>,
        <ul>
          <li><strong>Build tools and monorepos</strong>: Turborepo and Nx build the packages that are needed first. Tasks that don't wait on each other can run in parallel.</li>
          <li><strong>Package managers</strong>: install dependencies before the packages that use them.</li>
          <li><strong>Database migrations</strong>: tables referenced by a foreign key are created first.</li>
          <li><strong>Spreadsheets</strong>: a cell is recalculated after every cell it refers to.</li>
          <li><strong>CI pipelines</strong>: <code>needs:</code> in GitHub Actions forms a graph like the one in the figure.</li>
        </ul>,
      )}

      <Note title={t("Siklus adalah bug, bukan kasus tepi", "A cycle is a bug, not an edge case")}>
        {t(
          "Pilih 'dengan siklus' di figure. codegen menunggu test, test menunggu codegen: tidak ada yang bisa mulai. Algoritma yang benar harus melaporkan ini dengan jelas (seperti 'circular dependency: codegen -> test -> codegen'), bukan diam-diam melewati sebagian tugas.",
          "Choose 'with a cycle' in the figure. codegen waits for test, test waits for codegen: neither can start. A correct algorithm must report this clearly (like 'circular dependency: codegen -> test -> codegen'), not quietly skip some tasks.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Tugas mana yang boleh dijalankan pertama?", options: ["Yang paling banyak ditunggu", "Yang tidak menunggu tugas lain", "Yang namanya paling awal", "Yang paling lama"], answer: 1, explain: "Tugas tanpa ketergantungan yang belum selesai boleh langsung jalan." },
            { q: "Algoritma Kahn berhenti, tapi masih ada tugas yang belum jalan. Artinya?", options: ["Bug di algoritma", "Ada ketergantungan melingkar", "Tugas itu tidak penting", "Perlu dijalankan ulang"], answer: 1, explain: "Tugas yang tersisa saling menunggu, jadi tidak ada yang bisa mulai." },
            { q: "Apakah topological sort selalu punya satu jawaban?", options: ["Ya, selalu", "Tidak, bisa ada beberapa urutan yang benar", "Hanya kalau graph besar", "Hanya kalau ada siklus"], answer: 1, explain: "Tugas yang tidak saling bergantung boleh ditukar urutannya." },
          ],
          [
            { q: "Which task may run first?", options: ["The one most waited on", "One that waits on no other task", "The one whose name comes first", "The slowest"], answer: 1, explain: "A task with no unfinished dependencies can run right away." },
            { q: "Kahn's algorithm stops, but some tasks haven't run. What does it mean?", options: ["A bug in the algorithm", "There's a circular dependency", "Those tasks don't matter", "Run it again"], answer: 1, explain: "The remaining tasks wait on each other, so none of them can start." },
            { q: "Does a topological sort always have exactly one answer?", options: ["Yes, always", "No, several orders can be correct", "Only for big graphs", "Only if there's a cycle"], answer: 1, explain: "Tasks that don't depend on each other can swap places." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Urutan menjalankan tugas yang saling bergantung, dan cara mendeteksi ketergantungan melingkar.", en: "The order to run dependent tasks, and how to detect circular dependencies." },
  minutes: 9,
  level: "menengah",
  Body,
};
