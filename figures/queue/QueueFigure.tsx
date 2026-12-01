"use client";

import * as React from "react";
import * as k from "@/components/iso/iso-kit";
import { Dots, FaceText, IsoFigure, Line, Plate, Solid } from "@/components/iso/react/draw";
import { useStillness } from "@/components/iso/react/live";
import { CAPACITY, dequeue, empty, enqueue, order, tailOf, type Ring } from "./model";
import type { Lang } from "@/lib/i18n";

const S = {
  id: {
    full: (v: number) => `enqueue(${v}) -> penuh, kapasitas ${CAPACITY}`,
    added: (v: number, all: string) => `enqueue(${v}) -> [${all}]`,
    empty: "dequeue() -> kosong",
    removed: (v: number, rest: string) => `dequeue() -> ${v}, sisa [${rest}]`,
    title: "Queue: baki putar",
    hint: "Enqueue / dequeue · panah kanan/kiri",
    keyHead: "Head: barang yang keluar berikutnya",
    keyTail: "Tail: kantong yang diisi berikutnya",
    caption: `Baki dengan ${CAPACITY} kantong bernomor 0 sampai ${CAPACITY - 1}. Barang masuk di tail dan keluar di head, jadi yang pertama masuk adalah yang pertama keluar. Kedua lengan berputar ke kantong berikutnya, dan setelah kantong ${CAPACITY - 1} kembali ke 0. Tidak ada barang yang perlu digeser.`,
    group: "Queue. Panah kanan untuk enqueue, panah kiri untuk dequeue.",
    label: "Baki putar bundar dengan delapan kantong bernomor. Balok bernomor duduk di kantong yang terisi. Lengan biru menunjuk ke head, lengan merah menunjuk ke tail.",
    order: "urutan keluar",
    none: "kosong",
  },
  en: {
    full: (v: number) => `enqueue(${v}) -> full, capacity ${CAPACITY}`,
    added: (v: number, all: string) => `enqueue(${v}) -> [${all}]`,
    empty: "dequeue() -> empty",
    removed: (v: number, rest: string) => `dequeue() -> ${v}, left [${rest}]`,
    title: "Queue: rotary tray",
    hint: "Enqueue / dequeue · right/left arrows",
    keyHead: "Head: the item that leaves next",
    keyTail: "Tail: the pocket that fills next",
    caption: `A tray with ${CAPACITY} pockets numbered 0 to ${CAPACITY - 1}. Items enter at the tail and leave at the head, so the first in is the first out. Both arms turn to the next pocket, and after pocket ${CAPACITY - 1} they wrap back to 0. Nothing ever has to be shifted.`,
    group: "Queue. Right arrow to enqueue, left arrow to dequeue.",
    label: "A round rotary tray with eight numbered pockets. Numbered blocks sit in the filled pockets. The blue arm points at the head, the red arm at the tail.",
    order: "leaves in order",
    none: "empty",
  },
} as const;

// A rotary tray with eight numbered pockets. Two arms on the hub point at pockets:
// the head arm (black) at the item that leaves next, the tail arm (red) at the pocket the next item fills.
const W = 560;
const H = 400;
const PLATE = { x: -68, y: -68, w: 136, d: 136, r: 10 };
const TRAY_R = 56;
const TRAY_Z = 8;
const TRAY_H = 4;
const TOP = TRAY_Z + TRAY_H;
const SLOT_R = 38;
const BLOCK = 6;
const BLOCK_H = 7;
const angleOf = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / CAPACITY;
const slotAt = (i: number): [number, number] => [SLOT_R * Math.cos(angleOf(i)), SLOT_R * Math.sin(angleOf(i))];

const P = k.fitProjection([...k.boxCorners(PLATE, -14, 0), [0, 0, TOP + 30]], W, H, { pad: 24, azimuth: 45, elevation: 32 });
const at = (p: [number, number, number]) => k.iso(p, P);
const ORDER = [...Array(CAPACITY).keys()].sort((a, b) => k.depthOf([...slotAt(a), 0], P) - k.depthOf([...slotAt(b), 0], P));

const armD = (angle: number, length: number, z: number) => k.lineOnTop([0, 0], [length * Math.cos(angle), length * Math.sin(angle)], z, P);

