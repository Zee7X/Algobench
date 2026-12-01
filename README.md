# Algobench

Belajar struktur data, algoritma, dan studi kasus backend serta frontend lewat mesin interaktif. Gratis, dalam Bahasa Indonesia dan English.

- Kebutuhan bisnis: [docs/BRD.md](docs/BRD.md)
- Kebutuhan produk: [docs/PRD.md](docs/PRD.md)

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

## Status materi

| Jalur | Topik selesai |
|---|---|
| DSA | 0.2 Big-O, 1.4 Stack, 1.5 Queue, 2.2 Hash map, 4.1 Binary search |
| Backend | B1 N+1 query |
| Latihan | 3 latihan review kode |

Topik lain sudah punya halaman dan relasi, tapi masih bertuliskan "sedang disiapkan".

## Struktur

```
app/[lang]/       Route per bahasa: /id/... dan /en/... (beranda, dsa, backend, frontend, practice, about)
app/(root)/       "/" mengarahkan ke /id/ atau /en/ sesuai bahasa browser
lib/i18n.ts       Bahasa yang didukung dan teks antarmuka
components/       Komponen halaman
components/iso/   Kit visual Anatomy (MIT, lihat components/iso/LICENSE)
content/          Materi per topik dan latihan; content/index.ts menandai topik yang siap
figures/          Figure interaktif per topik: model.ts (angka) dan komponen figure
lib/curriculum.ts Daftar modul dan topik, urutan, serta relasi "dibangun dari"
lib/progress.ts   Progres belajar di localStorage
docs/             BRD dan PRD
```

Untuk menambah atau mengubah topik, edit `lib/curriculum.ts`. Halaman, navigasi, dan kotak "Dibangun dari / Dipakai di" dibuat otomatis dari file itu. Untuk mengisi materi sebuah topik, buat `content/<jalur>/<topik>.tsx` dan daftarkan di `content/index.ts`. Setiap materi menerima `lang` dan memakai `pick(lang)` untuk menulis teks dua bahasa; judul di kurikulum ditulis sebagai `{ id, en }`.

`scripts/check.sh <perintah>` menyajikan `out/` di http://localhost:4173 selama perintah berjalan, untuk pengecekan screenshot.

## Atribusi

Figure isometrik dibangun dengan kit [Anatomy](https://github.com/wheresryan22/anatomy) karya Ryan, berlisensi MIT.
