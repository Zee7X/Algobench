"use client";

import * as React from "react";
import * as k from "@/components/iso/iso-kit";
import { Dots, FaceText, IsoFigure, Line, Plate, Solid } from "@/components/iso/react/draw";
import { useStillness } from "@/components/iso/react/live";
import { BUCKETS, HASHES, SEED, bucketOf, emptyTable, get, longest, rehash, remove, set, sizeOf, type HashName, type Table } from "./model";
import type { Lang } from "@/lib/i18n";

const S = {
  id: {
    plate: `HASH MAP · ${BUCKETS} BUCKET`,
    intro: "Ketik key, lalu pilih get, set, atau delete.",
    found: (k: string, v: number, i: number, c: number) => `get("${k}") = ${v} · bucket ${i}, ${c} perbandingan`,
    missing: (k: string, i: number, c: number) => `get("${k}") tidak ada · bucket ${i} diperiksa, ${c} perbandingan`,
    full: (i: number) => `Bucket ${i} sudah penuh di figure ini. Coba ganti fungsi hash.`,
    setMsg: (k: string, v: number, i: number, extra: string) => `set("${k}", ${v}) · bucket ${i}${extra}`,
    replaced: ", nilai lama diganti",
    collision: (n: number) => `, collision: bucket berisi ${n} entri`,
    deleted: (k: string, i: number) => `delete("${k}") · dihapus dari bucket ${i}`,
    notThere: (k: string, i: number) => `delete("${k}") · tidak ada di bucket ${i}`,
    toBad: "Fungsi hash buruk: key dengan panjang sama selalu masuk bucket yang sama.",
    toGood: "Fungsi hash baik: key tersebar ke banyak bucket.",
    readout: (n: number, lf: string, l: number) => `${n} entri · load factor ${lf} · rantai terpanjang ${l}`,
    title: "Hash map: rak bucket",
    hint: "Get / set / delete · ganti fungsi hash",
    keyLit: "Bucket dan entri yang sedang dicari",
    keyRaised: "Entri: satu balok per pasangan key dan value",
    caption: `Fungsi hash mengubah key menjadi angka, lalu angka itu dibagi ${BUCKETS} dan sisanya menjadi nomor bucket. Key yang mendapat nomor sama bertumpuk di bucket yang sama (collision) dan harus dibandingkan satu per satu.`,
    label: `Rak dengan ${BUCKETS} bucket bernomor 0 sampai ${BUCKETS - 1}. Setiap entri adalah balok berlabel key yang bertumpuk di bucket hasil hash-nya.`,
    hash: "fungsi hash",
  },
  en: {
    plate: `HASH MAP · ${BUCKETS} BUCKETS`,
    intro: "Type a key, then choose get, set or delete.",
    found: (k: string, v: number, i: number, c: number) => `get("${k}") = ${v} · bucket ${i}, ${c} comparison${c === 1 ? "" : "s"}`,
    missing: (k: string, i: number, c: number) => `get("${k}") not found · bucket ${i} checked, ${c} comparison${c === 1 ? "" : "s"}`,
    full: (i: number) => `Bucket ${i} is full in this figure. Try another hash function.`,
    setMsg: (k: string, v: number, i: number, extra: string) => `set("${k}", ${v}) · bucket ${i}${extra}`,
    replaced: ", old value replaced",
    collision: (n: number) => `, collision: the bucket holds ${n} entries`,
    deleted: (k: string, i: number) => `delete("${k}") · removed from bucket ${i}`,
    notThere: (k: string, i: number) => `delete("${k}") · not in bucket ${i}`,
    toBad: "Bad hash function: keys of the same length always land in the same bucket.",
    toGood: "Good hash function: keys spread over many buckets.",
    readout: (n: number, lf: string, l: number) => `${n} entries · load factor ${lf} · longest chain ${l}`,
    title: "Hash map: bucket rack",
    hint: "Get / set / delete · switch hash function",
    keyLit: "The bucket and entry being looked up",
    keyRaised: "Entry: one block per key and value pair",
    caption: `The hash function turns a key into a number; that number is divided by ${BUCKETS} and the remainder is the bucket number. Keys that get the same number stack up in the same bucket (a collision) and have to be compared one by one.`,
    label: `A rack of ${BUCKETS} buckets numbered 0 to ${BUCKETS - 1}. Each entry is a block labelled with its key, stacked in the bucket its hash points to.`,
    hash: "hash function",
  },
} as const;

