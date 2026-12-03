"use client";

import * as React from "react";
import { StepPlayer } from "@/components/board/StepPlayer";
import { balanceFrames, queueFrames, raceFrames, rateFrames, ringFrames } from "./frames";
import type { Lang } from "@/lib/i18n";
import { objects } from "@/components/board/as";

// The real object each figure draws its blocks as.
const AS_RATE = objects([[/^h\d/, "envelope"]]);
const AS_BALANCER = objects([[/^s\d+r\d/, "envelope"]]);
const AS_RING = objects([[/^srv/, "server"], [/^k/, "card"]]);
const AS_QUEUE = objects([[/^[qs]u?\d/, "envelope"]]);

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

export function RateFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"fixed" | "sliding">("fixed");
  const frames = React.useMemo(() => rateFrames(mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig B7"
      title={t("3 request per 10 detik", "3 requests per 10 seconds")}
      label={t("Garis waktu 0 sampai 20 detik. Setiap balok adalah satu request dari pengguna yang sama, di detik kedatangannya. Request yang diizinkan berdiri tinggi; yang ditolak (429) rendah. Bidang tipis menandai jendela yang sedang dihitung.", "A timeline from 0 to 20 seconds. Each block is one request from the same user, at the second it arrived. Allowed requests stand tall; refused ones (429) are low. A thin band marks the window being counted.")}
      caption={t("Kedua cara memakai batas yang sama. Bedanya ada di jendela mana yang dihitung.", "Both use the same limit. The difference is which window gets counted.")}
      frames={frames}
      as={AS_RATE}
      camera={{ height: 300 }}
    >
      <Toggle value={mode} set={setMode} options={[["fixed", "fixed window"], ["sliding", "sliding window"]]} />
    </StepPlayer>
  );
}

export function BalancerFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"rr" | "least">("rr");
  const frames = React.useMemo(() => balanceFrames(mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig B8"
      title={t("Membagi request ke tiga server", "Spreading requests over three servers")}
      label={t("Load balancer di depan, tiga server di belakang. Setiap request yang sedang dikerjakan ditumpuk di atas servernya; angkanya adalah sisa detik kerja.", "The load balancer in front, three servers behind it. Every request in progress is stacked on its server; its number is the seconds of work left.")}
      caption={t("Request tidak sama beratnya. Membagi rata menurut jumlah belum tentu membagi rata menurut kerja.", "Requests aren't equally heavy. Splitting evenly by count doesn't mean splitting evenly by work.")}
      frames={frames}
      as={AS_BALANCER}
      camera={{ height: 380 }}
    >
      <Toggle value={mode} set={setMode} options={[["rr", "round robin"], ["least", "least connections"]]} />
    </StepPlayer>
  );
}

export function RingFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"mod" | "ring">("mod");
  const frames = React.useMemo(() => ringFrames(mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig B9"
      title={t("Menambah server keempat", "Adding a fourth server")}
      label={t("Sepuluh key cache (1 sampai 10) dan server A, B, C. Huruf di bawah setiap key adalah server pemiliknya. Setelah server D ditambah, key yang pindah server menyala.", "Ten cache keys (1 to 10) and servers A, B and C. The letter under each key is the server that owns it. Once server D is added, keys that changed server light up.")}
      caption={t("Setiap key yang pindah server adalah cache miss. Consistent hashing membuat perubahan jumlah server hanya memindahkan sebagian kecil key.", "Every key that changes server is a cache miss. Consistent hashing makes a change in server count move only a small share of keys.")}
      frames={frames}
      as={AS_RING}
      camera={{ height: 400 }}
    >
      <Toggle value={mode} set={setMode} options={[["mod", "hash % N"], ["ring", "consistent hashing"]]} />
    </StepPlayer>
  );
}

export function QueueFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"sync" | "queue">("sync");
  const frames = React.useMemo(() => queueFrames(mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig B10"
      title={t("Email selamat datang untuk empat pendaftar", "Welcome emails for four sign-ups")}
      label={mode === "sync" ? t("API di tengah, penyedia email di kanan, empat pengguna di depan. Pengguna yang menyala sedang menunggu jawaban.", "The API in the middle, the email provider on the right, four users in front. The lit user is waiting for an answer.") : t("API di kiri, antrean tugas di tengah, dua worker di kanan, email terkirim di depan.", "The API on the left, the job queue in the middle, two workers on the right, sent emails in front.")}
      caption={t("Pekerjaan yang lambat dan tidak perlu ditunggu pengguna dipindahkan ke antrean, lalu dikerjakan di belakang layar.", "Slow work the user doesn't need to wait for goes onto a queue and is done behind the scenes.")}
      frames={frames}
      as={AS_QUEUE}
      camera={{ height: 360 }}
    >
      <Toggle value={mode} set={setMode} options={[["sync", t("di dalam request", "inside the request")], ["queue", t("lewat antrean", "through a queue")]]} />
    </StepPlayer>
  );
}

export function RaceFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"race" | "atomic">("race");
  const frames = React.useMemo(() => raceFrames(mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig B11"
      title={t("Dua pembeli, satu tiket terakhir", "Two buyers, one last ticket")}
      label={t("Ana di kiri dan Budi di kanan, masing-masing dengan papan yang menunjukkan apa yang sedang mereka lakukan. Di belakang, database berisi stok tiket, dengan satu tiket di sebelahnya. Panah menunjukkan siapa yang sedang bertanya ke database.", "Ana on the left and Budi on the right, each with a sign showing what they are doing. At the back, the database holding the ticket stock, with one ticket beside it. Arrows show who is asking the database.")}
      caption={t("Masalahnya ada di celah antara membaca stok dan menulis stok. Request lain bisa masuk ke celah itu.", "The problem is the gap between reading the stock and writing it. Another request can slip into that gap.")}
      frames={frames}
      camera={{ height: 400, text: 1.2, azimuth: 60, elevation: 34 }}
      legend={[
        { state: "active", label: t("sedang menulis / mendapat tiket", "writing / getting the ticket") },
        { state: "compare", label: t("sedang melihat stok, atau tiket dobel", "looking at stock, or a double ticket") },
        { state: "mark", label: t("menunggu kunci", "waiting for the lock") },
        { state: "done", label: t("punya tiket yang sah", "holds a valid ticket") },
      ]}
    >
      <Toggle value={mode} set={setMode} options={[["race", t("baca lalu tulis", "read, then write")], ["atomic", t("UPDATE atomik", "atomic UPDATE")]]} />
    </StepPlayer>
  );
}
