// Real-looking objects for the board, drawn with the same Anatomy kit as the N+1 figure:
// exam papers, tree posts, people, a database, tickets, signs and trays.
// Each object keeps one "body" solid as a direct child so the state colours in globals.css apply to it;
// the other parts sit in <g class="bd-part"> and keep their neutral tone.
import * as k from "@/components/iso/iso-kit";
import type { Block } from "./types";

type P = k.Projection;
const S = (paths: k.SolidPaths, style?: k.SolidStyle) => k.solidSvg(paths, style);
const L = (d: string, style?: Parameters<typeof k.lineSvg>[1]) => k.lineSvg(d, style);
const part = (svg: string) => `<g class="bd-part">${svg}</g>`;

/** Text lying on a top surface, reading left to right. */
const topText = (x: number, y: number, z: number, text: string, size: number, P: P, tone: k.Tone = "hi") => k.faceTextSvg(k.topMatrix([x, y], z, P, "x"), text, { size, tone, anchor: "middle" });
/** Text on the front (+y) face of a box, centred at height z. */
const frontText = (x: number, y: number, z: number, text: string, size: number, P: P, tone: k.Tone = "hi") => k.faceTextSvg(k.sideMatrix([x, y], z, P, "left"), text, { size, tone, anchor: "middle" });

const fit = (text: string, width: number, max: number) => Math.min(max, (width * 1.6) / Math.max(1, text.length));

// ---------------------------------------------------------------------------

/** An exam paper lying flat: ruled lines, a folded corner, and the score written large. */
function paper(b: Block, P: P, ts: number) {
  const w = b.w ?? 16, d = b.d ?? 20, z = b.z ?? 0;
  const plan = { x: b.x - w / 2, y: b.y - d / 2, w, d, r: 0.4 };
  const out = [S(k.slabOf(plan, z, 0.9, P, 2, 0.2), { tone: "hi", crease: "lo" })];
  const top = z + 0.9;
  const lines: string[] = [];
  for (let i = 0; i < 4; i++) {
    const y = plan.y + d * 0.55 + i * 2.2;
    if (y > plan.y + d - 2) break;
    lines.push(k.lineOnTop([plan.x + 2.2, y], [plan.x + w - 2.2, y], top, P));
  }
  lines.push(k.lineOnTop([plan.x + w - 4, plan.y], [plan.x + w, plan.y + 4], top, P));
  out.push(part(L(lines.join(""), { tone: "faint", free: true })));
  if (b.label) {
    out.push(part(L(k.ring(b.x, plan.y + d * 0.3, Math.min(w, d) * 0.28, top, P, 28), { tone: "lo" })));
    out.push(topText(b.x, plan.y + d * 0.3 + 1.6 * ts, top, b.label, fit(b.label, w * 0.5, 5.2) * ts, P));
  }
  return out.join("");
}

/** A tree node as a signpost: a pole with a round sign on top, the number painted on the sign. */
function post(b: Block, P: P, ts: number) {
  const r = (b.w ?? 12) / 2, h = b.h ?? 12, z = b.z ?? 0;
  const out = [part(S(k.cylinder(b.x, b.y, r * 0.55, z, 1.2, P, 24, 0.3), { tone: "lo" }))];
  out.push(part(S(k.cylinder(b.x, b.y, 0.9, z + 1.2, h - 1.2, P, 12), { tone: "mid", crease: "none" })));
  out.push(S(k.cylinder(b.x, b.y, r, z + h, 2.2, P, 36, 0.5), { tone: "hi", crease: "lo" }));
  out.push(part(L(k.ring(b.x, b.y, r - 1.2, z + h + 2.2, P, 32), { tone: "faint" })));
  if (b.label) out.push(topText(b.x, b.y + 1.8 * ts, z + h + 2.2, b.label, fit(b.label, r * 1.3, 5.6) * ts, P));
  return out.join("");
}

/** A person token: a rounded body with a head. The body carries the state colour. */
function person(b: Block, P: P) {
  const r = (b.w ?? 8) / 2, h = b.h ?? 9, z = b.z ?? 0;
  const out = [part(S(k.cylinder(b.x, b.y, r + 1.2, z, 0.8, P, 28, 0.2), { tone: "lo" }))];
  out.push(S(k.cylinder(b.x, b.y, r, z + 0.8, h, P, 32, 1.4), { tone: "hi", crease: "lo" }));
  out.push(part(S(k.cylinder(b.x, b.y, r * 0.7, z + h + 1.4, r * 1.25, P, 28, r * 0.6), { tone: "hi", crease: "lo" })));
  return out.join("");
}

