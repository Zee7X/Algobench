"use client";

import * as React from "react";
import { StepPlayer } from "@/components/board/StepPlayer";
import { answerSearchFrames, mergeSortFrames, quickSortFrames, simpleSortFrames, stabilityFrames, type Person, type SimpleSort } from "./frames";
import type { Lang } from "@/lib/i18n";
import { objects } from "@/components/board/as";

// The real object each figure draws its blocks as.
const AS_ANSWERSEARCH = objects([[/^c\d/, "locker"]]);
const AS_SIMPLESORT = objects([[/^c\d/, "book"]]);
const AS_QUICKSORT = objects([[/^c\d/, "book"]]);
const AS_STABILITY = objects([[/^c\d/, "card"]]);

const pick = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);

export const WEIGHTS = [3, 2, 2, 4, 1, 4];

export function AnswerSearchFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"binary" | "linear">("binary");
  const frames = React.useMemo(() => answerSearchFrames(WEIGHTS, 3, mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 4.2"
      title={t("Kapasitas truk terkecil", "The smallest truck capacity")}
      label={t("Sebaris balok berisi kapasitas truk yang mungkin, dari 4 sampai 16. Kapasitas yang dicoba menampilkan jumlah hari yang dibutuhkan di bawahnya.", "A row of blocks holding possible truck capacities, from 4 to 16. The capacity being tried shows the days it needs underneath.")}
      caption={t("Kalau kapasitas X cukup, semua yang lebih besar juga cukup. Karena jawabannya berurutan seperti itu, kita bisa membuang separuh pilihan setiap kali mencoba.", "If capacity X works, every bigger capacity works too. Because the answers line up like that, each try can throw away half the options.")}
      keys={[
        { mark: "lit", label: t("Penunjuk", "Pointer") },
        { mark: "raised", label: t("Kapasitas yang masih mungkin", "Capacities still possible") },
      ]}
      frames={frames}
      as={AS_ANSWERSEARCH}
    >
      <button type="button" className="button" aria-pressed={mode === "binary"} onClick={() => setMode("binary")}>
        binary search
      </button>
      <button type="button" className="button" aria-pressed={mode === "linear"} onClick={() => setMode("linear")}>
        {t("coba satu per satu", "one by one")}
      </button>
    </StepPlayer>
  );
}

export function SimpleSortFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const sets: Array<[string, number[]]> = [
    [t("acak", "shuffled"), [5, 2, 8, 1, 9, 3]],
    [t("hampir urut", "nearly sorted"), [1, 2, 3, 5, 4, 6]],
    [t("terbalik", "reversed"), [9, 8, 5, 3, 2, 1]],
  ];
  const [kind, setKind] = React.useState<SimpleSort>("bubble");
  const [s, setS] = React.useState(0);
  const frames = React.useMemo(() => simpleSortFrames(sets[s][1], kind, lang), [kind, s, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 4.3"
      title={t("Tiga cara sorting sederhana", "Three simple ways to sort")}
      label={t("Sebaris balok setinggi nilainya. Balok yang sedang dibandingkan atau ditukar menyala; yang sudah di tempat akhirnya ditandai selesai.", "A row of blocks as tall as their values. The blocks being compared or swapped light up; the ones in their final place are marked done.")}
      caption={t("Ketiganya membandingkan angka berpasangan dan butuh sekitar n² langkah di kasus terburuk. Coba data hampir urut: insertion sort jauh lebih cepat.", "All three compare numbers in pairs and need about n² steps in the worst case. Try the nearly sorted data: insertion sort is much faster there.")}
      frames={frames}
      as={AS_SIMPLESORT}
    >
      {(["bubble", "selection", "insertion"] as const).map((k) => (
        <button key={k} type="button" className="button" aria-pressed={k === kind} onClick={() => setKind(k)}>
          {k}
        </button>
      ))}
      <span className="muted">{t("data:", "data:")}</span>
      {sets.map(([name], i) => (
        <button key={i} type="button" className="button" aria-pressed={i === s} onClick={() => setS(i)}>
          {name}
        </button>
      ))}
    </StepPlayer>
  );
}

