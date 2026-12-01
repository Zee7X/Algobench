import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ALL } from "@/lib/curriculum";
import { TopicPage } from "@/components/TopicPage";

type Params = { kasus: string };

const entryOf = ({ kasus }: Params) => ALL.find((e) => e.track.id === "frontend" && e.topic.slug === kasus);

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return ALL.filter((e) => e.track.id === "frontend").map((e) => ({ kasus: e.topic.slug }));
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
