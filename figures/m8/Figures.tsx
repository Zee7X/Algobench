"use client";

import * as React from "react";
import { StepPlayer } from "@/components/board/StepPlayer";
import { bfsFrames, dfsFrames, dijkstraFrames, representFrames, topoFrames, unionFindFrames } from "./frames";
import type { Lang } from "@/lib/i18n";
import { objects } from "@/components/board/as";

// The real object each figure draws its blocks as.
const AS_REPRESENT = objects([[/^g/, "house"], [/^s/, "card"]]);
const AS_BFS = objects([[/^g/, "house"], [/^s/, "card"]]);
const AS_DFS = objects([[/^g/, "house"], [/^s/, "card"]]);
const AS_DIJKSTRA = objects([[/^g/, "house"], [/^s/, "card"]]);
const AS_TOPO = objects([[/^g/, "crate"], [/^s/, "card"]]);
const AS_UNIONFIND = objects([[/^u/, "post"]]);

const pick = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);
const cam = { height: 400 };

function Toggle<T extends string>({ value, set, options }: { value: T; set: (v: T) => void; options: Array<[T, string]> }) {
  return (
    <>
      {options.map(([v, name]) => (
        <button key={v} type="button" className="button" aria-pressed={v === value} onClick={() => set(v)}>
          {name}
        </button>
      ))}
    </>
  );
}

const mapLabel = (t: ReturnType<typeof pick>) => t("Peta kecil: enam tempat (A sampai F) dihubungkan delapan jalan.", "A small map: six places (A to F) joined by eight roads.");

export function RepresentFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"list" | "matrix">("list");
  const frames = React.useMemo(() => representFrames(mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 8.1"
      title={t("Menyimpan graph di memori", "Storing a graph in memory")}
      label={`${mapLabel(t)} ${t("Di depan, cara tempat yang menyala disimpan: daftar tetangga, atau satu baris tabel.", "In front, how the lit place is stored: a list of neighbours, or one row of a table.")}`}
      caption={t("Daftar tetangga hanya menyimpan jalan yang ada. Tabel menyimpan setiap pasangan, ada jalan atau tidak.", "An adjacency list stores only the roads that exist. A matrix stores every pair, road or not.")}
      frames={frames}
      as={AS_REPRESENT}
      camera={cam}
    >
      <Toggle value={mode} set={setMode} options={[["list", "adjacency list"], ["matrix", "adjacency matrix"]]} />
    </StepPlayer>
  );
}

export function BfsFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const frames = React.useMemo(() => bfsFrames(lang), [lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 8.2"
      title={t("BFS dari A", "BFS from A")}
      label={`${mapLabel(t)} ${t("Di depan, antrean tempat yang menunggu diproses.", "In front, the queue of places waiting to be processed.")}`}
      caption={t("BFS menyebar seperti riak air: semua tempat berjarak 1 dulu, lalu semua yang berjarak 2, dan seterusnya.", "BFS spreads like ripples on water: everything 1 road away first, then everything 2 away, and so on.")}
      frames={frames}
      as={AS_BFS}
      camera={cam}
    />
  );
}

export function DfsFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const frames = React.useMemo(() => dfsFrames(lang), [lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 8.3"
      title={t("DFS dari A", "DFS from A")}
      label={`${mapLabel(t)} ${t("Di depan, stack berisi jalur yang sedang ditempuh. Nomor di bawah tempat adalah urutan kunjungannya.", "In front, the stack holding the path being followed. The number under each place is its visit order.")}`}
      caption={t("DFS mengikuti satu jalur sampai buntu, lalu mundur ke percabangan terakhir yang belum dicoba.", "DFS follows one path to a dead end, then backs up to the last fork it hasn't tried.")}
      frames={frames}
      as={AS_DFS}
      camera={cam}
    />
  );
}

export function DijkstraFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"dijkstra" | "hops">("dijkstra");
  const frames = React.useMemo(() => dijkstraFrames(mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 8.4"
      title={t("Rute terpendek dari A ke F", "The shortest route from A to F")}
      label={`${mapLabel(t)} ${t("Angka di jalan adalah panjangnya; angka di bawah tempat adalah jarak terpendek yang diketahui dari A. Di depan, antrean prioritas, yang terdekat di depan.", "Numbers on roads are their lengths; numbers under places are the shortest known distance from A. In front, the priority queue, nearest first.")}`}
      caption={t("Dijkstra selalu memproses tempat terdekat yang belum selesai. Itu sebabnya ia butuh heap.", "Dijkstra always processes the nearest place not yet settled. That's why it needs a heap.")}
      frames={frames}
      as={AS_DIJKSTRA}
      camera={cam}
    >
      <Toggle value={mode} set={setMode} options={[["dijkstra", "Dijkstra"], ["hops", t("jalan paling sedikit (BFS)", "fewest roads (BFS)")]]} />
    </StepPlayer>
  );
}

export function TopoFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [cycle, setCycle] = React.useState<"ok" | "cycle">("ok");
  const frames = React.useMemo(() => topoFrames(cycle === "cycle", lang), [cycle, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 8.5"
      title={t("Urutan menjalankan tugas pipeline", "The order to run pipeline tasks")}
      label={t("Enam tugas CI dengan panah ketergantungan: panah dari X ke Y berarti Y butuh X selesai dulu. Di depan, urutan tugas yang sudah dijalankan.", "Six CI tasks with dependency arrows: an arrow from X to Y means Y needs X done first. In front, the order tasks have run in.")}
      caption={t("Jalankan apa pun yang tidak menunggu siapa-siapa, lalu coret panahnya. Ulangi. Kalau macet sebelum selesai, ada siklus.", "Run anything that waits on nobody, then cross off its arrows. Repeat. If you get stuck before the end, there's a cycle.")}
      frames={frames}
      as={AS_TOPO}
      camera={cam}
    >
      <Toggle value={cycle} set={setCycle} options={[["ok", t("tanpa siklus", "no cycle")], ["cycle", t("dengan siklus", "with a cycle")]]} />
    </StepPlayer>
  );
}

export function UnionFindFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"size" | "naive">("size");
  const frames = React.useMemo(() => unionFindFrames(mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 8.6"
      title={t("Menggabungkan kelompok", "Merging groups")}
      label={t("Enam orang sebagai hutan kecil. Setiap panah menunjuk ke induk; orang di puncak tree adalah ketua kelompoknya.", "Six people as a small forest. Every arrow points at a parent; the person at the top of a tree is their group's leader.")}
      caption={t("Dua orang satu kelompok kalau ketuanya sama. Tree yang pendek membuat mencari ketua hampir seketika.", "Two people are in the same group if they share a leader. Short trees make finding the leader almost instant.")}
      frames={frames}
      as={AS_UNIONFIND}
      camera={cam}
    >
      <Toggle value={mode} set={setMode} options={[["size", t("gabung menurut ukuran", "union by size")], ["naive", t("tanpa aturan", "no rule")]]} />
    </StepPlayer>
  );
}
