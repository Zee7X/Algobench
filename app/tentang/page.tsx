import type { Metadata } from "next";

export const metadata: Metadata = { title: "Tentang" };

export default function About() {
  return (
    <article className="prose">
      <h1>Tentang Algobench</h1>
      <p>Algobench adalah tempat belajar fundamental pemrograman dengan fokus pada pemahaman, bukan hafalan. Di era AI, kode bisa ditulis dalam hitungan detik; yang tetap penting adalah tahu kenapa sebuah kode lambat, kapan ia salah, dan struktur data apa yang tepat.</p>
      <p>Urutan belajarnya: struktur data dan algoritma lebih dulu, lalu studi kasus backend, lalu frontend. Setiap studi kasus menautkan topik DSA yang menjadi dasarnya.</p>
      <h2>Privasi</h2>
      <p>Tidak ada akun dan tidak ada database. Progres belajar Anda hanya disimpan di browser ini.</p>
      <h2>Atribusi</h2>
      <p>
        Figure isometrik dibangun dengan kit <a href="https://github.com/wheresryan22/anatomy">Anatomy</a> karya Ryan, berlisensi MIT. Salinan lisensinya ada di <code>components/iso/LICENSE</code>.
      </p>
    </article>
  );
}
