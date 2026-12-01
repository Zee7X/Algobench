import { BreakerFigure } from "@/figures/b3/Figures";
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
          <p>Layanan modern bergantung pada layanan lain: pembayaran, email, pencarian, API pihak ketiga. Kalau satu dependency lambat atau mati, layanan Anda bisa ikut tumbang karena semua thread dan koneksinya habis menunggu. Circuit breaker menghitung kegagalan; setelah terlalu banyak, ia "terbuka" dan langsung menolak panggilan selama beberapa saat, lalu meloloskan satu percobaan untuk melihat apakah dependency sudah pulih.</p>,
          <p>Modern services depend on other services: payments, email, search, third-party APIs. If one dependency is slow or down, your service can fall over too, because every thread and connection is tied up waiting. A circuit breaker counts failures; after too many it "opens" and rejects calls straight away for a while, then lets one trial through to see whether the dependency has recovered.</p>,
        )}
      </Gist>

      <BreakerFigure lang={lang} />

      <h2>{t("Seperti sekring listrik", "Like an electrical fuse box")}</h2>
      {t(
        <p>
          Saat ada korsleting, sekring memutus aliran supaya kabel di seluruh rumah tidak terbakar. Anda tidak terus menyalakan alat yang rusak. Setelah diperbaiki, sekring dinaikkan lagi. Circuit breaker di software bekerja sama: putuskan hubungan ke bagian yang rusak supaya kerusakan tidak menjalar, lalu sambungkan lagi dengan hati-hati.
        </p>,
        <p>
          When there's a short circuit, the breaker in your fuse box cuts the power so the wiring in the whole house doesn't burn. You don't keep switching on the faulty appliance. Once it's fixed, you flip the breaker back. A software circuit breaker works the same way: cut off the broken part so the damage doesn't spread, then reconnect carefully.
        </p>,
      )}

      <h2>{t("Tiga keadaan", "Three states")}</h2>
      {t(
        <ul>
          <li><strong>Tertutup (closed)</strong>: panggilan diteruskan. Kegagalan dihitung.</li>
          <li><strong>Terbuka (open)</strong>: setelah N kegagalan (atau persentase gagal yang tinggi), semua panggilan langsung gagal tanpa menyentuh dependency, selama waktu tunggu tertentu.</li>
          <li><strong>Setengah terbuka (half-open)</strong>: setelah waktu tunggu, satu panggilan percobaan diloloskan. Berhasil berarti kembali tertutup; gagal berarti terbuka lagi.</li>
        </ul>,
        <ul>
          <li><strong>Closed</strong>: calls go through. Failures are counted.</li>
          <li><strong>Open</strong>: after N failures (or a high failure rate), every call fails immediately without touching the dependency, for a cooldown period.</li>
          <li><strong>Half-open</strong>: after the cooldown, one trial call is let through. Success means closed again; failure means open again.</li>
        </ul>,
      )}
      <Code caption={t("Circuit breaker dengan opossum (Node.js)", "A circuit breaker with opossum (Node.js)")}>{`
import CircuitBreaker from "opossum";

const breaker = new CircuitBreaker(callPaymentService, {
  timeout: 3000,                 // a call slower than 3 s counts as a failure
  errorThresholdPercentage: 50,  // open when half the recent calls fail
  resetTimeout: 10_000,          // after 10 s, let one trial call through
});
breaker.fallback(() => ({ status: "pending", message: "Payment is delayed, we'll confirm by email" }));

app.post("/orders", async (req, res) => {
  const payment = await breaker.fire(req.body);   // fails fast while open
  res.json(payment);
});`}</Code>

      <h2>{t("Pasangannya", "Its companions")}</h2>
      {t(
        <ul>
          <li><strong>Timeout</strong>: setiap panggilan ke luar harus punya batas waktu. Default banyak HTTP client adalah tanpa batas, artinya bisa menunggu selamanya.</li>
          <li><strong>Retry dengan backoff dan jitter</strong>: coba ulang kegagalan sesaat, dengan jeda yang makin panjang dan sedikit acak. Retry tanpa breaker saat dependency mati justru melipatgandakan beban.</li>
          <li><strong>Fallback</strong>: jawaban cadangan yang masuk akal. Rekomendasi dari cache lama, "pembayaran sedang diproses", atau menyembunyikan fitur yang bergantung pada layanan itu.</li>
          <li><strong>Bulkhead</strong>: batasi berapa banyak koneksi atau thread yang boleh dipakai satu dependency, supaya dependency yang lambat tidak menghabiskan semuanya.</li>
        </ul>,
        <ul>
          <li><strong>Timeouts</strong>: every outbound call needs a time limit. Many HTTP clients default to no limit, meaning they can wait forever.</li>
          <li><strong>Retries with backoff and jitter</strong>: retry brief failures, with longer and slightly random pauses. Retries without a breaker while a dependency is down only multiply the load.</li>
          <li><strong>Fallbacks</strong>: a sensible backup answer. Recommendations from an old cache, "payment is being processed", or hiding the feature that depends on that service.</li>
          <li><strong>Bulkheads</strong>: cap how many connections or threads one dependency may use, so a slow one can't take them all.</li>
        </ul>,
      )}

      <Note title={t("Peta ketergantungan", "A dependency map")}>
        {t(
          "Gambar graph ketergantungan layanan Anda (Modul 8): siapa memanggil siapa. Layanan yang dipanggil oleh banyak layanan lain adalah titik rawan; kalau ia mati, kegagalan menjalar ke semua yang bergantung padanya. Topological sort pada graph itu juga memberi urutan yang aman untuk deploy dan startup.",
          "Draw your services' dependency graph (Module 8): who calls whom. A service called by many others is a weak point; if it dies, failure spreads to everything that depends on it. A topological sort of that graph also gives you a safe order for deploys and startup.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Layanan pembayaran mati, tanpa circuit breaker. Kenapa layanan order bisa ikut mati?", options: ["Data rusak", "Semua thread dan koneksi habis menunggu timeout", "Load balancer error", "Database penuh"], answer: 1, explain: "Setiap request menunggu sampai timeout, dan request baru terus berdatangan." },
            { q: "Apa yang terjadi saat breaker terbuka?", options: ["Panggilan diteruskan seperti biasa", "Panggilan langsung gagal tanpa memanggil dependency", "Server restart", "Request diantrekan selamanya"], answer: 1, explain: "Gagal cepat melindungi layanan Anda dan memberi dependency waktu pulih." },
            { q: "Fungsi keadaan half-open?", options: ["Mematikan layanan", "Meloloskan satu percobaan untuk melihat apakah dependency sudah pulih", "Mengulang semua request yang gagal", "Mengirim email ke admin"], answer: 1, explain: "Berhasil berarti tertutup lagi; gagal berarti terbuka lagi." },
          ],
          [
            { q: "The payment service is down and there's no circuit breaker. Why can the order service go down too?", options: ["Corrupt data", "Every thread and connection is tied up waiting for timeouts", "A load balancer error", "A full database"], answer: 1, explain: "Every request waits until its timeout, and new requests keep arriving." },
            { q: "What happens while the breaker is open?", options: ["Calls go through as usual", "Calls fail at once without calling the dependency", "The server restarts", "Requests queue forever"], answer: 1, explain: "Failing fast protects your service and gives the dependency room to recover." },
            { q: "What is the half-open state for?", options: ["Shutting the service down", "Letting one trial through to see if the dependency has recovered", "Replaying every failed request", "Emailing an admin"], answer: 1, explain: "Success means closed again; failure means open again." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Saat dependency mati: timeout, gagal cepat, dan mencoba lagi dengan hati-hati.", en: "When a dependency dies: timeouts, failing fast, and carefully trying again." },
  minutes: 10,
  level: "lanjut",
  Body,
};
