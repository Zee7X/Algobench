import type { TrackId } from "@/lib/curriculum";
import { trackOf } from "@/lib/curriculum";
import { TopicList } from "@/components/TopicList";

export function TrackIndex({ id }: { id: TrackId }) {
  const track = trackOf(id);
  return (
    <>
      <h1>{track.title}</h1>
      <p className="lead">{track.summary}</p>
      <TopicList track={track} />
    </>
  );
}
