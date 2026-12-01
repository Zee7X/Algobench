import { BalancerFigure } from "@/figures/b2/Figures";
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
          <p>Load balancer menerima semua request dan meneruskannya ke salah satu dari beberapa server yang identik. Dengan begitu satu server tidak kewalahan, dan server yang mati bisa dikeluarkan tanpa pengguna sadar. Aturan pemilihannya penting: round robin bergiliran tanpa melihat beban, sedangkan least connections memilih server yang paling sedikit sibuk.</p>,
          <p>A load balancer takes every request and passes it to one of several identical servers. That way no single server is overwhelmed, and a dead server can be taken out without users noticing. The choosing rule matters: round robin takes turns without looking at load, while least connections picks whichever server is least busy.</p>,
        )}
      </Gist>

      <BalancerFigure lang={lang} />

      <h2>{t("Seperti antrean kasir supermarket", "Like supermarket checkouts")}</h2>
      {t(
        <p>
          Petugas di depan mengarahkan pembeli ke kasir. Kalau ia hanya bergiliran (kasir 1, 2, 3, 1, 2, 3), pembeli dengan troli penuh bisa terus jatuh ke kasir yang sama, dan antrean di sana mengular sementara kasir lain kosong. Petugas yang lebih cerdik melihat antrean mana yang paling pendek. Itulah beda round robin dan least connections.
        </p>,
        <p>
          A staff member at the front directs shoppers to tills. If they just take turns (till 1, 2, 3, 1, 2, 3), shoppers with full trolleys can keep landing on the same till, and its queue snakes back while others sit empty. A smarter director looks at which queue is shortest. That's the difference between round robin and least connections.
        </p>,
      )}

      <h2>{t("Aturan pemilihan yang umum", "Common choosing rules")}</h2>
      {t(
        <ul>
          <li><strong>Round robin</strong>: bergiliran. Sederhana, bagus kalau semua request kira-kira sama berat.</li>
          <li><strong>Least connections</strong>: ke server dengan request aktif paling sedikit. Lebih baik untuk request yang beratnya bervariasi (upload, laporan, websocket).</li>
          <li><strong>Weighted</strong>: server yang lebih besar mendapat porsi lebih banyak.</li>
          <li><strong>Hash (sticky)</strong>: hash dari user id atau IP selalu ke server yang sama. Berguna kalau server menyimpan state per pengguna, tapi pembagiannya bisa timpang. Topik berikutnya membahas versi yang lebih baik.</li>
          <li><strong>Power of two choices</strong>: pilih dua server acak, kirim ke yang lebih santai. Hampir sebagus least connections tanpa harus tahu beban semua server; dipakai Envoy dan NGINX.</li>
        </ul>,
        <ul>
          <li><strong>Round robin</strong>: take turns. Simple, good when every request is roughly equally heavy.</li>
          <li><strong>Least connections</strong>: to the server with the fewest active requests. Better when request weight varies (uploads, reports, websockets).</li>
          <li><strong>Weighted</strong>: bigger servers get a bigger share.</li>
          <li><strong>Hash (sticky)</strong>: a hash of the user id or IP always goes to the same server. Useful when servers keep per-user state, but the split can be lopsided. The next topic covers a better version.</li>
          <li><strong>Power of two choices</strong>: pick two servers at random, send to the less busy one. Nearly as good as least connections without knowing every server's load; Envoy and NGINX use it.</li>
        </ul>,
      )}
      <Code caption={t("Konfigurasi NGINX", "NGINX configuration")}>{`
upstream api {
  least_conn;                       # default is round robin
  server 10.0.0.11:3000;
  server 10.0.0.12:3000;
  server 10.0.0.13:3000 weight=2;   # a bigger machine
}

server {
  listen 80;
  location / { proxy_pass http://api; }
}`}</Code>

      <h2>{t("Health check", "Health checks")}</h2>
      {t(
        <p>
          Load balancer memanggil endpoint seperti <code>/healthz</code> setiap beberapa detik. Server yang gagal menjawab dikeluarkan dari giliran sampai pulih. Pastikan health check memeriksa hal yang benar: server yang hidup tapi tidak bisa terhubung ke database sebaiknya tidak menerima traffic. Tapi jangan sampai satu dependency kecil yang lambat membuat semua server dianggap mati bersamaan.
        </p>,
        <p>
          The load balancer calls an endpoint like <code>/healthz</code> every few seconds. A server that fails to answer is taken out of rotation until it recovers. Make sure the health check tests the right thing: a server that's up but can't reach its database shouldn't get traffic. But don't let one slow minor dependency mark every server dead at once.
        </p>,
      )}

      <Note title={t("Server harus stateless", "Servers must be stateless")}>
        {t(
          "Kalau session login disimpan di memori server 1, request berikutnya yang jatuh ke server 2 tiba-tiba tidak login. Simpan state di tempat bersama (database, Redis, atau token yang dibawa klien seperti JWT), supaya server mana pun bisa melayani request mana pun.",
          "If the login session lives in server 1's memory, the next request that lands on server 2 is suddenly logged out. Keep state somewhere shared (a database, Redis, or a token the client carries such as a JWT), so any server can serve any request.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Kapan round robin bekerja buruk?", options: ["Semua request ringan", "Berat request sangat bervariasi", "Hanya 2 server", "Server berbeda lokasi"], answer: 1, explain: "Round robin membagi rata jumlah request, bukan jumlah kerja." },
            { q: "Pengguna tiba-tiba logout di request berikutnya setelah ada load balancer. Penyebab paling mungkin?", options: ["Cookie terlalu besar", "Session disimpan di memori satu server", "Load balancer lambat", "HTTPS"], answer: 1, explain: "Request berikutnya bisa jatuh ke server lain yang tidak punya session itu." },
            { q: "Apa fungsi health check?", options: ["Mengukur kecepatan internet", "Mengeluarkan server yang tidak sehat dari giliran", "Mengenkripsi traffic", "Menghitung pengguna"], answer: 1, explain: "Server yang gagal health check tidak menerima request sampai pulih." },
          ],
          [
            { q: "When does round robin work badly?", options: ["All requests are light", "Request weight varies a lot", "Only 2 servers", "Servers in different places"], answer: 1, explain: "Round robin evens out the number of requests, not the amount of work." },
            { q: "Users suddenly get logged out on the next request after adding a load balancer. Most likely cause?", options: ["Cookies too big", "Sessions stored in one server's memory", "A slow load balancer", "HTTPS"], answer: 1, explain: "The next request can land on another server that doesn't have that session." },
            { q: "What does a health check do?", options: ["Measures internet speed", "Takes unhealthy servers out of rotation", "Encrypts traffic", "Counts users"], answer: 1, explain: "A server that fails its health check gets no requests until it recovers." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Membagi request ke beberapa server: round robin, least connections, dan health check.", en: "Spreading requests over several servers: round robin, least connections and health checks." },
  minutes: 9,
  level: "menengah",
  Body,
};
