import type { Metadata } from "next";
import { ReviewExercise } from "@/components/review/ReviewExercise";
import { EXERCISES } from "@/content/exercises";
import { isLang, ui, type Lang } from "@/lib/i18n";
import { pick } from "@/content/types";

type Params = { lang: string };
const langOf = (p: Params): Lang => (isLang(p.lang) ? p.lang : "id");

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  return { title: ui(langOf(await params)).practiceTitle };
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const lang = langOf(await params);
  const t = pick(lang);
  return (
    <main>
      <section className="band band-blue page-head">
        <div className="wrap">
          <span className="tag">{ui(lang).nav.practice.toUpperCase()}</span>
          <h1 className="display-xl">{t("Latihan review kode", "Code review practice")}</h1>
          <p className="lead">
            {t(
              "Setiap potongan kode di bawah tampak benar dan lolos tes kecil, seperti kode yang sering dihasilkan AI. Temukan baris yang bermasalah dan jenis masalahnya.",
              "Each snippet below looks right and passes small tests, like much AI-written code. Find the faulty line and the kind of problem.",
            )}
          </p>
        </div>
      </section>
      <section className="band band-paper">
        <div className="wrap">
          {EXERCISES.map((ex, i) => (
            <ReviewExercise key={ex.id} ex={ex} index={i} lang={lang} />
          ))}
        </div>
      </section>
    </main>
  );
}
