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

/** The default object: a keycap-like tile with a bevelled edge, an inset top panel, and its label on top. */
function tile(b: Block, P: P, ts: number) {
  const w = b.w ?? 12, d = b.d ?? 12, h = b.h ?? 10, z = b.z ?? 0;
  const plan = { x: b.x - w / 2, y: b.y - d / 2, w, d, r: Math.min(1.6, w / 6, d / 6) };
  const ghost = b.state === "ghost";
  const out = [S(k.slabOf(plan, z, h, P, 3, Math.min(0.8, h / 4)), { tone: ghost ? "lo" : "hi", crease: "lo" })];
  if (!ghost && w > 5 && d > 5 && h > 1) out.push(part(L(k.planOutline(k.insetPlan(plan, Math.min(1.6, w / 8, d / 8)), z + h, P, 3), { tone: "faint" })));
  if (b.label) {
    const size = Math.min(fit(b.label, w * 0.8, 6), d * 0.5) * ts;
    out.push(topText(b.x, b.y + size * 0.36, z + h, b.label, size, P));
  }
  return out.join("");
}

/** A pointer flag: a short pole with a pennant carrying its name (lo, hi, i, mid). */
function flag(b: Block, P: P, ts: number) {
  const z = b.z ?? 0, h = 9;
  const label = b.label ?? "";
  const w = Math.max(6, label.length * 2.6 + 3);
  const out = [part(S(k.cylinder(b.x, b.y, 1.8, z, 0.8, P, 16, 0.2), { tone: "lo" }))];
  out.push(part(S(k.cylinder(b.x, b.y, 0.45, z + 0.8, h, P, 8), { tone: "mid", crease: "none" })));
  out.push(S(k.slabOf({ x: b.x, y: b.y - 0.4, w, d: 0.8, r: 0.2 }, z + h - 4.2, 4.2, P, 2, 0.1), { tone: "hi", crease: "lo" }));
  if (label) out.push(frontText(b.x + w / 2, b.y + 0.4, z + h - 2.1 + 1.1 * ts, label, Math.min(3.2, (w * 1.4) / Math.max(1, label.length)) * ts, P));
  return out.join("");
}

/** A server or service: a rack box with vent slots and its name on the front. */
function server(b: Block, P: P, ts: number) {
  const w = b.w ?? 30, d = b.d ?? 14, h = Math.max(4, b.h ?? 10), z = b.z ?? 0;
  const plan = { x: b.x - w / 2, y: b.y - d / 2, w, d, r: 1 };
  const out = [S(k.slabOf(plan, z, h, P, 3, 0.6), { tone: "hi", crease: "lo" })];
  const top = z + h;
  const vents: string[] = [];
  for (let i = 0; i < 4 && h > 5; i++) vents.push(k.lineOnTop([plan.x + 3, plan.y + 2.5 + i * 1.6], [plan.x + Math.min(12, w * 0.35), plan.y + 2.5 + i * 1.6], top, P));
  if (vents.length) out.push(part(L(vents.join(""), { tone: "faint", free: true })));
  out.push(part(k.dotsSvg([k.iso([plan.x + w - 3, plan.y + d, z + h * 0.7], P), k.iso([plan.x + w - 5.5, plan.y + d, z + h * 0.7], P)], { size: 0.5, tone: "hi" })));
  if (b.label) {
    const size = Math.min(fit(b.label, w * 0.8, 4.6), h * 0.55) * ts;
    out.push(frontText(b.x - 1.5, plan.y + d, z + h / 2 + size * 0.36, b.label, size, P));
  }
  return out.join("");
}

/** A coin: a short ridged cylinder with its value on top. */
function coin(b: Block, P: P, ts: number) {
  const r = (b.w ?? 16) / 2, h = Math.min(b.h ?? 3, 3.5), z = b.z ?? 0;
  const out = [S(k.cylinder(b.x, b.y, r, z, h, P, 40, 0.5), { tone: "hi", crease: "lo" })];
  out.push(part(L(k.ring(b.x, b.y, r - 1.4, z + h, P, 36), { tone: "faint" })));
  if (b.label) out.push(topText(b.x, b.y + 1.4 * ts, z + h, b.label, fit(b.label, r * 1.3, 4.6) * ts, P));
  return out.join("");
}

export const OBJECTS: Partial<Record<NonNullable<Block["kind"]>, (b: Block, P: P, ts: number) => string>> = { paper, post, person, database, ticket, sign, tile, flag, server, coin };

