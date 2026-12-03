"use client";

import * as React from "react";
import * as k from "@/components/iso/iso-kit";
import { IsoFigure } from "@/components/iso/react/draw";
import type { AsMap, Block, Bounds, Scene } from "./types";
import { OBJECTS, traySvg } from "./objects";

export interface BoardCamera {
  width: number;
  height: number;
  azimuth?: number;
  elevation?: number;
  /** Multiplies every text size on the board; 1 keeps the original look. */
  text?: number;
}

const PLATE_PAD = 14;

export function useProjection(bounds: Bounds, cam: BoardCamera) {
  return React.useMemo(() => {
    const plate = { x: bounds.x0 - PLATE_PAD, y: bounds.y0 - PLATE_PAD, w: bounds.x1 - bounds.x0 + PLATE_PAD * 2, d: bounds.y1 - bounds.y0 + PLATE_PAD * 2, r: 6 };
    const P = k.fitProjection([...k.boxCorners(plate, -12, 0), [bounds.x0, bounds.y0, bounds.z1], [bounds.x1, bounds.y1, bounds.z1]], cam.width, cam.height, {
      pad: 18,
      azimuth: cam.azimuth ?? 58,
      elevation: cam.elevation ?? 30,
    });
    return { P, plate };
  }, [bounds, cam.width, cam.height, cam.azimuth, cam.elevation]);
}

function plateSvg(plate: { x: number; y: number; w: number; d: number; r: number }, P: k.Projection) {
  const out = [`<path class="iso-halo" d="${k.haloOf(plate, -12, 10, P)}"/>`];
  const feet = k.corners(plate, 12).sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
  for (const [x, y] of feet) out.push(k.solidSvg(k.cylinder(x, y, 4.6, -12, 2, P, 20), { tone: "lo" }));
  out.push(k.solidSvg(k.slabOf(plate, -10, 10, P, 6, 1.2), { tone: "mid", inner: k.lineSvg(k.sideSeam(plate, -4, P, 6), { tone: "faint" }) }));
  out.push(k.lineSvg(k.planOutline(k.insetPlan(plate, 4), 0, P), { tone: "lo" }));
  const screws = k.corners(plate, 7);
  out.push(k.dotsSvg(screws.map(([x, y]) => k.iso([x, y, 0], P)), { size: 0.45 }));
  return out.join("");
}

function blockSvg(b: Block, P: k.Projection, ts = 1, as?: AsMap) {
  const w = b.w ?? 12, d = b.d ?? 12, h = b.h ?? 10, z = b.z ?? 0;
  const plan = { x: b.x - w / 2, y: b.y - d / 2, w, d, r: Math.min(1.2, w / 8) };
  const state = b.state ?? "idle";
  // Every block is drawn as an object; plain blocks become tiles.
  const kind = b.kind ?? as?.(b) ?? "tile";
  const draw = OBJECTS[kind];
  if (draw) return `<g class="bd-block" data-state="${state}" data-kind="${kind}">${draw(b, P, ts)}</g>`;
  const parts = [k.solidSvg(k.slabOf(plan, z, h, P, 2, 0.4), { tone: state === "ghost" ? "lo" : "hi", crease: "lo", lit: state === "active" })];
  if (b.label) {
    const size = Math.min(h * 0.55 * ts, (w * 1.5) / Math.max(1, b.label.length), 7 * ts, ts > 1 ? h * 0.8 : Infinity);
    parts.push(k.faceTextSvg(k.sideMatrix([b.x, b.y + d / 2], z + h / 2 + size * 0.36, P, "left"), b.label, { size, tone: state === "out" ? "lo" : "hi", anchor: "middle" }));
  }
  return `<g class="bd-block" data-state="${state}">${parts.join("")}</g>`;
}

export function sceneSvg(scene: Scene, P: k.Projection, plate: { x: number; y: number; w: number; d: number; r: number }, ts = 1, as?: AsMap) {
  const out = [plateSvg(plate, P)];
  for (const t of scene.trays ?? []) out.push(traySvg(t, P, ts));
  // Floor text first, then links, then blocks: a block hides the ends of the lines under it.
  for (const b of scene.blocks)
    if (b.sub) out.push(k.faceTextSvg(k.topMatrix([b.x, b.y + (b.d ?? 12) / 2 + 6], 0, P, "x"), b.sub, { size: 3.6 * ts, tone: b.state === "out" ? "lo" : "mid", anchor: "middle" }));
  for (const n of scene.notes ?? []) out.push(k.faceTextSvg(k.topMatrix([n.x, n.y], 0, P, "x"), n.text, { size: 3.8 * ts, tone: n.tone ?? "mid", anchor: "middle" }));
  for (const l of scene.links ?? []) {
    const [x0, y0] = l.from;
    let [x1, y1] = l.to;
    const state = l.state ?? "idle";
    let dot = "";
    if (l.directed) {
      const len = Math.hypot(x1 - x0, y1 - y0) || 1;
      const g = (l.gap ?? 6) + 2.4;
      x1 -= ((x1 - x0) / len) * g;
      y1 -= ((y1 - y0) / len) * g;
      dot = k.dotsSvg([k.iso([x1, y1, 0.05], P)], { size: 1.6, tone: "hi" });
    }
    const path = l.z ? k.segment([x0, y0, l.z], [x1, y1, l.z], P) : k.lineOnTop([x0, y0], [x1, y1], 0.05, P);
    out.push(`<g class="bd-link" data-state="${state}">${k.lineSvg(path, { tone: state === "active" ? "hi" : state === "out" ? "faint" : "mid" })}${dot}</g>`);
    if (l.label) out.push(k.faceTextSvg(k.topMatrix([(x0 + x1) / 2, (y0 + y1) / 2 + 4], 0.05, P, "x"), l.label, { size: 3.6 * ts, tone: state === "active" ? "hi" : "mid", anchor: "middle" }));
  }
  const order = [...scene.blocks].sort((a, b) => k.depthOf([a.x, a.y, a.z ?? 0], P) - k.depthOf([b.x, b.y, b.z ?? 0], P));
  for (const b of order) out.push(blockSvg(b, P, ts, as));
  return out.join("");
}

export function Board({ scene, bounds, camera, label, as }: { scene: Scene; bounds: Bounds; camera: BoardCamera; label: string; as?: AsMap }) {
  const { P, plate } = useProjection(bounds, camera);
  const ts = camera.text ?? 1;
  const svg = React.useMemo(() => sceneSvg(scene, P, plate, ts, as), [scene, P, plate, ts, as]);
  return (
    <IsoFigure width={camera.width} height={camera.height} label={label}>
      <g dangerouslySetInnerHTML={{ __html: svg }} />
    </IsoFigure>
  );
}