// A row of eight numbered bins (buckets). Each entry is a tagged block; entries that hash
// to the same bin stack up in it (separate chaining). The bin being looked up is marked.
const W = 640;
const H = 320;
const PITCH = 30;
const BIN = 12;
const BIN_H = 8;
const TAG = 9.5;
const TAG_H = 7;
const XS = Array.from({ length: BUCKETS }, (_, i) => (i - (BUCKETS - 1) / 2) * PITCH);
const PLATE = { x: XS[0] - 26, y: -34, w: XS[BUCKETS - 1] - XS[0] + 52, d: 68, r: 8 };
const MAX_STACK = 6;

const P = k.fitProjection([...k.boxCorners(PLATE, -14, 0), [XS[0], 0, BIN_H + TAG_H * MAX_STACK], [XS[BUCKETS - 1], 0, BIN_H + TAG_H * MAX_STACK]], W, H, { pad: 22, azimuth: 62, elevation: 26 });
const at = (p: [number, number, number]) => k.iso(p, P);
const ORDER = [...XS.keys()].sort((a, b) => k.depthOf([XS[a], 0, 0], P) - k.depthOf([XS[b], 0, 0], P));

function Static({ lang }: { lang: Lang }) {
  const screws = k.corners(PLATE, 10);
  return (
    <>
      <path className="iso-halo" d={k.haloOf(PLATE, -14, 12, P)} />
      {k.corners(PLATE, 18).map(([x, y]) => (
        <g key={`${x},${y}`}>
          <Solid paths={k.cylinder(x, y, 6, -14, 1.6, P, 24)} tone="lo" />
          <Solid paths={k.cylinder(x, y, 4.6, -12.4, 2.4, P, 24)} tone="mid" />
        </g>
      ))}
      <Solid paths={k.slabOf(PLATE, -10, 10, P, 8, 1.4)} tone="mid" inner={<Line d={k.sideSeam(PLATE, -4, P, 8)} tone="faint" />} />
      <Line d={k.planOutline(k.insetPlan(PLATE, 5), 0, P)} tone="lo" />
      <Line d={screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join("")} tone="lo" />
      <Dots points={screws.map(([x, y]) => at([x, y, 0]))} size={0.5} />
      <FaceText transform={k.sideMatrix([0, PLATE.y + PLATE.d], -5, P, "left")} size={4.4} tone="mid" anchor="middle">
        {S[lang].plate}
      </FaceText>
    </>
  );
}

function Bin({ i, marked }: { i: number; marked: boolean }) {
  const x = XS[i];
  const plan = { x: x - BIN, y: -BIN, w: BIN * 2, d: BIN * 2, r: 2 };
  return (
    <>
      <Solid paths={k.slabOf(plan, 0, BIN_H, P, 3, 0.5)} tone="mid" lit={marked} />
      <Line d={k.planOutline({ x: x - TAG - 1.2, y: -TAG - 1.2, w: (TAG + 1.2) * 2, d: (TAG + 1.2) * 2, r: 1.2 }, BIN_H, P, 3)} tone="lo" />
      <FaceText transform={k.sideMatrix([x, BIN], 2, P, "left")} size={4.8} tone={marked ? "hi" : "mid"} anchor="middle">
        {String(i)}
      </FaceText>
    </>
  );
}

const tagSvg = (x: number, level: number, key: string, lit: boolean) => {
  const z = BIN_H + level * TAG_H;
  const plan = { x: x - TAG, y: -TAG, w: TAG * 2, d: TAG * 2, r: 1 };
  const short = key.length > 6 ? `${key.slice(0, 5)}…` : key;
  return (
    k.solidSvg(k.slabOf(plan, z, TAG_H - 0.6, P, 2, 0.4), { tone: "hi", crease: "lo", lit }) +
    k.faceTextSvg(k.sideMatrix([x, TAG], z + 1.6, P, "left"), short, { size: 3.4, tone: lit ? "hi" : "mid", anchor: "middle" })
  );
};

const seeded = (hash: HashName) => SEED.reduce((t, e) => set(t, e.key, e.value, hash).table, emptyTable());

