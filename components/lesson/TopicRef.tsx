import Link from "next/link";
import { find, href, numberOf } from "@/lib/curriculum";
import { tr, type Lang } from "@/lib/i18n";

/** A link to another topic, showing its title and number: "Kasus tepi (10.2)". */
export function TopicRef({ id, lang }: { id: string; lang: Lang }) {
  const entry = find(id);
  if (!entry) throw new Error(`TopicRef: unknown topic ${id}`);
  return (
    <Link className="topic-ref" href={href(lang, entry.path)}>
      {tr(entry.topic.title, lang)} <span className="topic-ref-num">({numberOf(entry)})</span>
    </Link>
  );
}
