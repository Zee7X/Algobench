# PRD: Algobench

*Product Requirements Document · draf v0.1 · 27 November 2026*

Dokumen terkait: [BRD](./BRD.md)

## 1. Ringkasan produk

Web statis berbasis Next.js berisi kurikulum fundamental pemrograman. Setiap halaman topik memuat satu **figure interaktif** (mesin isometrik yang dibangun dengan kit Anatomy), penjelasan, contoh kode, kuis, dan tautan ke topik terkait. Tidak ada backend dan tidak ada database; progres disimpan di browser.

## 2. Keputusan arsitektur: tanpa database

Database **tidak dibutuhkan** untuk v1, karena:
- Semua konten (teks, kode, kuis, figure) bersifat statis dan bisa dibangun saat build.
- Progres belajar cukup disimpan di `localStorage` pengguna.
- Tidak ada akun, komentar, atau data yang dibagi antar pengguna.

Konsekuensinya: progres tidak berpindah antar perangkat, dan tidak ada statistik per pengguna di server.

Database baru dibutuhkan jika nanti ada salah satu dari: akun dan sinkronisasi progres, leaderboard, komentar, sertifikat, atau pembayaran. Pada titik itu, pilihan yang ringan adalah Supabase atau Neon (Postgres) dengan auth bawaan.

## 3. Stack teknis

| Bagian | Pilihan | Alasan |
|---|---|---|
| Framework | Next.js (App Router), TypeScript | Diminta; routing per halaman; server component untuk gambar statis. |
| Mode build | Static export (`output: "export"`) | Tanpa server; bisa di-host di mana saja. |
| Konten | MDX per topik + frontmatter | Konten bisa ditambah tanpa mengubah kode aplikasi (BR9). |
| Figure | Kit Anatomy (`kit/iso-kit.ts`, `kit/react/`), disalin ke `components/iso/` | Gaya visual yang sudah terbukti di figure N+1 dan mesin kopi. Lisensi MIT, atribusi dicantumkan. |
| Styling | CSS Modules atau Tailwind, ditambah `iso.css` dari kit | Kit membawa CSS sendiri. |
| Highlight kode | Shiki saat build | Tanpa JavaScript tambahan di browser. |
| Penyimpanan progres | `localStorage` | Tanpa database. |
| Analitik (opsional) | Plausible atau Umami | Ramah privasi, tanpa cookie banner. |
| Hosting | Vercel (gratis) atau GitHub Pages | Biaya mendekati nol (BR7). |
| Uji | Vitest (model simulasi), Playwright (screenshot dan interaksi), skrip verifikasi Anatomy | Model dan figure bisa dicek otomatis. |

### Pola figure di React
Mengikuti `anatomy/references/react.md`:
- **Model** di modul `.ts` murni (misalnya `model.ts`): sumber semua angka.
- **Geometri** dihitung sekali di modul `.ts`.
- **Gambar statis** di server component dengan komponen `draw.tsx`.
- **Gerakan** di satu client component (`"use client"`) yang mengubah atribut lewat ref, bukan re-render per frame.

## 4. Struktur informasi

```
/                          Beranda: peta belajar dan lanjutkan terakhir
/dsa                       Daftar modul DSA (0–10)
/dsa/[modul]/[topik]       Halaman topik, contoh /dsa/hashing/hash-map
/backend                   Daftar studi kasus backend
/backend/[kasus]           contoh /backend/n-plus-one
/frontend                  Daftar studi kasus frontend
/frontend/[kasus]          contoh /frontend/event-loop
/latihan                   Kumpulan latihan review kode
/peta                      Graf keterkaitan semua topik
/tentang                   Tentang proyek, atribusi Anatomy, lisensi
```

### Struktur repositori
```
app/                       Route dan layout
components/
  iso/                     Kit Anatomy (disalin, dengan LICENSE)
  figure/                  Pembungkus figure, kontrol, panel angka
  lesson/                  Kuis, blok kode, kotak "dibangun dari"
content/
  dsa/<modul>/<topik>.mdx
  backend/<kasus>.mdx
  frontend/<kasus>.mdx
figures/
  <topik>/model.ts         Model simulasi (diuji Vitest)
  <topik>/geometry.ts      Geometri statis
  <topik>/Static.tsx       Server component
  <topik>/Live.tsx         Client component
lib/
  curriculum.ts            Daftar modul, urutan, dan relasi antar topik
  progress.ts              Baca/tulis localStorage
docs/                      BRD, PRD, panduan membuat figure
```

## 5. Fitur

### F-01 Halaman topik
Setiap halaman memuat, berurutan:
1. Judul, ringkasan satu kalimat, estimasi waktu baca, label tingkat (dasar/menengah).
2. **Figure interaktif** dengan judul, petunjuk interaksi, dan readout angka live.
3. Penjelasan konsep (singkat, dengan istilah konsisten).
4. Contoh kode (JavaScript/TypeScript) dengan kompleksitas tiap operasi.
5. "Kapan dipakai dan kapan jangan".
6. Kuis 3–5 soal.
7. Kotak **Dibangun dari** (prasyarat) dan **Dipakai di** (studi kasus BE/FE).
8. Tombol tandai selesai dan navigasi ke topik berikutnya.