export function HashMapFigure({ lang }: { lang: Lang }) {
  const t = S[lang];
  const still = useStillness();
  const [hash, setHash] = React.useState<HashName>("baik");
  const [table, setTable] = React.useState<Table>(() => seeded("baik"));
  const [key, setKey] = React.useState("pisang");
  const [value, setValue] = React.useState(7);
  const [focus, setFocus] = React.useState<{ index: number; key?: string } | null>(null);
  const [message, setMessage] = React.useState<string>(t.intro);
  const [touched, setTouched] = React.useState(false);

  const clean = key.trim().toLowerCase().slice(0, 12);
  const preview = clean ? HASHES[hash].fn(clean) : 0;

  const doGet = React.useCallback(
    (k0 = clean) => {
      if (!k0) return;
      const r = get(table, k0, hash);
      setFocus({ index: r.index, key: r.found?.key });
      setMessage(r.found ? t.found(k0, r.found.value, r.index, r.compared) : t.missing(k0, r.index, r.compared));
    },
    [clean, table, hash, t],
  );
  const doSet = () => {
    if (!clean) return;
    const r = set(table, clean, value, hash);
    if (!r.updated && r.table[r.index].length > MAX_STACK) return setMessage(t.full(r.index));
    setTable(r.table);
    setFocus({ index: r.index, key: clean });
    setMessage(t.setMsg(clean, value, r.index, r.updated ? t.replaced : r.table[r.index].length > 1 ? t.collision(r.table[r.index].length) : ""));
  };
  const doDelete = () => {
    if (!clean) return;
    const r = remove(table, clean, hash);
    setTable(r.table);
    setFocus({ index: r.index });
    setMessage(r.removed ? t.deleted(clean, r.index) : t.notThere(clean, r.index));
  };
  const switchHash = (next: HashName) => {
    setTouched(true);
    setHash(next);
    setTable((t) => rehash(t, next));
    setFocus(null);
    setMessage(next === "buruk" ? t.toBad : t.toGood);
  };

  // Idle tour: look up each key in turn.
  React.useEffect(() => {
    if (touched || still) return;
    let i = 0;
    const timer = window.setInterval(() => {
      const e = SEED[i++ % SEED.length];
      setKey(e.key);
      doGet(e.key);
    }, 1800);
    return () => window.clearInterval(timer);
  }, [touched, still, doGet]);

  const n = sizeOf(table);
  const lf = (n / BUCKETS).toFixed(2);
  const readout = t.readout(n, lang === "id" ? lf.replace(".", ",") : lf, longest(table));
  const touch = (fn: () => void) => () => {
    setTouched(true);
    fn();
  };

  return (
    <div className="hm">
      <Plate
        fig="Fig 2.2"
        title={t.title}
        hint={t.hint}
        readout={readout}
        keys={[
          { mark: "lit", label: t.keyLit },
          { mark: "raised", label: t.keyRaised },
        ]}
        caption={t.caption}
      >
        <IsoFigure width={W} height={H} label={t.label}>
          <Static lang={lang} />
          {ORDER.map((i) => (
            <g key={i}>
              <Bin i={i} marked={focus?.index === i} />
              {table[i].map((e, level) => (
                <g key={e.key} dangerouslySetInnerHTML={{ __html: tagSvg(XS[i], level, e.key, focus?.index === i && focus.key === e.key) }} />
              ))}
            </g>
          ))}
        </IsoFigure>
      </Plate>

      <div className="hm-panel">
        <div className="hm-row">
          <label>
            key
            <input value={key} onChange={(e) => (setTouched(true), setKey(e.target.value))} spellCheck={false} maxLength={12} />
          </label>
          <label>
            value
            <input type="number" value={value} onChange={(e) => setValue(Number(e.target.value) || 0)} />
          </label>
        </div>
        <p className="hm-calc">
          <code>
            {HASHES[hash].formula} = {preview} · {preview} % {BUCKETS} = <b>{clean ? bucketOf(clean, hash) : "-"}</b>
          </code>
        </p>
        <div className="controls">
          <button type="button" className="button" onClick={touch(() => doGet())}>
            get
          </button>
          <button type="button" className="button" onClick={touch(doSet)}>
            set
          </button>
          <button type="button" className="button" onClick={touch(doDelete)}>
            delete
          </button>
          <span className="muted">{t.hash}:</span>
          {(Object.keys(HASHES) as HashName[]).map((h) => (
            <button key={h} type="button" className="button" aria-pressed={hash === h} onClick={() => switchHash(h)}>
              {HASHES[h].label[lang]}
            </button>
          ))}
        </div>
        <p className="hm-message" role="status">
          {message}
        </p>
      </div>
    </div>
  );
}
