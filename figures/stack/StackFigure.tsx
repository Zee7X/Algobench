"use client";

import * as React from "react";
import * as k from "@/components/iso/iso-kit";
import { Dots, FaceText, IsoFigure, Line, Plate, Solid } from "@/components/iso/react/draw";
import { useStillness } from "@/components/iso/react/live";
import { CAPACITY, peek, pop, push } from "./model";
import type { Lang } from "@/lib/i18n";

const S = {
  id: {
    full: (v: number) => `push(${v}) -> penuh, kapasitas ${CAPACITY}`,
    empty: "pop() -> kosong",
    popped: (v: number, rest: string) => `pop() -> ${v}, sisa [${rest}]`,
    readout: (n: number, top: number) => `isi ${n} dari ${CAPACITY} · atas: ${top}`,
    readoutEmpty: `kosong · kapasitas ${CAPACITY}`,
    title: "Stack: dispenser piring",
    hint: "Push / Pop · panah atas/bawah",
    keyTop: "Piring paling atas: satu-satunya yang bisa diambil (peek)",
    keyRest: "Piring lain menunggu di bawahnya",
    caption: `Dispenser piring berpegas: setiap push, alas turun satu piring sehingga piring teratas selalu menunggu di bibir rak. Pop hanya bisa mengambil piring teratas. Kapasitas ${CAPACITY} piring.`,
    group: "Stack. Panah atas untuk push, panah bawah untuk pop.",
    label: "Dispenser piring berpegas di atas alas. Empat tiang memegang rangka di atas; piring bernomor bertumpuk di atas alas yang turun setiap ada piring baru. Piring teratas ditandai.",
    peekEmpty: "kosong",
  },
  en: {
    full: (v: number) => `push(${v}) -> full, capacity ${CAPACITY}`,
    empty: "pop() -> empty",
    popped: (v: number, rest: string) => `pop() -> ${v}, left [${rest}]`,
    readout: (n: number, top: number) => `${n} of ${CAPACITY} · top: ${top}`,
    readoutEmpty: `empty · capacity ${CAPACITY}`,
    title: "Stack: plate dispenser",
    hint: "Push / Pop · up/down arrows",
    keyTop: "Top plate: the only one you can take (peek)",
    keyRest: "The other plates wait underneath",
    caption: `A spring-loaded plate dispenser: on every push the platform sinks by one plate, so the top plate always waits at the rim. Pop can only take the top plate. Capacity ${CAPACITY} plates.`,
    group: "Stack. Up arrow to push, down arrow to pop.",
    label: "A spring-loaded plate dispenser on a base. Four posts hold a frame at the top; numbered plates stack on a platform that sinks for every new plate. The top plate is marked.",
    peekEmpty: "empty",
  },
} as const;

// A spring-loaded plate dispenser: plates sit on a platform that sinks one plate per push,
// so the top plate always waits at the rim. Only the top plate can be taken.
const W = 560;
const H = 440;
const PLATE = { x: -68, y: -68, w: 136, d: 136, r: 8 };
const BASE = { x: -42, y: -42, w: 84, d: 84, r: 5 };
const BASE_H = 10;
const DISH = { x: -26, y: -26, w: 52, d: 52, r: 6 };
const T = 6; // plate thickness
const RIM = BASE_H + 8 + CAPACITY * T + 6; // where the top plate waits
const POSTS: Array<[number, number]> = [
  [-32, -32],
  [32, -32],
  [-32, 32],
  [32, 32],
];
const POST_R = 2.2;
const TOP_RING = RIM + 4;

const P = k.fitProjection([...k.boxCorners(PLATE, -14, 0), ...k.boxCorners(BASE, 0, TOP_RING + 30)], W, H, { pad: 22, azimuth: 45, elevation: 28 });
const at = (p: [number, number, number]) => k.iso(p, P);
const V = k.towardViewer(P);
const isFront = ([x, y]: [number, number]) => x * V[0] + y * V[1] > 0;
const BACK_POSTS = POSTS.filter((p) => !isFront(p));
const FRONT_POSTS = POSTS.filter(isFront);
// Four rails tie the post tops together; the far two are drawn behind the plates, the near two in front.
const RAILS = [
  { plan: { x: -32, y: -33.2, w: 64, d: 2.4, r: 0.8 }, at: [0, -32] as [number, number] },
  { plan: { x: -33.2, y: -32, w: 2.4, d: 64, r: 0.8 }, at: [-32, 0] as [number, number] },
  { plan: { x: -32, y: 30.8, w: 64, d: 2.4, r: 0.8 }, at: [0, 32] as [number, number] },
  { plan: { x: 30.8, y: -32, w: 2.4, d: 64, r: 0.8 }, at: [32, 0] as [number, number] },
];
const Rail = ({ plan }: { plan: (typeof RAILS)[number]["plan"] }) => <Solid paths={k.slabOf(plan, TOP_RING, 2.4, P, 2, 0.3)} tone="mid" />;

