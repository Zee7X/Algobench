import Link from "next/link";
import { href, type TrackId } from "@/lib/curriculum";
import { pick } from "@/content/types";
import type { Lang } from "@/lib/i18n";

// For readers who have never programmed: what this site is, what the three tracks mean,
// and how to read a figure, before they open any topic.
export function StartHere({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const tracks: Array<{ id: TrackId; name: string; plain: string; example: string }> = [
    {
      id: "dsa",
      name: t("Struktur data & algoritma", "Data structures & algorithms"),
      plain: t("Cara menyusun data dan langkah-langkah menyelesaikan masalah, supaya komputer bekerja cepat.", "Ways to arrange data, and step-by-step methods to solve problems, so computers work fast."),
      example: t("Contoh: kenapa mencari kata di kamus jauh lebih cepat daripada membaca dari halaman pertama.", "Example: why looking a word up in a dictionary is far faster than reading from page one."),
    },
    {
      id: "backend",
      name: "Backend",
      plain: t("Bagian aplikasi yang tidak terlihat: server dan database yang menyimpan data dan menjawab permintaan.", "The part of an app you don't see: the servers and databases that store data and answer requests."),
      example: t("Contoh: kenapa dua orang bisa membeli tiket konser terakhir di detik yang sama, dan cara mencegahnya.", "Example: how two people can buy the last concert ticket in the same second, and how to stop it."),
    },
    {
      id: "frontend",
      name: "Frontend",
      plain: t("Bagian aplikasi yang Anda lihat dan sentuh di browser: tombol, daftar, kotak pencarian.", "The part of an app you see and touch in the browser: buttons, lists, search boxes."),
      example: t("Contoh: kenapa kotak pencarian tidak perlu bertanya ke server setiap kali Anda mengetik satu huruf.", "Example: why a search box doesn't need to ask the server every time you type one letter."),
    },
  ];
  return (
    <section className="block start-here" aria-labelledby="start-here">
      <span className="tag">{t("MULAI DARI SINI", "START HERE")}</span>
      <h2 id="start-here" className="display-lg">
        {t("Belum pernah memprogram? Tidak apa-apa.", "Never programmed? That's fine.")}
      </h2>
      <p className="lead">
        {t(
          "Setiap aplikasi yang Anda pakai, dari ojek online sampai mobile banking, bekerja dengan ide-ide yang sama. Situs ini menjelaskan ide-ide itu dengan gambar yang bisa digerakkan, langkah demi langkah, dengan bahasa sehari-hari. Anda tidak perlu bisa membaca kode.",
          "Every app you use, from ride-hailing to mobile banking, runs on the same few ideas. This site explains those ideas with pictures you can move, step by step, in everyday words. You don't need to be able to read code.",
        )}
      </p>
      <div className="cells">
        {tracks.map((tr, i) => (
          <Link key={tr.id} href={href(lang, `/${tr.id}/`)} className="cell">
            <span className="tag">
              0{i + 1} / {tr.id.toUpperCase()}
            </span>
            <h3 className="display-md">{tr.name}</h3>
            <p>{tr.plain}</p>
            <p className="muted">{tr.example}</p>
          </Link>
        ))}
      </div>
      <h3 className="display-md start-sub">{t("Cara membaca gambarnya", "How to read the pictures")}</h3>
      <ol className="start-steps">
        <li>{t("Baca kalimat \"Perhatikan\" di atas gambar. Itu satu hal yang perlu Anda lihat.", "Read the \"Watch\" line above the picture. It's the one thing to look at.")}</li>
        <li>{t("Tekan Putar untuk melihat semuanya bergerak, atau Maju untuk satu langkah sekaligus. Kalimat di bawah gambar menjelaskan setiap langkah.", "Press Play to watch it all move, or Step to go one step at a time. The sentence under the picture explains each step.")}</li>
        <li>{t("Warna selalu dijelaskan di bawah gambar. Umumnya merah berarti yang sedang terjadi, hijau berarti selesai atau benar.", "Colours are always explained under the picture. Usually red means what's happening now, green means finished or correct.")}</li>
        <li>
          {t("Ketemu istilah asing? Buka ", "Found an unfamiliar word? Open the ")}
          <Link href={href(lang, "/kamus/")}>{t("Kamus istilah", "glossary")}</Link>
          {t(". Bagian berlabel \"Kode untuk programmer\" boleh dilewati.", ". Sections labelled \"Code, for programmers\" can be skipped.")}
        </li>
      </ol>
      <div className="btn-row">
        <Link href={href(lang, "/dsa/biaya/algoritma/")} className="btn btn-primary">
          {t("Mulai dari topik pertama", "Start with the first topic")}
        </Link>
        <Link href={href(lang, "/kamus/")} className="btn btn-outline">
          {t("Buka kamus istilah", "Open the glossary")}
        </Link>
      </div>
    </section>
  );
}