// ---------------------------------------------------------------------------
// Topic objects. Each figure maps its blocks to one of these (StepPlayer's `as` prop).

/** A playing-card-like number card lying flat, with a corner pip. */
function card(b: Block, P: P, ts: number) {
  const w = b.w ?? 12, d = b.d ?? 12, z = b.z ?? 0, h = Math.min(b.h ?? 1, 1.2);
  const lift = Math.max(0, (b.h ?? 1) - 1.2); // a value encoded as height becomes a little stand under the card
  const plan = { x: b.x - w / 2, y: b.y - d / 2, w, d, r: 1.2 };
  const out: string[] = [];
  if (lift > 0) out.push(part(S(k.slabOf(k.insetPlan(plan, Math.min(2.5, w / 5)), z, lift, P, 3, 0.4), { tone: "lo" })));
  out.push(S(k.slabOf(plan, z + lift, h, P, 3, 0.3), { tone: b.state === "ghost" ? "lo" : "hi", crease: "lo" }));
  const top = z + lift + h;
  out.push(part(L(k.planOutline(k.insetPlan(plan, 1.2), top, P, 3), { tone: "faint" })));
  if (b.label) {
    const size = Math.min(fit(b.label, w * 0.75, 6), d * 0.55) * ts;
    out.push(topText(b.x, b.y + size * 0.36, top, b.label, size, P));
  }
  return out.join("");
}

/** A locker: a tall box with a door seam, a handle, and its content on a plate above the door. */
function locker(b: Block, P: P, ts: number) {
  const w = b.w ?? 12, d = b.d ?? 12, h = Math.max(b.h ?? 10, 9), z = b.z ?? 0;
  const plan = { x: b.x - w / 2, y: b.y - d / 2, w, d, r: 0.5 };
  const ghost = b.state === "ghost";
  const out = [S(k.slabOf(plan, z, h, P, 2, 0.3), { tone: ghost ? "lo" : "hi", crease: "lo" })];
  const fy = plan.y + d;
  out.push(part(L(k.segment([plan.x + 1, fy, z + 1], [plan.x + w - 1, fy, z + 1], P) + k.segment([plan.x + 1, fy, z + 1], [plan.x + 1, fy, z + h - 1], P) + k.segment([plan.x + w - 1, fy, z + 1], [plan.x + w - 1, fy, z + h - 1], P), { tone: "faint", free: true })));
  out.push(part(k.dotsSvg([k.iso([plan.x + w - 2.4, fy, z + h * 0.45], P)], { size: 0.55, tone: "hi" })));
  if (b.label) {
    const size = Math.min(fit(b.label, w * 0.8, 6), d * 0.55) * ts;
    out.push(topText(b.x, b.y + size * 0.36, z + h, b.label, size, P));
  }
  return out.join("");
}

/** A railway wagon on two axles: linked-list nodes as a train. */
function wagon(b: Block, P: P, ts: number) {
  const w = b.w ?? 12, d = b.d ?? 12, z = b.z ?? 0, h = 7;
  const body = { x: b.x - w / 2, y: b.y - d / 2 + 1, w, d: d - 2, r: 1 };
  const out: string[] = [];
  const wheels: string[] = [];
  for (const x of [body.x + 2.6, body.x + w - 2.6]) for (const y of [body.y + 0.6, body.y + body.d - 0.6]) wheels.push(S(k.cylinder(x, y, 1.6, z, 1.6, P, 14), { tone: "lo" }));
  out.push(part(wheels.join("")));
  out.push(S(k.slabOf(body, z + 1.6, h, P, 3, 0.5), { tone: "hi", crease: "lo" }));
  out.push(part(L(k.planOutline(k.insetPlan(body, 1.4), z + 1.6 + h, P, 3), { tone: "faint" })));
  if (b.label) {
    const size = Math.min(fit(b.label, w * 0.7, 5.6), d * 0.5) * ts;
    out.push(topText(b.x, b.y + size * 0.36, z + 1.6 + h, b.label, size, P));
  }
  return out.join("");
}

