import { DiffFigure } from "@/figures/f1/Figures";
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
          <p>Mengubah DOM itu mahal: browser harus menghitung ulang layout dan menggambar ulang. React menjalankan komponen Anda untuk membuat tree baru berupa objek JavaScript biasa (virtual DOM), membandingkannya dengan tree sebelumnya, lalu hanya menerapkan perbedaannya ke DOM sungguhan. Membandingkan dua tree secara sempurna butuh O(n³); React memakai dua aturan sederhana supaya O(n), dan salah satunya bergantung pada <code>key</code>.</p>,
          <p>Changing the DOM is expensive: the browser has to recompute layout and repaint. React runs your components to build a new tree of plain JavaScript objects (the virtual DOM), compares it with the previous tree, then applies only the differences to the real DOM. A perfect comparison of two trees costs O(n³); React uses two simple rules to make it O(n), and one of them depends on <code>key</code>.</p>,
        )}
      </Gist>

      <DiffFigure lang={lang} />

      <h2>{t("Dua aturan React", "React's two rules")}</h2>
      {t(
        <ul>
          <li><strong>Tipe berbeda berarti tree berbeda</strong>: kalau <code>&lt;div&gt;</code> berganti menjadi <code>&lt;section&gt;</code>, atau komponen A berganti menjadi komponen B, React membuang seluruh cabang lama (termasuk state-nya) dan membangun yang baru. Ia tidak mencoba mencocokkan isinya.</li>
          <li><strong>Anak-anak dicocokkan menurut key</strong>: di dalam daftar, React memakai <code>key</code> untuk tahu elemen mana yang sama di render lama dan baru. Tanpa key, ia mencocokkan menurut posisi.</li>
        </ul>,
        <ul>
          <li><strong>Different types mean different trees</strong>: if a <code>&lt;div&gt;</code> becomes a <code>&lt;section&gt;</code>, or component A becomes component B, React throws away the whole old branch (state included) and builds a new one. It doesn't try to match what's inside.</li>
          <li><strong>Children are matched by key</strong>: within a list, React uses <code>key</code> to know which element is the same across the old and new renders. Without keys, it matches by position.</li>
        </ul>,
      )}

      <h2>{t("Kenapa key={index} bermasalah", "Why key={index} causes trouble")}</h2>
      {t(
        <p>
          Index adalah posisi. Sisipkan item baru di atas, dan setiap item mendapat index baru, jadi React mengira semua item berubah. Lebih buruk lagi, state yang terikat ke posisi (teks yang sedang diketik di input, checkbox yang dicentang, fokus) tetap di posisi lama dan sekarang menempel ke item yang salah. Pilih "tanpa key" di figure: menyisipkan satu item mengubah keempat elemen.
        </p>,
        <p>
          An index is a position. Insert a new item at the top and every item gets a new index, so React thinks they all changed. Worse, state tied to the position (half-typed text in an input, a ticked checkbox, focus) stays at the old position and is now attached to the wrong item. Choose "no keys" in the figure: inserting one item touches all four elements.
        </p>,
      )}
      <Code caption={t("Key yang stabil", "Stable keys")}>{`
// bad when the list can be reordered, filtered or prepended
{todos.map((todo, i) => <TodoRow key={i} todo={todo} />)}

// good: an id that belongs to the data and never changes
{todos.map((todo) => <TodoRow key={todo.id} todo={todo} />)}

// also bad: a new key on every render forces a full rebuild each time
{todos.map((todo) => <TodoRow key={Math.random()} todo={todo} />)}`}</Code>
      {t(
        <p>Index aman hanya kalau daftarnya tidak pernah diurutkan ulang, difilter, atau disisipi, dan item tidak punya state sendiri.</p>,
        <p>An index is only safe if the list is never reordered, filtered or inserted into, and its items hold no state of their own.</p>,
      )}

      <Note title={t("Trik dengan key", "A trick with keys")}>
        {t(
          "Karena key yang berbeda berarti 'komponen yang berbeda', Anda bisa memakainya untuk mereset state dengan sengaja: <ProfileForm key={userId} /> akan dibangun ulang dari nol setiap kali userId berganti, sehingga form tidak membawa isian milik pengguna sebelumnya.",
          "Because a different key means 'a different component', you can use it to reset state on purpose: <ProfileForm key={userId} /> is rebuilt from scratch whenever userId changes, so the form doesn't carry over the previous user's input.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Daftar dengan key={index}. Item baru disisipkan di posisi 0. Apa yang terjadi?", options: ["Hanya satu elemen dibuat", "Setiap item dianggap berubah, dan state bisa pindah ke item yang salah", "Error", "Tidak ada yang berubah"], answer: 1, explain: "Semua index bergeser, jadi pencocokan menurut posisi salah untuk setiap item." },
            { q: "Komponen <Chart> berganti menjadi <Table> di posisi yang sama. Apa yang dilakukan React?", options: ["Mencocokkan isinya", "Membuang cabang Chart beserta state-nya dan membangun Table baru", "Menggabungkan keduanya", "Tidak render"], answer: 1, explain: "Tipe berbeda berarti tree berbeda." },
            { q: "Key yang paling baik untuk daftar pesanan?", options: ["Index", "Math.random()", "order.id", "Nama produk"], answer: 2, explain: "Unik, stabil, dan milik datanya. Nama produk bisa berulang." },
          ],
          [
            { q: "A list uses key={index}. A new item is inserted at position 0. What happens?", options: ["Only one element is created", "Every item looks changed, and state can move to the wrong item", "An error", "Nothing changes"], answer: 1, explain: "Every index shifts, so matching by position is wrong for every item." },
            { q: "A <Chart> component becomes a <Table> in the same spot. What does React do?", options: ["Matches their contents", "Throws away the Chart branch and its state, and builds a new Table", "Merges them", "Skips rendering"], answer: 1, explain: "Different types mean different trees." },
            { q: "The best key for a list of orders?", options: ["The index", "Math.random()", "order.id", "The product name"], answer: 2, explain: "Unique, stable and owned by the data. Product names can repeat." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Cara React membandingkan dua tree, dan kenapa key menentukan berapa banyak DOM yang diubah.", en: "How React compares two trees, and why keys decide how much of the DOM changes." },
  minutes: 9,
  level: "menengah",
  Body,
};
