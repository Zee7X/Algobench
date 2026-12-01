# Catatan pengembangan

## Menjalankan

Butuh Node.js 20.9 atau lebih baru.

```sh
npm install
npm run dev        # http://localhost:3000
npm run build      # menulis situs statis ke out/
npm run typecheck
```

Situs dibangun sebagai static export (`output: "export"`): tanpa server dan tanpa database. Folder `out/` bisa di-host di Vercel, GitHub Pages, atau hosting statis lain. Progres belajar disimpan di `localStorage` browser.

## Deploy

`.github/workflows/deploy.yml` membangun situs dan menerbitkannya ke GitHub Pages setiap ada push ke `main`. Aktifkan sekali di **Settings → Pages → Source: GitHub Actions**. Situs akan tersedia di `https://<user>.github.io/Algobench/`.

## Struktur

```
app/[lang]/       Route per bahasa: /id/... dan /en/... (beranda, dsa, backend, frontend, practice, kamus, about)
app/(root)/       "/" mengarahkan ke /en/ (bahasa default)
lib/i18n.ts       Bahasa yang didukung dan teks antarmuka
components/       Komponen halaman
components/iso/   Kit visual Anatomy (MIT, lihat components/iso/LICENSE)
content/          Materi per topik dan latihan; content/index.ts menandai topik yang siap
figures/          Figure interaktif per topik: frames.ts (langkah) dan Figures.tsx
components/board/ Mesin figure langkah-demi-langkah (Board, StepPlayer, tata letak tree)
content/beginner.ts  Kalimat "Perhatikan" dan ringkasan pemula untuk setiap topik
content/glossary.ts  Isi halaman Kamus istilah
lib/curriculum.ts Daftar modul dan topik, urutan, serta relasi "dibangun dari"
lib/progress.ts   Progres belajar di localStorage
docs/             BRD dan PRD
```

Untuk menambah atau mengubah topik, edit `lib/curriculum.ts`. Halaman, navigasi, dan kotak "Dibangun dari / Dipakai di" dibuat otomatis dari file itu. Untuk mengisi materi sebuah topik, buat `content/<jalur>/<topik>.tsx` dan daftarkan di `content/index.ts`. Setiap materi menerima `lang` dan memakai `pick(lang)` untuk menulis teks dua bahasa; judul di kurikulum ditulis sebagai `{ id, en }`.

`scripts/check.sh <perintah>` menyajikan `out/` di http://localhost:4173 selama perintah berjalan, untuk pengecekan screenshot.

Nomor topik (0.1, 4.4, B10, F5) dan label gambar dihitung otomatis dari urutan di `lib/curriculum.ts` lewat `numberOf()`. Untuk merujuk topik lain di teks pelajaran, pakai `<TopicRef id="dsa/kasus-tepi" lang={lang} />`, jangan menulis nomornya manual.
