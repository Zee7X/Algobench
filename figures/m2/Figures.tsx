"use client";

import * as React from "react";
import { StepPlayer } from "@/components/board/StepPlayer";
import { hashFrames, loadFactorFrames, seenFrames } from "./frames";
import type { Lang } from "@/lib/i18n";
import { objects } from "@/components/board/as";

// The real object each figure draws its blocks as.
const AS_HASHFUNCTION = objects([[/^k\d/, "card"], [/^b\d/, "drawer"]]);
const AS_LOADFACTOR = objects([[/^b\d/, "drawer"], [/^e-/, "card"]]);
const AS_HASHSET = objects([[/^a\d/, "locker"], [/^s\d/, "drawer"]]);

const pick = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);

export function HashFunctionFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [key, setKey] = React.useState("listen");
  const [mode, setMode] = React.useState<"sum" | "poly">("sum");
  const frames = React.useMemo(() => hashFrames(key, mode, lang), [key, mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 2.1"
      title={t("Fungsi hash, huruf demi huruf", "A hash function, letter by letter")}
      label={t("Huruf-huruf sebuah key di baris belakang, dengan kode angkanya; delapan bucket di baris depan. Bucket hasil hash menyala di akhir.", "The letters of a key in the back row with their number codes; eight buckets in the front row. The resulting bucket lights up at the end.")}
      caption={t("Coba listen dan silent dengan cara 'jumlahkan': hasilnya sama, karena penjumlahan tidak peduli urutan huruf. Dengan cara '× 31', urutan ikut dihitung dan keduanya berpisah.", "Try listen and silent with 'add up': they land in the same bucket, because adding ignores letter order. With '× 31', order counts and the two split up.")}
      frames={frames}
      as={AS_HASHFUNCTION}
      camera={{ height: 320 }}
    >
      <span className="muted">key:</span>
      {["listen", "silent", "abc", "cab"].map((k) => (
        <button key={k} type="button" className="button" aria-pressed={k === key} onClick={() => setKey(k)}>
          {k}
        </button>
      ))}
      <span className="muted">{t("cara:", "method:")}</span>
      <button type="button" className="button" aria-pressed={mode === "sum"} onClick={() => setMode("sum")}>
        {t("jumlahkan", "add up")}
      </button>
      <button type="button" className="button" aria-pressed={mode === "poly"} onClick={() => setMode("poly")}>
        × 31
      </button>
    </StepPlayer>
  );
}

export function LoadFactorFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const keys = ["apel", "jeruk", "mangga", "pisang", "salak", "durian", "nanas", "kiwi"];
  const frames = React.useMemo(() => loadFactorFrames(keys, lang), [lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 2.3"
      title={t("Load factor dan rehash", "Load factor and rehashing")}
      label={t("Sebaris bucket dengan entri bertumpuk di atasnya. Saat load factor melewati 0,75, jumlah bucket digandakan dan semua entri dipindah.", "A row of buckets with entries stacked on them. When the load factor passes 0.75, the number of buckets doubles and every entry moves.")}
      caption={t("Delapan key dimasukkan satu per satu. Angka di pojok kanan bawah adalah entri dibagi bucket.", "Eight keys go in one by one. The number in the bottom-right corner is entries divided by buckets.")}
      frames={frames}
      as={AS_LOADFACTOR}
      camera={{ height: 340 }}
    />
  );
}

export function HashSetFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const sets = [
    [4, 7, 1, 9, 7, 3, 4],
    [2, 5, 8, 6, 3, 1],
    [6, 2, 6, 9],
  ];
  const [s, setS] = React.useState(0);
  const frames = React.useMemo(() => seenFrames(sets[s], lang), [s, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 2.4"
      title={t("Hash set: sudah pernah lihat?", "Hash set: seen it before?")}
      label={t("Input di baris belakang, isi Set di baris depan. Setiap angka dicek di Set, lalu ditambahkan kalau belum ada.", "The input in the back row, the Set's contents in the front row. Each number is checked in the Set, then added if it isn't there.")}
      caption={t("Set hanya menjawab satu pertanyaan, 'ada atau tidak?', tapi menjawabnya dalam satu langkah.", "A Set answers just one question, 'is it there?', but it answers in one step.")}
      frames={frames}
      as={AS_HASHSET}
      camera={{ height: 300 }}
    >
      <span className="muted">{t("daftar:", "list:")}</span>
      {sets.map((set, i) => (
        <button key={i} type="button" className="button" aria-pressed={i === s} onClick={() => setS(i)}>
          {set.join(" ")}
        </button>
      ))}
    </StepPlayer>
  );
}
