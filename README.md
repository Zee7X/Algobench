# Algobench

**Cara kerja aplikasi yang Anda pakai setiap hari, dijelaskan dengan gambar yang bisa Anda gerakkan sendiri.**

Buka situsnya: **https://zee7x.github.io/Algobench/**

![Beranda Algobench](docs/screenshots/beranda.png)

## Apa itu Algobench?

Algobench adalah situs belajar gratis tentang ide-ide di balik perangkat lunak: bagaimana data disusun, bagaimana komputer mencari dan mengurutkan dengan cepat, dan masalah apa yang muncul saat sebuah aplikasi dipakai ribuan orang sekaligus.

Setiap topik dijelaskan dengan **gambar interaktif**. Anda menekan Putar atau Maju, lalu melihat langkah demi langkah apa yang sebenarnya terjadi, dengan penjelasan dalam bahasa sehari-hari di setiap langkah. Anda tidak perlu bisa membaca kode. Bagi yang bisa, contoh kodenya tersedia di bagian yang bisa dibuka.

- **Untuk pemula maupun programmer.** Ringkasan sederhana tampil lebih dulu; detail teknis dilipat di bawahnya.
- **Dua bahasa.** Bahasa Indonesia dan English, dengan isi yang sama.
- **Gratis dan tanpa akun.** Progres belajar hanya disimpan di browser Anda.

## Isinya

| Jalur | Isi | Contoh pertanyaan yang dijawab |
|---|---|---|
| **Struktur data & algoritma** | 48 topik dalam 11 modul | Kenapa mencari kata di kamus jauh lebih cepat daripada membaca dari halaman pertama? |
| **Studi kasus backend** | 15 topik | Bagaimana dua orang bisa membeli tiket konser terakhir di detik yang sama, dan cara mencegahnya? |
| **Studi kasus frontend** | 12 topik | Kenapa kotak pencarian tidak perlu bertanya ke server setiap kali Anda mengetik satu huruf? |

Ditambah halaman **Latihan** review kode, dan **Kamus istilah** berisi 50 istilah yang dijelaskan dengan bahasa sehari-hari.

## Tampilannya

**Mulai dari sini.** Penjelasan singkat untuk yang belum pernah memprogram: apa arti ketiga jalur, dan cara membaca gambarnya.

![Bagian Mulai dari sini di beranda](docs/screenshots/mulai-dari-sini.png)

**Daftar topik.** Setiap topik bernomor, berurutan dari dasar ke lanjut.

![Daftar topik DSA dengan nomor](docs/screenshots/daftar-topik.png)

**Gambar interaktif.** Kalimat "Perhatikan" memberi tahu apa yang harus dilihat, warna selalu dijelaskan, dan kalimat di bawah gambar menjelaskan setiap langkah.

| Mencari di binary search tree | Mengetik di kotak pencarian (debounce) |
|---|---|
| ![Gambar binary search tree](docs/screenshots/gambar-bst.png) | ![Gambar debounce](docs/screenshots/gambar-debounce.png) |

**Studi kasus nyata.** Contohnya: dua pembeli dan satu tiket terakhir, dan kenapa toko bisa menjual dua tiket untuk satu kursi.

![Gambar race condition dua pembeli](docs/screenshots/gambar-transaction.png)

**Kamus istilah.** Setiap istilah dijelaskan tanpa jargon dan ditautkan ke topik yang membahasnya.

![Halaman Kamus istilah](docs/screenshots/kamus.png)

**Nyaman di ponsel.** Gambar tetap terbaca dan bisa digeser ke samping.

<img src="docs/screenshots/ponsel.png" alt="Tampilan topik di ponsel" width="320">

## Untuk pengembang

Algobench dibuat dengan Next.js sebagai situs statis dan di-deploy otomatis ke GitHub Pages. Cara menjalankan, struktur folder, dan cara menambah topik ada di [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md). Kebutuhan produk dan bisnis ada di [docs/PRD.md](docs/PRD.md) dan [docs/BRD.md](docs/BRD.md).

## Atribusi

Gambar isometrik dibangun dengan kit [Anatomy](https://github.com/wheresryan22/anatomy) karya Ryan, berlisensi MIT.
