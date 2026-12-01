"use client";

import * as React from "react";
import * as k from "@/components/iso/iso-kit";
import { IsoFigure, Plate } from "@/components/iso/react/draw";
import { useStillness } from "@/components/iso/react/live";
import type { Lang } from "@/lib/i18n";

const S = {
  id: {
    hint: "Klik untuk ganti mode",
    keyLit: "Data author: satu kartu per post",
    keyRaised: (n: number) => `Baris post (${n} per halaman)`,
    keyDim: "Pin penghitung: naik satu setiap query",
    stage: "Ganti mode N+1 atau eager loading (Enter, Spasi, atau panah kiri/kanan)",
    replay: "Putar ulang",
    label: (n: number) => `Lemari arsip database di belakang, rel dengan kereta di tengah, dan rak aplikasi berisi ${n} slot post di depan. Setiap kali kereta bolak-balik ke lemari, satu query dikirim dan satu pin penghitung naik.`,
    mode: "Mode",
  },
  en: {
    hint: "Click to switch mode",
    keyLit: "Author data: one card per post",
    keyRaised: (n: number) => `Post rows (${n} per page)`,
    keyDim: "Counter pins: one rises per query",
    stage: "Switch between N+1 and eager loading (Enter, Space, or left/right arrows)",
    replay: "Replay",
    label: (n: number) => `A database filing cabinet at the back, a rail with a shuttle in the middle, and an app tray with ${n} post slots at the front. Every round trip of the shuttle sends one query and raises one counter pin.`,
    mode: "Mode",
  },
} as const;

type Mode = "nplus1" | "eager";
interface Trip {
  kind: "posts" | "authors";
  rows: number;
  slots?: number[];
  sql: string;
  ms: number;
}
export interface NPlusOneData {
  P: k.Projection;
  N: number;
  PLANS: Record<Mode, Trip[]>;
  DOCK_DB: number;
  DOCK_APP: number;
  DRAWER_OUT: number;
  MODE_ANGLE: Record<Mode, number>;
  KNOB: [number, number];
  KNOB_R: number;
  KNOB_TOP: number;
  FACE_X: number;
  DRAWER_T: number;
  DRAWER_H: number;
  COLS: Array<{ y: number; d: number }>;
  ROWS: number[];
  LIVE_ROW: number;
}

const LABEL: Record<Mode, string> = { nplus1: "N+1", eager: "eager" };
const T_GO = 0.55;
const T_LOAD = 0.4;
const T_BACK = 0.55;
const T_UNLOAD = 0.3;
const TRIP = T_GO + T_LOAD + T_BACK + T_UNLOAD;
const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const fmtFor = (lang: Lang) => (ms: number) => (lang === "id" ? ms.toFixed(1).replace(".", ",") : ms.toFixed(1));

function stateAt(D: NPlusOneData, mode: Mode, t: number) {
  const plan = D.PLANS[mode];
  const s = { x: D.DOCK_APP, open: null as Trip["kind"] | null, out: 0, carry: null as Trip | null, posts: false, tags: new Set<number>(), sent: 0, ms: 0, now: -1, done: false };
  const deliver = (trip: Trip) => (trip.kind === "posts" ? (s.posts = true) : trip.slots?.forEach((slot) => s.tags.add(slot)));
  if (t >= plan.length * TRIP) {
    plan.forEach(deliver);
    s.sent = plan.length;
    s.ms = plan.reduce((a, b) => a + b.ms, 0);
    s.done = true;
    return s;
  }
  const i = Math.floor(t / TRIP);
  const u = t - i * TRIP;
  const trip = plan[i];
  for (let j = 0; j < i; j++) {
    deliver(plan[j]);
    s.ms += plan[j].ms;
  }
  s.sent = i + 1;
  s.now = i;
  s.ms += trip.ms * (u / TRIP);
  if (u < T_GO) s.x = D.DOCK_APP + (D.DOCK_DB - D.DOCK_APP) * ease(u / T_GO);
  else if (u < T_GO + T_LOAD) {
    const v = (u - T_GO) / T_LOAD;
    s.x = D.DOCK_DB;
    s.open = trip.kind;
    s.out = D.DRAWER_OUT * Math.sin(Math.PI * v);
    if (v > 0.5) s.carry = trip;
  } else if (u < T_GO + T_LOAD + T_BACK) {
    s.x = D.DOCK_DB + (D.DOCK_APP - D.DOCK_DB) * ease((u - T_GO - T_LOAD) / T_BACK);
    s.carry = trip;
  } else {
    s.x = D.DOCK_APP;
    if ((u - T_GO - T_LOAD - T_BACK) / T_UNLOAD < 0.4) s.carry = trip;
    else deliver(trip);
  }
  return s;
}

