# BRD: Algobench

*Business Requirements Document · draf v0.1 · 27 November 2026*

> Nama produk: Algobench. Domain belum dipilih.

## 1. Ringkasan

Algobench adalah web belajar gratis berbahasa Indonesia untuk fundamental pemrograman: struktur data dan algoritma (DSA), lalu studi kasus backend dan frontend. Setiap konsep dijelaskan sebagai **mesin fisik interaktif** yang bisa dimainkan, misalnya hash map sebagai lemari loker atau N+1 query sebagai kereta yang bolak-balik ke gudang. Angka yang ditampilkan berasal dari model simulasi yang sama dengan yang menggerakkan mesinnya.

## 2. Latar belakang dan masalah

1. **AI sudah bisa menulis kode, tapi belum bisa diandalkan untuk menilainya.** Kode buatan AI sering benar untuk contoh kecil namun lambat atau salah di kasus tepi (O(n²) tersembunyi, N+1, off-by-one). Yang bisa menangkapnya hanya orang yang paham fundamental.
2. **Materi DSA yang ada berfokus pada hafalan implementasi dan soal kompetisi**, bukan intuisi biaya dan pemilihan struktur data untuk masalah nyata.
3. **Konsep backend dan frontend diajarkan terpisah dari DSA**, padahal load balancer adalah queue dan heap, cache LRU adalah hash map dan linked list, event loop adalah stack dan queue. Pelajar tidak melihat hubungannya.
4. **Visualisasi yang ada umumnya berupa kotak dan panah**, sulit diingat dan jarang memperlihatkan biaya dengan angka yang jujur.
5. **Materi interaktif berkualitas dalam bahasa Indonesia masih sedikit.**

## 3. Tujuan bisnis

| ID | Tujuan |
|---|---|
| G1 | Menjadi rujukan berbahasa Indonesia untuk *memahami* (bukan menghafal) fundamental pemrograman. |
| G2 | Melatih kemampuan menilai dan me-review kode, termasuk kode buatan AI. |
| G3 | Menghubungkan DSA dengan kasus nyata backend dan frontend dalam satu peta belajar. |
| G4 | Membangun reputasi dan portofolio pemilik proyek di bidang edukasi teknis. |

## 4. Target pengguna

| Persona | Kebutuhan utama |
|---|---|
| **Mahasiswa / bootcamp** | Memahami DSA untuk kuliah dan interview, dengan intuisi yang bertahan lama. |
| **Developer junior (0–3 tahun)** | Tahu kenapa kodenya lambat, kapan memakai struktur data apa, dan konsep BE/FE yang sering muncul di pekerjaan. |
| **Developer yang banyak memakai AI** | Mampu me-review kode AI dan menemukan masalah performa serta kebenaran. |
| **Pengajar / mentor** | Bahan visual yang bisa dipakai di kelas atau ditautkan ke murid. |

## 5. Ruang lingkup

**Termasuk (v1):**
- Kurikulum DSA (modul 0–10), lalu studi kasus backend (B1–B15) dan frontend (F1–F12), dibangun bertahap.
- Satu figure interaktif per topik, beserta penjelasan, contoh kode, dan kuis singkat.
- Peta keterkaitan topik ("dibangun dari" dan "dipakai di").
- Progres belajar tersimpan di perangkat pengguna.
- Bahasa Indonesia.

**Tidak termasuk (v1):**
- Akun pengguna, login, dan sinkronisasi progres antar perangkat.
- Forum, komentar, atau fitur sosial.
- Sertifikat dan sistem pembayaran.
- Menjalankan kode bebas dari pengguna di server.
- Bahasa selain Indonesia.

## 6. Kebutuhan bisnis

