import type { Metadata } from "next";
import { TrackIndex } from "@/components/TrackIndex";
import { trackOf } from "@/lib/curriculum";
import { isLang, tr, type Lang } from "@/lib/i18n";

type Params = { lang: string };
const langOf = (p: Params): Lang => (isLang(p.lang) ? p.lang : "id");

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  return { title: tr(trackOf("frontend").title, langOf(await params)) };
}

export default async function Page({ params }: { params: Promise<Params> }) {
  return <TrackIndex id="frontend" lang={langOf(await params)} />;
}
