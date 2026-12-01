"use client";

import * as React from "react";
import * as k from "@/components/iso/iso-kit";
import { Dots, FaceText, IsoFigure, Line, Plate, Solid } from "@/components/iso/react/draw";
import { useStillness } from "@/components/iso/react/live";
import { BUDGET_STEPS, N_VALUES, RATES, formatCount, formatTime, secondsOf } from "./model";
import type { Lang } from "@/lib/i18n";

const S = {
  id: {
    second: "1 detik",
    scale: ["1", "1 rb", "1 jt", "1 M", "1 T"],
    title: "Laju pertumbuhan",
    hint: "Geser n · panah kiri/kanan",
    keyPillar: "Tinggi tiang: jumlah langkah (skala log, tiap garis ×10)",
    keyLine: "Garis 1 detik: 100 juta langkah",
    caption: "Lima tiang menjalankan pekerjaan untuk n data yang sama. Skala papan logaritmik: naik satu garis berarti 10 kali lebih banyak langkah. Waktu dihitung untuk mesin yang mengerjakan sekitar 100 juta langkah sederhana per detik.",
    slider: "Ukuran input n",
    label: "Rak dengan lima tiang, satu untuk tiap laju pertumbuhan: O(1), O(log n), O(n), O(n log n), dan O(n kuadrat). Tinggi tiang menunjukkan jumlah langkah pada skala logaritmik; garis merah menandai 100 juta langkah, sekitar satu detik.",
    rate: "Laju",
    steps: "Langkah",
    time: "Perkiraan waktu",
  },
  en: {
    second: "1 second",
    scale: ["1", "1 K", "1 M", "1 B", "1 T"],
    title: "Growth rates",
    hint: "Move n · left/right arrows",
    keyPillar: "Pillar height: number of steps (log scale, ×10 per line)",
    keyLine: "1-second line: 100 million steps",
    caption: "Five pillars do the work for the same n items. The board is logarithmic: one line up means 10 times more steps. Times assume a machine that does about 100 million simple steps per second.",
    slider: "Input size n",
    label: "A rack of five pillars, one per growth rate: O(1), O(log n), O(n), O(n log n) and O(n squared). Pillar height shows the number of steps on a log scale; the red line marks 100 million steps, about one second.",
    rate: "Rate",
    steps: "Steps",
    time: "Estimated time",
  },
} as const;

// World: lanes run along x, the scale board stands behind them at -y, z is up.
const W = 640;
const H = 420;
const PLATE = { x: -146, y: -46, w: 292, d: 96, r: 8 };
const BOARD = { x: -132, y: -14.5, w: 264, d: 5, r: 1 };
const BOARD_FRONT = BOARD.y + BOARD.d;
const POSTS = [-132, 124].map((x) => ({ x, y: -15, w: 8, d: 6, r: 1 }));
const LANES = [-104, -52, 0, 52, 104];
const HOUSING = 15;
const HOUSING_H = 12;
const PILLAR = 8;
const PER_DECADE = 13;
const Z0 = HOUSING_H + 8; // pillar top for 1 step
const zOf = (steps: number) => Z0 + Math.log10(Math.max(1, steps)) * PER_DECADE;
const BOARD_TOP = zOf(1e12) + 8;
const DECADES = Array.from({ length: 13 }, (_, i) => i);
const MAJOR = [0, 3, 6, 9, 12];

const P = k.fitProjection([...k.boxCorners(PLATE, -15, 0), ...k.boxCorners(BOARD, 0, BOARD_TOP)], W, H, { pad: 20, azimuth: 70, elevation: 24 });
const at = (p: [number, number, number]) => k.iso(p, P);
const ORDER = [...LANES.keys()].sort((a, b) => k.depthOf([LANES[a], 0, 0], P) - k.depthOf([LANES[b], 0, 0], P));

const pillarSvg = (x: number, top: number, over: boolean) =>
  k.solidSvg(k.slabOf({ x: x - PILLAR, y: -PILLAR, w: PILLAR * 2, d: PILLAR * 2, r: 1.2 }, HOUSING_H, top - HOUSING_H, P, 3, 0.5), { tone: "hi", crease: "lo", className: over ? "bo-over" : undefined }) +
  k.lineSvg(k.planOutline({ x: x - PILLAR + 2.4, y: -PILLAR + 2.4, w: PILLAR * 2 - 4.8, d: PILLAR * 2 - 4.8, r: 0.6 }, top, P, 3), { tone: "faint" });

