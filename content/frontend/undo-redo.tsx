import { UndoFigure } from "@/figures/f2/Figures";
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
          <p>Undo dan redo dibangun dari dua stack (Modul 1). Setiap aksi di-push ke stack undo. Undo mem-pop aksi terakhir, membatalkannya, dan mem-push-nya ke stack redo. Redo melakukan kebalikannya. Aksi baru setelah undo mengosongkan stack redo, karena sejarahnya bercabang. Semuanya O(1).</p>,
          <p>Undo and redo are built from two stacks (Module 1). Every action is pushed onto the undo stack. Undo pops the latest action, reverses it, and pushes it onto the redo stack. Redo does the opposite. A new action after an undo clears the redo stack, because history has branched. Everything is O(1).</p>,
        )}
      </Gist>

      <UndoFigure lang={lang} />

      <h2>{t("Menyimpan apa: aksi atau salinan", "What to store: actions or snapshots")}</h2>
      {t(
        <ul>
          <li><strong>Snapshot</strong>: simpan salinan seluruh state setelah setiap perubahan. Undo tinggal kembali ke salinan sebelumnya. Sangat sederhana, dan murah kalau state-nya immutable (salinan berbagi bagian yang tidak berubah), tapi boros untuk dokumen besar.</li>
          <li><strong>Command</strong>: simpan aksinya beserta cara membatalkannya ("sisipkan 'a' di posisi 5" dan kebalikannya "hapus 1 karakter di posisi 5"). Hemat memori, tapi setiap jenis aksi butuh kebalikannya yang benar.</li>
        </ul>,
        <ul>
          <li><strong>Snapshots</strong>: store a copy of the whole state after each change. Undo just goes back to the previous copy. Very simple, and cheap if the state is immutable (copies share the unchanged parts), but wasteful for big documents.</li>
          <li><strong>Commands</strong>: store the action and how to reverse it ("insert 'a' at position 5" and its inverse "delete 1 character at position 5"). Memory-light, but every kind of action needs a correct inverse.</li>
        </ul>,
      )}
      <Code caption={t("Undo dengan snapshot di React", "Snapshot undo in React")}>{`
function useHistory(initial) {
  const [h, setH] = useState({ past: [], present: initial, future: [] });
  return {
    value: h.present,
    set: (next) => setH(({ past, present }) =>
      ({ past: [...past, present], present: next, future: [] })),   // new action: clear redo
    undo: () => setH(({ past, present, future }) => past.length === 0 ? { past, present, future } :
      ({ past: past.slice(0, -1), present: past[past.length - 1], future: [present, ...future] })),
    redo: () => setH(({ past, present, future }) => future.length === 0 ? { past, present, future } :
      ({ past: [...past, present], present: future[0], future: future.slice(1) })),
  };
}`}</Code>

      <h2>{t("Detail yang sering dilupakan", "Details people forget")}</h2>
      {t(
        <ul>
          <li><strong>Mengelompokkan</strong>: mengetik "halo" sebaiknya satu langkah undo, bukan empat. Gabungkan ketikan yang berdekatan (misalnya jeda kurang dari 500 ms), mirip debounce.</li>
          <li><strong>Batas</strong>: simpan misalnya 100 langkah terakhir dan buang yang paling lama, supaya memori tidak tumbuh tanpa batas.</li>
          <li><strong>Yang tidak bisa di-undo</strong>: pembayaran atau email yang sudah terkirim tidak bisa dibatalkan di browser. Untuk itu, tunda aksinya beberapa detik dengan pesan "Batalkan" (seperti Gmail), atau buat aksi kompensasi di server.</li>
          <li><strong>Kolaborasi</strong>: di editor bersama (Google Docs, Figma), undo hanya membatalkan aksi Anda sendiri, bukan aksi orang lain. Itu butuh struktur yang jauh lebih rumit (OT atau CRDT).</li>
        </ul>,
        <ul>
          <li><strong>Grouping</strong>: typing "hello" should be one undo step, not five. Merge nearby keystrokes (say under 500 ms apart), much like debounce.</li>
          <li><strong>A limit</strong>: keep, say, the last 100 steps and drop the oldest, so memory doesn't grow forever.</li>
          <li><strong>What can't be undone</strong>: a payment or a sent email can't be reversed in the browser. For those, delay the action a few seconds with an "Undo" message (as Gmail does), or create a compensating action on the server.</li>
          <li><strong>Collaboration</strong>: in shared editors (Google Docs, Figma), undo only reverses your own actions, not other people's. That needs much more elaborate structures (OT or CRDTs).</li>
        </ul>,
      )}

      <Note title={t("Kenapa stack", "Why a stack")}>
        {t(
          "Undo selalu membatalkan yang terakhir dilakukan, dan redo selalu mengulang yang terakhir dibatalkan. Last in, first out: itulah definisi stack. Tombol Back dan Forward di browser bekerja dengan dua stack yang sama.",
          "Undo always reverses the latest thing done, and redo always repeats the latest thing undone. Last in, first out: that's the definition of a stack. The browser's Back and Forward buttons work with the same two stacks.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Ketik a, b, c, lalu undo dua kali. Isi stack redo (atas lebih dulu)?", options: ["a, b", "b, c (b paling atas)", "c saja", "Kosong"], answer: 1, explain: "c dibatalkan dulu lalu b, jadi b ada di puncak redo." },
            { q: "Setelah undo, pengguna mengetik huruf baru. Apa yang terjadi pada stack redo?", options: ["Tetap", "Dikosongkan", "Digabung ke undo", "Dibalik"], answer: 1, explain: "Aksi baru membuat cabang sejarah baru; masa depan yang lama tidak berlaku lagi." },
            { q: "Kenapa mengetik 'halo' sebaiknya satu langkah undo?", options: ["Lebih cepat", "Pengguna berpikir dalam kata atau kalimat, bukan per huruf", "Wajib di React", "Supaya stack kosong"], answer: 1, explain: "Kelompokkan ketikan yang berdekatan menjadi satu aksi." },
          ],
          [
            { q: "Type a, b, c, then undo twice. What's on the redo stack (top first)?", options: ["a, b", "b, c (b on top)", "Just c", "Empty"], answer: 1, explain: "c is undone first, then b, so b ends up on top of redo." },
            { q: "After an undo, the user types a new letter. What happens to the redo stack?", options: ["It stays", "It's cleared", "It merges into undo", "It's reversed"], answer: 1, explain: "A new action starts a new branch of history; the old future no longer applies." },
            { q: "Why should typing 'hello' be one undo step?", options: ["It's faster", "People think in words or sentences, not single letters", "React requires it", "To keep the stack empty"], answer: 1, explain: "Group nearby keystrokes into one action." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Dua stack untuk undo dan redo, dan kenapa aksi baru menghapus redo.", en: "Two stacks for undo and redo, and why a new action wipes redo." },
  minutes: 8,
  level: "dasar",
  Body,
};