export function NPlusOneFigure({ svg, data: D, width, height, caption, lang }: { svg: string; data: NPlusOneData; width: number; height: number; caption: string; lang: Lang }) {
  const t = S[lang];
  const still = useStillness();
  const [mode, setMode] = React.useState<Mode>("nplus1");
  const [run, setRun] = React.useState(0);
  const root = React.useRef<HTMLDivElement | null>(null);
  const log = React.useRef<HTMLOListElement | null>(null);
  const clock = React.useRef(0);
  const angle = React.useRef(D.MODE_ANGLE.nplus1);
  const modeRef = React.useRef<Mode>("nplus1");

  const choose = React.useCallback((next: Mode) => {
    modeRef.current = next;
    clock.current = 0;
    setMode(next);
    setRun((r) => r + 1);
  }, []);

  React.useEffect(() => {
    const el = root.current;
    if (!el) return;
    const svgEl = el.querySelector("svg")!;
    const q = (sel: string) => [...svgEl.querySelectorAll<SVGGElement>(sel)];
    const shuttle = svgEl.querySelector<SVGGElement>('[data-part="shuttle"]')!;
    const pointer = svgEl.querySelector<SVGPathElement>('[data-part="pointer"]')!;
    const readout = el.querySelector<HTMLElement>("[data-readout]")!;
    const shCards = q("[data-sc]");
    const shTags = q("[data-st]");
    const trCards = q("[data-tc]");
    const trTags = q("[data-tt]");
    const pegs = q("[data-peg]").map((g) => ({ off: g.querySelector("[data-off]")!, on: g.querySelector("[data-on]")! }));
    const drawers = (["posts", "authors"] as const).map((name, col) => {
      const g = svgEl.querySelector(`[data-part="drawer-${name}"]`)!;
      return { name, col, box: g.querySelector("[data-box]")!, front: g.querySelector("[data-front]")!, out: -1 };
    });
    const fmt = fmtFor(lang);
    const show = (node: Element, on: boolean) => {
      const v = on ? "visible" : "hidden";
      if (node.getAttribute("visibility") !== v) node.setAttribute("visibility", v);
    };
    const pointerAt = (a: number) => {
      const c = Math.cos(a);
      const s = Math.sin(a);
      return k.lineOnTop([D.KNOB[0] - c * 1.6, D.KNOB[1] - s * 1.6], [D.KNOB[0] + c * (D.KNOB_R - 1.2), D.KNOB[1] + s * (D.KNOB_R - 1.2)], D.KNOB_TOP + 0.1, D.P);
    };
    const setDrawer = (d: (typeof drawers)[number], out: number) => {
      if (Math.abs(d.out - out) < 0.01) return;
      d.out = out;
      const plan = { x: D.FACE_X - 0.01, y: D.COLS[d.col].y, w: D.DRAWER_T + out, d: D.COLS[d.col].d, r: 0.6 };
      d.box.innerHTML = k.solidSvg(k.slabOf(plan, D.ROWS[D.LIVE_ROW], D.DRAWER_H, D.P, 2, 0.4), { tone: "hi", crease: "lo" });
      d.front.setAttribute("transform", k.translateAlong(D.P, [out, 0, 0]));
    };
    const draw = () => {
      const m = modeRef.current;
      const s = stateAt(D, m, still ? 1e9 : clock.current);
      shuttle.setAttribute("transform", k.translateAlong(D.P, [s.x, 0, 0]));
      for (const d of drawers) setDrawer(d, s.open === d.name ? s.out : 0);
      const cards = s.carry?.kind === "posts" ? D.N : 0;
      const tags = s.carry?.kind === "authors" ? (s.carry.slots?.length ?? 0) : 0;
      shCards.forEach((n, i) => show(n, i < cards));
      shTags.forEach((n, i) => show(n, i < tags));
      trCards.forEach((n) => show(n, s.posts));
      trTags.forEach((n, i) => show(n, s.tags.has(i)));
      pegs.forEach((peg, i) => (show(peg.on, i < s.sent), show(peg.off, i >= s.sent)));
      pointer.setAttribute("d", pointerAt(angle.current));
      const total = D.PLANS[m].length;
      const text = s.done ? `${LABEL[m]} · ${total} ${lang === "id" ? "query" : "queries"} · ${fmt(s.ms)} ms` : `${LABEL[m]} · query ${s.sent}/${total} · ${fmt(s.ms)} ms`;
      if (readout.textContent !== text) readout.textContent = text;
      [...(log.current?.children ?? [])].forEach((li, i) => {
        const st = s.done || i < s.now ? "done" : i === s.now ? "now" : "wait";
        const node = li as HTMLElement;
        if (node.dataset.state !== st) node.dataset.state = st;
      });
    };

    let frame = 0;
    let last = 0;
    let visible = false;
    const tick = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;
      clock.current += dt;
      const want = D.MODE_ANGLE[modeRef.current];
      angle.current += (want - angle.current) * (1 - Math.exp(-dt / 0.18));
      if (Math.abs(want - angle.current) < 0.002) angle.current = want;
      // One run per mode: stop at the end instead of switching modes on its own.
      const finished = clock.current > D.PLANS[modeRef.current].length * TRIP + 0.2 && angle.current === want;
      draw();
      frame = visible && !finished ? requestAnimationFrame(tick) : 0;
    };
    const run = () => {
      if (still) {
        angle.current = D.MODE_ANGLE[modeRef.current];
        draw();
        return;
      }
      if (!frame && visible) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    };
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[entries.length - 1].isIntersecting;
        if (visible) run();
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(el);
    draw();
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [D, still, mode, run, lang]);

  const toggle = () => choose(modeRef.current === "nplus1" ? "eager" : "nplus1");
  const fmt = fmtFor(lang);

  return (
    <div className="np" ref={root}>
      <Plate
        fig="Fig B1"
        title="N+1 query"
        hint={t.hint}
        readout={`${LABEL[mode]} · query 1/${D.PLANS[mode].length} · ${fmt(0)} ms`}
        keys={[
          { mark: "lit", label: t.keyLit },
          { mark: "raised", label: t.keyRaised(D.N) },
          { mark: "dim", label: t.keyDim },
        ]}
        caption={caption}
      >
        <div
          className="np-stage"
          tabIndex={0}
          role="button"
          aria-pressed={mode === "eager"}
          aria-label={t.stage}
          onClick={toggle}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") (e.preventDefault(), toggle());
            if (e.key === "ArrowLeft") (e.preventDefault(), choose("nplus1"));
            if (e.key === "ArrowRight") (e.preventDefault(), choose("eager"));
          }}
        >
          <IsoFigure width={width} height={height} label={t.label(D.N)}>
            <g dangerouslySetInnerHTML={{ __html: svg }} />
          </IsoFigure>
        </div>
      </Plate>

      <div className="controls" role="group" aria-label={t.mode}>
        <button type="button" className="button" aria-pressed={mode === "nplus1"} onClick={() => choose("nplus1")}>
          N+1 (lazy loading)
        </button>
        <button type="button" className="button" aria-pressed={mode === "eager"} onClick={() => choose("eager")}>
          Eager loading
        </button>
        <button type="button" className="button button-quiet" onClick={() => choose(modeRef.current)}>
          {t.replay}
        </button>
      </div>
      <ol className="np-log" ref={log} aria-live="polite">
        {D.PLANS[mode].map((trip, i) => (
          <li key={`${mode}-${i}`} data-state="wait">
            {trip.sql}
            <span>{fmt(trip.ms)} ms</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
