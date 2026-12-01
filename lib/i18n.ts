// Two languages, one URL prefix each: /id/... and /en/...
export const LANGS = ["id", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const isLang = (value: string): value is Lang => (LANGS as readonly string[]).includes(value);

/** A string in both languages. */
export type Text = { id: string; en: string };
export const tr = (text: Text, lang: Lang) => text[lang];

export const UI = {
  id: {
    langName: "Bahasa Indonesia",
    otherLang: "English",
    tagline: "Belajar algoritma lewat mesin interaktif",
    nav: { dsa: "DSA", backend: "Backend", frontend: "Frontend", practice: "Latihan", about: "Tentang", start: "Mulai belajar" },
    heroTitle: ["Pahami", "algoritma", "dengan memainkan", "mesinnya"],
    heroMark: 1,
    stats: { dsa: (n: number) => `${n} topik DSA`, cases: (n: number) => `${n} studi kasus backend dan frontend`, free: "Gratis, tanpa akun, dua bahasa" },
    ready2: "siap dipelajari",
    heroLead: "Struktur data, algoritma, dan masalah nyata di backend dan frontend, masing-masing dijelaskan sebagai mesin kecil yang bisa Anda gerakkan. Angka yang tampil berasal dari simulasi yang sama dengan yang menggerakkan mesinnya.",
    heroPrimary: "Mulai dari Big-O",
    heroSecondary: "Coba latihan review kode",
    continue: "Lanjutkan",
    tracksTitle: "Jalur belajar",
    track: "Jalur",
    topics: (n: number) => `${n} topik`,
    ready: (n: number) => `${n} siap`,
    whyTitle: "Kenapa fundamental, di era AI",
    why: [
      { tag: "Biaya", title: "Tahu kenapa kode lambat", body: "AI menulis kode yang benar untuk contoh kecil. Big-O memberi tahu apa yang terjadi saat datanya sejuta." },
      { tag: "Pilihan", title: "Memilih struktur data", body: "Hash map, queue, atau heap: pertanyaannya operasi apa yang sering dilakukan dan mana yang murah untuk itu." },
      { tag: "Review", title: "Menemukan bug yang tersembunyi", body: "N+1, off-by-one, dan O(n²) yang menyamar. Kemampuan yang dipakai setiap kali me-review kode AI." },
    ],
    practiceTitle: "Review kode AI",
    practiceLead: "Kode yang tampak benar dan lolos tes kecil. Temukan baris yang bermasalah dan lihat dampaknya saat data membesar.",
    practiceCta: "Buka latihan",
    module: "Modul",
    soon: "segera",
    done: "selesai",
    minutes: (n: number) => `${n} menit`,
    level: { dasar: "dasar", menengah: "menengah", lanjut: "lanjut" },
    placeholder: "Materi dan figure interaktif untuk topik ini sedang disiapkan.",
    builtFrom: "Dibangun dari",
    usedIn: "Dipakai di",
    noPrereq: "Tidak ada prasyarat.",
    noNext: "Belum ada topik lanjutan.",
    markDone: "Tandai selesai",
    undoDone: "Sudah selesai (batalkan)",
    prev: "Sebelumnya",
    next: "Berikutnya",
    quiz: { title: "Kuis", right: "Benar.", wrong: "Belum tepat.", score: (r: number, n: number) => `Skor: ${r} dari ${n}.`, progress: (d: number, n: number) => `${d} dari ${n} soal dijawab.`, retry: "Ulangi", options: (i: number) => `Pilihan untuk soal ${i}` },
    footer: "Visual dibangun dengan kit",
    redirecting: "Membuka Algobench…",
  },
  en: {
    langName: "English",
    otherLang: "Bahasa Indonesia",
    tagline: "Learn algorithms through interactive machines",
    nav: { dsa: "DSA", backend: "Backend", frontend: "Frontend", practice: "Practice", about: "About", start: "Start learning" },
    heroTitle: ["Learn", "algorithms", "by playing", "the machine"],
    heroMark: 1,
    stats: { dsa: (n: number) => `${n} DSA topics`, cases: (n: number) => `${n} backend and frontend case studies`, free: "Free, no account, two languages" },
    ready2: "ready to learn",
    heroLead: "Data structures, algorithms, and real backend and frontend problems, each explained as a small machine you can move. Every number on screen comes from the same simulation that drives the machine.",
    heroPrimary: "Start with Big-O",
    heroSecondary: "Try code review practice",
    continue: "Continue",
    tracksTitle: "Learning tracks",
    track: "Track",
    topics: (n: number) => `${n} topics`,
    ready: (n: number) => `${n} ready`,
    whyTitle: "Why fundamentals, in the age of AI",
    why: [
      { tag: "Cost", title: "Know why code is slow", body: "AI writes code that is correct for small examples. Big-O tells you what happens when the data is a million rows." },
      { tag: "Choice", title: "Pick the data structure", body: "Hash map, queue or heap: the question is which operations you do most, and which structure makes them cheap." },
      { tag: "Review", title: "Find the hidden bug", body: "N+1, off-by-one and O(n²) in disguise. The skill you use every time you review AI-written code." },
    ],
    practiceTitle: "Review AI code",
    practiceLead: "Code that looks right and passes small tests. Find the faulty line and see what it costs as the data grows.",
    practiceCta: "Open practice",
    module: "Module",
    soon: "soon",
    done: "done",
    minutes: (n: number) => `${n} min`,
    level: { dasar: "beginner", menengah: "intermediate", lanjut: "advanced" },
    placeholder: "The lesson and interactive figure for this topic are being prepared.",
    builtFrom: "Built on",
    usedIn: "Used in",
    noPrereq: "No prerequisites.",
    noNext: "No follow-up topics yet.",
    markDone: "Mark as done",
    undoDone: "Done (undo)",
    prev: "Previous",
    next: "Next",
    quiz: { title: "Quiz", right: "Correct.", wrong: "Not quite.", score: (r: number, n: number) => `Score: ${r} of ${n}.`, progress: (d: number, n: number) => `${d} of ${n} answered.`, retry: "Retry", options: (i: number) => `Options for question ${i}` },
    footer: "Visuals built with the",
    redirecting: "Opening Algobench…",
  },
} as const;

export const ui = (lang: Lang) => UI[lang];

/** The same page in the other language. */
export const otherLang = (lang: Lang): Lang => (lang === "id" ? "en" : "id");
