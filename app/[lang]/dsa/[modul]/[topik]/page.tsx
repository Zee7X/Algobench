import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ALL } from "@/lib/curriculum";
import { TopicPage } from "@/components/TopicPage";
import { LANGS, isLang, tr, type Lang } from "@/lib/i18n";

type Params = { lang: string; modul: string; topik: string };

const entryOf = ({ modul, topik }: Params) => ALL.find((e) => e.track.id === "dsa" && e.module.slug === modul && e.topic.slug === topik);
const langOf = (p: Params): Lang => (isLang(p.lang) ? p.lang : "id");

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return LANGS.flatMap((lang) => ALL.filter((e) => e.track.id === "dsa").map((e) => ({ lang, modul: e.module.slug, topik: e.topic.slug })));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const p = await params;
  const entry = entryOf(p);
  return { title: entry ? tr(entry.topic.title, langOf(p)) : undefined };
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const p = await params;
  const entry = entryOf(p);
  if (!entry) notFound();
  return <TopicPage entry={entry} lang={langOf(p)} />;
}
