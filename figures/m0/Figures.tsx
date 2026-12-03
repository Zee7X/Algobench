"use client";

import * as React from "react";
import { StepPlayer } from "@/components/board/StepPlayer";
import { dedupeFrames, findMaxFrames, linearSearchFrames, reverseFrames } from "./frames";
import type { Lang } from "@/lib/i18n";
import { objects } from "@/components/board/as";

// The real object each figure draws its blocks as.
const AS_FINDMAX = objects([[/^c\d/, "locker"]]);
const AS_CASES = objects([[/^c\d/, "locker"]]);
const AS_MEMORY = objects([[/^c\d/, "locker"], [/^tmp$/, "card"]]);
const AS_HIDDENCOST = objects([[/^a\d/, "locker"], [/^s\d/, "drawer"]]);

const pick = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);

export function FindMaxFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const sets = [
    [4, 9, 2, 7, 5, 1, 8, 3],
    [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8],
    [7, 2, 6],
  ];
  const [s, setS] = React.useState(0);
  const frames = React.useMemo(() => findMaxFrames(sets[s], lang), [s, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 0.1"
      title={t("Mencari angka terbesar", "Finding the largest number")}
      label={t("Sebaris balok bernomor. Penunjuk max menandai angka terbesar sejauh ini; penunjuk i menandai angka yang sedang dibandingkan.", "A row of numbered blocks. The max flag marks the largest number so far; the i flag marks the number being compared.")}
      caption={t("Setiap angka dibandingkan sekali dengan yang terbesar sejauh ini. Jumlah langkah tumbuh sejalan dengan panjang daftar.", "Every number is compared once with the largest so far. The number of steps grows with the length of the list.")}
      keys={[
        { mark: "lit", label: t("Penunjuk", "Pointer") },
        { mark: "raised", label: t("Angka yang belum diperiksa", "Numbers not checked yet") },
      ]}
      frames={frames}
      as={AS_FINDMAX}
    >
      <span className="muted">{t("daftar:", "list:")}</span>
      {sets.map((set, i) => (
        <button key={i} type="button" className="button" aria-pressed={i === s} onClick={() => setS(i)}>
          {set.length} {t("angka", "numbers")}
        </button>
      ))}
    </StepPlayer>
  );
}

export function CasesFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const values = [12, 31, 7, 25, 40, 18, 9, 33];
  const options: Array<[string, number]> = [
    [t("terbaik: di depan", "best: at the front"), 12],
    [t("di tengah", "in the middle"), 40],
    [t("terburuk: di belakang", "worst: at the back"), 33],
    [t("terburuk: tidak ada", "worst: missing"), 50],
  ];
  const [target, setTarget] = React.useState(40);
  const frames = React.useMemo(() => linearSearchFrames(values, target, lang), [target, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 0.3"
      title={t("Kasus terbaik, rata-rata, terburuk", "Best, average and worst case")}
      label={t("Sebaris delapan angka yang diperiksa dari kiri ke kanan sampai target ketemu.", "A row of eight numbers checked left to right until the target is found.")}
      caption={t("Algoritmanya sama, tapi jumlah langkahnya bergantung pada posisi target: 1 langkah kalau di depan, 8 kalau di belakang atau tidak ada.", "The algorithm is the same, but the number of steps depends on where the target is: 1 step at the front, 8 at the back or when it's missing.")}
      frames={frames}
      as={AS_CASES}
    >
      <span className="muted">{t("cari:", "find:")}</span>
      {options.map(([name, v]) => (
        <button key={name} type="button" className="button" aria-pressed={v === target} onClick={() => setTarget(v)}>
          {v} · {name}
        </button>
      ))}
    </StepPlayer>
  );
}

export function MemoryFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"copy" | "inplace">("copy");
  const frames = React.useMemo(() => reverseFrames([1, 2, 3, 4, 5, 6, 7], mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 0.4"
      title={t("Membalik daftar: salinan vs di tempat", "Reversing a list: copy vs in place")}
      label={t("Membalik urutan tujuh balok, dengan membuat baris salinan atau dengan menukar ujung-ujungnya di tempat.", "Reversing seven blocks, either into a second copied row or by swapping the ends in place.")}
      caption={t("Kedua cara menghasilkan urutan yang sama. Cara salinan butuh tempat sebanyak datanya; cara tukar hanya butuh satu tempat sementara.", "Both ways give the same order. The copy needs as much room as the data; swapping needs just one temporary slot.")}
      frames={frames}
      as={AS_MEMORY}
    >
      <span className="muted">{t("cara:", "way:")}</span>
      <button type="button" className="button" aria-pressed={mode === "copy"} onClick={() => setMode("copy")}>
        {t("buat salinan", "make a copy")}
      </button>
      <button type="button" className="button" aria-pressed={mode === "inplace"} onClick={() => setMode("inplace")}>
        {t("tukar di tempat", "swap in place")}
      </button>
    </StepPlayer>
  );
}

export function HiddenCostFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"list" | "set">("list");
  const frames = React.useMemo(() => dedupeFrames(["a", "b", "c", "a", "d", "b", "e", "f"], mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 0.5"
      title={t("Biaya tersembunyi di dalam includes", "The cost hidden inside includes")}
      label={t("Menghapus duplikat dari delapan huruf. Baris atas adalah input, baris bawah adalah hasil; balok yang menyala adalah yang diperiksa pada langkah ini.", "Removing duplicates from eight letters. The top row is the input, the bottom row the result; lit blocks are the ones checked in this step.")}
      caption={t("Satu baris kode, includes, diam-diam memeriksa seluruh hasil setiap kali dipanggil. Set memeriksa dalam satu langkah.", "One line of code, includes, quietly checks the whole result every time it runs. A Set checks in one step.")}
      frames={frames}
      as={AS_HIDDENCOST}
    >
      <span className="muted">{t("cek dengan:", "check with:")}</span>
      <button type="button" className="button" aria-pressed={mode === "list"} onClick={() => setMode("list")}>
        array.includes
      </button>
      <button type="button" className="button" aria-pressed={mode === "set"} onClick={() => setMode("set")}>
        Set.has
      </button>
    </StepPlayer>
  );
}