/** A database: three stacked discs, the classic drum, with its value written on top. */
function database(b: Block, P: P, ts: number) {
  const r = (b.w ?? 22) / 2, h = b.h ?? 15, z = b.z ?? 0;
  const disc = h / 3;
  const out = [part(S(k.cylinder(b.x, b.y, r, z, disc - 0.6, P, 40, 0.6), { tone: "mid" }))];
  out.push(part(S(k.cylinder(b.x, b.y, r, z + disc, disc - 0.6, P, 40, 0.6), { tone: "mid" })));
  out.push(S(k.cylinder(b.x, b.y, r, z + disc * 2, disc, P, 40, 0.6), { tone: "hi", crease: "lo" }));
  out.push(part(L(k.ring(b.x, b.y, r - 2, z + h, P, 40), { tone: "faint" })));
  if (b.label) out.push(topText(b.x, b.y + 2 * ts, z + h, b.label, fit(b.label, r * 1.5, 5) * ts, P));
  return out.join("");
}

/** A ticket: a thin card with a perforated stub. */
function ticket(b: Block, P: P, ts: number) {
  const w = b.w ?? 16, d = b.d ?? 8, z = b.z ?? 0;
  const plan = { x: b.x - w / 2, y: b.y - d / 2, w, d, r: 0.8 };
  const out = [S(k.slabOf(plan, z, 1.2, P, 3, 0.3), { tone: "hi", crease: "lo" })];
  const top = z + 1.2;
  const stub = plan.x + w * 0.72;
  const dots: k.Flat[] = [];
  for (let y = plan.y + 1; y < plan.y + d - 0.5; y += 1.4) dots.push(k.iso([stub, y, top], P));
  out.push(part(k.dotsSvg(dots, { size: 0.3, tone: "lo" })));
  if (b.label) out.push(topText(plan.x + w * 0.36, b.y + 1.4 * ts, top, b.label, fit(b.label, w * 0.6, 3.6) * ts, P));
  return out.join("");
}

/** A small standing sign on a foot, with text on its front: what someone is doing right now. */
function sign(b: Block, P: P, ts: number) {
  const w = b.w ?? 30, h = b.h ?? 9, z = b.z ?? 0;
  const out = [part(S(k.slabOf({ x: b.x - w * 0.3, y: b.y - 2, w: w * 0.6, d: 4, r: 1 }, z, 0.8, P, 3, 0.3), { tone: "lo" }))];
  out.push(S(k.slabOf({ x: b.x - w / 2, y: b.y - 0.8, w, d: 1.6, r: 0.4 }, z + 0.8, h, P, 2, 0.2), { tone: "hi", crease: "lo" }));
  if (b.label) out.push(frontText(b.x, b.y + 0.8, z + 0.8 + h / 2 + 1.2, b.label, fit(b.label, w * 0.9, 4.2) * ts, P));
  return out.join("");
}

/** A shallow tray with a rim, for "the result goes here". Drawn before the objects that sit in it. */
export function traySvg(t: { x: number; y: number; w: number; d: number; label?: string }, P: P, ts: number) {
  const plan = { x: t.x - t.w / 2, y: t.y - t.d / 2, w: t.w, d: t.d, r: 2 };
  const out = [S(k.slabOf(plan, 0, 0.6, P, 4, 0.2), { tone: "lo", crease: "none" })];
  out.push(S(k.slabOf(k.insetPlan(plan, -1.2), 0, 2.4, P, 4, 0.4), { tone: "mid" }));
  out.push(S(k.slabOf(plan, 0.6, 1.8, P, 4, 0), { tone: "lo", crease: "none" }));
  if (t.label) out.push(frontText(t.x, plan.y + plan.d + 1.2, 1.4, t.label, 2.6 * ts, P, "mid"));
  return out.join("");
}

export const OBJECTS: Partial<Record<NonNullable<Block["kind"]>, (b: Block, P: P, ts: number) => string>> = { paper, post, person, database, ticket, sign };
