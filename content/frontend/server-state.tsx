import { ServerStateFigure } from "@/figures/f2/Figures";
import { Code, Gist, Note } from "@/components/lesson/Code";
import { Quiz } from "@/components/lesson/Quiz";
import { TopicRef } from "@/components/lesson/TopicRef";
import { pick, type Lesson } from "@/content/types";
import type { Lang } from "@/lib/i18n";

function Body({ lang }: { lang: Lang }) {
  const t = pick(lang);
  return (
    <>
      <Gist title={t("Intinya", "In short")}>
        {t(
          <p>Data dari server (profil, daftar produk, pesanan) berbeda dari state UI biasa: ia milik server, bisa berubah tanpa sepengetahuan Anda, dan dipakai oleh banyak komponen. Menyimpannya di useState setiap komponen berarti fetch berulang, spinner berulang, dan data yang tidak sinkron. Library seperti TanStack Query dan SWR menyimpannya di cache per key (sebuah hash map), menggabungkan request yang sama, menampilkan data lama seketika, lalu memperbaruinya di belakang layar.</p>,
          <p>Data from the server (profiles, product lists, orders) is different from ordinary UI state: the server owns it, it can change without you knowing, and many components use it. Keeping it in each component's useState means repeat fetches, repeat spinners, and data that drifts out of sync. Libraries like TanStack Query and SWR keep it in a per-key cache (a hash map), merge identical requests, show old data instantly, then refresh it behind the scenes.</p>,
        )}
      </Gist>

      <ServerStateFigure lang={lang} />

      <h2>{t("Masalah fetch di useEffect", "The trouble with fetch in useEffect")}</h2>
      {t(
        <ul>
          <li>Dua komponen yang butuh data sama mengirim dua request yang sama.</li>
          <li>Kembali ke halaman yang baru dikunjungi berarti spinner lagi.</li>
          <li>Setelah Anda mengubah data (misalnya mengganti nama), komponen lain yang menampilkan data itu tidak tahu dan tetap menampilkan nilai lama.</li>
          <li>Anda harus menangani sendiri loading, error, retry, membatalkan request saat komponen hilang, dan balasan yang datang tidak berurutan.</li>
        </ul>,
        <ul>
          <li>Two components needing the same data send two identical requests.</li>
          <li>Going back to a page you just visited means another spinner.</li>
          <li>After you change data (say renaming something), other components showing it don't know and keep the old value.</li>
          <li>You handle loading, errors, retries, cancelling on unmount, and out-of-order replies all by yourself.</li>
        </ul>,
      )}
      <Code caption={t("TanStack Query", "TanStack Query")}>{`
function useUser() {
  return useQuery({
    queryKey: ["user"],                  // the cache key
    queryFn: () => fetch("/api/me").then((r) => r.json()),
    staleTime: 60_000,                   // fresh for 1 minute: no refetch at all
  });
}

// header and page both call useUser(): one request, one cache entry
const { data: user, isPending } = useUser();

// after a change, tell the cache which keys are now out of date
const rename = useMutation({
  mutationFn: (name) => fetch("/api/me", { method: "PATCH", body: JSON.stringify({ name }) }),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ["user"] }),
});`}</Code>

      <h2>{t("Stale-while-revalidate", "Stale-while-revalidate")}</h2>
      {t(
        <p>
          Pola intinya: tampilkan data lama dari cache <em>sekarang</em>, lalu ambil data terbaru di belakang dan ganti diam-diam kalau berbeda. Pengguna tidak pernah melihat spinner untuk data yang pernah dilihatnya, dan tetap mendapat data terbaru dalam hitungan milidetik. Ini ide yang sama dengan header HTTP <code>Cache-Control: stale-while-revalidate</code> dan cache di backend (<TopicRef id="backend/cache-lru" lang={lang} /> dan <TopicRef id="backend/cache-invalidation" lang={lang} />), termasuk masalah tersulitnya: kapan data dianggap basi.
        </p>,
        <p>
          The core pattern: show the old data from the cache <em>now</em>, then fetch the latest in the background and quietly swap it in if it differs. Users never see a spinner for data they've seen before, and still get fresh data within milliseconds. It's the same idea as the HTTP header <code>Cache-Control: stale-while-revalidate</code> and backend caching (<TopicRef id="backend/cache-lru" lang={lang} /> and <TopicRef id="backend/cache-invalidation" lang={lang} />), including the hardest problem: deciding when data is stale.
        </p>,
      )}

      <Note title={t("Server state dan client state", "Server state and client state")}>
        {t(
          "Pisahkan keduanya. Data dari server masuk ke query cache. State yang benar-benar milik browser (tab yang terbuka, isi form yang belum dikirim, tema) tetap di useState atau store seperti Zustand. Banyak aplikasi yang memakai Redux untuk semuanya ternyata hanya butuh query cache plus sedikit state lokal.",
          "Keep the two apart. Server data goes in a query cache. State that truly belongs to the browser (which tab is open, an unsent form, the theme) stays in useState or a store like Zustand. Many apps that use Redux for everything turn out to need only a query cache plus a little local state.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Header dan halaman sama-sama memanggil useQuery(['user']) bersamaan. Berapa request?", options: ["2", "1", "0", "Tergantung staleTime"], answer: 1, explain: "Key yang sama berarti satu entri cache; request yang sedang berjalan dipakai bersama." },
            { q: "Apa arti stale-while-revalidate?", options: ["Tidak pernah memakai cache", "Tampilkan data lama sekarang, ambil yang baru di belakang", "Selalu tampilkan spinner", "Hapus cache setiap menit"], answer: 1, explain: "Pengguna langsung melihat sesuatu, dan data diperbarui tanpa menunggu." },
            { q: "Setelah mengganti nama lewat mutation, kenapa perlu invalidateQueries(['user'])?", options: ["Supaya cache tahu data user sudah basi dan mengambil ulang", "Untuk menghapus akun", "Supaya request lebih cepat", "Tidak perlu"], answer: 0, explain: "Cache tidak tahu server sudah berubah kecuali Anda memberi tahu key mana yang basi." },
          ],
          [
            { q: "The header and the page both call useQuery(['user']) at the same time. How many requests?", options: ["2", "1", "0", "Depends on staleTime"], answer: 1, explain: "The same key means one cache entry; the request in flight is shared." },
            { q: "What does stale-while-revalidate mean?", options: ["Never use the cache", "Show the old data now, fetch the new data in the background", "Always show a spinner", "Clear the cache every minute"], answer: 1, explain: "Users see something at once, and the data updates without waiting." },
            { q: "After renaming through a mutation, why call invalidateQueries(['user'])?", options: ["So the cache knows the user data is stale and refetches it", "To delete the account", "To make requests faster", "You don't need to"], answer: 0, explain: "The cache doesn't know the server changed unless you tell it which keys are stale." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Menyimpan data server di cache per key: tanpa fetch dobel, tanpa spinner berulang.", en: "Keeping server data in a per-key cache: no duplicate fetches, no repeat spinners." },
  minutes: 9,
  level: "menengah",
  Body,
};
