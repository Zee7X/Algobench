"use client";

import Link from "next/link";
import { find, href } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";
import { tr, ui, type Lang } from "@/lib/i18n";

export function ContinueLink({ lang }: { lang: Lang }) {
  const { progress } = useProgress();
  const last = progress.last ? find(progress.last) : undefined;
  if (!last) return null;
  return (
    <p className="continue mono">
      {ui(lang).continue}: <Link href={href(lang, last.path)}>{tr(last.topic.title, lang)}</Link>
    </p>
  );
}