| ID | Kebutuhan | Prioritas |
|---|---|---|
| BR1 | Materi gratis dan bisa diakses tanpa mendaftar. | Wajib |
| BR2 | Setiap konsep punya visual interaktif yang perilakunya sesuai kenyataan (angka dari model, bukan karangan). | Wajib |
| BR3 | Urutan belajar jelas: DSA dulu, lalu backend, lalu frontend. | Wajib |
| BR4 | Setiap studi kasus BE/FE menautkan modul DSA dasarnya. | Wajib |
| BR5 | Ada latihan review kode yang melatih menemukan bug dan masalah performa. | Wajib |
| BR6 | Bisa dibuka nyaman di ponsel. | Wajib |
| BR7 | Biaya operasional mendekati nol (hosting statis, tanpa server dan database). | Wajib |
| BR8 | Aksesibel: bisa dipakai dengan keyboard dan menghormati preferensi reduced motion. | Wajib |
| BR9 | Konten mudah ditambah oleh satu orang tanpa mengubah kode aplikasi. | Penting |
| BR10 | Bisa dibagikan per topik (URL per halaman, preview link yang rapi). | Penting |

## 7. Ukuran keberhasilan

Target berikut adalah usulan awal dan perlu disepakati.

| Metrik | Target 6 bulan setelah rilis |
|---|---|
| Topik yang sudah terbit | ≥ 20 topik DSA + ≥ 5 studi kasus |
| Pengunjung unik per bulan | 5.000 |
| Rasio pengunjung yang berinteraksi dengan figure | ≥ 60% |
| Rasio penyelesaian kuis per halaman | ≥ 30% |
| Pengunjung yang kembali dalam 30 hari | ≥ 20% |
| Biaya hosting | ≤ Rp 0–100.000 per bulan |

## 8. Asumsi

1. Pengguna rela belajar tanpa akun; progres di satu perangkat sudah cukup untuk v1.
2. Hosting statis (Vercel atau GitHub Pages) cukup untuk lalu lintas target.
3. Kit visual Anatomy (lisensi MIT) boleh dipakai dengan mencantumkan atribusi.
4. Satu figure membutuhkan sekitar 1–4 jam pengerjaan dengan bantuan AI, ditambah review.

## 9. Kendala

- **Tenaga:** dikerjakan satu orang dibantu AI; kecepatan produksi figure adalah bottleneck utama.
- **Biaya:** tanpa anggaran infrastruktur berbayar.
- **Kualitas:** setiap figure harus lolos audit geometri, line check, dan pengecekan di ponsel sebelum terbit.

## 10. Risiko

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Produksi figure lambat | Rilis molor | Mulai dari 5 topik inti; pakai template figure yang bisa dipakai ulang. |
| Visual indah tapi tidak mengajarkan | Pengguna bingung | Setiap figure diuji ke 2–3 pelajar sebelum terbit; selalu ada penjelasan teks dan kuis. |
| Angka simulasi tidak akurat | Kredibilitas turun | Asumsi angka ditulis di caption; model dipisah dan bisa diperiksa. |
| Halaman berat di ponsel | Pengguna pergi | Anggaran ukuran halaman; animasi berhenti saat di luar layar. |
| Progres hilang saat ganti perangkat | Frustrasi | Komunikasikan jelas; fitur ekspor/impor progres; akun dipertimbangkan di v2. |

## 11. Pemangku kepentingan

| Peran | Tanggung jawab |
|---|---|
| Pemilik produk | Prioritas materi, keputusan akhir, review konten. |
| Pengembang (dibantu AI) | Aplikasi Next.js, figure, dan konten. |
| Penguji pelajar | Mencoba figure baru dan memberi masukan. |

## 12. Pertanyaan terbuka

1. Nama final dan domain.
2. Apakah akan ada monetisasi di masa depan (donasi, kelas berbayar, sponsor)? Ini memengaruhi kebutuhan akun di v2.
3. Apakah konten dibuka sebagai open source agar komunitas bisa berkontribusi?
4. Apakah perlu tema gelap di v1?
5. Bahasa pemrograman untuk contoh kode: JavaScript/TypeScript saja, atau ditambah Python?
