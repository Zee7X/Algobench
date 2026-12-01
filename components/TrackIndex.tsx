import type { TrackId } from "@/lib/curriculum";
import { trackOf } from "@/lib/curriculum";
import { TopicList } from "@/components/TopicList";
import { READY } from "@/content";
import { tr, type Lang } from "@/lib/i18n";

export function TrackIndex({ id, lang }: { id: TrackId; lang: Lang }) {
  const track = trackOf(id);
  return (
    <main>
      <section className="band band-blue page-head">
        <div className="wrap">
          <span className="tag">{id.toUpperCase()}</span>
          <h1 className="display-xl">{tr(track.title, lang)}</h1>
          <p className="lead">{tr(track.summary, lang)}</p>
        </div>
      </section>
      <section className="band band-paper">
        <div className="wrap">
          <TopicList track={track} ready={READY} lang={lang} />
        </div>
      </section>
    </main>
  );
}
