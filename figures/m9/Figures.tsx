"use client";

import * as React from "react";
import { StepPlayer } from "@/components/board/StepPlayer";
import { coinFrames, gridFrames, lcsFrames, memoFrames } from "./frames";
import type { Lang } from "@/lib/i18n";
import { objects } from "@/components/board/as";

// The real object each figure draws its blocks as.
const AS_MEMO = objects([[/^m\d/, "card"]]);
const AS_CLASSICDP = objects([[/^c\d/, "locker"]]);

const pick = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);

export function MemoFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [memo, setMemo] = React.useState(false);
  const frames = React.useMemo(() => memoFrames(5, memo, lang), [memo, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 9.1"
      title={t("Pohon panggilan fib(5)", "The call tree of fib(5)")}
      label={t("Setiap balok adalah satu panggilan fungsi fib; f3 berarti fib(3). Tree tumbuh satu panggilan per langkah. Dengan memo, baris di depan mencatat jawaban yang sudah diketahui.", "Each block is one call to fib; f3 means fib(3). The tree grows by one call per step. With a memo, the row in front records answers already known.")}
      caption={t("Tanpa memo, f3 dihitung dua kali dan f2 tiga kali. Dengan memo, setiap nilai dihitung sekali dan sisanya diambil dari catatan.", "Without a memo, f3 is worked out twice and f2 three times. With a memo, every value is worked out once and the rest is read from the notes.")}
      frames={frames}
      as={AS_MEMO}
      camera={{ height: 420 }}
    >
      <button type="button" className="button" aria-pressed={!memo} onClick={() => setMemo(false)}>
        {t("tanpa memo", "no memo")}
      </button>
      <button type="button" className="button" aria-pressed={memo} onClick={() => setMemo(true)}>
        {t("dengan memo", "with a memo")}
      </button>
    </StepPlayer>
  );
}

export function GridFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [size, setSize] = React.useState<[number, number]>([3, 4]);
  const frames = React.useMemo(() => gridFrames(size[0], size[1], lang), [size, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 9.2"
      title={t("Menghitung rute di grid", "Counting routes across a grid")}
      label={t("Grid kotak yang diisi satu per satu, baris demi baris. Setiap kotak berisi jumlah rute dari pojok kiri atas ke kotak itu; makin banyak rute, makin tinggi baloknya.", "A grid of cells filled one by one, row by row. Each cell holds the number of routes from the top-left corner to that cell; more routes means a taller block.")}
      caption={t("Setiap kotak hanya butuh dua kotak yang sudah terisi: di atas dan di kiri. Isi dalam urutan yang benar, dan jawabannya tinggal dibaca di pojok terakhir.", "Every cell only needs two cells that are already filled: above and to the left. Fill them in the right order, and the answer is waiting in the last corner.")}
      frames={frames}
      camera={{ height: 400 }}
    >
      {([[3, 4], [4, 5]] as Array<[number, number]>).map(([r, c]) => (
        <button key={`${r}x${c}`} type="button" className="button" aria-pressed={size[0] === r && size[1] === c} onClick={() => setSize([r, c])}>
          {r} × {c}
        </button>
      ))}
    </StepPlayer>
  );
}

export function ClassicDpFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"coins" | "lcs">("coins");
  const frames = React.useMemo(() => (mode === "coins" ? coinFrames([1, 3, 4], 6, lang) : lcsFrames("CAKE", "COKE", lang)), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 9.3"
      title={mode === "coins" ? t("Koin paling sedikit untuk 6", "The fewest coins for 6") : t("Huruf bersama terpanjang: CAKE dan COKE", "Longest common subsequence: CAKE and COKE")}
      label={mode === "coins" ? t("Sebaris kotak untuk jumlah 0 sampai 6. Setiap kotak berisi jumlah koin paling sedikit untuk jumlah itu; kotak yang dilihat untuk mengisinya ikut menyala.", "A row of cells for amounts 0 to 6. Each cell holds the fewest coins for that amount; the cells looked at to fill it light up too.") : t("Tabel dengan CAKE di sisi kiri dan COKE di atas. Setiap kotak berisi panjang huruf bersama terpanjang untuk awalan kedua kata; tinggi balok mengikuti angkanya.", "A table with CAKE down the side and COKE along the top. Each cell holds the longest common subsequence for the two prefixes; block height follows the number.")}
      caption={t("Masalah besar dijawab dari jawaban masalah yang lebih kecil, yang sudah tercatat di tabel.", "The big problem is answered from the answers to smaller problems, already recorded in the table.")}
      frames={frames}
      as={AS_CLASSICDP}
      camera={{ height: 400 }}
    >
      <button type="button" className="button" aria-pressed={mode === "coins"} onClick={() => setMode("coins")}>
        coin change
      </button>
      <button type="button" className="button" aria-pressed={mode === "lcs"} onClick={() => setMode("lcs")}>
        LCS
      </button>
    </StepPlayer>
  );
}
