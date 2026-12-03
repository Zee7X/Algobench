"use client";

import * as React from "react";
import { StepPlayer } from "@/components/board/StepPlayer";
import { breakerFrames, idemFrames, replicaFrames, shardFrames } from "./frames";
import type { Lang } from "@/lib/i18n";
import { objects } from "@/components/board/as";

// The real object each figure draws its blocks as.
const AS_REPLICA = objects([[/^log/, "page"]]);
const AS_SHARD = objects([[/^u\d/, "card"]]);
const AS_BREAKER = objects([[/^r\d/, "envelope"]]);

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

export function IdemFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"plain" | "key">("plain");
  const frames = React.useMemo(() => idemFrames(mode === "key", lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig B12"
      title={t("Pembayaran yang dicoba ulang", "A payment that gets retried")}
      label={t("Aplikasi di kiri, API di tengah, penyedia pembayaran di kanan dengan jumlah tagihannya. Dengan idempotency key, di belakang ada catatan key yang sudah pernah diproses.", "The app on the left, the API in the middle, the payment provider on the right with its charge count. With an idempotency key, a record of keys already handled sits at the back.")}
      caption={t("Jaringan bisa kehilangan jawaban kapan saja. Retry tidak bisa dihindari, jadi server harus aman menerima request yang sama dua kali.", "Networks can lose a reply at any time. Retries can't be avoided, so the server must be safe receiving the same request twice.")}
      frames={frames}
      camera={{ height: 320 }}
    >
      <Toggle value={mode} set={setMode} options={[["plain", t("tanpa key", "no key")], ["key", "Idempotency-Key"]]} />
    </StepPlayer>
  );
}

export function ReplicaFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"replica" | "primary">("replica");
  const frames = React.useMemo(() => replicaFrames(mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig B13"
      title={t("Menulis, lalu langsung membaca", "Writing, then reading straight back")}
      label={t("Primary di belakang, dua replica di tengah, pengguna di depan. Setiap database menampilkan nama yang ia simpan; replica yang tertinggal menyala.", "The primary at the back, two replicas in the middle, the user in front. Each database shows the name it holds; a replica that's behind lights up.")}
      caption={t("Replica selalu sedikit tertinggal dari primary. Pertanyaannya bukan apakah, tapi siapa yang boleh melihat data yang tertinggal itu.", "Replicas are always slightly behind the primary. The question isn't whether, but who may see that lagging data.")}
      frames={frames}
      as={AS_REPLICA}
      camera={{ height: 360 }}
    >
      <Toggle value={mode} set={setMode} options={[["replica", t("baca dari replica", "read from a replica")], ["primary", "read-your-writes"]]} />
    </StepPlayer>
  );
}

export function ShardFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [q, setQ] = React.useState<"id" | "country">("id");
  const frames = React.useMemo(() => shardFrames(q, lang), [q, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig B14"
      title={t("Tabel users di tiga shard", "A users table on three shards")}
      label={t("Tiga database (shard) di belakang, masing-masing memegang pengguna dengan user_id % 3 tertentu. Setiap balok berisi id dan negara. Aplikasi di depan.", "Three databases (shards) at the back, each holding the users whose user_id % 3 matches. Each block holds an id and a country. The app in front.")}
      caption={t("Query yang memakai kunci shard pergi ke satu shard. Query lain harus bertanya ke semuanya.", "Queries using the shard key go to one shard. Any other query has to ask all of them.")}
      frames={frames}
      as={AS_SHARD}
      camera={{ height: 340 }}
    >
      <Toggle value={q} set={setQ} options={[["id", "WHERE id = 19"], ["country", "WHERE country = 'ID'"]]} />
    </StepPlayer>
  );
}

export function BreakerFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"none" | "breaker">("none");
  const frames = React.useMemo(() => breakerFrames(mode === "breaker", lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig B15"
      title={t("Saat layanan pembayaran mati", "When the payment service goes down")}
      label={t("Sepuluh request di depan, layanan order di tengah, layanan pembayaran di belakang. Di bawah setiap request tertulis berapa lama ia menunggu.", "Ten requests in front, the order service in the middle, the payment service at the back. Under each request is how long it waited.")}
      caption={t("Menunggu layanan yang mati menghabiskan sumber daya layanan Anda sendiri. Circuit breaker berhenti bertanya untuk sementara, lalu mencoba lagi dengan hati-hati.", "Waiting on a dead service uses up your own service's resources. A circuit breaker stops asking for a while, then carefully tries again.")}
      frames={frames}
      as={AS_BREAKER}
      camera={{ height: 380 }}
    >
      <Toggle value={mode} set={setMode} options={[["none", t("tanpa breaker", "no breaker")], ["breaker", "circuit breaker"]]} />
    </StepPlayer>
  );
}
