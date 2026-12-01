import Link from "next/link";
import { HeroFigure } from "@/components/HeroFigure";
import { ContinueLink } from "@/components/ContinueLink";
import { TRACKS } from "@/lib/curriculum";

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>Pahami algoritma dengan memainkan mesinnya.</h1>
        <p className="lead">Struktur data, algoritma, dan masalah nyata di backend dan frontend, masing-masing dijelaskan sebagai mesin kecil yang bisa Anda gerakkan. Angka yang tampil berasal dari simulasi yang sama dengan yang menggerakkan mesinnya.</p>
        <ContinueLink />
        <HeroFigure />
      </section>

      <section className="tracks">
        {TRACKS.map((track, index) => {
          const count = track.modules.reduce((sum, m) => sum + m.topics.length, 0);
          return (
            <Link key={track.id} href={`/${track.id}/`} className="track-card">
              <span className="step">Jalur {index + 1}</span>
              <h2>{track.title}</h2>
              <p>{track.summary}</p>
              <span className="muted">{count} topik</span>
            </Link>
          );
        })}
      </section>
      <section className="tracks">
        <Link href="/latihan/" className="track-card">
          <span className="step">Latihan</span>
          <h2>Review kode AI</h2>
          <p>Kode yang tampak benar dan lolos tes kecil. Temukan baris yang bermasalah dan lihat dampaknya saat data membesar.</p>
        </Link>
      </section>
    </>
  );
}
