"use client";

import * as React from "react";
import { StepPlayer } from "@/components/board/StepPlayer";
import { bubbleFrames, diffFrames, loopFrames, rateLimitFrames, renderFrames, virtualFrames } from "./frames";
import type { Lang } from "@/lib/i18n";
import { objects } from "@/components/board/as";

// The real object each figure draws its blocks as.
const AS_LOOP = objects([[/^st\d/, "drawer"], [/^ta/, "envelope"], [/^o\d/, "card"]]);
const AS_DIFF = objects([[/^[on]\d/, "card"]]);
const AS_TIMING = objects([[/^k\d/, "keycap"], [/^f\d/, "envelope"]]);
const AS_VIRTUAL = objects([[/^r\d/, "card"]]);

const pick = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);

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

export function LoopFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [p, setP] = React.useState<"order" | "blocking">("order");
  const frames = React.useMemo(() => loopFrames(p, lang), [p, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig F1"
      title={t("Call stack, microtask, dan task", "Call stack, microtasks and tasks")}
      label={t("Tumpukan call stack di kiri. Di kanan, antrean microtask (belakang) dan task (depan). Di depan, apa yang sudah tercetak.", "The call stack pile on the left. On the right, the microtask queue (back) and the task queue (front). In front, what has been printed.")}
      caption={t("JavaScript di halaman berjalan di satu thread. Event loop hanya mengambil pekerjaan berikutnya saat call stack kosong.", "JavaScript on a page runs on one thread. The event loop only picks up the next job when the call stack is empty.")}
      frames={frames}
      as={AS_LOOP}
      camera={{ height: 380 }}
    >
      <Toggle value={p} set={setP} options={[["order", t("urutan cetak", "print order")], ["blocking", t("loop yang memblokir", "a blocking loop")]]} />
    </StepPlayer>
  );
}

export function BubbleFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"each" | "delegate">("each");
  const frames = React.useMemo(() => bubbleFrames(mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig F2"
      title={t("Klik yang naik ke atas", "A click that travels up")}
      label={t("Pohon DOM: body, ul, tiga li, masing-masing berisi button. Kotak kecil di samping node menandai event listener. Jalur yang menyala adalah perjalanan event.", "A DOM tree: body, ul, three li, each holding a button. A small box beside a node marks an event listener. The lit path is the event's journey.")}
      caption={t("Event dimulai di elemen yang diklik, lalu naik melewati setiap leluhurnya sampai document.", "An event starts at the clicked element, then bubbles up through every ancestor to the document.")}
      frames={frames}
      camera={{ height: 380 }}
    >
      <Toggle value={mode} set={setMode} options={[["each", t("listener di setiap li", "a listener on each li")], ["delegate", "event delegation"]]} />
    </StepPlayer>
  );
}

export function DiffFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"index" | "key">("index");
  const frames = React.useMemo(() => diffFrames(mode === "key", lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig F3"
      title={t("Menyisipkan X di atas daftar", "Inserting X at the top of a list")}
      label={t("Daftar lama di belakang, daftar baru di depan. Garis menghubungkan elemen yang dicocokkan React.", "The old list at the back, the new list in front. Lines join the elements React matches up.")}
      caption={t("React mencari perubahan DOM sesedikit mungkin. Key memberi tahu elemen mana yang sama di kedua daftar.", "React looks for the fewest DOM changes. Keys tell it which elements are the same in both lists.")}
      frames={frames}
      as={AS_DIFF}
      camera={{ height: 300 }}
    >
      <Toggle value={mode} set={setMode} options={[["index", t("tanpa key", "no keys")], ["key", "key={item.id}"]]} />
    </StepPlayer>
  );
}

export function RenderFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [memo, setMemo] = React.useState<"plain" | "memo">("plain");
  const frames = React.useMemo(() => renderFrames(memo === "memo", lang), [memo, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig F4"
      title={t("Satu ketikan, berapa render?", "One keystroke, how many renders?")}
      label={t("Pohon komponen: App di belakang, lalu Header, List dengan tiga Item, dan Footer. Komponen yang render ulang ditandai merah; yang dilewati memo (hasil lamanya dipakai ulang) berwarna hijau.", "A component tree: App at the back, then Header, a List with three Items, and Footer. Components that re-render are marked red; ones memo skips (reusing their old result) turn green.")}
      caption={t("Saat sebuah komponen render, semua anaknya ikut render, kecuali yang dilindungi memo dan props-nya tidak berubah.", "When a component renders, all its children render too, except those protected by memo whose props haven't changed.")}
      frames={frames}
      camera={{ height: 360 }}
    >
      <Toggle value={memo} set={setMemo} options={[["plain", t("tanpa memo", "no memo")], ["memo", "React.memo"]]} />
    </StepPlayer>
  );
}

export function TimingFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"raw" | "debounce" | "throttle">("raw");
  const frames = React.useMemo(() => rateLimitFrames(mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig F5"
      title={t("Mengetik di kotak pencarian", "Typing in a search box")}
      label={t("Garis waktu dari kiri ke kanan. Baris belakang: huruf yang diketik, satu balok per huruf. Baris depan: setiap kali situs bertanya ke server, bernomor urut.", "A timeline from left to right. Back row: the letters typed, one block per letter. Front row: each time the site asks the server, numbered in order.")}
      legend={[
        { state: "active", label: t("yang terjadi sekarang", "happening now") },
        { state: "idle", label: t("huruf yang sudah diketik", "letters already typed") },
        { state: "done", label: t("pertanyaan ke server", "a question to the server") },
        ...(mode === "debounce" ? [{ state: "ghost" as const, label: t("menunggu jeda", "waiting for a pause") }] : []),
      ]}
      caption={t("Situs tidak perlu bertanya ke server untuk setiap huruf. Ia bisa menunggu orang berhenti mengetik, atau membatasi seberapa sering bertanya.", "A site doesn't need to ask the server for every letter. It can wait for the person to stop typing, or cap how often it asks.")}
      frames={frames}
      as={AS_TIMING}
      camera={{ height: 320 }}
    >
      <Toggle value={mode} set={setMode} options={[["raw", t("tanya setiap huruf", "ask on every letter")], ["debounce", t("tunggu jeda (debounce)", "wait for a pause (debounce)")], ["throttle", t("batasi (throttle)", "cap it (throttle)")]]} />
    </StepPlayer>
  );
}

export function VirtualFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"all" | "virtual">("all");
  const frames = React.useMemo(() => virtualFrames(mode === "virtual", lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig F6"
      title={t("Daftar 1.000 baris", "A 1,000-row list")}
      label={t("Dua puluh baris pertama dari daftar. Bidang tipis menandai layar; baris yang terlihat menyala. Baris yang benar-benar ada di DOM berdiri, yang tidak ada hanya bayangan.", "The first twenty rows of the list. A thin band marks the viewport; visible rows light up. Rows that really exist in the DOM stand up; the rest are just outlines.")}
      caption={t("Pengguna hanya melihat beberapa baris sekaligus. Virtualization hanya membuat baris itu.", "The user only sees a few rows at a time. Virtualization only creates those rows.")}
      frames={frames}
      as={AS_VIRTUAL}
      camera={{ height: 280 }}
    >
      <Toggle value={mode} set={setMode} options={[["all", t("render semua", "render everything")], ["virtual", "virtualization"]]} />
    </StepPlayer>
  );
}
