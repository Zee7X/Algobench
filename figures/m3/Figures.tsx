"use client";

import * as React from "react";
import { StepPlayer } from "@/components/board/StepPlayer";
import { LIMIT, baseCaseFrames, factorialFrames, sumFrames } from "./frames";
import type { Lang } from "@/lib/i18n";
import { objects } from "@/components/board/as";

// The real object each figure draws its blocks as.
const AS_FACTORIAL = objects([[/^f\d/, "drawer"], [/^result$/, "card"]]);
const AS_BASECASE = objects([[/^f\d/, "drawer"], [/^boom$/, "drawer"]]);
const AS_SUM = objects([[/^(total|i)$/, "card"]]);

const pick = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);
const cam = { width: 560, height: 420, azimuth: 50, elevation: 24 };

export function FactorialFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [n, setN] = React.useState(4);
  const frames = React.useMemo(() => factorialFrames(n, lang), [n, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 3.1"
      title={t("Call stack saat menghitung faktorial", "The call stack while computing a factorial")}
      label={t("Tumpukan balok: setiap balok adalah satu panggilan fungsi yang sedang menunggu. Panggilan baru ditaruh di atas; saat selesai, balok paling atas diambil.", "A pile of blocks: each block is one function call that is waiting. New calls go on top; when one finishes, the top block comes off.")}
      caption={t("Setiap panggilan menunggu jawaban dari panggilan di atasnya. Jawaban mengalir turun dari kasus dasar.", "Every call waits for the answer from the call above it. Answers flow back down from the base case.")}
      frames={frames}
      as={AS_FACTORIAL}
      camera={cam}
    >
      <span className="muted">n:</span>
      {[3, 4, 5].map((v) => (
        <button key={v} type="button" className="button" aria-pressed={v === n} onClick={() => setN(v)}>
          fact({v})
        </button>
      ))}
    </StepPlayer>
  );
}

export function BaseCaseFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [base, setBase] = React.useState(true);
  const frames = React.useMemo(() => baseCaseFrames(4, base, lang), [base, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 3.2"
      title={t("Dengan dan tanpa kasus dasar", "With and without a base case")}
      label={t(`Tumpukan panggilan count. Tiang tipis di sampingnya menunjukkan batas tumpukan, ${LIMIT} panggilan.`, `A pile of count calls. The thin post beside it marks the stack limit, ${LIMIT} calls.`)}
      caption={t(`Dalam figure ini tumpukan hanya muat ${LIMIT} panggilan supaya mudah dilihat. Browser sungguhan memberi ruang sekitar sepuluh ribu panggilan, tapi tanpa kasus dasar batas itu tetap tercapai.`, `In this figure the stack only fits ${LIMIT} calls so it is easy to see. A real browser allows around ten thousand, but without a base case that limit is still reached.`)}
      frames={frames}
      as={AS_BASECASE}
      camera={cam}
    >
      <button type="button" className="button" aria-pressed={base} onClick={() => setBase(true)}>
        {t("dengan kasus dasar", "with a base case")}
      </button>
      <button type="button" className="button" aria-pressed={!base} onClick={() => setBase(false)}>
        {t("tanpa kasus dasar", "without a base case")}
      </button>
    </StepPlayer>
  );
}

export function SumFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"recursive" | "loop">("recursive");
  const frames = React.useMemo(() => sumFrames(5, mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 3.3"
      title={t("Menjumlahkan 1 sampai 5", "Adding 1 to 5")}
      label={t("Menjumlahkan 1 sampai 5 dengan rekursi (tumpukan panggilan) atau dengan loop (satu total yang terus diperbarui).", "Adding 1 to 5 with recursion (a pile of calls) or with a loop (one running total).")}
      caption={t("Hasil keduanya 15. Rekursi menumpuk satu panggilan untuk setiap angka; loop hanya butuh dua variabel.", "Both give 15. Recursion piles up one call per number; the loop needs just two variables.")}
      frames={frames}
      as={AS_SUM}
      camera={cam}
    >
      <button type="button" className="button" aria-pressed={mode === "recursive"} onClick={() => setMode("recursive")}>
        {t("rekursi", "recursion")}
      </button>
      <button type="button" className="button" aria-pressed={mode === "loop"} onClick={() => setMode("loop")}>
        loop
      </button>
    </StepPlayer>
  );
}
