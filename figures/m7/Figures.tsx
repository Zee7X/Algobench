"use client";

import * as React from "react";
import { StepPlayer } from "@/components/board/StepPlayer";
import { heapFrames, topKFrames } from "./frames";
import type { Lang } from "@/lib/i18n";
import { objects } from "@/components/board/as";

// The real object each figure draws its blocks as.
const AS_HEAP = objects([[/^a\d/, "locker"]]);
const AS_TOPK = objects([[/^s\d/, "card"]]);

const pick = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);

export function HeapFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const options: Array<[string, "push" | "pop", number]> = [
    [t("masukkan 1", "push 1"), "push", 1],
    [t("masukkan 4", "push 4"), "push", 4],
    [t("ambil terkecil", "pop smallest"), "pop", 0],
  ];
  const [o, setO] = React.useState(0);
  const frames = React.useMemo(() => heapFrames(options[o][1], options[o][2], lang), [o, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 7.1"
      title={t("Min-heap: tree yang sebenarnya array", "A min-heap: a tree that is really an array")}
      label={t("Heap yang sama digambar dua kali: sebagai tree di belakang, dan sebagai array di depan. Node yang sedang ditukar menyala di keduanya.", "The same heap drawn twice: as a tree at the back, and as an array in front. Nodes being swapped light up in both.")}
      caption={t("Heap hanya menjamin satu hal: induk tidak lebih besar dari anaknya. Itu cukup untuk selalu tahu yang terkecil, dan murah untuk dijaga.", "A heap promises just one thing: a parent is never bigger than its children. That's enough to always know the smallest, and cheap to maintain.")}
      frames={frames}
      as={AS_HEAP}
      camera={{ height: 440 }}
    >
      {options.map(([name], i) => (
        <button key={i} type="button" className="button" aria-pressed={i === o} onClick={() => setO(i)}>
          {name}
        </button>
      ))}
    </StepPlayer>
  );
}

export function TopKFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [k, setK] = React.useState(3);
  const frames = React.useMemo(() => topKFrames([5, 12, 3, 19, 8, 25, 1, 14, 30, 7], k, lang), [k, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 7.2"
      title={t("K angka terbesar dari aliran data", "The K largest numbers in a stream")}
      label={t("Di belakang, min-heap kecil berisi K angka. Di depan, aliran data yang dibaca satu per satu dari kiri.", "At the back, a small min-heap holding K numbers. In front, the stream, read one at a time from the left.")}
      caption={t("Puncak heap adalah 'batas masuk'. Angka yang tidak melewatinya langsung diabaikan.", "The heap's top is the 'entry bar'. Any number that doesn't clear it is skipped straight away.")}
      frames={frames}
      as={AS_TOPK}
      camera={{ height: 380 }}
    >
      <span className="muted">K:</span>
      {[3, 5].map((v) => (
        <button key={v} type="button" className="button" aria-pressed={v === k} onClick={() => setK(v)}>
          {v}
        </button>
      ))}
    </StepPlayer>
  );
}
