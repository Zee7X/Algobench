import type { Metadata } from "next";
import { isLang, type Lang } from "@/lib/i18n";
import { pick } from "@/content/types";

type Params = { lang: string };
const langOf = (p: Params): Lang => (isLang(p.lang) ? p.lang : "id");

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  return { title: langOf(await params) === "id" ? "Tentang" : "About" };
}

export default async function About({ params }: { params: Promise<Params> }) {
  const lang = langOf(await params);
  const t = pick(lang);
  return (
    <main>
      <section className="band band-blue page-head">
        <div className="wrap">
          <span className="tag">{t("TENTANG", "ABOUT")}</span>
          <h1 className="display-xl">{t("Tentang Algobench", "About Algobench")}</h1>
        </div>
      </section>
      <section className="band band-paper">
        <div className="wrap prose">
          <p>
            {t(
              "Algobench adalah tempat belajar fundamental pemrograman dengan fokus pada pemahaman, bukan hafalan. Di era AI, kode bisa ditulis dalam hitungan detik; yang tetap penting adalah tahu kenapa sebuah kode lambat, kapan ia salah, dan struktur data apa yang tepat.",
              "Algobench is a place to learn programming fundamentals with a focus on understanding, not memorising. In the age of AI, code can be written in seconds; what still matters is knowing why code is slow, when it is wrong, and which data structure fits.",
            )}
          </p>
          <p>
            {t(
              "Urutan belajarnya: struktur data dan algoritma lebih dulu, lalu studi kasus backend, lalu frontend. Setiap studi kasus menautkan topik DSA yang menjadi dasarnya.",
              "The order is: data structures and algorithms first, then backend case studies, then frontend. Every case study links to the DSA topics it is built on.",
            )}
          </p>
          <h2>{t("Privasi", "Privacy")}</h2>
          <p>{t("Tidak ada akun dan tidak ada database. Progres belajar Anda hanya disimpan di browser ini.", "There are no accounts and no database. Your progress is stored only in this browser.")}</p>
          <h2>{t("Atribusi", "Credits")}</h2>
          <p>
            {t("Figure isometrik dibangun dengan kit ", "The isometric figures are built with the ")}
            <a href="https://github.com/wheresryan22/anatomy">Anatomy</a>
            {t(" karya Ryan, berlisensi MIT. Salinan lisensinya ada di ", " kit by Ryan, under the MIT licence. A copy of the licence is in ")}
            <code>components/iso/LICENSE</code>.
          </p>
        </div>
      </section>
    </main>
  );
}