export function MergeSortFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const frames = React.useMemo(() => mergeSortFrames([72, 45, 90, 18, 63, 27, 54, 36], lang), [lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 4.4"
      title={t("Mengurutkan kertas ujian", "Sorting exam papers")}
      label={t("Kertas-kertas ujian di atas meja; angka yang dilingkari adalah nilainya. Celah memisahkan tumpukan. Di depan ada baki tempat kertas yang sudah urut dikumpulkan.", "Exam papers on a desk; the circled number is the score. Gaps separate the piles. In front is a tray where the sorted papers are collected.")}
      legend={[
        { state: "compare", label: t("dua kertas yang sedang dibandingkan", "the two papers being compared") },
        { state: "active", label: t("yang lebih kecil, dipindah sekarang", "the lower one, moving now") },
        { state: "done", label: t("sudah urut", "in order") },
      ]}
      caption={t("Menggabungkan dua tumpukan yang sudah urut itu mudah. Merge sort memakai trik itu berulang kali.", "Merging two sorted piles is easy. Merge sort uses that trick over and over.")}
      frames={frames}
      camera={{ height: 420, text: 1.25, azimuth: 70, elevation: 46 }}
    />
  );
}

export function QuickSortFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const sets: Array<[string, number[]]> = [
    [t("acak", "shuffled"), [5, 8, 2, 9, 1, 6, 3, 7]],
    [t("sudah urut", "already sorted"), [1, 2, 3, 5, 6, 7, 8, 9]],
  ];
  const [s, setS] = React.useState(0);
  const frames = React.useMemo(() => quickSortFrames(sets[s][1], lang), [s, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 4.5"
      title={t("Quick sort: partisi di sekitar pivot", "Quick sort: partition around a pivot")}
      label={t("Sebaris balok setinggi nilainya. Pivot ditandai; balok yang lebih kecil dari pivot menyala dan berkumpul di kiri.", "A row of blocks as tall as their values. The pivot is marked; blocks smaller than the pivot light up and gather on the left.")}
      caption={t("Setiap partisi menaruh satu pivot di tempat akhirnya. Kalau pivot membagi rata, cepat; kalau pivot selalu yang terbesar, lambat.", "Every partition puts one pivot in its final place. An even split is fast; a pivot that is always the largest is slow.")}
      frames={frames}
      as={AS_QUICKSORT}
    >
      <span className="muted">{t("data:", "data:")}</span>
      {sets.map(([name], i) => (
        <button key={i} type="button" className="button" aria-pressed={i === s} onClick={() => setS(i)}>
          {name}
        </button>
      ))}
    </StepPlayer>
  );
}

const PEOPLE: Person[] = [
  { name: "Ana", score: 3 },
  { name: "Budi", score: 1 },
  { name: "Cici", score: 2 },
  { name: "Dedi", score: 3 },
  { name: "Eko", score: 1 },
];

export function StabilityFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [kind, setKind] = React.useState<"stable" | "unstable">("stable");
  const frames = React.useMemo(() => stabilityFrames(PEOPLE, kind, lang), [kind, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 4.6"
      title={t("Skor sama, urutan nama tetap?", "Equal scores: is name order kept?")}
      label={t("Lima balok, masing-masing berisi skor dan nama. Di bawah tiap balok tertulis posisi awalnya.", "Five blocks, each holding a score and a name. Under each block is its original position.")}
      caption={t("Sort yang stabil tidak pernah menukar dua data yang dianggap sama. Itu penting saat Anda mengurutkan bertahap: misalnya menurut nama dulu, lalu menurut skor.", "A stable sort never swaps two items it considers equal. That matters when you sort in stages: by name first, then by score.")}
      frames={frames}
      as={AS_STABILITY}
    >
      <button type="button" className="button" aria-pressed={kind === "stable"} onClick={() => setKind("stable")}>
        {t("stabil (insertion)", "stable (insertion)")}
      </button>
      <button type="button" className="button" aria-pressed={kind === "unstable"} onClick={() => setKind("unstable")}>
        {t("tidak stabil (selection)", "unstable (selection)")}
      </button>
    </StepPlayer>
  );
}