const platformZ = (count: number) => RIM - count * T - 2;
const dishSvg = (value: number, top: boolean) =>
  k.solidSvg(k.slabOf(DISH, 0, T - 1, P, 6, 0.6), { tone: "hi", crease: "lo", lit: top }) +
  k.lineSvg(k.planOutline(k.insetPlan(DISH, 7), T - 1, P, 6), { tone: "faint" }) +
  k.faceTextSvg(k.sideMatrix([0, DISH.y + DISH.d], 1.1, P, "left"), String(value), { size: 3.8, tone: top ? "hi" : "mid", anchor: "middle" }) +
  k.faceTextSvg(k.sideMatrix([DISH.x + DISH.w, 0], 1.1, P, "right"), String(value), { size: 3.8, tone: top ? "hi" : "mid", anchor: "middle" });

function Post({ x, y }: { x: number; y: number }) {
  return <Solid paths={k.cylinder(x, y, POST_R, BASE_H, TOP_RING - BASE_H, P, 20)} tone="mid" crease="none" />;
}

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
      <path className="iso-halo" d={k.haloOf(BASE, 0, BASE_H, P)} style={{ filter: "blur(5px)" }} />
      <Solid paths={k.slabOf(BASE, 0, BASE_H, P, 5, 0.8)} tone="mid" inner={<Line d={k.sideSeam(BASE, 4, P, 5)} tone="faint" />} />
      <Line d={k.planOutline(k.insetPlan(BASE, 6), BASE_H, P, 5)} tone="lo" />
      {/* the spring housing the platform rod slides into */}
      <Solid paths={k.cylinder(0, 0, 9, BASE_H, 6, P, 32, 0.4)} tone="mid" />
      <Line d={k.ring(0, 0, 4.4, BASE_H + 6, P, 24)} tone="lo" />
      {BACK_POSTS.map(([x, y]) => (
        <Post key={`${x},${y}`} x={x} y={y} />
      ))}
      {RAILS.filter((r) => !isFront(r.at)).map((r) => (
        <Rail key={r.at.join()} plan={r.plan} />
      ))}
    </>
  );
}

function Front() {
  return (
    <>
      {FRONT_POSTS.map(([x, y]) => (
        <Post key={`${x},${y}`} x={x} y={y} />
      ))}
      {RAILS.filter((r) => isFront(r.at)).map((r) => (
        <Rail key={r.at.join()} plan={r.plan} />
      ))}
      <Dots points={POSTS.map(([x, y]) => at([x, y, TOP_RING + 2.4]))} size={0.8} tone="mid" />
      <FaceText transform={k.sideMatrix([BASE.x + BASE.w / 2, BASE.y + BASE.d], 7.6, P, "left")} size={4.4} tone="mid" anchor="middle">
        STACK · LIFO
      </FaceText>
    </>
  );
}