function Static() {
  const screws = k.corners(PLATE, 10);
  return (
    <>
      <path className="iso-halo" d={k.haloOf(PLATE, -14, 12, P)} />
      {k.corners(PLATE, 20).map(([x, y]) => (
        <g key={`${x},${y}`}>
          <Solid paths={k.cylinder(x, y, 6.4, -14, 1.6, P, 24)} tone="lo" />
          <Solid paths={k.cylinder(x, y, 5, -12.4, 2.4, P, 24)} tone="mid" />
        </g>
      ))}
      <Solid paths={k.slabOf(PLATE, -10, 10, P, 8, 1.4)} tone="mid" inner={<Line d={k.sideSeam(PLATE, -4, P, 8)} tone="faint" />} />
      <Line d={k.planOutline(k.insetPlan(PLATE, 5), 0, P)} tone="lo" />
      <Line d={screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join("")} tone="lo" />
      <Dots points={screws.map(([x, y]) => at([x, y, 0]))} size={0.5} />
      <path className="iso-halo" d={k.haloOf({ x: -TRAY_R, y: -TRAY_R, w: TRAY_R * 2, d: TRAY_R * 2, r: TRAY_R }, 0, TRAY_Z, P)} style={{ filter: "blur(6px)" }} />
      <Solid paths={k.cylinder(0, 0, 20, 0, TRAY_Z, P, 48)} tone="mid" />
      <Solid paths={k.cylinder(0, 0, TRAY_R, TRAY_Z, TRAY_H, P, 96, 0.8)} tone="hi" crease="lo" />
      <Line d={k.ring(0, 0, TRAY_R - 4, TOP, P, 96)} tone="faint" />
      {[...Array(CAPACITY).keys()].map((i) => {
        const [x, y] = slotAt(i);
        const [lx, ly] = [(SLOT_R + 11) * Math.cos(angleOf(i)), (SLOT_R + 11) * Math.sin(angleOf(i))];
        return (
          <g key={i}>
            <Line d={k.planOutline({ x: x - BLOCK - 1.6, y: y - BLOCK - 1.6, w: (BLOCK + 1.6) * 2, d: (BLOCK + 1.6) * 2, r: 1.4 }, TOP, P, 3)} tone="lo" />
            <Dots points={[at([lx, ly, TOP])]} size={0.5} tone="lo" />
            <FaceText transform={k.topMatrix([lx + 3, ly + 1.4], TOP, P, "x")} size={5} tone="mid">
              {String(i)}
            </FaceText>
          </g>
        );
      })}
    </>
  );
}

const blockSvg = (i: number, value: number, front: boolean) => {
  const [x, y] = slotAt(i);
  const plan = { x: x - BLOCK, y: y - BLOCK, w: BLOCK * 2, d: BLOCK * 2, r: 1 };
  return (
    k.solidSvg(k.slabOf(plan, TOP, BLOCK_H, P, 2, 0.4), { tone: "hi", crease: "lo", lit: front }) +
    k.faceTextSvg(k.sideMatrix([x, y + BLOCK], TOP + 1.4, P, "left"), String(value), { size: 4.6, tone: front ? "hi" : "mid", anchor: "middle" }) +
    k.faceTextSvg(k.sideMatrix([x + BLOCK, y], TOP + 1.4, P, "right"), String(value), { size: 4.6, tone: front ? "hi" : "mid", anchor: "middle" })
  );
};

