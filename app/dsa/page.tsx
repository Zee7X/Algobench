import type { Metadata } from "next";
import { TrackIndex } from "@/components/TrackIndex";

export const metadata: Metadata = { title: "Struktur Data & Algoritma" };

export default function Page() {
  return <TrackIndex id="dsa" />;
}
