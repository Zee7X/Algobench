import { RateFigure } from "@/figures/b2/Figures";
import { Code, Gist, Note } from "@/components/lesson/Code";
import { Quiz } from "@/components/lesson/Quiz";
import { pick, type Lesson } from "@/content/types";
import type { Lang } from "@/lib/i18n";

function Body({ lang }: { lang: Lang }) {
  const t = pick(lang);
  return (
    <>
      <Gist title={t("Intinya", "In short")}>
        {t(
          <p>Rate limiter membatasi berapa banyak request yang boleh dikirim satu pengguna (atau satu IP, satu API key) dalam rentang waktu tertentu, dan menolak sisanya dengan <code>429 Too Many Requests</code>. Ia melindungi server dari bot, brute force login, dan klien yang salah konfigurasi. Cara menghitungnya menentukan apakah batas itu benar-benar ditegakkan.</p>,
          <p>A rate limiter caps how many requests one user (or one IP, or one API key) may send in a span of time, and refuses the rest with <code>429 Too Many Requests</code>. It protects servers from bots, login brute-forcing and misconfigured clients. How it counts decides whether the limit really holds.</p>,
        )}
      </Gist>

      <RateFigure lang={lang} />

      <h2>{t("Tiga cara menghitung", "Three ways to count")}</h2>
      {t(
        <ul>
          <li>
            <strong>Fixed window</strong>: satu penghitung per blok waktu (misalnya per menit jam dinding), kembali ke 0 di awal blok. Paling murah: satu angka per pengguna. Kelemahannya terlihat di figure: pengguna bisa mengirim batas penuh di akhir satu blok dan batas penuh lagi di awal blok berikutnya, jadi dua kali lipat dalam waktu singkat.
          </li>
          <li>
            <strong>Sliding window</strong>: hitung request dalam N detik terakhir dari <em>sekarang</em>. Tepat, tapi versi lengkapnya (sliding log) menyimpan waktu setiap request. Versi hemat memperkirakan dari dua fixed window yang ditimbang.
          </li>
          <li>
            <strong>Token bucket</strong>: ember berisi token yang terisi dengan kecepatan tetap (misalnya 1 token per detik, maksimal 10). Setiap request mengambil satu token; ember kosong berarti ditolak. Mengizinkan ledakan pendek sampai ukuran ember, lalu menjaga rata-rata. Dipakai AWS API Gateway dan banyak lainnya.
          </li>
        </ul>,
        <ul>
          <li>
            <strong>Fixed window</strong>: one counter per block of time (say per wall-clock minute), reset to 0 at the start of each block. Cheapest: one number per user. The figure shows its flaw: a user can send the full limit at the end of one block and the full limit again at the start of the next, so double the rate in a short burst.
          </li>
          <li>
            <strong>Sliding window</strong>: count the requests in the last N seconds from <em>now</em>. Accurate, but the full version (a sliding log) stores the time of every request. The cheap version estimates it from two weighted fixed windows.
          </li>
          <li>
            <strong>Token bucket</strong>: a bucket of tokens that refills at a fixed rate (say 1 token per second, up to 10). Each request takes a token; an empty bucket means refused. It allows short bursts up to the bucket size, then holds the average. AWS API Gateway and many others use it.
          </li>
        </ul>,
      )}
      <Code caption={t("Fixed window di Redis", "A fixed window in Redis")}>{`
async function allow(userId, limit = 100, windowSec = 60) {
  const window = Math.floor(Date.now() / 1000 / windowSec);
  const key = \`rl:\${userId}:\${window}\`;
  const count = await redis.incr(key);            // atomic: safe across many servers
  if (count === 1) await redis.expire(key, windowSec);
  return count <= limit;
}

// in the handler
if (!(await allow(user.id))) {
  res.set("Retry-After", "60").status(429).json({ error: "Too many requests" });
  return;
}`}</Code>

      <h2>{t("Di mana menaruhnya", "Where to put it")}</h2>
      {t(
        <ul>
          <li><strong>Penghitung bersama</strong>: kalau ada 10 server, penghitung di memori masing-masing server membuat batas sebenarnya 10 kali lipat. Simpan di Redis atau pakai gateway.</li>
          <li><strong>Kunci yang tepat</strong>: per user untuk API yang butuh login; per IP untuk login dan pendaftaran; per API key untuk pelanggan API. Satu IP bisa dipakai ratusan orang di kantor atau jaringan seluler.</li>
          <li><strong>Batas berbeda per endpoint</strong>: login 5 per menit, baca data 1.000 per menit.</li>
        </ul>,
        <ul>
          <li><strong>A shared counter</strong>: with 10 servers, an in-memory counter on each makes the real limit 10 times higher. Keep it in Redis or use a gateway.</li>
          <li><strong>The right key</strong>: per user for logged-in APIs; per IP for login and sign-up; per API key for API customers. One IP can be shared by hundreds of people in an office or on a mobile network.</li>
          <li><strong>Different limits per endpoint</strong>: login at 5 per minute, reading data at 1,000 per minute.</li>
        </ul>,
      )}

      <Note title={t("Beri tahu klien", "Tell the client")}>
        {t(
          "Kirim header Retry-After (berapa detik sampai boleh mencoba lagi), dan sebaiknya juga sisa kuota (RateLimit-Remaining). Klien yang baik akan menunggu selama itu. Klien yang langsung mencoba ulang tanpa jeda justru memperparah beban, jadi pasangkan dengan exponential backoff di sisi klien.",
          "Send a Retry-After header (seconds until it's OK to try again), and ideally the remaining quota (RateLimit-Remaining). A well-behaved client waits that long. A client that retries instantly makes the load worse, so pair it with exponential backoff on the client side.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Batas 100 per menit dengan fixed window. Berapa request paling banyak yang bisa lolos dalam 2 detik?", options: ["100", "200", "3", "Tidak terbatas"], answer: 1, explain: "100 di detik terakhir satu menit, 100 lagi di detik pertama menit berikutnya." },
            { q: "Rate limiter disimpan di memori setiap server. Ada 5 server di belakang load balancer. Batas efektifnya?", options: ["Sama", "Sampai 5 kali lipat", "Setengah", "0"], answer: 1, explain: "Setiap server menghitung sendiri, jadi pengguna bisa memakai batas penuh di setiap server." },
            { q: "Status HTTP yang tepat untuk request yang ditolak rate limiter?", options: ["400", "403", "429", "500"], answer: 2, explain: "429 Too Many Requests, idealnya dengan header Retry-After." },
          ],
          [
            { q: "A limit of 100 per minute with a fixed window. At most how many requests can get through in 2 seconds?", options: ["100", "200", "3", "Unlimited"], answer: 1, explain: "100 in the last second of one minute, 100 more in the first second of the next." },
            { q: "The rate limiter lives in each server's memory. There are 5 servers behind a load balancer. The effective limit?", options: ["The same", "Up to 5 times higher", "Half", "0"], answer: 1, explain: "Each server counts on its own, so a user can use the full limit on every server." },
            { q: "The right HTTP status for a request refused by a rate limiter?", options: ["400", "403", "429", "500"], answer: 2, explain: "429 Too Many Requests, ideally with a Retry-After header." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Membatasi request per pengguna: fixed window, sliding window, dan token bucket.", en: "Capping requests per user: fixed windows, sliding windows and token buckets." },
  minutes: 9,
  level: "menengah",
  Body,
};