export function QueueFigure({ lang }: { lang: Lang }) {
  const t = S[lang];
  const tRef = React.useRef(t);
  tRef.current = t;
  const still = useStillness();
  const [q, setQ] = React.useState<Ring>(() => [4, 7, 2].reduce((r, v) => enqueue(r, v).q, empty()));
  const [next, setNext] = React.useState(5);
  const [log, setLog] = React.useState<string[]>([]);
  const [touched, setTouched] = React.useState(false);
  const qRef = React.useRef(q);
  qRef.current = q;
  const nextRef = React.useRef(next);
  nextRef.current = next;
  const headArm = React.useRef<SVGPathElement | null>(null);
  const tailArm = React.useRef<SVGPathElement | null>(null);
  const headTip = React.useRef<SVGGElement | null>(null);
  const tailTip = React.useRef<SVGGElement | null>(null);
  const angles = React.useRef({ head: angleOf(q.head), tail: angleOf(tailOf(q)) });
  const say = (line: string) => setLog((l) => [line, ...l].slice(0, 6));

  const doEnqueue = React.useCallback(() => {
    const value = nextRef.current;
    const r = enqueue(qRef.current, value);
    if (!r.ok) return say(tRef.current.full(value));
    qRef.current = r.q;
    setQ(r.q);
    const n = (value % 9) + 1;
    nextRef.current = n;
    setNext(n);
    say(tRef.current.added(value, order(r.q).join(", ")));
  }, []);
  const doDequeue = React.useCallback(() => {
    const r = dequeue(qRef.current);
    if (r.value === null) return say(tRef.current.empty);
    qRef.current = r.q;
    setQ(r.q);
    say(tRef.current.removed(r.value, order(r.q).join(", ")));
  }, []);

  React.useEffect(() => {
    if (touched || still) return;
    let i = 0;
    const plan = ["e", "e", "d", "e", "d", "e", "d", "d", "e", "e"];
    const timer = window.setInterval(() => (plan[i++ % plan.length] === "e" ? doEnqueue() : doDequeue()), 1400);
    return () => window.clearInterval(timer);
  }, [touched, still, doEnqueue, doDequeue]);

  // Arms turn the short way round to their pocket.
  React.useEffect(() => {
    const unwrap = (from: number, to: number) => {
      let d = to - from;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      return from + d;
    };
    const want = { head: unwrap(angles.current.head, angleOf(q.head)), tail: unwrap(angles.current.tail, angleOf(tailOf(q))) };
    let frame = 0;
    let last = 0;
    const place = () => {
      const { head, tail } = angles.current;
      headArm.current?.setAttribute("d", armD(head, SLOT_R - BLOCK - 4, TOP + 0.1));
      tailArm.current?.setAttribute("d", armD(tail, SLOT_R - BLOCK - 7, TOP + 2.2));
      headTip.current?.setAttribute("transform", `translate(${at([(SLOT_R - BLOCK - 4) * Math.cos(head), (SLOT_R - BLOCK - 4) * Math.sin(head), TOP + 0.1]).join(" ")})`);
      tailTip.current?.setAttribute("transform", `translate(${at([(SLOT_R - BLOCK - 7) * Math.cos(tail), (SLOT_R - BLOCK - 7) * Math.sin(tail), TOP + 2.2]).join(" ")})`);
    };
    const tick = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;
      const e = still ? 1 : 1 - Math.exp(-dt / 0.16);
      const a = angles.current;
      a.head += (want.head - a.head) * e;
      a.tail += (want.tail - a.tail) * e;
      const done = Math.abs(want.head - a.head) < 0.002 && Math.abs(want.tail - a.tail) < 0.002;
      if (done) Object.assign(a, want);
      place();
      frame = done ? 0 : requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [q, still]);

  const act = (fn: () => void) => () => {
    setTouched(true);
    fn();
  };
  const items = order(q);
  const readout = `${q.size}/${CAPACITY} · head ${q.head} · tail ${tailOf(q)}`;

  return (
    <div className="qu">
      <Plate
        fig="Fig 1.5"
        title={t.title}
        hint={t.hint}
        readout={readout}
        keys={[
          { mark: "lit", label: t.keyHead },
          { mark: "red", label: t.keyTail },
        ]}
        caption={t.caption}
      >
        <div
          tabIndex={0}
          role="group"
          aria-label={t.group}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") (e.preventDefault(), act(doEnqueue)());
            if (e.key === "ArrowLeft") (e.preventDefault(), act(doDequeue)());
          }}
        >
          <IsoFigure width={W} height={H} label={t.label}>
            <Static />
            <path ref={headArm} className="iso-line" data-tone="lit" data-free="end" style={{ strokeWidth: 1.6 }} d={armD(angleOf(q.head), SLOT_R - BLOCK - 4, TOP + 0.1)} />
            <path ref={tailArm} className="iso-line" data-tone="red" data-free="end" style={{ strokeWidth: 1.6 }} d={armD(angleOf(tailOf(q)), SLOT_R - BLOCK - 7, TOP + 2.2)} />
            <g ref={headTip}>
              <circle r={1.8} className="qu-tip" data-tone="lit" />
            </g>
            <g ref={tailTip}>
              <circle r={1.8} className="qu-tip" data-tone="red" />
            </g>
            <Solid paths={k.cylinder(0, 0, 5, TOP, 4, P, 32, 0.4)} tone="mid" />
            <Dots points={[at([0, 0, TOP + 4])]} size={0.8} tone="hi" />
            {ORDER.map((i) => {
              const value = q.slots[i];
              return value === null ? null : <g key={`${i}-${value}`} dangerouslySetInnerHTML={{ __html: blockSvg(i, value, q.size > 0 && i === q.head) }} />;
            })}
          </IsoFigure>
        </div>
      </Plate>

      <div className="controls">
        <button type="button" className="button" onClick={act(doEnqueue)} disabled={q.size >= CAPACITY}>
          enqueue({next})
        </button>
        <button type="button" className="button" onClick={act(doDequeue)} disabled={!q.size}>
          dequeue()
        </button>
        <span className="muted">{t.order}: {items.length ? items.join(", ") : t.none}</span>
      </div>
      <ol className="oplog" aria-live="polite">
        {log.map((line, i) => (
          <li key={`${line}-${i}`}>{line}</li>
        ))}
      </ol>
    </div>
  );
}