/** A book standing on its end; height comes from the block, the title runs up the spine. */
function book(b: Block, P: P, ts: number) {
  const w = Math.min(b.w ?? 12, 12), d = b.d ?? 12, h = b.h ?? 10, z = b.z ?? 0;
  const plan = { x: b.x - w / 2, y: b.y - d / 2, w, d, r: 0.6 };
  const out = [S(k.slabOf(plan, z, h, P, 2, 0.3), { tone: b.state === "ghost" ? "lo" : "hi", crease: "lo" })];
  const fy = plan.y + d;
  const bands = [z + h * 0.12, z + h * 0.88].map((zz) => k.segment([plan.x + 0.4, fy, zz], [plan.x + w - 0.4, fy, zz], P)).join("");
  out.push(part(L(bands, { tone: "faint", free: true })));
  if (b.label) {
    const size = Math.min(fit(b.label, w * 0.8, 5.6), d * 0.5) * ts;
    out.push(topText(b.x, b.y + size * 0.36, z + h, b.label, size, P));
  }
  return out.join("");
}

/** A filing drawer: a box with a pull-out front, a handle and a card holder; label on top. */
function drawer(b: Block, P: P, ts: number) {
  const w = b.w ?? 14, d = b.d ?? 12, h = Math.max(b.h ?? 8, 6), z = b.z ?? 0;
  const plan = { x: b.x - w / 2, y: b.y - d / 2, w, d, r: 0.8 };
  const ghost = b.state === "ghost";
  const out = [S(k.slabOf(plan, z, h, P, 3, 0.4), { tone: ghost ? "lo" : "hi", crease: "lo" })];
  const fy = plan.y + d;
  const mid = b.x;
  out.push(part(S(k.slabOf({ x: mid - w * 0.22, y: fy, w: w * 0.44, d: 1.1, r: 0.4 }, z + h * 0.3, 1.4, P, 2), { tone: "mid", crease: "none" })));
  out.push(part(L(k.segment([plan.x + 1.2, fy, z + h - 1.2], [plan.x + w - 1.2, fy, z + h - 1.2], P), { tone: "faint", free: true })));
  if (b.label) {
    const size = Math.min(fit(b.label, w * 0.8, 5.6), d * 0.5) * ts;
    out.push(topText(b.x, b.y + size * 0.36, z + h, b.label, size, P));
  }
  return out.join("");
}

/** An envelope: a flat packet with the flap's V drawn on top. Requests, messages, jobs and emails. */
function envelope(b: Block, P: P, ts: number) {
  const w = b.w ?? 12, d = Math.min(b.d ?? 9, (b.w ?? 12) * 0.8), z = b.z ?? 0, h = Math.min(b.h ?? 2, 2.4);
  const plan = { x: b.x - w / 2, y: b.y - d / 2, w, d, r: 0.5 };
  const out = [S(k.slabOf(plan, z, h, P, 2, 0.2), { tone: b.state === "ghost" ? "lo" : "hi", crease: "lo" })];
  const top = z + h;
  out.push(part(L(k.lineOnTop([plan.x + 0.6, plan.y + 0.6], [b.x, b.y + d * 0.12], top, P) + k.lineOnTop([b.x, b.y + d * 0.12], [plan.x + w - 0.6, plan.y + 0.6], top, P), { tone: "faint", free: true })));
  if (b.label) {
    const size = Math.min(fit(b.label, w * 0.7, 4.4), d * 0.45) * ts;
    out.push(topText(b.x, plan.y + d * 0.72 + size * 0.2, top, b.label, size, P));
  }
  return out.join("");
}

/** A keyboard key: a raised cap on a base, the letter on top. */
function keycap(b: Block, P: P, ts: number) {
  const w = b.w ?? 9, d = b.d ?? 9, z = b.z ?? 0;
  const base = { x: b.x - w / 2, y: b.y - d / 2, w, d, r: 1.2 };
  const cap = k.insetPlan(base, Math.min(1.4, w / 6));
  const out = [part(S(k.slabOf(base, z, 1.6, P, 3, 0.3), { tone: "lo" }))];
  out.push(S(k.slabOf(cap, z + 1.6, 3.2, P, 4, 0.9), { tone: "hi", crease: "lo" }));
  if (b.label) out.push(topText(b.x, b.y + 1.2 * ts, z + 4.8, b.label, Math.min(fit(b.label, cap.w * 0.8, 4.6), cap.d * 0.6) * ts, P));
  return out.join("");
}