function Static({ lang }: { lang: Lang }) {
  const t = S[lang];
  const screws = k.corners(PLATE, 10);
  return (
    <>
      <path className="iso-halo" d={k.haloOf(PLATE, -15, 12, P)} />
      {k.corners(PLATE, 22).map(([x, y]) => (
        <g key={`${x},${y}`}>
          <Solid paths={k.cylinder(x, y, 7, -15, 1.6, P, 28)} tone="lo" />
          <Solid paths={k.cylinder(x, y, 5.4, -13.4, 3.4, P, 28)} tone="mid" />
        </g>
      ))}
      <Solid paths={k.slabOf(PLATE, -10, 10, P, 8, 1.6)} tone="mid" inner={<Line d={k.sideSeam(PLATE, -4, P, 8)} tone="faint" />} />
      <Line d={k.planOutline(k.insetPlan(PLATE, 5), 0, P)} tone="lo" />
      <Line d={screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join("")} tone="lo" />
      <Dots points={screws.map(([x, y]) => at([x, y, 0]))} size={0.5} />

      {/* the scale board in its rail */}
      {POSTS.map((post) => (
        <Solid key={post.x} paths={k.slabOf(post, 0, HOUSING_H, P, 2, 0.4)} tone="mid" />
      ))}
      <Solid paths={k.slabOf(BOARD, HOUSING_H, BOARD_TOP - HOUSING_H, P, 2, 0.4)} tone="hi" crease="lo" />
      {DECADES.map((d) => (
        <Line key={d} d={k.sideSeam(BOARD, zOf(10 ** d), P, 2)} tone={MAJOR.includes(d) ? "lo" : "faint"} />
      ))}
      {MAJOR.map((d, i) => (
        <FaceText key={d} transform={k.sideMatrix([BOARD.x + 4, BOARD_FRONT + 0.05], zOf(10 ** d) + 1.6, P, "left")} size={6} tone="mid">
          {t.scale[i]}
        </FaceText>
      ))}
      <Line d={k.sideSeam(BOARD, zOf(BUDGET_STEPS), P, 2)} tone="red" />
      <FaceText transform={k.sideMatrix([BOARD.x + 30, BOARD_FRONT + 0.06], zOf(BUDGET_STEPS) + 1.6, P, "left")} size={6} tone="mid">
        {t.second}
      </FaceText>
      <Dots points={[at([BOARD.x + 4, BOARD_FRONT, BOARD_TOP - 4]), at([BOARD.x + BOARD.w - 4, BOARD_FRONT, BOARD_TOP - 4])]} size={0.5} />
    </>
  );
}

function Housing({ x, label }: { x: number; label: string }) {
  const plan = { x: x - HOUSING, y: -HOUSING, w: HOUSING * 2, d: HOUSING * 2, r: 2 };
  return (
    <>
      <path className="iso-halo" d={k.haloOf(plan, 0, HOUSING_H, P)} style={{ filter: "blur(5px)" }} />
      <Solid paths={k.slabOf(plan, 0, HOUSING_H, P, 3, 0.6)} tone="mid" />
      <Line d={k.planOutline({ x: x - PILLAR - 1.4, y: -PILLAR - 1.4, w: PILLAR * 2 + 2.8, d: PILLAR * 2 + 2.8, r: 1.6 }, HOUSING_H, P, 3)} tone="lo" />
      <Dots points={k.corners(plan, 3).map(([px, py]) => at([px, py, HOUSING_H]))} size={0.45} />
      <FaceText transform={k.sideMatrix([x, HOUSING], 8.2, P, "left")} size={4.8} tone="hi" anchor="middle">
        {label}
      </FaceText>
    </>
  );
}