export function StackFigure({ lang }: { lang: Lang }) {
  const t = S[lang];
  const tRef = React.useRef(t);
  tRef.current = t;
  const still = useStillness();
  const [stack, setStack] = React.useState<number[]>([3, 8, 5]);
  const [next, setNext] = React.useState(1);
  const [log, setLog] = React.useState<string[]>([]);
  const [touched, setTouched] = React.useState(false);
  const [leaving, setLeaving] = React.useState<{ value: number; at: number } | null>(null);
  const plates = React.useRef<Map<number, SVGGElement | null>>(new Map());
  const platform = React.useRef<SVGGElement | null>(null);
  const zs = React.useRef<Map<number, number>>(new Map());
  const keyOf = React.useRef<number[]>([]);
  const counter = React.useRef(100);

  // Each plate in the stack has a stable key so it keeps its element as others come and go.
  const [keys, setKeys] = React.useState<number[]>(() => stack.map((_, i) => i));
  if (!keyOf.current.length && keys.length) keyOf.current = keys;

  const stackRef = React.useRef(stack);
  stackRef.current = stack;
  const nextRef = React.useRef(next);
  nextRef.current = next;
  const say = (line: string) => setLog((l) => [line, ...l].slice(0, 6));

  const doPush = React.useCallback(() => {
    const value = nextRef.current;
    const r = push(stackRef.current, value);
    if (!r.ok) return say(tRef.current.full(value));
    const key = counter.current++;
    zs.current.set(key, RIM + 40);
    stackRef.current = r.stack;
    keyOf.current = [...keyOf.current, key];
    setStack(r.stack);
    setKeys(keyOf.current);
    setNext((value % 9) + 1);
    nextRef.current = (value % 9) + 1;
    say(`push(${value}) -> [${r.stack.join(", ")}]`);
  }, []);

  const doPop = React.useCallback(() => {
    const r = pop(stackRef.current);
    if (r.value === undefined) return say(tRef.current.empty);
    const gone = keyOf.current[keyOf.current.length - 1];
    setLeaving({ value: r.value, at: zs.current.get(gone) ?? RIM });
    zs.current.delete(gone);
    stackRef.current = r.stack;
    keyOf.current = keyOf.current.slice(0, -1);
    setStack(r.stack);
    setKeys(keyOf.current);
    say(tRef.current.popped(r.value, r.stack.join(", ")));
  }, []);

  // Idle tour: push, push, pop, … until someone uses the controls.
  React.useEffect(() => {
    if (touched || still) return;
    let i = 0;
    const plan = ["push", "push", "pop", "push", "pop", "pop", "push", "pop"];
    const timer = window.setInterval(() => (plan[i++ % plan.length] === "push" ? doPush() : doPop()), 1500);
    return () => window.clearInterval(timer);
  }, [touched, still, doPush, doPop]);

  // Ease every plate (and the platform) toward its slot.
  React.useEffect(() => {
    let frame = 0;
    let last = 0;
    const base = platformZ(stack.length);
    const tick = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;
      const ease = still ? 1 : 1 - Math.exp(-dt / 0.14);
      let moving = false;
      keyOf.current.forEach((key, i) => {
        const want = base + 2 + i * T;
        const z0 = zs.current.get(key) ?? want;
        const z = Math.abs(want - z0) < 0.02 ? want : z0 + (want - z0) * ease;
        if (z !== want) moving = true;
        zs.current.set(key, z);
        plates.current.get(key)?.setAttribute("transform", k.translateAlong(P, [0, 0, z]));
      });
      const pz = Number(platform.current?.dataset.z ?? base);
      const nz = Math.abs(base - pz) < 0.02 ? base : pz + (base - pz) * ease;
      if (nz !== base) moving = true;
      if (platform.current) {
        platform.current.dataset.z = String(nz);
        platform.current.innerHTML =
          k.solidSvg(k.cylinder(0, 0, 3.2, BASE_H + 6, nz - BASE_H - 6, P, 20), { tone: "hi", crease: "none" }) +
          k.solidSvg(k.slabOf({ x: -28, y: -28, w: 56, d: 56, r: 6 }, nz - 2, 2, P, 6, 0.4), { tone: "mid" });
      }
      frame = moving ? requestAnimationFrame(tick) : 0;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [stack, keys, still]);

  // A popped plate lifts off and fades.
  const leavingRef = React.useRef<SVGGElement | null>(null);
  React.useEffect(() => {
    if (!leaving) return;
    const el = leavingRef.current;
    if (!el || still) return setLeaving(null);
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const u = Math.min(1, (now - start) / 450);
      el.setAttribute("transform", k.translateAlong(P, [0, 0, leaving.at + 34 * u]));
      el.setAttribute("opacity", String(1 - u));
      frame = u < 1 ? requestAnimationFrame(tick) : (setLeaving(null), 0);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [leaving, still]);

  const act = (fn: () => void) => () => {
    setTouched(true);
    fn();
  };
  const top = peek(stack);
  const readout = stack.length ? t.readout(stack.length, top) : t.readoutEmpty;

  return (
    <div className="st">
      <Plate
        fig="Fig 1.4"
        title={t.title}
        hint={t.hint}
        readout={readout}
        keys={[
          { mark: "lit", label: t.keyTop },
          { mark: "raised", label: t.keyRest },
        ]}
        caption={t.caption}
      >
        <div
          tabIndex={0}
          role="group"
          aria-label={t.group}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp") (e.preventDefault(), act(doPush)());
            if (e.key === "ArrowDown") (e.preventDefault(), act(doPop)());
          }}
        >
          <IsoFigure width={W} height={H} label={t.label}>
            <Static />
            <g ref={platform} />
            {keys.map((key, i) => (
              <g
                key={key}
                ref={(el) => void plates.current.set(key, el)}
                transform={k.translateAlong(P, [0, 0, zs.current.get(key) ?? platformZ(stack.length) + 2 + i * T])}
                dangerouslySetInnerHTML={{ __html: dishSvg(stack[i], i === stack.length - 1) }}
              />
            ))}
            {leaving ? <g ref={leavingRef} transform={k.translateAlong(P, [0, 0, leaving.at])} dangerouslySetInnerHTML={{ __html: dishSvg(leaving.value, true) }} /> : null}
            <Front />
          </IsoFigure>
        </div>
      </Plate>

      <div className="controls">
        <button type="button" className="button" onClick={act(doPush)} disabled={stack.length >= CAPACITY}>
          push({next})
        </button>
        <button type="button" className="button" onClick={act(doPop)} disabled={!stack.length}>
          pop()
        </button>
        <span className="muted">peek(): {top ?? t.peekEmpty}</span>
      </div>
      <ol className="oplog" aria-live="polite">
        {log.map((line, i) => (
          <li key={`${line}-${i}`}>{line}</li>
        ))}
      </ol>
    </div>
  );
}