/** A small house: a box with a pitched roof, for places on a map. The name sits on the roof ridge's front. */
function house(b: Block, P: P, ts: number) {
  const w = b.w ?? 12, d = b.d ?? 12, z = b.z ?? 0, h = 6;
  const plan = { x: b.x - w / 2, y: b.y - d / 2, w, d, r: 0.4 };
  const out = [part(S(k.slabOf({ x: plan.x - 1.2, y: plan.y - 1.2, w: w + 2.4, d: d + 2.4, r: 1.2 }, z, 0.6, P, 3, 0.2), { tone: "lo" }))];
  out.push(S(k.slabOf(plan, z + 0.6, h, P, 2, 0.2), { tone: "hi", crease: "lo" }));
  // roof: two sloped planes meeting at a ridge along x
  const top = z + 0.6 + h, ridge = top + 4.2, ry = b.y;
  const back = [k.iso([plan.x - 0.6, plan.y - 0.6, top], P), k.iso([plan.x + w + 0.6, plan.y - 0.6, top], P), k.iso([plan.x + w + 0.6, ry, ridge], P), k.iso([plan.x - 0.6, ry, ridge], P)];
  const front = [k.iso([plan.x - 0.6, ry, ridge], P), k.iso([plan.x + w + 0.6, ry, ridge], P), k.iso([plan.x + w + 0.6, plan.y + d + 0.6, top], P), k.iso([plan.x - 0.6, plan.y + d + 0.6, top], P)];
  out.push(part(`<path class="iso-roof" data-side="back" d="${k.pathOf(back, true)}"/>`));
  out.push(`<path class="iso-roof" data-side="front" d="${k.pathOf(front, true)}"/>`);
  if (b.label) out.push(frontText(b.x, plan.y + d, z + 0.6 + h / 2 + 1.4 * ts, b.label, Math.min(fit(b.label, w * 0.8, 4.6), h * 0.75) * ts, P));
  return out.join("");
}

/** A browser page: a flat window with a title bar and three dots, its name on the page. */
function page(b: Block, P: P, ts: number) {
  const w = b.w ?? 22, d = b.d ?? 14, z = b.z ?? 0, h = Math.min(b.h ?? 2, 3);
  const plan = { x: b.x - w / 2, y: b.y - d / 2, w, d, r: 1 };
  const out = [S(k.slabOf(plan, z, h, P, 3, 0.3), { tone: b.state === "ghost" ? "lo" : "hi", crease: "lo" })];
  const top = z + h;
  const bar = plan.y + Math.min(3, d * 0.22);
  out.push(part(L(k.lineOnTop([plan.x + 0.6, bar], [plan.x + w - 0.6, bar], top, P), { tone: "faint" }) + k.dotsSvg([0, 1, 2].map((i) => k.iso([plan.x + 2 + i * 1.6, (plan.y + bar) / 2, top], P)), { size: 0.4, tone: "lo" })));
  if (b.label) {
    const size = Math.min(fit(b.label, w * 0.8, 5), (d - 3) * 0.5) * ts;
    out.push(topText(b.x, (bar + plan.y + d) / 2 + size * 0.36, top, b.label, size, P));
  }
  return out.join("");
}

/** A cardboard box with packing tape: a bundle of code, sized by its weight. */
function crate(b: Block, P: P, ts: number) {
  const w = b.w ?? 14, d = b.d ?? 12, h = b.h ?? 10, z = b.z ?? 0;
  const plan = { x: b.x - w / 2, y: b.y - d / 2, w, d, r: 0.4 };
  const out = [S(k.slabOf(plan, z, h, P, 2, 0.2), { tone: b.state === "ghost" ? "lo" : "hi", crease: "lo" })];
  const top = z + h;
  // packing tape: a strip across the lid's back edge and down the front face
  const fy = plan.y + d;
  out.push(part(L(k.lineOnTop([plan.x, plan.y + 2.2], [plan.x + w, plan.y + 2.2], top, P) + k.segment([b.x - 1.2, fy, z + 0.4], [b.x - 1.2, fy, top], P) + k.segment([b.x + 1.2, fy, z + 0.4], [b.x + 1.2, fy, top], P), { tone: "faint", free: true })));
  if (b.label) {
    const size = Math.min(fit(b.label, w * 0.8, 5.6), (d - 2.2) * 0.5) * ts;
    out.push(topText(b.x, (plan.y + 2.2 + fy) / 2 + size * 0.36, top, b.label, size, P));
  }
  return out.join("");
}

Object.assign(OBJECTS, { card, locker, wagon, book, drawer, envelope, keycap, house, page, crate });
