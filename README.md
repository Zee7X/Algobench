# Algobench

Belajar struktur data, algoritma, dan studi kasus backend serta frontend lewat mesin interaktif. Gratis dan berbahasa Indonesia.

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

## Struktur

```
app/              Route: beranda, /dsa, /backend, /frontend, /tentang
components/       Komponen halaman
components/iso/   Kit visual Anatomy (MIT, lihat components/iso/LICENSE)
lib/curriculum.ts Daftar modul dan topik, urutan, serta relasi "dibangun dari"
lib/progress.ts   Progres belajar di localStorage
docs/             BRD dan PRD
```

Untuk menambah atau mengubah topik, edit `lib/curriculum.ts`. Halaman, navigasi, dan kotak "Dibangun dari / Dipakai di" dibuat otomatis dari file itu.

## Atribusi

Figure isometrik dibangun dengan kit [Anatomy](https://github.com/wheresryan22/anatomy) karya Ryan, berlisensi MIT.
