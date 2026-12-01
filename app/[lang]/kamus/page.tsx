import type { Metadata } from "next";
import Link from "next/link";
import { GLOSSARY } from "@/content/glossary";
import { find, href, numberOf } from "@/lib/curriculum";
import { isLang, tr, type Lang } from "@/lib/i18n";
import { pick } from "@/content/types";

type Params = { lang: string };
const langOf = (p: Params): Lang => (isLang(p.lang) ? p.lang : "en");

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  return { title: langOf(await params) === "id" ? "Kamus istilah" : "Glossary" };
}

const slug = (term: string) => term.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default async function Glossary({ params }: { params: Promise<Params> }) {
  const lang = langOf(await params);
  const t = pick(lang);
  const terms = [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term, lang));
  return (
    <main>
      <section className="band band-dark page-head">
        <div className="wrap">
          <span className="tag">{t("KAMUS", "GLOSSARY")}</span>
          <h1 className="display-xl">{t("Kamus istilah", "Glossary")}</h1>
          <p className="lead">{t(`${terms.length} istilah yang sering muncul di situs ini, dijelaskan dengan bahasa sehari-hari. Klik nama topik untuk melihatnya bergerak.`, `${terms.length} terms that come up across this site, explained in everyday words. Click a topic name to see it in motion.`)}</p>
        </div>
      </section>
      <section className="band band-alt">
        <div className="wrap">
          <dl className="glossary">
            {terms.map((g) => {
              const e = g.topic ? find(g.topic) : undefined;
              return (
                <div key={g.term} id={slug(g.term)} className="glossary-row">
                  <dt>{g.term}</dt>
                  <dd>
                    <p>{tr(g.plain, lang)}</p>
                    {e ? (
                      <Link className="topic-ref" href={href(lang, e.path)}>
                        {t("Lihat:", "See:")} {tr(e.topic.title, lang)} <span className="topic-ref-num">({numberOf(e)})</span>
                      </Link>
                    ) : null}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
      </section>
    </main>
  );
}
