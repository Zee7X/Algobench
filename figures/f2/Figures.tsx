"use client";

import * as React from "react";
import { StepPlayer } from "@/components/board/StepPlayer";
import { autocompleteFrames, bundleFrames, renderingFrames, serverStateFrames, undoFrames, waterfallFrames } from "./frames";
import type { Lang } from "@/lib/i18n";
import { objects } from "@/components/board/as";

// The real object each figure draws its blocks as.
const AS_SERVERSTATE = objects([[/^p\d/, "page"], [/^api$/, "server"], [/^c/, "card"]]);
const AS_AUTOCOMPLETE = objects([[/^s/, "card"]]);
const AS_UNDO = objects([[/^doc$/, "page"], [/^[ur]\d/, "card"]]);
const AS_BUNDLE = objects([[/./, "crate"]]);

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

export function WaterfallFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"serial" | "parallel">("serial");
  const frames = React.useMemo(() => waterfallFrames(mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig F7"
      title={t("Empat request untuk satu dashboard", "Four requests for one dashboard")}
      label={t("Garis waktu dengan satu jalur per request. Setiap batang adalah satu request dari mulai sampai selesai.", "A timeline with one lane per request. Each bar is one request from start to finish.")}
      caption={t("Request yang tidak saling bergantung tidak perlu saling menunggu.", "Requests that don't depend on each other don't need to wait for each other.")}
      frames={frames}
      camera={{ height: 300 }}
    >
      <Toggle value={mode} set={setMode} options={[["serial", t("await satu per satu", "await one by one")], ["parallel", "Promise.all"]]} />
    </StepPlayer>
  );
}

export function ServerStateFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"plain" | "cache">("plain");
  const frames = React.useMemo(() => serverStateFrames(mode === "cache", lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig F8"
      title={t("Bolak-balik antara dua halaman", "Going back and forth between two pages")}
      label={t("Empat kunjungan halaman di depan, cache data server di tengah (kalau dipakai), API di belakang. Halaman yang menunggu spinner ditandai merah.", "Four page visits in front, the server-data cache in the middle (when used), the API at the back. A page waiting on a spinner is marked red.")}
      caption={t("Data server adalah salinan dari sesuatu yang dimiliki server. Cache per key membuatnya bisa dipakai bersama dan ditampilkan seketika.", "Server data is a copy of something the server owns. A per-key cache lets it be shared and shown instantly.")}
      frames={frames}
      as={AS_SERVERSTATE}
      camera={{ height: 340 }}
    >
      <Toggle value={mode} set={setMode} options={[["plain", t("fetch di setiap komponen", "fetch in every component")], ["cache", t("query cache", "query cache")]]} />
    </StepPlayer>
  );
}

export function AutocompleteFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"scan" | "trie">("scan");
  const frames = React.useMemo(() => autocompleteFrames(mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig F9"
      title={t("Mengetik b, ba, ban", "Typing b, ba, ban")}
      label={mode === "scan" ? t("Daftar kota di belakang; yang cocok dengan teks yang diketik menyala. Di depan, saran yang ditampilkan.", "The city list at the back; cities matching the typed text light up. In front, the suggestions shown.") : t("Trie berisi nama kota. Jalur yang menyala adalah huruf yang sudah diketik; semua di bawahnya cocok. Di depan, saran yang ditampilkan.", "A trie of city names. The lit path is the letters typed so far; everything below it matches. In front, the suggestions shown.")}
      caption={t("Autocomplete harus menjawab di setiap ketikan, jadi biaya per ketikan yang menentukan.", "Autocomplete has to answer on every keystroke, so the cost per keystroke is what counts.")}
      frames={frames}
      as={AS_AUTOCOMPLETE}
      camera={{ height: 380 }}
    >
      <Toggle value={mode} set={setMode} options={[["scan", t("periksa semua", "check them all")], ["trie", "trie"]]} />
    </StepPlayer>
  );
}

export function UndoFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const frames = React.useMemo(() => undoFrames(lang), [lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig F10"
      title={t("Undo dan redo dengan dua stack", "Undo and redo with two stacks")}
      label={t("Stack undo di kiri, stack redo di kanan, isi dokumen di depan. Aksi terbaru ada di puncak setiap tumpukan.", "The undo stack on the left, the redo stack on the right, the document in front. The newest action sits on top of each pile.")}
      caption={t("Undo membatalkan aksi terakhir dulu. Itu persis cara kerja stack.", "Undo reverses the latest action first. That's exactly how a stack works.")}
      frames={frames}
      as={AS_UNDO}
      camera={{ height: 360 }}
    />
  );
}

export function BundleFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"one" | "split">("one");
  const frames = React.useMemo(() => bundleFrames(mode === "split", lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig F11"
      title={t("Apa yang diunduh di kunjungan pertama", "What the first visit downloads")}
      label={t("Tujuh modul JavaScript, setinggi ukurannya. Modul yang sudah diunduh berwarna hijau; yang baru diunduh menyala.", "Seven JavaScript modules, as tall as their size. Downloaded modules are green; ones just downloaded light up.")}
      caption={t("Kode yang tidak dipakai di halaman ini tidak perlu diunduh sekarang.", "Code this page doesn't use doesn't need downloading yet.")}
      frames={frames}
      as={AS_BUNDLE}
      camera={{ height: 320 }}
    >
      <Toggle value={mode} set={setMode} options={[["one", t("satu bundle", "one bundle")], ["split", t("split per halaman", "split by page")]]} />
    </StepPlayer>
  );
}

export function RenderingFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"csr" | "ssr" | "ssg">("csr");
  const frames = React.useMemo(() => renderingFrames(mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig F12"
      title={t("Kapan konten muncul?", "When does content appear?")}
      label={t("Garis waktu dengan tiga jalur: server, jaringan, dan browser. Setiap batang adalah satu langkah memuat halaman.", "A timeline with three lanes: server, network and browser. Each bar is one step in loading the page.")}
      caption={t("Angka waktunya ilustrasi, tapi urutannya nyata: siapa yang membuat HTML menentukan kapan pengguna melihat sesuatu.", "The timings are illustrative, but the order is real: who builds the HTML decides when the user sees anything.")}
      frames={frames}
      camera={{ height: 280 }}
    >
      <Toggle value={mode} set={setMode} options={[["csr", "CSR"], ["ssr", "SSR"], ["ssg", "SSG"]]} />
    </StepPlayer>
  );
}
