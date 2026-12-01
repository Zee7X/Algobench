import type { Metadata } from "next";
import { TrackIndex } from "@/components/TrackIndex";

export const metadata: Metadata = { title: "Studi Kasus Backend" };

export default function Page() {
  return <TrackIndex id="backend" />;
}
