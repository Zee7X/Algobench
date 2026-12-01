import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ALL } from "@/lib/curriculum";
import { TopicPage } from "@/components/TopicPage";

type Params = { modul: string; topik: string };

const entryOf = ({ modul, topik }: Params) => ALL.find((e) => e.track.id === "dsa" && e.module.slug === modul && e.topic.slug === topik);

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return ALL.filter((e) => e.track.id === "dsa").map((e) => ({ modul: e.module.slug, topik: e.topic.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const entry = entryOf(await params);
  return { title: entry?.topic.title };
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const entry = entryOf(await params);
  if (!entry) notFound();
  return <TopicPage entry={entry} />;
}
