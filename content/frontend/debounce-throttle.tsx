import { TimingFigure } from "@/figures/f1/Figures";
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
          <p>Beberapa event datang sangat sering: ketikan, scroll, resize, gerakan mouse. Menjalankan kerja berat (request ke server, menghitung layout) di setiap event membuang sumber daya. <strong>Debounce</strong> menunggu sampai event berhenti selama sekian ms, lalu menjalankan sekali. <strong>Throttle</strong> menjalankan paling banyak sekali per sekian ms selama event masih berdatangan.</p>,
          <p>Some events fire very often: keystrokes, scrolling, resizing, mouse moves. Running heavy work (a server request, layout maths) on every one wastes resources. <strong>Debounce</strong> waits until events have stopped for some milliseconds, then runs once. <strong>Throttle</strong> runs at most once per so many milliseconds while events keep coming.</p>,
        )}
      </Gist>

      <TimingFigure lang={lang} />

      <h2>{t("Seperti lift dan lampu jalan", "Like a lift and a traffic light")}</h2>
      {t(
        <ul>
          <li><strong>Debounce</strong> seperti pintu lift: setiap kali ada yang masuk, pintu menunggu lagi. Lift baru berangkat setelah beberapa detik tidak ada yang masuk.</li>
          <li><strong>Throttle</strong> seperti lampu lalu lintas: berapa pun mobil yang datang, lampu hijau menyala paling sering sekali per siklus.</li>
        </ul>,
        <ul>
          <li><strong>Debounce</strong> is like lift doors: every time someone steps in, the doors wait again. The lift only leaves after a few seconds with nobody stepping in.</li>
          <li><strong>Throttle</strong> is like a traffic light: however many cars arrive, it turns green at most once per cycle.</li>
        </ul>,
      )}
      <Code caption={t("Keduanya dalam beberapa baris", "Both in a few lines")}>{`
function debounce(fn, wait) {
  let timer;
  return (...args) => {
    clearTimeout(timer);                          // every call resets the wait
    timer = setTimeout(() => fn(...args), wait);
  };
}

function throttle(fn, gap) {
  let last = 0;
  return (...args) => {
    const now = Date.now();
    if (now - last >= gap) { last = now; fn(...args); }   // otherwise drop it
  };
}

input.addEventListener("input", debounce((e) => search(e.target.value), 300));
window.addEventListener("scroll", throttle(updateProgressBar, 100));`}</Code>
      {t(
        <p>Throttle di atas hanya berjalan di awal (leading). Versi lengkap (seperti <code>lodash.throttle</code>) juga menjalankan satu panggilan terakhir di akhir (trailing), supaya nilai terakhir tidak pernah terlewat.</p>,
        <p>The throttle above only fires at the start (leading). The full version (like <code>lodash.throttle</code>) also makes one last call at the end (trailing), so the final value is never missed.</p>,
      )}

      <h2>{t("Mana yang dipakai", "Which to use")}</h2>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>{t("Kasus", "Case")}</th>
              <th>{t("Pilih", "Choose")}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{t("Pencarian saat mengetik, validasi username", "Search as you type, username checks")}</td>
              <td>debounce (200–400 ms)</td>
            </tr>
            <tr>
              <td>{t("Menyimpan draf otomatis", "Autosaving a draft")}</td>
              <td>{t("debounce (1–2 s), plus simpan saat tab ditutup", "debounce (1–2 s), plus save when the tab closes")}</td>
            </tr>
            <tr>
              <td>{t("Scroll, resize, drag, gerakan mouse", "Scroll, resize, drag, mouse moves")}</td>
              <td>{t("throttle, atau requestAnimationFrame", "throttle, or requestAnimationFrame")}</td>
            </tr>
            <tr>
              <td>{t("Tombol bayar yang diklik dua kali", "A pay button clicked twice")}</td>
              <td>{t("nonaktifkan tombol + idempotency key di server", "disable the button + an idempotency key on the server")}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <Note title={t("Debounce tidak menyelesaikan urutan balasan", "Debounce doesn't fix reply order")}>
        {t(
          "Dua request pencarian yang sudah terkirim bisa tetap kembali tidak berurutan. Batalkan request lama dengan AbortController saat request baru dikirim, atau abaikan balasan yang bukan untuk teks terakhir. Library seperti TanStack Query melakukan ini otomatis.",
          "Two search requests already sent can still come back out of order. Cancel the old request with an AbortController when sending a new one, or ignore replies that aren't for the latest text. Libraries like TanStack Query do this for you.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Pengguna mengetik 10 huruf cepat tanpa jeda, debounce 300 ms. Berapa request?", options: ["10", "1, setelah 300 ms berhenti mengetik", "0", "3"], answer: 1, explain: "Setiap ketikan mereset timer; hanya jeda terakhir yang memicu request." },
            { q: "Untuk memperbarui progress bar saat scroll, mana yang lebih cocok?", options: ["Debounce", "Throttle atau requestAnimationFrame", "Tanpa keduanya", "setInterval"], answer: 1, explain: "Pengguna ingin melihat perubahan selama scroll, bukan hanya setelah berhenti." },
            { q: "Apa kelemahan throttle leading-only?", options: ["Terlalu sering", "Nilai terakhir bisa terlewat kalau datang di tengah jeda", "Tidak bisa untuk scroll", "Butuh server"], answer: 1, explain: "Versi dengan trailing call menjalankan satu panggilan terakhir di akhir." },
          ],
          [
            { q: "A user types 10 letters quickly without pausing, with a 300 ms debounce. How many requests?", options: ["10", "1, 300 ms after they stop", "0", "3"], answer: 1, explain: "Each keystroke resets the timer; only the final pause triggers a request." },
            { q: "To update a progress bar while scrolling, which fits better?", options: ["Debounce", "Throttle or requestAnimationFrame", "Neither", "setInterval"], answer: 1, explain: "The user wants to see changes during the scroll, not only after it stops." },
            { q: "What's the weakness of a leading-only throttle?", options: ["It fires too often", "The last value can be missed if it arrives mid-gap", "It can't handle scroll", "It needs a server"], answer: 1, explain: "A version with a trailing call makes one last call at the end." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Menunggu pengguna berhenti, atau membatasi seberapa sering: untuk event yang datang bertubi-tubi.", en: "Waiting for the user to stop, or capping how often: for events that fire in bursts." },
  minutes: 8,
  level: "dasar",
  Body,
};
