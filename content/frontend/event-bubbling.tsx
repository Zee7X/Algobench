import { BubbleFigure } from "@/figures/f1/Figures";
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
          <p>Halaman web adalah tree (DOM). Saat Anda mengklik sebuah elemen, event tidak berhenti di situ: ia naik (bubble) ke induknya, lalu ke induk induknya, sampai document. Karena itu satu listener di elemen induk bisa menangani klik di semua anaknya. Teknik ini disebut <strong>event delegation</strong>: lebih sedikit listener, dan otomatis berlaku untuk elemen yang ditambahkan belakangan.</p>,
          <p>A web page is a tree (the DOM). When you click an element, the event doesn't stop there: it bubbles up to the parent, then the parent's parent, all the way to the document. So one listener on a parent element can handle clicks on all its children. This technique is called <strong>event delegation</strong>: fewer listeners, and it automatically covers elements added later.</p>,
        )}
      </Gist>

      <BubbleFigure lang={lang} />

      <h2>{t("Jalur sebuah event", "An event's route")}</h2>
      {t(
        <p>
          Event sebenarnya berjalan dua arah. Pertama turun dari document ke elemen target (<em>capture</em>), lalu naik kembali dari target ke document (<em>bubble</em>). Listener biasa (<code>addEventListener("click", f)</code>) berjalan saat naik. Jalurnya adalah daftar leluhur target, persis jalur dari daun ke akar di sebuah tree (Modul 6).
        </p>,
        <p>
          An event actually travels both ways. First down from the document to the target element (<em>capture</em>), then back up from the target to the document (<em>bubble</em>). Ordinary listeners (<code>addEventListener("click", f)</code>) run on the way up. The route is the target's list of ancestors, exactly the leaf-to-root path in a tree (Module 6).
        </p>,
      )}
      <Code caption={t("Satu listener untuk semua item", "One listener for every item")}>{`
// instead of: items.forEach((li) => li.addEventListener("click", ...))
list.addEventListener("click", (e) => {
  const item = e.target.closest("li");     // walk up from the clicked element
  if (!item || !list.contains(item)) return;
  select(item.dataset.id);
});
// items added later work too: their clicks bubble through 'list' as well`}</Code>

      <h2>{t("target dan currentTarget", "target and currentTarget")}</h2>
      {t(
        <ul>
          <li><code>event.target</code>: elemen yang benar-benar diklik. Bisa jadi ikon atau span di dalam tombol, bukan tombolnya.</li>
          <li><code>event.currentTarget</code>: elemen tempat listener dipasang.</li>
          <li><code>closest("li")</code> berjalan naik dari target sampai menemukan elemen yang cocok, jadi klik pada ikon di dalam li tetap ketemu li-nya.</li>
        </ul>,
        <ul>
          <li><code>event.target</code>: the element actually clicked. It might be an icon or span inside the button, not the button itself.</li>
          <li><code>event.currentTarget</code>: the element the listener is attached to.</li>
          <li><code>closest("li")</code> walks up from the target until it finds a match, so a click on an icon inside an li still finds the li.</li>
        </ul>,
      )}

      <h2>{t("Menghentikan perjalanan", "Stopping the journey")}</h2>
      {t(
        <p>
          <code>e.stopPropagation()</code> menghentikan event naik lebih jauh. Pakai dengan hemat: ia juga mematikan listener di atasnya yang mungkin Anda butuhkan, seperti analytics, menutup dropdown saat klik di luar, atau delegasi milik library lain. Sering kali yang sebenarnya Anda butuhkan adalah <code>e.preventDefault()</code>, yang hanya membatalkan aksi bawaan browser (mengikuti link, submit form) tanpa menghentikan event.
        </p>,
        <p>
          <code>e.stopPropagation()</code> stops the event bubbling any further. Use it sparingly: it also silences listeners above that you may need, such as analytics, closing a dropdown on an outside click, or another library's delegation. Often what you actually want is <code>e.preventDefault()</code>, which only cancels the browser's default action (following a link, submitting a form) without stopping the event.
        </p>,
      )}

      <Note title={t("Di React", "In React")}>
        {t(
          "React sudah memakai delegasi untuk Anda: sejak React 17, ia memasang satu listener per jenis event di elemen root aplikasi, lalu meneruskan event ke handler onClick yang tepat. Itu sebabnya onClick di 1.000 item tidak berarti 1.000 listener DOM.",
          "React already uses delegation for you: since React 17, it attaches one listener per event type on the app's root element, then routes the event to the right onClick handler. That's why onClick on 1,000 items doesn't mean 1,000 DOM listeners.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Tombol di dalam li di dalam ul diklik. Ke mana event bubble?", options: ["Hanya tombol", "Tombol, li, ul, lalu terus ke document", "Langsung ke document", "Ke elemen saudara"], answer: 1, explain: "Event naik melewati setiap leluhur, dari target ke akar." },
            { q: "Kelebihan event delegation?", options: ["Event lebih cepat", "Satu listener untuk banyak elemen, termasuk yang ditambahkan nanti", "Tidak butuh JavaScript", "Mencegah bubbling"], answer: 1, explain: "Semua klik anak melewati induk, jadi satu listener di induk cukup." },
            { q: "Pengguna mengklik ikon <svg> di dalam tombol. event.target adalah…", options: ["Tombolnya", "Ikon svg (atau bagian di dalamnya)", "document", "ul"], answer: 1, explain: "target adalah elemen terdalam yang diklik. Pakai closest() untuk mencari tombol atau item-nya." },
          ],
          [
            { q: "A button inside an li inside a ul is clicked. Where does the event bubble?", options: ["Only the button", "The button, the li, the ul, then on to the document", "Straight to the document", "To sibling elements"], answer: 1, explain: "The event climbs through every ancestor, from the target to the root." },
            { q: "What's the advantage of event delegation?", options: ["Faster events", "One listener for many elements, including ones added later", "No JavaScript needed", "It prevents bubbling"], answer: 1, explain: "Every child's click passes through the parent, so one listener on the parent is enough." },
            { q: "The user clicks an <svg> icon inside a button. event.target is…", options: ["The button", "The svg icon (or a part of it)", "document", "The ul"], answer: 1, explain: "target is the deepest element clicked. Use closest() to find its button or item." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Event naik melewati tree DOM, dan cara satu listener menangani banyak elemen.", en: "Events bubble up the DOM tree, and how one listener handles many elements." },
  minutes: 8,
  level: "dasar",
  Body,
};
