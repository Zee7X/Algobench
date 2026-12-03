"use client";

import * as React from "react";
import { StepPlayer } from "@/components/board/StepPlayer";
import { cacheFrames, indexFrames, pageFrames, poolFrames, stampedeFrames } from "./frames";
import type { Lang } from "@/lib/i18n";
import { objects } from "@/components/board/as";

// The real object each figure draws its blocks as.
const AS_INDEX = objects([[/^[tx]\d/, "card"]]);
const AS_PAGE = objects([[/^c\d/, "card"]]);
const AS_CACHE = objects([[/^q\d/, "card"], [/^ev-/, "card"]]);
const AS_POOL = objects([[/^[wd]r?\d/, "envelope"]]);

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

export function IndexFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"scan" | "index">("scan");
  const frames = React.useMemo(() => indexFrames(42, mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig B2"
      title={t("Mencari pesanan user 42", "Finding user 42's orders")}
      label={t("Baris belakang: tabel orders, setiap balok berisi user_id dan nomor barisnya. Baris depan (kalau ada index): user_id yang sudah urut, masing-masing menunjuk ke barisnya.", "Back row: the orders table, each block holding a user_id and its row number. Front row (with an index): the user_ids in sorted order, each pointing at its row.")}
      caption={t("Index menukar sedikit ruang disk dan sedikit waktu menulis dengan pencarian yang tidak perlu membaca seluruh tabel.", "An index trades a little disk space and a little write time for lookups that never read the whole table.")}
      frames={frames}
      as={AS_INDEX}
      camera={{ height: 360 }}
    >
      <Toggle value={mode} set={setMode} options={[["scan", t("tanpa index", "no index")], ["index", t("dengan index", "with an index")]]} />
    </StepPlayer>
  );
}

export function PageFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"offset" | "cursor">("offset");
  const frames = React.useMemo(() => pageFrames(mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig B3"
      title={t("Mengambil halaman 4", "Fetching page 4")}
      label={t("Dua puluh baris tabel, diurutkan menurut id. Setiap halaman berisi 4 baris; baris yang dibaca lalu dibuang diredupkan.", "Twenty table rows, ordered by id. Each page holds 4 rows; rows read and then thrown away are dimmed.")}
      caption={t("OFFSET menghitung dari awal setiap kali. Cursor mengingat di mana halaman terakhir berhenti dan melompat ke sana lewat index.", "OFFSET counts from the start every time. A cursor remembers where the last page stopped and jumps there through the index.")}
      frames={frames}
      as={AS_PAGE}
      camera={{ height: 280 }}
    >
      <Toggle value={mode} set={setMode} options={[["offset", "OFFSET"], ["cursor", "cursor"]]} />
    </StepPlayer>
  );
}

export function CacheFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [policy, setPolicy] = React.useState<"lru" | "fifo">("lru");
  const frames = React.useMemo(() => cacheFrames(policy, lang), [policy, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig B4"
      title={t("Cache dengan tiga tempat", "A cache with three slots")}
      label={t("Di tengah, cache dengan tiga tempat. Di belakang, database. Di depan, urutan request yang datang; yang sedang dilayani menyala.", "In the middle, a cache with three slots. At the back, the database. In front, the requests as they arrive; the one being served lights up.")}
      caption={t("Saat cache penuh, sesuatu harus dibuang. Aturan pembuangan menentukan berapa banyak request yang tidak perlu ke database.", "When the cache is full, something has to go. The eviction rule decides how many requests can skip the database.")}
      frames={frames}
      as={AS_CACHE}
      camera={{ height: 380 }}
    >
      <Toggle value={policy} set={setPolicy} options={[["lru", "LRU"], ["fifo", "FIFO"]]} />
    </StepPlayer>
  );
}

export function StampedeFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"none" | "lock">("none");
  const frames = React.useMemo(() => stampedeFrames(mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig B5"
      title={t("Saat cache populer kedaluwarsa", "When a popular cache entry expires")}
      label={t("Enam pengguna di depan, cache di tengah, database di belakang. Panah menunjukkan ke mana setiap request pergi.", "Six users in front, the cache in the middle, the database at the back. Arrows show where each request goes.")}
      caption={t("Masalahnya bukan TTL itu sendiri, tapi semua request yang menyadari cache kosong di detik yang sama.", "The problem isn't the TTL itself, but every request noticing the empty cache in the same second.")}
      frames={frames}
      camera={{ height: 380 }}
    >
      <Toggle value={mode} set={setMode} options={[["none", t("tanpa perlindungan", "no protection")], ["lock", "single-flight"]]} />
    </StepPlayer>
  );
}

export function PoolFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"pool" | "open">("pool");
  const frames = React.useMemo(() => poolFrames(mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig B6"
      title={t("Enam request, satu database", "Six requests, one database")}
      label={t("Database di belakang. Di tengah, koneksi yang terbuka dan request yang memakainya. Di depan, request yang antre, lalu yang selesai atau ditolak.", "The database at the back. In the middle, open connections and the request using each. In front, requests waiting, then those finished or refused.")}
      caption={t("Koneksi database mahal untuk dibuka dan jumlahnya dibatasi. Pool membukanya sekali dan meminjamkannya bergantian.", "Database connections are expensive to open and limited in number. A pool opens them once and lends them out in turn.")}
      frames={frames}
      as={AS_POOL}
      camera={{ height: 400 }}
    >
      <Toggle value={mode} set={setMode} options={[["pool", t("pool 3 koneksi", "pool of 3")], ["open", t("buka baru tiap request", "new one per request")]]} />
    </StepPlayer>
  );
}