**Kriteria terima:**
- Figure bisa dikendalikan dengan pointer dan keyboard.
- Dengan `prefers-reduced-motion`, figure menampilkan keadaan akhir tanpa animasi.
- Halaman tidak menggeser layar ke samping pada lebar 390 px.
- Semua angka di figure dan caption berasal dari model topik itu.

### F-02 Figure interaktif
- Dibangun dengan kit Anatomy dan lolos: audit geometri (`--audit`) jika memakai pipa atau bagian bulat, line check bernilai 0, screenshot desktop dan ponsel.
- Animasi berhenti saat figure di luar layar.
- Ada mode "langkah demi langkah" untuk algoritma (tombol maju, mundur, reset, kecepatan).
- Ada input yang bisa diubah pengguna jika relevan (ukuran n, data masukan, pilihan algoritma).
- Teks alternatif (`aria-label`) menjelaskan apa yang ditunjukkan figure.

### F-03 Kuis
- Pilihan ganda dan "prediksi hasil" (misalnya "berapa langkah binary search untuk n = 1.000?").
- Umpan balik langsung beserta penjelasan.
- Hasil disimpan di progres lokal.

### F-04 Latihan review kode
- Menampilkan potongan kode yang tampak benar tapi bermasalah (kompleksitas tersembunyi, kasus tepi, N+1, off-by-one).
- Pengguna memilih baris bermasalah dan jenis masalahnya.
- Setelah menjawab, tampil penjelasan dan, jika relevan, grafik waktu eksekusi saat n diperbesar.
- Eksekusi contoh berjalan di Web Worker di browser dengan batas waktu; tidak ada eksekusi di server.

### F-05 Peta belajar
- Beranda menampilkan tiga jalur: DSA, Backend, Frontend, dengan urutan yang disarankan.
- Halaman `/peta` menampilkan graf relasi topik ("dibangun dari" / "dipakai di").
- Topik yang prasyaratnya belum selesai diberi tanda, tapi tetap bisa dibuka.

### F-06 Progres lokal
- Status per topik: belum dibuka, dibuka, selesai; skor kuis terbaik.
- Tombol "Lanjutkan" di beranda.
- Ekspor dan impor progres sebagai file JSON untuk pindah perangkat.
- Tombol hapus progres.

### F-07 Berbagi
- URL per topik dan per langkah figure (misalnya `#langkah=4`).
- Metadata Open Graph dengan gambar preview figure.

### F-08 Pencarian
- Pencarian teks di judul dan ringkasan topik, dengan indeks yang dibangun saat build.

## 6. Kebutuhan non-fungsional

| Area | Target |
|---|---|
| Performa | LCP < 2,5 s di 4G; JavaScript per halaman topik < 150 KB gzip (di luar figure); figure dimuat lazy saat mendekati layar. |
| Animasi | 60 fps di desktop; tetap lancar di ponsel kelas menengah. |
| Aksesibilitas | WCAG 2.1 AA; navigasi keyboard penuh; kontras cukup; reduced motion. |
| Kompatibilitas | Dua versi terakhir Chrome, Safari, Firefox, Edge; iOS Safari dan Chrome Android. |
| SEO | Halaman statis dengan judul dan deskripsi per topik; sitemap. |
| Privasi | Tanpa cookie pelacak; analitik tanpa data pribadi. |
| Keamanan | Tanpa input pengguna yang dikirim ke server; Content Security Policy ketat; eksekusi contoh kode di Web Worker. |

## 7. Ruang lingkup rilis

### MVP (rilis pertama)
- Kerangka aplikasi: beranda, halaman topik, progres lokal, peta sederhana.
- 5 topik inti DSA: **0.2 Big-O, 1.4 Stack, 1.5 Queue, 2.2 Hash map, 4.1 Binary search**.
- 1 studi kasus backend: **B1 N+1 query** (port dari figure yang sudah ada).
- 3 latihan review kode.

### v1.1
- Sisa modul DSA 0–4, plus 6 (Tree) dan 7 (Heap).
- Studi kasus B2 index database, B4 cache LRU, B8 load balancer.

### v1.2
- Modul DSA 5, 8, 9, 10.
- Studi kasus frontend F1 event loop, F4 re-render, F5 debounce, F6 virtualization.
- Pencarian dan halaman latihan lengkap.

### v2 (butuh keputusan bisnis)
- Akun dan sinkronisasi progres (memerlukan database).
- Tema gelap, bahasa Inggris.

## 8. Alur kerja membuat satu topik

1. Tulis model simulasi dan uji dengan Vitest.
2. Tentukan benda fisik dan daftar bagiannya.
3. Bangun geometri dan figure dengan kit Anatomy.
4. Verifikasi: audit, line check, screenshot desktop dan ponsel, uji interaksi.
5. Tulis konten MDX: penjelasan, kode, kuis, relasi.
6. Uji ke 1–2 pelajar, perbaiki, terbitkan.

## 9. Pengukuran

Event analitik (tanpa data pribadi): `figure_interact`, `quiz_complete`, `topic_complete`, `review_attempt`, `progress_export`.

## 10. Pertanyaan terbuka

1. Hosting: Vercel atau GitHub Pages?
2. Bahasa contoh kode: hanya JS/TS atau juga Python?
3. Apakah figure yang sudah ada (N+1, mesin kopi) dipakai apa adanya sebagai halaman HTML, atau di-port ke komponen React? Usulan: port N+1 ke React untuk MVP; mesin kopi tidak masuk kurikulum.
4. Siapa penguji pelajar untuk tiap figure?
