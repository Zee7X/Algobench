"use client";

import * as React from "react";
import { StepPlayer } from "@/components/board/StepPlayer";
import { edgeFrames, floatFrames, invariantFrames, reviewFrames } from "./frames";
import type { Lang } from "@/lib/i18n";
import { objects } from "@/components/board/as";

// The real object each figure draws its blocks as.
const AS_INVARIANT = objects([[/^c\d/, "locker"], [/^best$/, "card"]]);
const AS_EDGECASE = objects([[/^c\d/, "card"]]);
const AS_FLOAT = objects([[/^r\d/, "card"]]);
const AS_REVIEW = objects([[/^c\d/, "locker"]]);

const pick = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);

export function InvariantFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const options: Array<[string, number[], "first" | "zero"]> = [
    [t("best = a[0]", "best = a[0]"), [-3, -7, -1, -5], "first"],
    [t("best = 0 (bug)", "best = 0 (bug)"), [-3, -7, -1, -5], "zero"],
  ];
  const [o, setO] = React.useState(0);
  const frames = React.useMemo(() => invariantFrames(options[o][1], options[o][2], lang), [o, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 10.1"
      title={t("Janji yang dicek di setiap putaran", "A promise checked on every pass")}
      label={t("Sebaris angka negatif dan satu balok best di kanan. Angka yang sudah dilihat ditandai; kalau janji rusak, mereka dan best berubah warna.", "A row of negative numbers and one best block on the right. Numbers already seen are marked; if the promise breaks, they and best change colour.")}
      caption={t("Invariant adalah kalimat yang benar sebelum loop, tetap benar setelah setiap putaran, dan di akhir memberi jawabannya.", "An invariant is a statement that is true before the loop, stays true after every pass, and at the end gives you the answer.")}
      frames={frames}
      as={AS_INVARIANT}
    >
      {options.map(([name], i) => (
        <button key={i} type="button" className="button" aria-pressed={i === o} onClick={() => setO(i)}>
          {name}
        </button>
      ))}
    </StepPlayer>
  );
}

export function EdgeCaseFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [v, setV] = React.useState<"naive" | "safe">("naive");
  const frames = React.useMemo(() => edgeFrames(v, lang), [v, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 10.2"
      title={t("average() melawan input yang aneh", "average() against awkward inputs")}
      label={t("Lima balok, masing-masing satu input untuk fungsi average. Di bawahnya tertulis lulus atau gagal setelah diuji.", "Five blocks, each one input for the average function. Underneath, pass or fail once tested.")}
      caption={t("Contoh di soal hampir selalu kasus yang mudah. Bug tinggal di tepi: kosong, satu elemen, negatif, dan sangat besar.", "The example in a task is almost always the easy case. Bugs live at the edges: empty, one element, negative, and very large.")}
      frames={frames}
      as={AS_EDGECASE}
    >
      <button type="button" className="button" aria-pressed={v === "naive"} onClick={() => setV("naive")}>
        {t("versi pertama", "first version")}
      </button>
      <button type="button" className="button" aria-pressed={v === "safe"} onClick={() => setV("safe")}>
        {t("versi diperbaiki", "fixed version")}
      </button>
    </StepPlayer>
  );
}

export function FloatFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"float" | "cents">("float");
  const frames = React.useMemo(() => floatFrames(mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 10.3"
      title={t("0.1 ditambah sepuluh kali", "0.1 added ten times")}
      label={t("Kolom balok, satu per penambahan, berisi total berjalan persis seperti yang disimpan komputer.", "A column of blocks, one per addition, each holding the running total exactly as the computer stores it.")}
      caption={t("Komputer menyimpan angka desimal dalam biner, dan sebagian besar pecahan desimal tidak punya bentuk biner yang tepat.", "Computers store decimals in binary, and most decimal fractions have no exact binary form.")}
      frames={frames}
      as={AS_FLOAT}
      camera={{ height: 420 }}
    >
      <button type="button" className="button" aria-pressed={mode === "float"} onClick={() => setMode("float")}>
        {t("angka desimal", "decimals")}
      </button>
      <button type="button" className="button" aria-pressed={mode === "cents"} onClick={() => setMode("cents")}>
        {t("bilangan bulat (sen)", "whole cents")}
      </button>
    </StepPlayer>
  );
}

export function ReviewFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [fixed, setFixed] = React.useState(false);
  const frames = React.useMemo(() => reviewFrames([1, 3, 5, 7, 9, 11, 13], 13, fixed, lang), [fixed, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 10.4"
      title={t("Binary search buatan AI", "A binary search written by AI")}
      label={t("Tujuh angka urut dengan penunjuk lo, mid, dan hi. Angka di luar rentang pencarian diredupkan.", "Seven sorted numbers with lo, mid and hi pointers. Numbers outside the search range are dimmed.")}
      caption={t("Kode ini lulus sebagian besar tes. Ia hanya gagal saat target ada di posisi yang membuat lo dan hi bertemu tepat di atasnya.", "This code passes most tests. It only fails when the target sits where lo and hi meet right on top of it.")}
      frames={frames}
      as={AS_REVIEW}
    >
      <button type="button" className="button" aria-pressed={!fixed} onClick={() => setFixed(false)}>
        while (lo &lt; hi)
      </button>
      <button type="button" className="button" aria-pressed={fixed} onClick={() => setFixed(true)}>
        while (lo &lt;= hi)
      </button>
    </StepPlayer>
  );
}