export function BigOFigure({ lang }: { lang: Lang }) {
  const t = S[lang];
  const still = useStillness();
  const [index, setIndex] = React.useState(N_VALUES.indexOf(1000));
  const [touched, setTouched] = React.useState(false);
  const n = N_VALUES[index];
  const groups = React.useRef<Array<SVGGElement | null>>([]);
  const heights = React.useRef<number[]>(RATES.map(() => Z0));

  // Idle tour: step n up and down through its values until someone touches the figure.
  React.useEffect(() => {
    if (touched || still) return;
    let dir = 1;
    const timer = window.setInterval(() => {
      setIndex((i) => {
        if (i + dir >= N_VALUES.length || i + dir < 0) dir = -dir;
        return i + dir;
      });
    }, 900);
    return () => window.clearInterval(timer);
  }, [touched, still]);

  // Ease each pillar toward its height; write SVG directly instead of re-rendering per frame.
  React.useEffect(() => {
    const targets = RATES.map((rate) => zOf(rate.steps(n)));
    let frame = 0;
    let last = 0;
    const draw = () =>
      LANES.forEach((x, i) => {
        const el = groups.current[i];
        if (el) el.innerHTML = pillarSvg(x, heights.current[i], RATES[i].steps(n) > BUDGET_STEPS);
      });
    const tick = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;
      let moving = false;
      heights.current = heights.current.map((h, i) => {
        const next = h + (targets[i] - h) * (1 - Math.exp(-dt / 0.22));
        if (Math.abs(targets[i] - next) > 0.02) moving = true;
        return Math.abs(targets[i] - next) > 0.02 ? next : targets[i];
      });
      draw();
      frame = moving ? requestAnimationFrame(tick) : 0;
    };
    if (still) {
      heights.current = targets;
      draw();
    } else frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [n, still]);

  const steer = (next: number) => {
    setTouched(true);
    setIndex(Math.max(0, Math.min(N_VALUES.length - 1, next)));
  };
  const worst = RATES[RATES.length - 1];
  const readout = `n = ${formatCount(n, lang)} · ${worst.label}: ${formatTime(secondsOf(worst.steps(n)), lang)}`;

  return (
    <div className="bo">
      <Plate
        fig="Fig 0.2"
        title={t.title}
        hint={t.hint}
        readout={readout}
        keys={[
          { mark: "raised", label: t.keyPillar },
          { mark: "red", label: t.keyLine },
        ]}
        caption={t.caption}
      >
        <div
          tabIndex={0}
          role="slider"
          aria-label={t.slider}
          aria-valuemin={1}
          aria-valuemax={1e6}
          aria-valuenow={n}
          aria-valuetext={`n = ${formatCount(n, lang)}`}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowUp") (e.preventDefault(), steer(index + 1));
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") (e.preventDefault(), steer(index - 1));
            if (e.key === "Home") (e.preventDefault(), steer(0));
            if (e.key === "End") (e.preventDefault(), steer(N_VALUES.length - 1));
          }}
        >
          <IsoFigure width={W} height={H} label={t.label}>
            <Static lang={lang} />
            {ORDER.map((i) => (
              <g key={RATES[i].id}>
                <Housing x={LANES[i]} label={RATES[i].label} />
                <g ref={(el) => void (groups.current[i] = el)} data-pillar={RATES[i].id} />
              </g>
            ))}
          </IsoFigure>
        </div>
      </Plate>

      <label className="bo-slider">
        <span>
          n = <b>{formatCount(n, lang)}</b>
        </span>
        <input type="range" min={0} max={N_VALUES.length - 1} step={1} value={index} onChange={(e) => steer(Number(e.target.value))} aria-label={t.slider} />
      </label>

      <table className="bo-table">
        <thead>
          <tr>
            <th scope="col">{t.rate}</th>
            <th scope="col">{t.steps}</th>
            <th scope="col">{t.time}</th>
          </tr>
        </thead>
        <tbody>
          {RATES.map((rate) => {
            const steps = rate.steps(n);
            return (
              <tr key={rate.id} data-over={steps > BUDGET_STEPS ? "" : undefined}>
                <th scope="row">
                  {rate.label} <span className="muted">{rate.name[lang]}</span>
                </th>
                <td>{formatCount(steps, lang)}</td>
                <td>{formatTime(secondsOf(steps), lang)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
