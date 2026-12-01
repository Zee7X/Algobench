import { RingFigure } from "@/figures/b2/Figures";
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
          <p>Untuk membagi data ke N server, cara paling sederhana adalah <code>hash(key) % N</code>. Masalahnya: begitu N berubah, hampir semua key pindah server. Consistent hashing menaruh server dan key di sebuah lingkaran menurut hash-nya; setiap key milik server berikutnya searah jarum jam. Menambah atau mengurangi satu server hanya memindahkan sekitar 1/N key.</p>,
          <p>To split data across N servers, the simplest way is <code>hash(key) % N</code>. The problem: as soon as N changes, almost every key moves server. Consistent hashing puts servers and keys on a circle by their hash; each key belongs to the next server clockwise. Adding or removing one server moves only about 1/N of the keys.</p>,
        )}
      </Gist>

      <RingFigure lang={lang} />

      <h2>{t("Kenapa modulo bermasalah", "Why modulo is a problem")}</h2>
      {t(
        <p>
          Dengan 3 server, key yang hash-nya 10 masuk ke server 10 % 3 = 1. Tambah satu server: 10 % 4 = 2. Hampir setiap key mendapat sisa bagi yang berbeda. Di cluster cache, itu berarti hampir seluruh cache tiba-tiba miss, dan semua request jatuh ke database sekaligus, persis saat Anda menambah server karena beban sedang tinggi.
        </p>,
        <p>
          With 3 servers, a key whose hash is 10 goes to server 10 % 3 = 1. Add a server: 10 % 4 = 2. Almost every key gets a different remainder. In a cache cluster, that means nearly the whole cache suddenly misses and every request falls through to the database at once, exactly when you're adding a server because load is high.
        </p>,
      )}

      <h2>{t("Lingkaran", "The circle")}</h2>
      {t(
        <p>
          Bayangkan jam dinding dengan angka 0 sampai 2³² − 1. Setiap server di-hash ke satu titik di jam itu, begitu juga setiap key. Untuk mencari pemilik key, berjalanlah searah jarum jam dari posisi key sampai bertemu server pertama. Server baru hanya "merebut" key di antara dirinya dan server sebelumnya; semua key lain tetap di tempat. Mencari server berikutnya di lingkaran adalah binary search di daftar posisi server yang urut.
        </p>,
        <p>
          Picture a clock face numbered 0 to 2³² − 1. Each server is hashed to a point on it, and so is each key. To find a key's owner, walk clockwise from the key until you meet the first server. A new server only "takes" the keys between itself and the server before it; every other key stays put. Finding the next server on the circle is a binary search over the sorted list of server positions.
        </p>,
      )}
      <Code caption={t("Ring dengan virtual node", "A ring with virtual nodes")}>{`
class Ring {
  constructor(servers, vnodes = 100) {
    this.points = [];                                  // [position, server], sorted
    for (const s of servers)
      for (let v = 0; v < vnodes; v++) this.points.push([hash(\`\${s}#\${v}\`), s]);
    this.points.sort((a, b) => a[0] - b[0]);
  }
  owner(key) {
    const h = hash(key);
    let lo = 0, hi = this.points.length;             // first point at or after h
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (this.points[mid][0] < h) lo = mid + 1; else hi = mid;
    }
    return this.points[lo % this.points.length][1];   // wrap around past the top
  }
}`}</Code>

      <h2>{t("Virtual node", "Virtual nodes")}</h2>
      {t(
        <p>
          Dengan satu titik per server, jarak antar-server di lingkaran bisa sangat tidak rata: satu server bisa memiliki setengah lingkaran. Solusinya: taruh setiap server di banyak titik (100 sampai 200 virtual node). Pembagian jadi rata, dan saat satu server mati, key-nya tersebar ke banyak server, bukan menumpuk ke satu tetangga.
        </p>,
        <p>
          With one point per server, the gaps between servers on the circle can be very uneven: one server might own half of it. The fix: put each server at many points (100 to 200 virtual nodes). The split evens out, and when one server dies its keys spread over many servers instead of piling onto one neighbour.
        </p>,
      )}

      <Note title={t("Di mana dipakai", "Where it's used")}>
        {t(
          "Amazon DynamoDB dan Apache Cassandra membagi data dengan ring seperti ini. Klien Memcached seperti ketama, load balancer dengan hash (misalnya hash ... consistent di NGINX), dan CDN memakainya untuk memilih server cache. Redis Cluster memakai ide yang mirip tapi lebih sederhana: 16.384 slot tetap yang dipindahkan antar-node.",
          "Amazon DynamoDB and Apache Cassandra partition data with a ring like this. Memcached clients such as ketama, hash-based load balancers (NGINX's hash ... consistent, for example) and CDNs use it to pick a cache server. Redis Cluster uses a similar but simpler idea: 16,384 fixed slots that move between nodes.",
        )}
      </Note>

      <Quiz
        lang={lang}
        questions={t(
          [
            { q: "Dengan hash(key) % N, server bertambah dari 4 ke 5. Kira-kira berapa persen key pindah?", options: ["20%", "Sekitar 80%", "0%", "50%"], answer: 1, explain: "Sisa bagi oleh 4 dan oleh 5 jarang sama, jadi sebagian besar key pindah." },
            { q: "Dengan consistent hashing, server ke-5 ditambahkan. Key mana yang pindah?", options: ["Semua", "Hanya key di antara server baru dan server sebelumnya di lingkaran", "Key acak", "Tidak ada"], answer: 1, explain: "Server baru hanya mengambil satu potong lingkaran." },
            { q: "Apa gunanya virtual node?", options: ["Keamanan", "Membuat pembagian key lebih rata dan menyebar beban saat server mati", "Mengurangi memori", "Mempercepat hash"], answer: 1, explain: "Banyak titik per server membuat potongan lingkarannya kecil-kecil dan tersebar." },
          ],
          [
            { q: "With hash(key) % N, servers go from 4 to 5. Roughly what share of keys move?", options: ["20%", "About 80%", "0%", "50%"], answer: 1, explain: "Remainders by 4 and by 5 rarely match, so most keys move." },
            { q: "With consistent hashing, a 5th server is added. Which keys move?", options: ["All of them", "Only keys between the new server and the one before it on the circle", "Random keys", "None"], answer: 1, explain: "The new server only takes one slice of the circle." },
            { q: "What are virtual nodes for?", options: ["Security", "Evening out the key split and spreading load when a server dies", "Saving memory", "Faster hashing"], answer: 1, explain: "Many points per server cut its share of the circle into small, scattered slices." },
          ],
        )}
      />
    </>
  );
}

export const lesson: Lesson = {
  summary: { id: "Membagi key ke server sehingga menambah server hanya memindahkan sedikit key.", en: "Splitting keys across servers so that adding a server moves only a few keys." },
  minutes: 10,
  level: "lanjut",
  Body,
};
