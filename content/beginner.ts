// Beginner text for every topic, written for someone who has never programmed.
// watch: one sentence above the figure, naming the single thing to look at.
// gist:  the plain-language summary shown first in the "In short" box; the technical version folds under it.
import type { Text } from "@/lib/i18n";

export interface Plain {
  watch: Text;
  gist: Text;
}

const p = (watchId: string, watchEn: string, gistId: string, gistEn: string): Plain => ({ watch: { id: watchId, en: watchEn }, gist: { id: gistId, en: gistEn } });

export const BEGINNER: Record<string, Plain> = {
  // Module 0: thinking in cost
  "dsa/algoritma": p(
    "angka di pojok kanan bawah bertambah satu setiap kali satu angka dibandingkan. Daftar yang lebih panjang berarti lebih banyak langkah.",
    "the number in the bottom-right corner goes up by one every time a number is compared. A longer list means more steps.",
    "Algoritma adalah urutan langkah untuk menyelesaikan tugas, seperti resep. Untuk mencari angka terbesar, kita melihat angka satu per satu dan mengingat yang terbesar sejauh ini. Makin panjang daftarnya, makin banyak langkahnya, dan itulah yang dimaksud \"biaya\" sebuah algoritma.",
    "An algorithm is a sequence of steps for getting a task done, like a recipe. To find the largest number, we look at the numbers one by one and remember the biggest so far. The longer the list, the more steps, and that's what we mean by an algorithm's \"cost\".",
  ),
  "dsa/big-o": p(
    "geser jumlah data ke kanan dan bandingkan tinggi kelima tiang. Ada yang hampir diam, ada yang melesat ke atas.",
    "slide the amount of data to the right and compare the five pillars. Some barely move; some shoot upwards.",
    "Big-O adalah cara singkat menyebut seberapa cepat pekerjaan bertambah berat saat datanya bertambah. Ada pekerjaan yang tetap ringan berapa pun datanya, ada yang naik sebanding, dan ada yang meledak. Untuk data kecil semuanya terasa cepat; perbedaannya baru terasa saat datanya besar.",
    "Big-O is a short way of saying how fast work grows as the data grows. Some work stays light however much data there is, some grows in step, and some explodes. With small data everything feels fast; the difference only shows when the data gets big.",
  ),
  "dsa/kasus": p(
    "pilih letak angka yang dicari. Angka di depan langsung ketemu; angka di belakang atau yang tidak ada butuh semua langkah.",
    "choose where the number you're looking for sits. At the front it's found at once; at the back, or missing, it takes every step.",
    "Pekerjaan yang sama bisa cepat atau lambat tergantung datanya. Mencari barang di laci bisa selesai di percobaan pertama, atau baru di laci terakhir. Saat menilai sebuah cara kerja, yang paling penting biasanya kemungkinan terburuknya.",
    "The same job can be fast or slow depending on the data. Searching drawers might end at the first one, or only at the last. When judging a method, what usually matters most is the worst case.",
  ),
  "dsa/memori": p(
    "bandingkan dua cara membalik urutan: yang satu membuat baris baru, yang lain hanya menukar isi baris yang sama.",
    "compare two ways of reversing a row: one builds a second row, the other just swaps within the same row.",
    "Selain waktu, sebuah cara kerja juga memakai tempat penyimpanan. Membalik urutan buku bisa dilakukan dengan menyusunnya ulang di rak kedua, atau cukup menukar ujung kiri dan kanan di rak yang sama. Hasilnya sama, tapi cara kedua tidak butuh rak tambahan.",
    "Besides time, a method also uses storage space. Reversing a row of books can be done by rebuilding it on a second shelf, or just by swapping the left and right ends on the same shelf. Same result, but the second way needs no extra shelf.",
  ),
  "dsa/biaya-tersembunyi": p(
    "hitung pengecekan di pojok kanan bawah. Satu baris kode yang terlihat sederhana ternyata memeriksa seluruh daftar setiap kali.",
    "count the checks in the bottom-right corner. One line of code that looks simple turns out to check the whole list every time.",
    "Kadang satu perintah pendek menyimpan banyak kerja di dalamnya. \"Apakah nama ini sudah ada di daftar?\" terdengar ringan, tapi komputer harus membaca daftar dari awal setiap kali ditanya. Kalau pertanyaan itu diulang untuk setiap nama, pekerjaannya membengkak.",
    "Sometimes one short instruction hides a lot of work. \"Is this name already on the list?\" sounds light, but the computer has to read the list from the start every time it's asked. Ask it once per name and the work balloons.",
  ),

  // Module 1: linear data structures
  "dsa/array": p(
    "saat baris penuh, semua isinya dipindah ke baris baru yang dua kali lebih panjang. Itu jarang terjadi, jadi rata-ratanya tetap murah.",
    "when the row is full, everything moves to a new row twice as long. That's rare, so on average it stays cheap.",
    "Array adalah deretan loker bernomor mulai dari 0. Karena nomornya urut, komputer bisa langsung membuka loker mana pun tanpa mencari. Kalau loker penuh, disiapkan deretan baru yang lebih panjang dan semua isinya dipindahkan.",
    "An array is a row of lockers numbered from 0. Because the numbers are in order, the computer can open any locker straight away without searching. When the lockers are full, a longer row is set up and everything is moved across.",
  ),
  "dsa/linked-list": p(
    "untuk menyisipkan, komputer berjalan dari kotak pertama mengikuti panah. Begitu sampai, cukup dua panah yang diubah.",
    "to insert, the computer walks from the first box following the arrows. Once there, only two arrows change.",
    "Linked list seperti permainan berburu harta: setiap kotak menyimpan isi dan petunjuk ke kotak berikutnya. Menyisipkan kotak baru mudah, cukup ubah petunjuknya. Tapi untuk sampai ke kotak ke-50, kita harus mengikuti petunjuk satu per satu dari awal.",
    "A linked list is like a treasure hunt: each box holds something and a clue to the next box. Adding a new box is easy, just change the clues. But to reach box 50, you have to follow the clues one by one from the start.",
  ),
  "dsa/array-vs-linked-list": p(
    "ambil isi ke-4. Array langsung melompat ke sana dalam satu langkah; linked list harus berjalan dari awal.",
    "fetch item 4. The array jumps straight there in one step; the linked list has to walk from the start.",
    "Array bagus untuk mengambil isi ke-sekian dengan cepat. Linked list bagus untuk menyisipkan di tengah tanpa menggeser yang lain. Dalam praktik, array hampir selalu menang, karena komputer sangat cepat membaca data yang tersimpan berjajar.",
    "Arrays are good at fetching item number so-and-so quickly. Linked lists are good at inserting in the middle without shifting everything else. In practice, arrays nearly always win, because computers read data stored side by side very quickly.",
  ),
  "dsa/stack": p(
    "piring yang terakhir ditaruh selalu yang pertama diambil. Coba tambah dan ambil beberapa piring.",
    "the last plate put on is always the first one taken off. Try adding and removing a few plates.",
    "Stack adalah tumpukan: yang terakhir ditaruh, yang pertama diambil, seperti tumpukan piring. Tombol Undo di aplikasi bekerja begini: yang dibatalkan selalu perubahan terakhir. Komputer juga memakai tumpukan untuk mengingat pekerjaan yang sedang ditunda.",
    "A stack is a pile: last on, first off, like a stack of plates. The Undo button in apps works this way: it always reverses the latest change. Computers also use a stack to remember jobs they've put on hold.",
  ),
  "dsa/queue": p(
    "yang masuk lebih dulu keluar lebih dulu. Perhatikan dua penanda depan dan belakang berputar mengelilingi baki.",
    "first in, first out. Watch the front and back markers travel round the tray.",
    "Queue adalah antrean: yang datang lebih dulu dilayani lebih dulu, seperti antrean kasir. Printer, pengiriman pesan, dan pemrosesan pesanan memakai antrean supaya semuanya dikerjakan sesuai urutan datang.",
    "A queue is a line: whoever arrives first is served first, like a supermarket checkout. Printers, message delivery and order processing use queues so everything is handled in the order it arrived.",
  ),
  "dsa/deque": p(
    "barang bisa ditambah dan diambil dari kedua ujung, kiri maupun kanan, tanpa menggeser isi di tengah.",
    "items can be added and removed at both ends, left or right, without shifting what's in the middle.",
    "Deque adalah antrean yang bisa dilayani dari dua ujung. Riwayat \"terakhir dilihat\" di toko online contohnya: yang baru masuk di depan, yang paling lama dibuang dari belakang.",
    "A deque is a line that can be served from both ends. A shop's \"recently viewed\" history is an example: new items go in at the front, the oldest drop off the back.",
  ),

  // Module 2: hashing
  "dsa/hash-function": p(
    "setiap huruf diubah menjadi angka, lalu angka-angka itu digabung menjadi satu nomor laci. Kata yang sama selalu masuk laci yang sama.",
    "every letter becomes a number, then those numbers combine into one drawer number. The same word always lands in the same drawer.",
    "Hash function adalah rumus yang mengubah kata menjadi nomor laci. Rumus yang baik menyebar kata-kata ke banyak laci secara merata, sehingga tidak ada laci yang terlalu penuh. Dengan begitu komputer bisa langsung tahu di mana sebuah kata disimpan.",
    "A hash function is a formula that turns a word into a drawer number. A good formula spreads words evenly over many drawers, so no drawer gets too full. That way the computer knows straight away where a word is stored.",
  ),
  "dsa/hash-map": p(
    "ketik nama lalu tekan set atau get. Barang langsung masuk atau diambil dari lacinya, tanpa memeriksa laci lain.",
    "type a name, then press set or get. The item goes straight into its drawer or comes straight out, without checking the others.",
    "Hash map adalah lemari laci tempat setiap barang disimpan menurut namanya. Nama diubah menjadi nomor laci, jadi mengambil barang hampir seketika, berapa pun banyaknya isi lemari. Hampir semua aplikasi memakai ini, misalnya untuk menemukan akun dari email.",
    "A hash map is a chest of drawers where each item is filed by its name. The name becomes a drawer number, so fetching an item is almost instant however full the chest is. Nearly every app uses this, for example to find an account by email.",
  ),
  "dsa/load-factor": p(
    "saat laci mulai penuh, semua barang dipindah ke lemari baru yang dua kali lebih besar, dan antrean di tiap laci menjadi pendek lagi.",
    "when the drawers start filling up, everything moves into a new chest twice the size, and the pile in each drawer gets short again.",
    "Kalau lemari laci terlalu penuh, satu laci bisa berisi banyak barang dan mencarinya jadi lambat. Karena itu, saat isinya sudah sekitar tiga perempat, lemari diganti dengan yang lebih besar dan semua barang ditata ulang. Jarang terjadi, tapi menjaga semuanya tetap cepat.",
    "If a chest of drawers gets too full, one drawer can hold many items and searching it gets slow. So when it's about three-quarters full, the chest is swapped for a bigger one and everything is re-filed. It's rare, but it keeps everything fast.",
  ),
  "dsa/hash-set": p(
    "setiap angka diperiksa sekali saja: \"sudah pernah lihat?\" Jawabannya langsung, tanpa membaca ulang daftar.",
    "each number is checked just once: \"seen it before?\" The answer is instant, without rereading the list.",
    "Hash set adalah daftar yang hanya menjawab satu pertanyaan dengan sangat cepat: \"apakah ini sudah ada?\" Cocok untuk membuang data ganda atau mengecek apakah email sudah terdaftar.",
    "A hash set is a list that answers just one question, very quickly: \"is this already in here?\" It's ideal for removing duplicates or checking whether an email is already registered.",
  ),

  // Module 3: recursion
  "dsa/rekursi": p(
    "tumpukan bertambah tinggi saat setiap pertanyaan menunggu jawaban yang lebih kecil, lalu menyusut lagi saat jawabannya kembali.",
    "the pile grows as each question waits for a smaller answer, then shrinks as the answers come back.",
    "Rekursi berarti menyelesaikan masalah dengan memecahnya menjadi versi yang lebih kecil dari masalah yang sama. Seperti bertanya \"aku urutan ke berapa?\" ke orang di depan, yang bertanya ke orang di depannya, sampai orang paling depan menjawab \"satu\".",
    "Recursion means solving a problem by breaking it into a smaller version of the same problem. Like asking the person in front \"what number am I in the line?\", who asks the person in front of them, until the front person says \"one\".",
  ),
  "dsa/base-case": p(
    "dengan aturan berhenti, tumpukan naik lalu turun lagi. Tanpa aturan itu, tumpukan terus naik sampai menabrak batas.",
    "with a stopping rule, the pile rises and falls again. Without it, the pile keeps rising until it hits the limit.",
    "Rekursi harus punya aturan kapan berhenti. Tanpa aturan itu, pertanyaan terus dioper tanpa akhir sampai komputer kehabisan tempat mencatat, dan program berhenti dengan error.",
    "Recursion must have a rule for when to stop. Without it, the question keeps getting passed along forever until the computer runs out of room to keep track, and the program stops with an error.",
  ),
  "dsa/rekursi-vs-iterasi": p(
    "kedua cara menghasilkan angka yang sama, tapi rekursi menumpuk lima catatan sementara loop hanya butuh dua.",
    "both ways give the same number, but recursion piles up five notes while the loop needs just two.",
    "Banyak masalah bisa diselesaikan dengan rekursi atau dengan mengulang langkah (loop). Hasilnya sama. Rekursi sering lebih mudah dibaca untuk data bercabang, sedangkan loop lebih hemat tempat untuk daftar yang panjang.",
    "Many problems can be solved with recursion or by repeating steps (a loop). The result is the same. Recursion often reads more easily for branching data, while a loop uses less room for long lists.",
  ),

  // Module 4: searching and sorting
  "dsa/binary-search": p(
    "setiap langkah membuang separuh balok yang tersisa. Bandingkan jumlah langkah binary search dengan mencari satu per satu.",
    "every step throws away half the remaining blocks. Compare binary search's step count with searching one by one.",
    "Binary search adalah cara mencari di daftar yang sudah urut dengan selalu membuka bagian tengah, lalu membuang separuh yang pasti salah. Seperti mencari kata di kamus: Anda tidak membaca dari halaman pertama. Sejuta data cukup dicari dalam sekitar 20 langkah.",
    "Binary search finds things in a sorted list by always opening the middle, then dropping the half that must be wrong. Like looking a word up in a dictionary: you don't read from page one. A million items take about 20 steps.",
  ),
  "dsa/binary-search-jawaban": p(
    "setiap tebakan kapasitas langsung membuang separuh pilihan, karena kalau satu kapasitas cukup, semua yang lebih besar pasti cukup.",
    "every capacity guess throws away half the options, because if one capacity works, every bigger one must work too.",
    "Trik membagi dua juga bisa dipakai untuk menebak jawaban, bukan hanya mencari di daftar. Kalau pertanyaannya \"apakah ukuran ini cukup?\" dan jawabannya berubah dari \"tidak\" ke \"ya\" hanya sekali, kita bisa menemukan ukuran terkecil yang cukup dengan sedikit tebakan.",
    "The halving trick also works for guessing an answer, not just searching a list. If the question is \"is this size enough?\" and the answer flips from \"no\" to \"yes\" just once, we can find the smallest size that works with only a few guesses.",
  ),
  "dsa/sorting-sederhana": p(
    "dua balok yang menyala sedang dibandingkan. Hitung perbandingannya, lalu coba data yang hampir urut.",
    "the two lit blocks are being compared. Count the comparisons, then try the nearly sorted data.",
    "Ada beberapa cara sederhana mengurutkan, mirip cara kita menyusun kartu di tangan. Semuanya membandingkan dua angka berulang-ulang. Untuk daftar pendek tidak masalah, tapi untuk daftar panjang jumlah perbandingannya membengkak.",
    "There are a few simple ways to sort, much like arranging cards in your hand. They all compare two numbers over and over. For a short list that's fine, but for a long one the number of comparisons balloons.",
  ),
  "dsa/merge-sort": p(
    "tumpukan dipecah sampai tiap kertas sendirian, lalu disatukan lagi sambil diurutkan. Saat menyatukan, hanya dua kertas paling depan yang dibandingkan.",
    "the pile is split until each paper is alone, then put back together in order. When joining, only the two front papers are compared.",
    "Merge sort mengurutkan dengan memecah tumpukan besar menjadi tumpukan kecil, lalu menggabungkannya kembali sambil diurutkan. Menggabungkan dua tumpukan yang sudah urut itu mudah: cukup bandingkan dua kertas paling depan. Cara ini tetap cepat untuk jutaan data.",
    "Merge sort sorts by breaking a big pile into small piles, then joining them back together in order. Joining two sorted piles is easy: just compare the two front papers. This stays fast even for millions of items.",
  ),
  "dsa/quick-sort": p(
    "satu angka dipilih sebagai patokan. Yang lebih kecil berkumpul di kiri, dan patokan itu langsung berada di tempat akhirnya.",
    "one number is chosen as the marker. Smaller ones gather on its left, and the marker lands in its final place.",
    "Quick sort memilih satu angka sebagai patokan, lalu memisahkan yang lebih kecil ke kiri dan yang lebih besar ke kanan. Ulangi untuk setiap sisi. Biasanya sangat cepat, tapi bisa lambat kalau patokannya selalu angka paling besar.",
    "Quick sort picks one number as a marker, then moves smaller numbers to its left and bigger ones to its right. Repeat for each side. It's usually very fast, but can be slow if the marker is always the largest number.",
  ),
  "dsa/stabilitas-sort": p(
    "lihat orang dengan skor yang sama. Cara pertama menjaga urutan awal mereka; cara kedua mengacaknya.",
    "look at the people with equal scores. The first method keeps their original order; the second scrambles it.",
    "Saat mengurutkan, data yang nilainya sama bisa tetap di urutan aslinya atau tertukar. Ini penting di tabel: kalau Anda mengurutkan pesanan menurut tanggal lalu menurut status, Anda ingin urutan tanggal tetap terjaga di dalam setiap status.",
    "When sorting, items with equal values can stay in their original order or get swapped. This matters in tables: if you sort orders by date and then by status, you want the date order kept within each status.",
  ),

  // Module 5: algorithm patterns
  "dsa/two-pointers": p(
    "dua penanda bergerak dari kedua ujung menuju tengah. Setiap langkah, salah satunya bergeser dan satu kemungkinan tersingkir.",
    "two markers move in from both ends. Each step one of them shifts, and one possibility is ruled out.",
    "Two pointers memakai dua penanda di satu daftar, biasanya dari kedua ujung. Karena daftarnya urut, setiap pengecekan memberi tahu penanda mana yang harus digeser. Masalah yang tadinya butuh membandingkan semua pasangan jadi selesai dalam satu kali jalan.",
    "Two pointers uses two markers in one list, usually starting at both ends. Because the list is sorted, every check tells you which marker to move. A problem that would mean comparing every pair is done in a single pass.",
  ),
  "dsa/sliding-window": p(
    "jendela bergeser satu langkah: satu angka masuk, satu angka keluar. Jumlahnya diperbarui tanpa menghitung ulang semuanya.",
    "the window slides one step: one number comes in, one goes out. The total is updated without adding everything again.",
    "Sliding window melihat potongan data berurutan, misalnya 4 angka sekaligus, lalu menggesernya maju. Daripada menjumlah ulang dari nol, cukup tambah angka yang masuk dan kurangi angka yang keluar. Seperti jendela kereta yang bergerak.",
    "A sliding window looks at a run of data, say 4 numbers at a time, then moves it forward. Instead of adding up from scratch, just add the number coming in and subtract the one going out. Like a moving train window.",
  ),
  "dsa/prefix-sum": p(
    "baris depan menyimpan total berjalan. Setelah itu, jumlah rentang mana pun hanya butuh satu pengurangan.",
    "the front row keeps a running total. After that, the sum of any range takes just one subtraction.",
    "Prefix sum seperti odometer mobil: ia mencatat total sejak awal. Untuk tahu jarak dari kota A ke kota B, cukup kurangi angka odometer di B dengan angka di A, tanpa menjumlah setiap ruas jalan.",
    "A prefix sum is like a car's odometer: it records the total since the start. To find the distance from town A to town B, just subtract the reading at A from the reading at B, without adding up every stretch of road.",
  ),
  "dsa/greedy": p(
    "setiap langkah mengambil koin terbesar yang masih muat. Untuk rupiah hasilnya paling sedikit; untuk koin 1, 3, 4 ternyata tidak.",
    "each step takes the biggest coin that still fits. For rupiah that gives the fewest coins; for coins 1, 3 and 4 it doesn't.",
    "Greedy berarti selalu mengambil pilihan yang terlihat paling bagus saat ini, tanpa menoleh ke belakang. Sering kali hasilnya sudah terbaik, seperti kasir memberi kembalian. Tapi kadang pilihan yang bagus di awal justru menutup jalan ke hasil terbaik.",
    "Greedy means always taking the choice that looks best right now, without looking back. Often that gives the best result, like a cashier giving change. But sometimes a choice that looks good early shuts the door on the best result.",
  ),

  // Module 6: trees
  "dsa/traversal": p(
    "pohonnya sama, hanya waktu pencatatannya berbeda. Bandingkan baris urutan di bawah untuk keempat tombol.",
    "the tree is the same; only when each part is noted down changes. Compare the order row below for all four buttons.",
    "Tree adalah data yang bercabang, seperti silsilah keluarga atau folder di komputer. Menelusuri tree berarti mengunjungi setiap bagiannya tepat sekali. Ada beberapa urutan kunjungan, dan masing-masing cocok untuk keperluan berbeda.",
    "A tree is branching data, like a family tree or the folders on your computer. Traversing a tree means visiting each part exactly once. There are a few visiting orders, each suited to a different job.",
  ),
  "dsa/bst": p(
    "di setiap simpang hanya ada satu pertanyaan, lebih kecil atau lebih besar? Setiap jawaban membuang satu cabang penuh, jadi yang dilihat hanya satu jalur dari atas ke bawah.",
    "every fork asks just one question: smaller or bigger? Each answer throws away a whole branch, so you only ever look along one path from the top down.",
    "Binary search tree menyusun angka seperti pohon dengan satu aturan: di setiap simpang, yang lebih kecil ke kiri dan yang lebih besar ke kanan. Mencari angka cukup mengikuti satu jalur dari atas, dan menambah angka baru tidak perlu menggeser angka lain.",
    "A binary search tree arranges numbers like a tree with one rule: at every fork, smaller goes left and bigger goes right. Finding a number means following one path from the top, and adding a new one doesn't move any other.",
  ),
  "dsa/balancing": p(
    "angka yang sama, dimasukkan dalam urutan berbeda, menghasilkan pohon yang rimbun atau satu garis lurus yang panjang.",
    "the same numbers, added in a different order, make either a bushy tree or one long straight line.",
    "Bentuk pohon tergantung urutan angka dimasukkan. Kalau angka datang sudah urut, pohon menjadi satu garis panjang dan mencarinya selambat membaca daftar. Pohon yang \"menyeimbangkan diri\" memperbaiki bentuknya setiap kali diisi.",
    "A tree's shape depends on the order numbers arrive in. If they arrive already sorted, the tree becomes one long line and searching it is as slow as reading a list. \"Self-balancing\" trees repair their shape each time something is added.",
  ),
  "dsa/b-tree": p(
    "hitung berapa kali harus membaca disk. Kotak yang lebar berisi banyak angka sekaligus, jadi pohonnya pendek dan bacaannya sedikit.",
    "count the disk reads. Wide boxes hold many numbers at once, so the tree is short and needs few reads.",
    "B-tree adalah pohon dengan kotak yang lebar, masing-masing berisi banyak angka. Karena lebar, pohonnya sangat pendek. Ini penting untuk database, karena membaca dari disk jauh lebih lambat daripada berpikir, jadi makin sedikit bacaan makin cepat.",
    "A B-tree is a tree with wide boxes, each holding many numbers. Because they're wide, the tree is very short. That matters for databases, because reading from disk is far slower than thinking, so fewer reads means faster.",
  ),
  "dsa/trie": p(
    "setiap langkah ke bawah adalah satu huruf. Kata-kata yang awalnya sama berbagi jalur yang sama.",
    "every step down is one letter. Words that start the same share the same path.",
    "Trie menyimpan kata huruf demi huruf, seperti kamus yang dipecah menjadi cabang. Kata yang awalnya sama berbagi cabang. Itu sebabnya saran saat mengetik di kotak pencarian bisa muncul begitu cepat.",
    "A trie stores words letter by letter, like a dictionary split into branches. Words that start the same share a branch. That's why suggestions can appear so quickly as you type in a search box.",
  ),

  // Module 7: heaps
  "dsa/heap": p(
    "angka terkecil selalu berada di puncak. Saat angka baru masuk atau puncak diambil, beberapa angka bertukar tempat naik atau turun.",
    "the smallest number always sits on top. When a new number arrives or the top is taken, a few numbers swap places up or down.",
    "Heap adalah susunan yang selalu tahu barang paling penting ada di mana, seperti ruang IGD yang selalu tahu pasien paling gawat. Tidak semuanya diurutkan; yang dijaga hanya satu hal: yang terpenting ada di puncak.",
    "A heap is an arrangement that always knows where the most important item is, like an emergency room that always knows the most urgent patient. Not everything is sorted; it only keeps one promise: the most important is on top.",
  ),
  "dsa/top-k": p(
    "angka di puncak tumpukan kecil adalah batas masuk. Angka baru yang lebih kecil langsung diabaikan.",
    "the number on top of the small pile is the entry bar. Any new number below it is skipped straight away.",
    "Untuk mencari beberapa yang terbesar dari aliran data, misalnya 10 produk terlaris, kita tidak perlu mengurutkan semuanya. Cukup simpan 10 yang terbaik sejauh ini dan bandingkan setiap data baru dengan yang terlemah di antara mereka.",
    "To find the few largest items in a stream of data, say the 10 best-selling products, you don't need to sort everything. Just keep the best 10 so far and compare each new item with the weakest of them.",
  ),

  // Module 8: graphs
  "dsa/representasi-graph": p(
    "peta yang sama disimpan dua cara: daftar tetangga setiap tempat, atau tabel lengkap berisi semua pasangan.",
    "the same map stored two ways: a list of each place's neighbours, or a full table of every pair.",
    "Graph adalah titik-titik yang dihubungkan garis, seperti kota dan jalan, atau orang dan pertemanan. Komputer bisa menyimpannya sebagai daftar tetangga setiap titik, atau sebagai tabel besar. Daftar tetangga biasanya jauh lebih hemat.",
    "A graph is points joined by lines, like towns and roads, or people and friendships. A computer can store it as a list of each point's neighbours, or as one big table. The neighbour list is usually far leaner.",
  ),
  "dsa/bfs": p(
    "penjelajahan menyebar seperti riak air: semua tempat yang berjarak satu jalan dulu, lalu yang berjarak dua.",
    "the search spreads like ripples on water: every place one road away first, then every place two away.",
    "BFS menjelajahi peta lapis demi lapis dari satu titik awal. Hasilnya adalah rute dengan jumlah jalan paling sedikit ke setiap tempat. Fitur \"orang yang mungkin Anda kenal\" di media sosial memakai ide ini.",
    "BFS explores a map layer by layer from one starting point. The result is the route with the fewest roads to every place. The \"people you may know\" feature on social media uses this idea.",
  ),
  "dsa/dfs": p(
    "penjelajahan masuk sejauh mungkin di satu jalur, lalu mundur ke percabangan terakhir saat menemui jalan buntu.",
    "the search goes as far as it can down one path, then backs up to the last fork at a dead end.",
    "DFS menjelajahi peta seperti menjelajah gua: ikuti satu lorong sampai buntu, lalu kembali ke percabangan terakhir dan coba lorong lain. Cocok untuk memeriksa apakah dua tempat terhubung atau apakah ada jalan yang berputar.",
    "DFS explores a map like exploring a cave: follow one tunnel to a dead end, then go back to the last fork and try another. It's good for checking whether two places are connected, or whether a path loops back on itself.",
  ),
  "dsa/dijkstra": p(
    "angka di jalan adalah panjangnya. Rute dengan jalan paling sedikit ternyata bukan rute terpendek.",
    "the numbers on the roads are their lengths. The route with the fewest roads turns out not to be the shortest.",
    "Dijkstra mencari rute terpendek menurut panjang jalan, seperti aplikasi peta. Caranya: selalu urus dulu tempat terdekat yang belum selesai, lalu perbarui jarak ke tetangganya. Jalan memutar kadang lebih cepat daripada jalan pintas.",
    "Dijkstra finds the shortest route by road length, like a maps app. The method: always deal with the nearest unfinished place first, then update the distances to its neighbours. A detour is sometimes quicker than a shortcut.",
  ),
  "dsa/topological-sort": p(
    "sebuah tugas baru boleh jalan setelah semua tugas yang ia tunggu selesai. Angka \"tunggu\" berkurang setiap kali satu tugas selesai.",
    "a task may only start once every task it's waiting for is done. The \"waits\" number drops each time a task finishes.",
    "Topological sort menyusun urutan pekerjaan yang saling bergantung, seperti berpakaian: kaus kaki sebelum sepatu. Kalau ada dua pekerjaan yang saling menunggu, tidak ada urutan yang mungkin, dan cara ini akan mendeteksinya.",
    "A topological sort orders jobs that depend on each other, like getting dressed: socks before shoes. If two jobs wait on each other, no order is possible, and this method detects it.",
  ),
  "dsa/union-find": p(
    "setiap orang menunjuk ke atasannya. Dua orang satu kelompok kalau ujung tunjukannya sampai ke ketua yang sama.",
    "everyone points at their boss. Two people are in the same group if their arrows lead to the same leader.",
    "Union-find melacak kelompok yang terus bergabung, misalnya akun-akun yang ternyata milik orang yang sama. Setiap kelompok punya satu ketua. Untuk tahu apakah dua orang satu kelompok, cukup cek apakah ketuanya sama.",
    "Union-find keeps track of groups that keep merging, such as accounts that turn out to belong to the same person. Each group has one leader. To check whether two people are in the same group, just check whether they share a leader.",
  ),

  // Module 9: dynamic programming
  "dsa/memoization": p(
    "tanpa catatan, pertanyaan yang sama dihitung berkali-kali. Dengan catatan, setiap jawaban dihitung sekali lalu dipakai ulang.",
    "without notes, the same question is worked out again and again. With notes, each answer is worked out once and reused.",
    "Memoization berarti mencatat jawaban yang sudah dihitung, supaya pertanyaan yang sama tidak dihitung ulang. Seperti siswa yang menulis hasil hitungan di pinggir kertas dan melihatnya lagi saat dibutuhkan.",
    "Memoization means writing down answers you've already worked out, so the same question isn't worked out again. Like a student jotting results in the margin and glancing back when they're needed.",
  ),
  "dsa/tabulation": p(
    "setiap kotak diisi dari dua kotak yang sudah terisi: di atasnya dan di kirinya. Jawaban akhirnya ada di pojok terakhir.",
    "each cell is filled from two cells already done: the one above and the one to its left. The final answer is in the last corner.",
    "Tabulation menyelesaikan masalah besar dengan mengisi tabel jawaban dari yang paling kecil dulu. Setiap kotak hanya butuh kotak yang sudah terisi, jadi tidak ada yang dihitung dua kali.",
    "Tabulation solves a big problem by filling a table of answers from the smallest first. Each cell only needs cells that are already filled, so nothing is worked out twice.",
  ),
  "dsa/dp-klasik": p(
    "setiap kotak dihitung dari kotak-kotak sebelumnya. Untuk kembalian 6 dengan koin 1, 3, 4, cara ini menemukan 2 koin, bukan 3.",
    "each cell is worked out from earlier cells. For change of 6 with coins 1, 3 and 4, this finds 2 coins, not 3.",
    "Beberapa soal klasik, seperti kembalian dengan koin paling sedikit atau mencari bagian yang sama dari dua teks, diselesaikan dengan tabel jawaban. Jawaban besar disusun dari jawaban-jawaban kecil yang sudah tercatat.",
    "A few classic problems, such as giving change with the fewest coins or finding the shared part of two texts, are solved with a table of answers. The big answer is built from small answers already written down.",
  ),

  // Module 10: correctness and reviewing AI code
  "dsa/invariant": p(
    "di setiap langkah, janji \"ini yang terbesar sejauh ini\" diperiksa. Kalau janji itu rusak sekali saja, hasil akhirnya pasti salah.",
    "at every step, the promise \"this is the biggest so far\" is checked. If it breaks even once, the final answer must be wrong.",
    "Invariant adalah satu kalimat yang harus tetap benar di setiap putaran sebuah proses. Kalau kalimat itu benar di awal dan tetap benar setelah setiap langkah, hasil akhirnya pasti benar. Ini cara memeriksa kode tanpa mencoba semua kemungkinan.",
    "An invariant is one sentence that must stay true on every round of a process. If it's true at the start and stays true after every step, the final result must be right. It's a way of checking code without trying every possibility.",
  ),
  "dsa/kasus-tepi": p(
    "contoh biasa lulus, tapi input yang aneh (kosong, sangat besar) gagal. Bandingkan dengan versi yang diperbaiki.",
    "the ordinary example passes, but the odd inputs (empty, very large) fail. Compare with the fixed version.",
    "Kasus tepi adalah input di batas: daftar kosong, satu barang, angka nol, angka sangat besar. Kode yang bekerja untuk contoh biasa sering rusak di sini. Membiasakan diri mencoba input-input ini mencegah banyak kesalahan.",
    "Edge cases are inputs at the limits: an empty list, one item, zero, a huge number. Code that works for ordinary examples often breaks here. Getting into the habit of trying these inputs prevents a lot of mistakes.",
  ),
  "dsa/floating-point": p(
    "0,1 ditambah sepuluh kali seharusnya 1, tapi komputer mendapat 0,9999999999999999. Dengan bilangan bulat, hasilnya tepat.",
    "0.1 added ten times should be 1, but the computer gets 0.9999999999999999. With whole numbers, it's exact.",
    "Komputer menyimpan angka desimal dengan cara yang tidak selalu tepat, sama seperti 1/3 tidak bisa ditulis tepat sebagai 0,333…. Selisihnya sangat kecil tapi bisa menumpuk. Untuk uang, simpan dalam satuan terkecil (sen atau rupiah utuh).",
    "Computers store decimal numbers in a way that isn't always exact, just as 1/3 can't be written exactly as 0.333…. The error is tiny but can add up. For money, store amounts in the smallest unit (cents, or whole rupiah).",
  ),
  "dsa/review-kode-ai": p(
    "pencarian berhenti satu langkah terlalu cepat dan melewatkan angka terakhir. Bedanya hanya satu tanda di kode.",
    "the search stops one step too early and misses the last number. The difference is a single character in the code.",
    "Asisten AI bisa menulis kode dalam hitungan detik, dan kodenya sering terlihat benar. Kesalahannya biasanya tersembunyi di batas perulangan, kasus tepi, atau kerja yang tidak terlihat. Topik ini melatih cara memeriksanya.",
    "AI assistants can write code in seconds, and it often looks right. Its mistakes usually hide in loop boundaries, edge cases, or hidden work. This topic practises how to check it.",
  ),

  // Backend
  "backend/n-plus-one": p(
    "hitung tiang yang menyala. Setiap tiang adalah satu kali bertanya ke database. Cara pertama bertanya berkali-kali; cara kedua hanya dua kali.",
    "count the lit posts. Each post is one question to the database. The first way asks many times; the second asks just twice.",
    "N+1 adalah kesalahan umum saat aplikasi mengambil data: ia bertanya ke database sekali untuk daftar, lalu sekali lagi untuk setiap baris. Seperti belanja dengan bolak-balik ke toko untuk setiap barang, padahal bisa membawa daftar belanja sekaligus.",
    "N+1 is a common mistake when an app fetches data: it asks the database once for a list, then once more for every row. Like shopping with a separate trip for every item, when you could bring the whole list at once.",
  ),
  "backend/index-database": p(
    "tanpa index, semua baris dibaca satu per satu. Dengan index, komputer langsung menuju baris yang dicari.",
    "without an index, every row is read one by one. With an index, the computer goes straight to the rows it wants.",
    "Index database seperti indeks di belakang buku: daftar urut yang menunjuk ke halaman yang tepat. Tanpa index, database harus membaca seluruh tabel untuk menemukan beberapa baris, dan makin besar tabelnya, makin lambat.",
    "A database index is like the index at the back of a book: a sorted list pointing to the right page. Without one, the database has to read the whole table to find a few rows, and the bigger the table, the slower that gets.",
  ),
  "backend/pagination": p(
    "cara pertama membaca lalu membuang semua baris sebelum halaman yang diminta. Cara kedua langsung melompat ke sana.",
    "the first way reads and throws away every row before the page you asked for. The second jumps straight there.",
    "Pagination adalah membagi daftar panjang menjadi halaman. Cara yang umum membuat halaman yang jauh makin lambat, karena database menghitung dari awal setiap kali. Cara yang lebih baik mengingat di mana halaman terakhir berhenti.",
    "Pagination splits a long list into pages. The common way makes far pages slower and slower, because the database counts from the start every time. A better way remembers where the last page stopped.",
  ),
  "backend/cache-lru": p(
    "tempat cache hanya tiga. Saat penuh, yang dibuang adalah yang paling lama tidak dipakai, sehingga yang sering dipakai tetap tersimpan.",
    "the cache has only three slots. When it's full, whatever has gone unused longest is thrown out, so popular items stay.",
    "Cache adalah tempat menyimpan salinan data yang sering diminta, supaya tidak perlu diambil dari database setiap kali. Karena tempatnya terbatas, harus ada aturan apa yang dibuang saat penuh. Aturan yang umum: buang yang paling lama tidak dipakai.",
    "A cache keeps copies of data that's asked for often, so it needn't be fetched from the database every time. Space is limited, so there must be a rule for what to throw out when it's full. A common rule: throw out whatever has gone unused the longest.",
  ),
  "backend/cache-invalidation": p(
    "saat salinan kedaluwarsa, enam pengguna datang bersamaan. Tanpa pengaman, keenamnya bertanya ke database; dengan pengaman, cukup satu.",
    "when the copy expires, six users arrive at once. Without protection all six ask the database; with protection, just one does.",
    "Salinan di cache harus diganti saat data aslinya berubah, kalau tidak pengguna melihat data lama. Bahaya terbesar muncul saat salinan yang sangat sering diminta kedaluwarsa, dan ribuan permintaan menyerbu database bersamaan.",
    "Copies in a cache must be replaced when the real data changes, or users see old data. The biggest danger is when a very popular copy expires and thousands of requests rush the database at once.",
  ),
  "backend/connection-pool": p(
    "tiga koneksi dipakai bergantian oleh enam permintaan. Tanpa pool, setiap permintaan membuka koneksi baru dan sebagian ditolak.",
    "three connections are shared in turn by six requests. Without a pool, each request opens a new one and some are refused.",
    "Membuka sambungan ke database itu lambat, dan jumlahnya dibatasi. Connection pool membuka beberapa sambungan sekali di awal, lalu meminjamkannya bergantian, seperti antrean taksi di bandara.",
    "Opening a connection to a database is slow, and the number allowed is limited. A connection pool opens a few connections once, then lends them out in turn, like a taxi rank at an airport.",
  ),
  "backend/rate-limiter": p(
    "batasnya 3 permintaan per 10 detik. Perhatikan detik 7 sampai 12: cara pertama meloloskan terlalu banyak.",
    "the limit is 3 requests per 10 seconds. Watch seconds 7 to 12: the first method lets too many through.",
    "Rate limiter membatasi berapa banyak permintaan yang boleh dikirim satu pengguna dalam waktu tertentu. Ini melindungi server dari bot dan penyalahgunaan, seperti satpam yang membatasi pengunjung yang masuk.",
    "A rate limiter caps how many requests one user may send in a given time. It protects servers from bots and abuse, like a guard limiting how many visitors go in.",
  ),
  "backend/load-balancer": p(
    "pekerjaan berat menumpuk di satu server kalau dibagi bergiliran saja. Membagi ke server yang paling santai membuatnya lebih rata.",
    "heavy work piles up on one server if it's just shared in turn. Sending it to the least busy server evens things out.",
    "Load balancer membagi pengunjung ke beberapa server, supaya tidak ada yang kewalahan. Seperti petugas yang mengarahkan pembeli ke kasir yang antreannya paling pendek.",
    "A load balancer spreads visitors over several servers so none is overwhelmed. Like someone directing shoppers to the checkout with the shortest line.",
  ),
  "backend/consistent-hashing": p(
    "saat server keempat ditambah, hitung data yang pindah tempat. Cara kedua memindahkan jauh lebih sedikit.",
    "when a fourth server is added, count the data that changes place. The second method moves far less.",
    "Saat data dibagi ke beberapa server, menambah satu server bisa memaksa hampir semua data pindah. Consistent hashing menyusun server di sebuah lingkaran, sehingga server baru hanya mengambil sebagian kecil data.",
    "When data is split across servers, adding one server can force nearly all of it to move. Consistent hashing arranges servers on a circle, so a new server only takes a small share of the data.",
  ),
  "backend/message-queue": p(
    "tanpa antrean, setiap pengguna menunggu email terkirim. Dengan antrean, pengguna langsung selesai dan email dikirim di belakang layar.",
    "without a queue, every user waits for the email to send. With a queue, users are done at once and email goes out behind the scenes.",
    "Pekerjaan yang lambat dan tidak perlu ditunggu, seperti mengirim email, ditaruh di antrean dan dikerjakan oleh program terpisah. Seperti pelayan restoran yang menempel pesanan di dapur, lalu kembali melayani tamu.",
    "Slow work nobody needs to wait for, such as sending email, is put in a queue and handled by a separate program. Like a waiter clipping an order up in the kitchen, then going back to the guests.",
  ),
  "backend/transaction": p(
    "Ana dan Budi membeli tiket terakhir di saat yang sama. Cara pertama menjual dua tiket untuk satu kursi.",
    "Ana and Budi buy the last ticket at the same moment. The first method sells two tickets for one seat.",
    "Saat dua orang mengubah data yang sama di detik yang sama, hasilnya bisa salah tanpa ada pesan error. Database punya cara untuk menjadikan \"periksa lalu ubah\" satu langkah yang tidak bisa disela, sehingga hanya satu yang berhasil.",
    "When two people change the same data in the same second, the result can be wrong without any error message. Databases have ways to make \"check, then change\" a single step nothing can interrupt, so only one succeeds.",
  ),
  "backend/idempotency": p(
    "jawaban hilang di jaringan dan aplikasi mencoba lagi. Tanpa kunci, pengguna ditagih dua kali; dengan kunci, tetap sekali.",
    "the reply gets lost on the network and the app tries again. Without a key, the user is charged twice; with one, still once.",
    "Jaringan kadang kehilangan jawaban, sehingga aplikasi mencoba lagi. Untuk hal seperti pembayaran, server harus bisa mengenali bahwa permintaan kedua sama dengan yang pertama, supaya tidak menagih dua kali.",
    "Networks sometimes lose a reply, so apps try again. For things like payments, the server must recognise that the second request is the same as the first, so it doesn't charge twice.",
  ),
  "backend/replication": p(
    "nama baru sudah tersimpan di database utama, tapi salinannya belum diperbarui. Pengguna yang membaca dari salinan melihat nama lama.",
    "the new name is saved in the main database, but the copy hasn't caught up. A user reading from the copy sees the old name.",
    "Database sering disalin ke beberapa server untuk membagi beban dan berjaga-jaga kalau satu mati. Salinannya selalu sedikit tertinggal, jadi kadang pengguna melihat data lama sesaat setelah mengubahnya.",
    "Databases are often copied to several servers to share the load and in case one dies. The copies always lag slightly, so users may briefly see old data right after changing it.",
  ),
  "backend/sharding": p(
    "mencari menurut nomor pengguna cukup bertanya ke satu database. Mencari menurut negara harus bertanya ke ketiganya.",
    "looking up by user number asks just one database. Looking up by country has to ask all three.",
    "Saat data terlalu besar untuk satu database, ia dipotong dan disimpan di beberapa database. Pertanyaan yang sesuai cara memotongnya cepat; pertanyaan lain harus bertanya ke semua potongan.",
    "When data is too big for one database, it's cut up and kept in several. Questions that match how it was cut are fast; other questions have to ask every piece.",
  ),
  "backend/circuit-breaker": p(
    "saat layanan pembayaran mati, cara pertama terus menunggu jawaban. Pemutus berhenti bertanya sebentar, lalu mencoba lagi dengan hati-hati.",
    "when the payment service is down, the first way keeps waiting for answers. The breaker stops asking for a while, then carefully tries again.",
    "Aplikasi bergantung pada layanan lain. Kalau satu layanan mati dan aplikasi terus menunggunya, aplikasi ikut macet. Circuit breaker bekerja seperti sekring listrik: putuskan sambungan ke bagian yang rusak, lalu sambungkan lagi setelah pulih.",
    "Apps depend on other services. If one goes down and the app keeps waiting on it, the app jams too. A circuit breaker works like a fuse box: cut off the broken part, then reconnect once it recovers.",
  ),

  // Frontend
  "frontend/event-loop": p(
    "pekerjaan berjalan satu per satu. Lihat urutan huruf yang tercetak: yang dijadwalkan \"secepatnya\" tetap harus menunggu giliran.",
    "work runs one thing at a time. Watch the order the letters print in: things scheduled \"as soon as possible\" still wait their turn.",
    "Halaman web hanya bisa mengerjakan satu hal pada satu waktu, seperti satu kasir. Pekerjaan lain menunggu di antrean. Kalau satu pekerjaan berjalan lama, tombol tidak bereaksi dan halaman terasa beku.",
    "A web page can only do one thing at a time, like a single cashier. Other work waits in line. If one job runs for a long time, buttons stop responding and the page feels frozen.",
  ),
  "frontend/event-bubbling": p(
    "klik dimulai di tombol, lalu naik ke setiap bagian yang membungkusnya. Satu pendengar di atas cukup untuk semua tombol.",
    "the click starts at the button, then travels up through every part wrapped around it. One listener higher up is enough for every button.",
    "Saat Anda mengklik tombol di halaman, kliknya tidak berhenti di tombol itu. Ia naik melewati semua bagian yang membungkus tombol, sampai ke atas halaman. Karena itu satu pendengar di bagian atas bisa menangani klik di banyak tombol sekaligus.",
    "When you click a button on a page, the click doesn't stop at that button. It travels up through every part wrapped around it, all the way to the top of the page. That's why one listener higher up can handle clicks on many buttons at once.",
  ),
  "frontend/virtual-dom": p(
    "satu item baru ditambah di atas daftar. Tanpa label, semua item ditulis ulang; dengan label, hanya satu yang ditambah.",
    "one new item is added at the top of a list. Without labels, every item is rewritten; with labels, just one is added.",
    "Mengubah tampilan halaman itu mahal bagi browser. Karena itu, library seperti React membandingkan tampilan lama dan baru, lalu hanya mengubah bagian yang benar-benar berbeda. Memberi setiap item label unik membantu perbandingan itu.",
    "Changing what's on a page is expensive for a browser. So libraries like React compare the old and new views, then change only the parts that really differ. Giving each item a unique label helps that comparison.",
  ),
  "frontend/re-render": p(
    "satu ketikan membuat semua bagian halaman digambar ulang. Dengan pengaman, bagian yang tidak berubah melewatkan gambar ulang.",
    "one keystroke redraws every part of the page. With protection, parts that didn't change skip the redraw.",
    "Saat sesuatu di halaman berubah, bagian itu dan semua isinya digambar ulang, meski sebagian besar tidak berubah. Biasanya tidak terasa, tapi di halaman besar bisa membuat ketikan tersendat. Ada cara untuk melewatkan bagian yang tidak berubah.",
    "When something on a page changes, that part and everything inside it is redrawn, even if most of it didn't change. Usually you don't notice, but on a big page typing can start to stutter. There are ways to skip the parts that didn't change.",
  ),
  "frontend/debounce-throttle": p(
    "hitung balok hijau di baris depan. Setiap balok hijau adalah satu kali situs bertanya ke server. Makin sedikit, makin ringan kerja server.",
    "count the green blocks in the front row. Each one is a time the site asks the server. Fewer means less work for the server.",
    "Saat Anda mengetik di kotak pencarian, situs tidak perlu bertanya ke server untuk setiap huruf. Ia bisa menunggu Anda berhenti sejenak, atau membatasi seberapa sering bertanya. Server lebih ringan, dan hasilnya tetap muncul tepat waktu.",
    "When you type in a search box, the site doesn't need to ask the server for every letter. It can wait for you to pause, or limit how often it asks. The server does less work, and results still show up in time.",
  ),
  "frontend/virtualization": p(
    "dari 1.000 baris, hanya baris yang terlihat di layar yang benar-benar dibuat. Saat digulir, jendelanya ikut bergeser.",
    "of 1,000 rows, only the ones visible on screen are actually created. As you scroll, the window moves along.",
    "Daftar yang sangat panjang membuat halaman lambat kalau semua barisnya dibuat sekaligus. Virtualization hanya membuat baris yang sedang terlihat, ditambah sedikit cadangan, sehingga daftar sepanjang apa pun tetap ringan.",
    "A very long list makes a page slow if every row is created at once. Virtualization creates only the rows currently in view, plus a few spares, so even a huge list stays light.",
  ),
  "frontend/request-waterfall": p(
    "batang yang berjajar seperti tangga berarti setiap permintaan menunggu yang sebelumnya. Yang bisa berjalan bersamaan, sebaiknya bersamaan.",
    "bars stepping down like stairs mean each request waits for the one before. Those that can run together should.",
    "Sebuah halaman sering butuh beberapa data dari server. Kalau setiap permintaan menunggu yang sebelumnya selesai, waktunya menumpuk. Permintaan yang tidak saling membutuhkan bisa dikirim bersamaan, dan halaman siap jauh lebih cepat.",
    "A page often needs several pieces of data from the server. If each request waits for the last to finish, the time piles up. Requests that don't need each other can go out together, and the page is ready much sooner.",
  ),
  "frontend/server-state": p(
    "saat kembali ke halaman yang baru dikunjungi, data yang tersimpan langsung tampil tanpa tanda loading.",
    "when you go back to a page you just visited, the saved data shows at once, with no loading spinner.",
    "Data dari server, seperti profil atau daftar produk, bisa disimpan sementara di browser. Saat Anda kembali ke halaman yang sama, data langsung tampil, lalu diperbarui diam-diam di belakang layar.",
    "Data from the server, like a profile or a product list, can be kept for a while in the browser. When you return to the same page, it shows at once, then quietly refreshes in the background.",
  ),
  "frontend/autocomplete": p(
    "setiap huruf yang diketik turun satu langkah di pohon huruf. Semua kata di bawahnya adalah calon saran.",
    "every letter typed moves one step down the tree of letters. Every word below it is a possible suggestion.",
    "Saran yang muncul saat Anda mengetik harus cepat di setiap ketikan. Kata-kata disimpan huruf demi huruf, sehingga setiap huruf baru hanya mempersempit pilihan, dan saran terpopuler bisa langsung ditampilkan.",
    "Suggestions that appear as you type have to be fast on every keystroke. Words are stored letter by letter, so each new letter just narrows the choices, and the most popular suggestions can be shown straight away.",
  ),
  "frontend/undo-redo": p(
    "setiap aksi ditaruh di tumpukan kiri. Undo memindahkannya ke tumpukan kanan; redo mengembalikannya.",
    "every action goes on the left pile. Undo moves it to the right pile; redo moves it back.",
    "Tombol Undo dan Redo memakai dua tumpukan. Setiap perubahan ditumpuk; Undo membatalkan yang paling atas. Kalau Anda membuat perubahan baru setelah Undo, tumpukan Redo dikosongkan.",
    "Undo and Redo buttons use two piles. Every change goes on a pile; Undo reverses the top one. If you make a new change after an Undo, the Redo pile is cleared.",
  ),
  "frontend/bundle-splitting": p(
    "satu paket besar membuat semua kode diunduh di awal. Dipecah per halaman, kunjungan pertama hanya mengunduh yang dibutuhkan.",
    "one big bundle downloads all the code up front. Split by page, the first visit downloads only what it needs.",
    "Situs web mengirim kode program ke browser Anda. Kalau semua kode dikirim sekaligus, halaman pertama lambat dibuka. Lebih baik kirim hanya kode untuk halaman yang sedang dibuka, dan sisanya nanti saat dibutuhkan.",
    "A website sends program code to your browser. If all of it is sent at once, the first page is slow to open. It's better to send only the code for the page you're on, and the rest later when it's needed.",
  ),
  "frontend/rendering": p(
    "bandingkan kapan isi halaman pertama kali terlihat di ketiga cara. Siapa yang menyusun halaman menentukan seberapa cepat Anda melihatnya.",
    "compare when the page's content first appears in all three. Who builds the page decides how soon you see it.",
    "Halaman web bisa disusun oleh browser Anda, oleh server setiap kali diminta, atau sekali saja saat situs dibuat. Masing-masing berbeda dalam kecepatan tampil, kesegaran data, dan biaya. Situs ini memakai cara ketiga.",
    "A web page can be built by your browser, by the server on every request, or once when the site is made. Each differs in how fast it appears, how fresh its data is, and what it costs. This site uses the third way.",
  ),
};
