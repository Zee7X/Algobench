"use client";

import * as React from "react";
import * as k from "@/components/iso/iso-kit";
import { Dots, FaceText, IsoFigure, Line, Plate, Solid } from "@/components/iso/react/draw";
import { useStillness } from "@/components/iso/react/live";
import { VALUES, binarySteps, linearCompares, worstBinary, type Step } from "./model";

// Sorted blocks stand on a rail, each as tall as its value. Blocks outside the part of the rail
// that can still hold the target dim; the probed block in the middle is marked.
const W = 640;
const H = 360;
const N = VALUES.length;
const PITCH = 14;
const BLOCK = { w: 10, d: 16 };
const XS = VALUES.map((_, i) => (i - (N - 1) / 2) * PITCH);
const RAIL = { x: XS[0] - 16, y: -11, w: XS[N - 1] - XS[0] + 32, d: 22, r: 2 };
const RAIL_H = 4;
const PLATE = { x: RAIL.x - 12, y: -40, w: RAIL.w + 24, d: 80, r: 8 };
const hOf = (v: number) => 6 + v * 0.9;

const P = k.fitProjection([...k.boxCorners(PLATE, -14, 0), [XS[N - 1], 0, RAIL_H + hOf(VALUES[N - 1])], [XS[0], 0, RAIL_H + hOf(VALUES[0]) + 10]], W, H, { pad: 22, azimuth: 66, elevation: 24 });
const at = (p: [number, number, number]) => k.iso(p, P);
function Static() {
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
      <Solid paths={k.slabOf(RAIL, 0, RAIL_H, P, 3, 0.5)} tone="mid" />
      <Line d={k.planOutline(k.insetPlan(RAIL, 3), RAIL_H, P, 3)} tone="faint" />
      {XS.map((x, i) => (
        <FaceText key={i} transform={k.sideMatrix([x, RAIL.y + RAIL.d], 1, P, "left")} size={2.8} tone="lo" anchor="middle">
          {String(i)}
        </FaceText>
      ))}
    </>
  );
}

const blockSvg = (i: number, state: "in" | "out" | "mid" | "found") => {
  const x = XS[i];
  const h = hOf(VALUES[i]);
  const plan = { x: x - BLOCK.w / 2, y: -BLOCK.d / 2, w: BLOCK.w, d: BLOCK.d, r: 0.8 };
  return (
    `<g class="bs-block" data-state="${state}">` +
    k.solidSvg(k.slabOf(plan, RAIL_H, h, P, 2, 0.4), { tone: "hi", crease: "lo", lit: state === "mid" || state === "found" }) +
    k.faceTextSvg(k.sideMatrix([x, BLOCK.d / 2], RAIL_H + 2, P, "left"), String(VALUES[i]), { size: 4, tone: state === "out" ? "lo" : "hi", anchor: "middle" }) +
    `</g>`
  );
};

export function BinarySearchFigure() {
  const still = useStillness();
  const [target, setTarget] = React.useState(41);
  const [shown, setShown] = React.useState(0);
  const [touched, setTouched] = React.useState(false);
  const { steps, index } = React.useMemo(() => binarySteps(VALUES, target), [target]);
  const step: Step | undefined = steps[shown - 1];
  const done = shown >= steps.length;
  const lo = step ? (step.verdict === "go-right" ? step.mid + 1 : step.lo) : 0;
  const hi = step ? (step.verdict === "go-left" ? step.mid - 1 : step.hi) : N - 1;
  // What is left after this step; a hit narrows it to the found block.
  const range = !step ? { lo: 0, hi: N - 1 } : step.verdict === "found" ? { lo: step.mid, hi: step.mid } : { lo, hi };

  // Idle tour: run a search, then pick another target.
  React.useEffect(() => {
    if (touched || still) return;
    const timer = window.setInterval(() => {
      setShown((s) => {
        if (s < steps.length) return s + 1;
        setTarget(VALUES[Math.floor(Math.random() * N)]);
        return 0;
      });
    }, 1100);
    return () => window.clearInterval(timer);
  }, [touched, still, steps.length]);

  const stateOf = (i: number): "in" | "out" | "mid" | "found" => {
    if (step && i === step.mid) return step.verdict === "found" ? "found" : "mid";
    if (range.lo > range.hi) return "out";
    return i >= range.lo && i <= range.hi ? "in" : "out";
  };
  const touch = (fn: () => void) => () => {
    setTouched(true);
    fn();
  };
  const choose = (v: number) => {
    setTouched(true);
    setTarget(v);
    setShown(0);
  };
  const say = !step
    ? `Cari ${target}. Rentang awal: indeks 0 sampai ${N - 1}.`
    : step.verdict === "found"
      ? `Indeks ${step.mid} bernilai ${step.value}: ketemu setelah ${shown} perbandingan.`
      : step.verdict === "go-right"
        ? `Tengah indeks ${step.mid} bernilai ${step.value} < ${target}: buang kiri, rentang jadi ${lo} sampai ${hi}.`
        : `Tengah indeks ${step.mid} bernilai ${step.value} > ${target}: buang kanan, rentang jadi ${lo} sampai ${hi}.`;
  const missing = done && index < 0;
  const readout = `binary ${shown} langkah · linear ${linearCompares(VALUES, target)} langkah`;

  return (
    <div className="bs">
      <Plate
        fig="Fig 4.1"
        title="Binary search: rel buku"
        hint="Pilih target · Langkah"
        readout={readout}
        keys={[
          { mark: "lit", label: "Elemen tengah yang sedang dibandingkan" },
          { mark: "raised", label: "Elemen dalam rentang pencarian" },
          { mark: "dim", label: "Elemen yang sudah dibuang" },
        ]}
        caption={`${N} nilai terurut di atas rel, tiap balok setinggi nilainya. Setiap langkah membandingkan balok tengah dengan target, lalu separuh sisanya dibuang dan meredup. Untuk ${N} elemen paling banyak ${worstBinary(N)} perbandingan; untuk 1 juta elemen, ${worstBinary(1e6)}.`}
      >
        <IsoFigure width={W} height={H} label={`Rel dengan ${N} balok terurut setinggi nilainya. Balok di luar rentang pencarian meredup; balok tengah yang sedang dibandingkan ditandai.`}>
          <Static />
          {XS.map((_, i) => (
            <g key={`${i}-${stateOf(i)}`} dangerouslySetInnerHTML={{ __html: blockSvg(i, stateOf(i)) }} />
          ))}
        </IsoFigure>
      </Plate>

      <div className="hm-panel">
        <div className="bs-targets" role="group" aria-label="Pilih target">
          {[...VALUES, 50].map((v) => (
            <button key={v} type="button" className="button" aria-pressed={v === target} onClick={() => choose(v)}>
              {v}
              {VALUES.includes(v) ? "" : " (tidak ada)"}
            </button>
          ))}
        </div>
        <div className="controls">
          <button type="button" className="button" disabled={done} onClick={touch(() => setShown((s) => s + 1))}>
            Langkah
          </button>
          <button type="button" className="button" disabled={done} onClick={touch(() => setShown(steps.length))}>
            Sampai selesai
          </button>
          <button type="button" className="button" onClick={touch(() => setShown(0))}>
            Ulang
          </button>
        </div>
        <p className="hm-message" role="status">
          {say}
          {missing ? ` Rentang kosong: ${target} tidak ada, diketahui setelah ${steps.length} perbandingan.` : ""}
        </p>
      </div>
    </div>
  );
}
