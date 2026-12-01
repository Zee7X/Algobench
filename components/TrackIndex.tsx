import type { TrackId } from "@/lib/curriculum";
import { trackOf } from "@/lib/curriculum";
import { TopicList } from "@/components/TopicList";
import { READY } from "@/content";

export function TrackIndex({ id }: { id: TrackId }) {
  const track = trackOf(id);
  return (
    <>
      <h1>{track.title}</h1>
      <p className="lead">{track.summary}</p>
      <TopicList track={track} ready={READY} />
    </>
  );
}
