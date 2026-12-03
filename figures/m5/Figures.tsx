"use client";

import * as React from "react";
import { StepPlayer } from "@/components/board/StepPlayer";
import { greedyFrames, pairSumFrames, prefixFrames, windowFrames } from "./frames";
import type { Lang } from "@/lib/i18n";
import { objects } from "@/components/board/as";

// The real object each figure draws its blocks as.
const AS_PAIRSUM = objects([[/^c\d/, "locker"]]);
const AS_WINDOW = objects([[/^c\d/, "locker"]]);
const AS_PREFIX = objects([[/^c\d/, "locker"], [/^P\d/, "card"]]);

const pick = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);

export function PairSumFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"pointers" | "brute">("pointers");
  const frames = React.useMemo(() => pairSumFrames([1, 3, 4, 6, 8, 11, 14], 14, mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 5.1"
      title={t("Dua angka yang jumlahnya 14", "Two numbers that add up to 14")}
      label={t("Sebaris angka yang sudah urut. Dua penunjuk menandai pasangan yang sedang dicek; angka yang sudah pasti bukan jawaban diredupkan.", "A row of sorted numbers. Two flags mark the pair being checked; numbers that can't be part of the answer are dimmed.")}
      caption={t("Karena daftarnya urut, setiap pengecekan memberi tahu arah mana yang harus digeser. Satu angka tersingkir setiap langkah.", "Because the list is sorted, every check tells you which way to move. One number is ruled out at every step.")}
      keys={[{ mark: "lit", label: t("Penunjuk", "Pointer") }]}
      frames={frames}
      as={AS_PAIRSUM}
    >
      <button type="button" className="button" aria-pressed={mode === "pointers"} onClick={() => setMode("pointers")}>
        two pointers
      </button>
      <button type="button" className="button" aria-pressed={mode === "brute"} onClick={() => setMode("brute")}>
        {t("semua pasangan", "every pair")}
      </button>
    </StepPlayer>
  );
}

export function WindowFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"slide" | "recount">("slide");
  const frames = React.useMemo(() => windowFrames([2, 1, 5, 1, 3, 2, 9, 1, 4], 4, mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 5.2"
      title={t("Jumlah 4 angka berurutan yang terbesar", "The largest sum of 4 numbers in a row")}
      label={t("Sebaris angka dengan jendela selebar 4 yang bergeser ke kanan. Angka yang baru masuk menyala; angka yang baru keluar diredupkan.", "A row of numbers with a window 4 wide sliding to the right. The number coming in lights up; the number leaving is dimmed.")}
      caption={t("Jendela yang bergeser hanya berubah di dua ujungnya. Daripada menjumlah ulang semuanya, cukup tambah yang masuk dan kurangi yang keluar.", "A sliding window only changes at its two ends. Instead of adding everything up again, add what comes in and subtract what goes out.")}
      frames={frames}
      as={AS_WINDOW}
    >
      <button type="button" className="button" aria-pressed={mode === "slide"} onClick={() => setMode("slide")}>
        sliding window
      </button>
      <button type="button" className="button" aria-pressed={mode === "recount"} onClick={() => setMode("recount")}>
        {t("jumlah ulang", "recount")}
      </button>
    </StepPlayer>
  );
}

export function PrefixFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const frames = React.useMemo(
    () =>
      prefixFrames(
        [3, 1, 4, 1, 5, 9, 2],
        [
          [2, 5],
          [0, 6],
          [4, 4],
        ],
        lang,
      ),
    [lang],
  );
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 5.3"
      title={t("Prefix sum: jumlah rentang dalam satu langkah", "Prefix sums: a range sum in one step")}
      label={t("Baris belakang berisi angka. Baris depan, P, berisi total berjalan: P[i] adalah jumlah i angka pertama.", "The back row holds the numbers. The front row, P, holds running totals: P[i] is the sum of the first i numbers.")}
      caption={t("Bangun P sekali dengan satu kali lewat. Setelah itu, jumlah rentang mana pun adalah selisih dua isi P.", "Build P once, in one pass. After that, the sum of any range is the difference of two entries in P.")}
      frames={frames}
      as={AS_PREFIX}
      camera={{ height: 380 }}
    />
  );
}

export function GreedyFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const sets: Array<[string, number[], number]> = [
    [t("rupiah: 1.800", "rupiah: 1,800"), [100, 200, 500, 1000], 1800],
    [t("koin 1, 3, 4: kembalian 6", "coins 1, 3, 4: change 6"), [1, 3, 4], 6],
  ];
  const [s, setS] = React.useState(0);
  const frames = React.useMemo(() => greedyFrames(sets[s][1], sets[s][2], lang), [s, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 5.4"
      title={t("Kembalian dengan koin terbesar dulu", "Making change, biggest coin first")}
      label={t("Baris belakang berisi jenis koin yang tersedia. Baris depan berisi koin yang sudah diambil.", "The back row holds the coin types available. The front row holds the coins taken so far.")}
      caption={t("Greedy mengambil pilihan yang paling bagus saat ini dan tidak pernah menengok ke belakang. Kadang itu sudah optimal, kadang tidak.", "Greedy takes the best-looking choice right now and never looks back. Sometimes that is optimal, sometimes not.")}
      frames={frames}
      camera={{ height: 380 }}
    >
      {sets.map(([name], i) => (
        <button key={i} type="button" className="button" aria-pressed={i === s} onClick={() => setS(i)}>
          {name}
        </button>
      ))}
    </StepPlayer>
  );
}
