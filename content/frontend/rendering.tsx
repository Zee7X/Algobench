import { RenderingFigure } from "@/figures/f2/Figures";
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
          <p>Pertanyaannya sederhana: siapa yang membuat HTML, dan kapan? <strong>CSR</strong>: browser, setelah JavaScript diunduh dan dijalankan. <strong>SSR</strong>: server, di setiap request. <strong>SSG</strong>: saat build, sekali, lalu disajikan dari CDN. Pilihan ini menentukan kapan pengguna melihat konten, seberapa segar datanya, apakah mesin pencari bisa membacanya, dan berapa biaya servernya.</p>,
          <p>The question is simple: who builds the HTML, and when? <strong>CSR</strong>: the browser, after the JavaScript downloads and runs. <strong>SSR</strong>: the server, on every request. <strong>SSG</strong>: the build, once, then served from a CDN. This choice decides when users see content, how fresh the data is, whether search engines can read it, and what the servers cost.</p>,
        )}
      </Gist>

      <RenderingFigure lang={lang} />

      <h2>{t("Perbandingannya", "How they compare")}</h2>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th />
              <th>CSR</th>
              <th>SSR</th>
              <th>SSG</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{t("Konten pertama terlihat", "First content visible")}</td>
              <td>{t("Paling lambat", "Slowest")}</td>
              <td>{t("Cepat", "Fast")}</td>
              <td>{t("Paling cepat", "Fastest")}</td>
            </tr>
            <tr>
              <td>{t("Kesegaran data", "Data freshness")}</td>
              <td>{t("Terbaru", "Latest")}</td>
              <td>{t("Terbaru", "Latest")}</td>
              <td>{t("Setua build terakhir", "As old as the last build")}</td>
            </tr>
            <tr>
              <td>{t("Kerja server per request", "Server work per request")}</td>
              <td>{t("Hanya API", "API only")}</td>
              <td>{t("Render penuh", "A full render")}</td>
              <td>{t("Tidak ada (file statis)", "None (static files)")}</td>
            </tr>
            <tr>
              <td>{t("SEO dan preview link", "SEO and link previews")}</td>
              <td>{t("Lemah", "Weak")}</td>
              <td>{t("Baik", "Good")}</td>
              <td>{t("Baik", "Good")}</td>
            </tr>
            <tr>
              <td>{t("Cocok untuk", "Good for")}</td>
              <td>{t("dashboard di balik login", "dashboards behind a login")}</td>
              <td>{t("halaman personal, data yang sering berubah", "personalised pages, fast-changing data")}</td>
              <td>{t("dokumentasi, blog, landing page, situs ini", "docs, blogs, landing pages, this site")}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>{t("Hydration", "Hydration")}</h2>
      {t(
        <p>
          Dengan SSR dan SSG, HTML yang tiba sudah lengkap, tapi belum interaktif. JavaScript masih harus diunduh dan React harus menempelkan event handler ke elemen yang sudah ada. Proses itu disebut hydration. Di antara konten terlihat dan hydration selesai, halaman tampak siap tapi tombolnya belum bereaksi. Bundle yang kecil (topik sebelumnya) memperpendek jeda itu. React Server Components mengurangi kerja hydration dengan tidak mengirim JavaScript untuk komponen yang tidak interaktif.
        </p>,
        <p>
          With SSR and SSG, the HTML arrives complete but not yet interactive. The JavaScript still has to download and React has to attach event handlers to the elements already there. That process is called hydration. Between content appearing and hydration finishing, the page looks ready but its buttons don't respond yet. A small bundle (previous topic) shortens that gap. React Server Components cut hydration work by sending no JavaScript for components that aren't interactive.
        </p>,
      )}
      <Code caption={t("Ketiganya di Next.js (App Router)", "All three in Next.js (App Router)")}>{`
// app/docs/page.tsx: SSG, built once at build time (the default when nothing is dynamic)
export default async function Docs() {
  const page = await getDoc("intro");
  return <Article page={page} />;
}

// app/blog/page.tsx: ISR, static but rebuilt in the background at most every 60 s
export const revalidate = 60;

// app/account/page.tsx: SSR, rendered on every request (it reads cookies)
export default async function Account() {
  const session = (await cookies()).get("session");
  return <Profile user={await getUser(session)} />;
}

// components/LiveChart.tsx: CSR, a client component that fetches in the browser
"use client";
export function LiveChart() { const { data } = useQuery({ queryKey: ["live"], queryFn }); /* ... */ }`}</Code>

      <Note title={t("Biasanya campuran", "Usually a mix")}>
        {t(
          "Aplikasi sungguhan jarang memakai satu cara saja. Toko online bisa menyajikan halaman produk sebagai SSG atau ISR (cepat dan mudah ditemukan Google), keranjang dengan SSR (personal), dan grafik stok langsung dengan CSR. Pilih per halaman, bahkan per bagian halaman, menurut seberapa segar datanya harus dan siapa yang melihatnya.",
          "Real apps rarely use just one approach. A shop might serve product pages with SSG or ISR (fast and easy for Google to find), the cart with SSR (personal), and a live stock chart with CSR. Choose per page, even per part of a page, by how fresh the data must be and who sees it.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Kenapa halaman CSR terlihat kosong lebih lama?", options: ["Server lambat", "HTML awal kosong; konten baru muncul setelah JS diunduh, dijalankan, dan meminta data", "CSS terlalu besar", "Karena CDN"], answer: 1, explain: "Tiga langkah berurutan sebelum ada yang bisa digambar." },
            { q: "Halaman dokumentasi yang berubah seminggu sekali. Pilihan terbaik?", options: ["CSR", "SSR", "SSG", "Tidak penting"], answer: 2, explain: "HTML dibuat sekali dan disajikan dari CDN; murah dan paling cepat." },
            { q: "Apa itu hydration?", options: ["Mengompres HTML", "React menempelkan event handler ke HTML yang dirender server", "Menyimpan data di cache", "Mengunduh gambar"], answer: 1, explain: "Sebelum hydration selesai, halaman terlihat siap tapi belum interaktif." },
          ],
          [
            { q: "Why does a CSR page stay blank longer?", options: ["A slow server", "The first HTML is empty; content only appears after the JS downloads, runs and fetches data", "CSS is too big", "Because of the CDN"], answer: 1, explain: "Three steps in a row before anything can be drawn." },
            { q: "A documentation page that changes once a week. The best choice?", options: ["CSR", "SSR", "SSG", "It doesn't matter"], answer: 2, explain: "The HTML is built once and served from a CDN: cheap and fastest." },
            { q: "What is hydration?", options: ["Compressing HTML", "React attaching event handlers to server-rendered HTML", "Caching data", "Downloading images"], answer: 1, explain: "Until hydration finishes, the page looks ready but isn't interactive." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Siapa yang membuat HTML dan kapan: browser, server, atau saat build.", en: "Who builds the HTML and when: the browser, the server, or the build." },
  minutes: 10,
  level: "menengah",
  Body,
};
