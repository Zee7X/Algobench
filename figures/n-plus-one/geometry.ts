// @ts-nocheck -- geometry ported verbatim from the reviewed standalone figure (belajar/n-plus-one/build.mjs).
// Server-only: it builds the static SVG once at build time. Every number comes from the model below.
import * as k from "@/components/iso/iso-kit";
import type { NPlusOneData } from "./NPlusOneFigure";

// ---------------------------------------------------------------------------
// Model (truth). Every number the page shows comes from here.
// ---------------------------------------------------------------------------
const N = 8; // posts on one page
const AUTHOR_IDS = [3, 8, 1, 5, 6, 2, 7, 4]; // author_id of each post
const RTT_MS = 1.0; // app <-> database round trip, same region
const EXEC_MS = 0.5; // parse, plan and run one simple indexed query
const ROW_MS = 0.02; // send one small row over the wire
const queryCost = (rows) => RTT_MS + EXEC_MS + rows * ROW_MS;

const PLANS = {
  nplus1: [
    { kind: "posts", rows: N, sql: `SELECT * FROM posts ORDER BY id LIMIT ${N};` },
    ...AUTHOR_IDS.map((id, slot) => ({ kind: "authors", rows: 1, slots: [slot], sql: `SELECT * FROM authors WHERE id = ${id};` })),
  ],
  eager: [
    { kind: "posts", rows: N, sql: `SELECT * FROM posts ORDER BY id LIMIT ${N};` },
    { kind: "authors", rows: N, slots: AUTHOR_IDS.map((_, slot) => slot), sql: `SELECT * FROM authors WHERE id IN (${AUTHOR_IDS.join(", ")});` },
  ],
};
for (const plan of Object.values(PLANS)) for (const trip of plan) trip.ms = queryCost(trip.rows);
const totalMs = (plan) => plan.reduce((sum, trip) => sum + trip.ms, 0);
// The same page with 100 posts: N+1 sends 101 queries, eager loading still sends 2.
const at100 = { nplus1: queryCost(100) + 100 * queryCost(1), eager: 2 * queryCost(100) };

// ---------------------------------------------------------------------------
// World. x runs from the database (back) to the app (front), z is up.
// ---------------------------------------------------------------------------
const WIDTH = 640;
const HEIGHT = 420;

const PLATE = { x: -158, y: -66, w: 310, d: 132, r: 8 };
const PLATE_H = 12;
const FOOT_H = 5;

const PLINTH = { x: -150, y: -48, w: 58, d: 96, r: 3 };
const CAB = { x: -148, y: -46, w: 54, d: 92, r: 2.5 };
const CAB_Z = 4;
const CAB_TOP = 80;
const FACE_X = CAB.x + CAB.w; // the drawer face, facing the rail
const COLS = [{ y: -43, d: 39 }, { y: 4, d: 39 }]; // back column: posts, front column: authors
const ROWS = [8, 26, 44, 62];
const DRAWER_H = 15;
const DRAWER_T = 2.2;
const DRAWER_OUT = 7;
const LIVE_ROW = 1; // the row whose drawers open

const RAIL_Y = [-16, 10];
const RAIL_D = 6;
const RAIL_H = 3;
const RAIL_FROM = -90;
const RAIL_TO = 92;
const DOCK_DB = -60;
const DOCK_APP = 66;

const SHUTTLE = { x: -19, y: -22, w: 38, d: 40, r: 2.5 };
const SH_Z = RAIL_H;
const SH_TOP = 8;
const CARD_SH = { x: -14, y: -7, w: 16, d: 14, r: 0.8 };
const CARD_T = 1.5;
const CARD_GAP = 1.9;
const TAG_SH = { x: 5, y: -4, w: 9, d: 8, r: 0.8 };
const TAG_T = 2;
const TAG_GAP = 2.4;

const TRAY = { x: 100, y: -48, w: 42, d: 96, r: 3 };
const TRAY_H = 5;
const SLOT_PITCH = 11.4;
const slotY = (i) => TRAY.y + 4 + i * SLOT_PITCH;
const CARD_TR = (i) => ({ x: 104, y: slotY(i) + 1, w: 24, d: 8.2, r: 0.6 });
const TAG_TR = (i) => ({ x: 117, y: slotY(i) + 1.9, w: 9, d: 6.4, r: 0.6 });

const STRIP = { x: -74, y: 34, w: 150, d: 15, r: 2 };
const STRIP_H = 1.6;
const PEG_X = (i) => -62 + i * 15.5;
const PEG_Y = STRIP.y + 7;

const KNOB = [90, 54];
const KNOB_R = 6.2;
const KNOB_Z = 1.2;
const KNOB_TOP = KNOB_Z + 5;
const MODE_ANGLE = { nplus1: Math.PI, eager: 0 };

const P = k.fitProjection(
  [...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0), ...k.boxCorners(CAB, 0, CAB_TOP + 3)],
  WIDTH,
  HEIGHT,
  { pad: 26, azimuth: 40 },
);

const at = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const byDepth = (points) => [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
const loop = (points) => points.map((p, i) => k.segment(p, points[(i + 1) % points.length], P)).join("");

// ---------------------------------------------------------------------------
// Parts
// ---------------------------------------------------------------------------
function plate() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLATE, 22))) {
    out.push(S(k.cylinder(x, y, 7, -PLATE_H - FOOT_H, 1.6, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.4, -PLATE_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 28), { tone: "mid" }));
  }
  out.push(S(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 8, 1.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 10);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));

  // Ruler behind the rails: the distance the shuttle covers on every query.
  const ruler = { x: -84, y: -57, w: 172, d: 7, r: 1 };
  out.push(S(k.slabOf(ruler, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const ticks = k.topTicks(ruler.x + 4, ruler.x + ruler.w - 4, 4, 5, ruler.y + 0.8, 0.6, [2, 3.6], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(D([at([ruler.x + 2, ruler.y + 3.5, 0.6]), at([ruler.x + ruler.w - 2, ruler.y + 3.5, 0.6])], { size: 0.45 }));

  // Label plate at the front left, with rule lines standing for printed text.
  const label = { x: -142, y: 50, w: 40, d: 10, r: 1.2 };
  out.push(S(k.slabOf(label, 0, 0.8, P, 3, 0.3), { tone: "mid", crease: "none" }));
  out.push(k.faceTextSvg(k.topMatrix([label.x + 4, label.y + 4.6], 0.8, P, "x"), "ORM · 1 + N", { size: 3, tone: "mid" }));
  for (const [y, to] of [[6.6, 30], [8.2, 22]]) out.push(L(k.lineOnTop([label.x + 4, label.y + y], [label.x + to, label.y + y], 0.8, P), { tone: "faint", free: true }));
  out.push(D([at([label.x + 1.8, label.y + 5, 0.8]), at([label.x + label.w - 1.8, label.y + 5, 0.8])], { size: 0.4 }));
  return out.join("");
}

function drawerFront(col, row, out) {
  const y0 = COLS[col].y;
  const d = COLS[col].d;
  const z = ROWS[row];
  const x = FACE_X + DRAWER_T + out;
  const parts = [];
  // handle: a bar on two short standoffs
  const mid = y0 + d / 2;
  const hz = z + 4;
  parts.push(S(k.slabOf({ x, y: mid - 7, w: 1.4, d: 1.6, r: 0.3 }, hz, 2, P, 2), { tone: "mid", crease: "none" }));
  parts.push(S(k.slabOf({ x, y: mid + 5.4, w: 1.4, d: 1.6, r: 0.3 }, hz, 2, P, 2), { tone: "mid", crease: "none" }));
  parts.push(S(k.slabOf({ x: x + 1.4, y: mid - 7.4, w: 1.4, d: 14.8, r: 0.6 }, hz - 0.2, 2.4, P, 3), { tone: "mid" }));
  // card holder with the table name
  const top = z + DRAWER_H - 2;
  parts.push(L(loop([[x, mid - 8, top], [x, mid + 8, top], [x, mid + 8, top - 4.6], [x, mid - 8, top - 4.6]]), { tone: "lo" }));
  const name = row === LIVE_ROW ? (col === 0 ? "posts" : "authors") : "";
  if (name) parts.push(k.faceTextSvg(k.sideMatrix([x, mid], top - 1.3, P, "right"), name, { size: 3.4, tone: "hi", anchor: "middle" }));
  else parts.push(L(k.segment([x, mid - 5, top - 2.3], [x, mid + 5, top - 2.3], P), { tone: "faint", free: true }));
  return parts.join("");
}

function drawerBox(col, row, out) {
  const plan = { x: FACE_X - 0.01, y: COLS[col].y, w: DRAWER_T + out, d: COLS[col].d, r: 0.6 };
  return S(k.slabOf(plan, ROWS[row], DRAWER_H, P, 2, 0.4), { tone: "hi", crease: "lo" });
}

function cabinet() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLINTH, 0, CAB_TOP, P)}"/>`];
  out.push(S(k.slabOf(PLINTH, 0, CAB_Z, P, 4, 0.6), { tone: "lo" }));
  out.push(S(k.slabOf(CAB, CAB_Z, CAB_TOP - CAB_Z, P, 4, 0), { tone: "mid", inner: L(k.sideSeam(CAB, 42, P, 4), { tone: "faint" }) }));
  const cap = k.insetPlan(CAB, -1.4);
  out.push(S(k.slabOf(cap, CAB_TOP, 3, P, 4, 0.8), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(cap, 4), CAB_TOP + 3, P, 4), { tone: "faint" }));
  out.push(D(k.corners(cap, 3).map(([x, y]) => at([x, y, CAB_TOP + 3])), { size: 0.45 }));
  // a vent grille on the top
  out.push(L([0, 1, 2, 3, 4, 5].map((i) => k.planOutline({ x: CAB.x + 14, y: -12.8 + i * 4.8, w: 26, d: 1.6, r: 0.8 }, CAB_TOP + 3, P, 3)).join(""), { tone: "lo" }));
  out.push(k.faceTextSvg(k.topMatrix([CAB.x + 27, 26], CAB_TOP + 3, P, "x"), "DATABASE", { size: 3.4, tone: "lo", anchor: "middle" }));

  for (let col = 0; col < COLS.length; col++) {
    for (let row = 0; row < ROWS.length; row++) {
      if (row === LIVE_ROW) {
        const name = col === 0 ? "posts" : "authors";
        out.push(`<g data-part="drawer-${name}"><g data-box>${drawerBox(col, row, 0)}</g><g data-front>${drawerFront(col, row, 0)}</g></g>`);
      } else {
        out.push(drawerBox(col, row, 0), drawerFront(col, row, 0));
      }
    }
  }
  return out.join("");
}

function rails() {
  const out = [];
  for (const y of RAIL_Y) {
    out.push(S(k.slabOf({ x: RAIL_FROM, y, w: RAIL_TO - RAIL_FROM, d: RAIL_D, r: 1 }, 0, RAIL_H, P, 3, 0.4), { tone: "mid" }));
    out.push(D([-80, -40, 0, 40, 80].map((x) => at([x, y + RAIL_D / 2, RAIL_H])), { size: 0.4 }));
  }
  for (const x of [RAIL_FROM - 1, RAIL_TO]) {
    out.push(S(k.slabOf({ x, y: RAIL_Y[0] - 4, w: 5, d: RAIL_Y[1] - RAIL_Y[0] + RAIL_D + 8, r: 1.2 }, 0, 7, P, 3, 0.5), { tone: "mid" }));
    out.push(D([at([x + 2.5, RAIL_Y[0] - 1, 7]), at([x + 2.5, RAIL_Y[1] + RAIL_D + 1, 7])], { size: 0.45 }));
  }
  return out.join("");
}

const cardSh = (i) => S(k.slabOf(CARD_SH, SH_TOP + i * CARD_GAP, CARD_T, P, 2, 0.3), { tone: "hi", crease: "lo" });
const tagSh = (i) => S(k.slabOf(TAG_SH, SH_TOP + i * TAG_GAP, TAG_T, P, 2, 0.3), { tone: "hi", lit: true });

function shuttle() {
  const out = [`<path class="iso-halo" d="${k.haloOf(k.insetPlan(SHUTTLE, 3), SH_Z, 0.1, P)}" style="filter:blur(4px)"/>`];
  // bumpers at both ends
  out.push(S(k.slabOf({ x: SHUTTLE.x - 2, y: -12, w: 2, d: 22, r: 0.8 }, SH_Z + 0.8, 3.4, P, 2), { tone: "lo" }));
  out.push(S(k.slabOf(SHUTTLE, SH_Z, SH_TOP - SH_Z, P, 5, 0.6), { tone: "mid" }));
  out.push(S(k.slabOf({ x: SHUTTLE.x + SHUTTLE.w, y: -12, w: 2, d: 22, r: 0.8 }, SH_Z + 0.8, 3.4, P, 2), { tone: "lo" }));
  // bearing blocks over the rails
  for (const x of [-17, 9]) for (const y of [-18, 8]) {
    out.push(S(k.slabOf({ x, y, w: 8, d: 10, r: 1 }, SH_TOP, 2.4, P, 2, 0.3), { tone: "mid" }));
    out.push(D([at([x + 2, y + 5, SH_TOP + 2.4]), at([x + 6, y + 5, SH_TOP + 2.4])], { size: 0.35, tone: "lo" }));
  }
  // deck pads where the payload sits
  out.push(L(k.planOutline(k.insetPlan(CARD_SH, -1.2), SH_TOP, P, 2), { tone: "faint" }));
  out.push(L(k.planOutline(k.insetPlan(TAG_SH, -1.2), SH_TOP, P, 2), { tone: "faint" }));
  for (let i = 0; i < N; i++) out.push(`<g data-sc="${i}" visibility="hidden">${cardSh(i)}</g>`);
  for (let i = 0; i < N; i++) out.push(`<g data-st="${i}" visibility="hidden">${tagSh(i)}</g>`);
  return out.join("");
}

function counter() {
  const out = [];
  out.push(S(k.slabOf(STRIP, 0, STRIP_H, P, 3, 0.4), { tone: "lo" }));
  out.push(L(k.lineOnTop([(PEG_X(0) + PEG_X(1)) / 2, STRIP.y], [(PEG_X(0) + PEG_X(1)) / 2, STRIP.y + STRIP.d], STRIP_H, P), { tone: "lo" }));
  out.push(D([at([STRIP.x + 2.5, STRIP.y + 7.5, STRIP_H]), at([STRIP.x + STRIP.w - 2.5, STRIP.y + 7.5, STRIP_H])], { size: 0.45 }));
  out.push(k.faceTextSvg(k.topMatrix([PEG_X(0), STRIP.y + 13.4], STRIP_H, P, "x"), "1", { size: 3, tone: "mid", anchor: "middle" }));
  out.push(k.faceTextSvg(k.topMatrix([(PEG_X(1) + PEG_X(8)) / 2, STRIP.y + 13.4], STRIP_H, P, "x"), `N = ${N}`, { size: 3, tone: "mid", anchor: "middle" }));
  for (let i = 0; i <= N; i++) {
    const x = PEG_X(i);
    out.push(L(k.ring(x, PEG_Y, 4.6, STRIP_H, P, 24), { tone: "faint" }));
    out.push(S(k.cylinder(x, PEG_Y, 3.4, STRIP_H, 1.4, P, 24), { tone: "mid" }));
    const base = STRIP_H + 1.4;
    const off = S(k.cylinder(x, PEG_Y, 2.4, base, 0.5, P, 20), { tone: "lo" });
    const on = S(k.cylinder(x, PEG_Y, 2.4, base, 5, P, 20, 0.3), { tone: "hi", lit: true }) + D([at([x, PEG_Y, base + 5])], { size: 0.9, tone: "lit" });
    out.push(`<g data-peg="${i}"><g data-off>${off}</g><g data-on visibility="hidden">${on}</g></g>`);
  }
  return out.join("");
}

function tray() {
  const out = [`<path class="iso-halo" d="${k.haloOf(TRAY, 0, TRAY_H, P)}"/>`];
  out.push(S(k.slabOf(TRAY, 0, TRAY_H, P, 4, 0.8), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(TRAY, 2.4), TRAY_H, P, 4), { tone: "faint" }));
  out.push(D(k.corners(TRAY, 2.6).map(([x, y]) => at([x, y, TRAY_H])), { size: 0.45 }));
  // engraved title strip along the front edge of the tray
  out.push(k.faceTextSvg(k.topMatrix([TRAY.x + 21, TRAY.y + TRAY.d - 1.4], TRAY_H, P, "x"), "APP", { size: 2.6, tone: "lo", anchor: "middle" }));
  for (let i = 0; i < N; i++) {
    const y = slotY(i);
    out.push(S(k.slabOf({ x: 102, y: y - 0.6, w: 28, d: 0.9, r: 0.3 }, TRAY_H, 2.2, P, 2), { tone: "mid", crease: "none" }));
    out.push(L(k.planOutline({ ...CARD_TR(i), x: CARD_TR(i).x - 0.8, y: CARD_TR(i).y - 0.4, w: CARD_TR(i).w + 1.6, d: CARD_TR(i).d + 0.8 }, TRAY_H, P, 2), { tone: "faint" }));
    out.push(k.faceTextSvg(k.topMatrix([134, y + 6.8], TRAY_H, P, "x"), String(i + 1), { size: 3, tone: "lo", anchor: "middle" }));
    out.push(`<g data-tc="${i}" visibility="hidden">${S(k.slabOf(CARD_TR(i), TRAY_H, CARD_T, P, 2, 0.3), { tone: "hi", crease: "lo" })}</g>`);
    out.push(`<g data-tt="${i}" visibility="hidden">${S(k.slabOf(TAG_TR(i), TRAY_H + CARD_T, TAG_T, P, 2, 0.3), { tone: "hi", lit: true })}</g>`);
  }
  out.push(S(k.slabOf({ x: 102, y: slotY(N) - 0.6, w: 28, d: 0.9, r: 0.3 }, TRAY_H, 2.2, P, 2), { tone: "mid", crease: "none" }));
  return out.join("");
}

const pointerAt = (angle) => {
  const [x, y] = KNOB;
  const c = Math.cos(angle), s = Math.sin(angle);
  return k.lineOnTop([x - c * 1.6, y - s * 1.6], [x + c * (KNOB_R - 1.2), y + s * (KNOB_R - 1.2)], KNOB_TOP + 0.1, P);
};

function knob() {
  const [x, y] = KNOB;
  const out = [];
  out.push(S(k.cylinder(x, y, KNOB_R + 2.4, 0, KNOB_Z, P, 40), { tone: "lo" }));
  for (const [mode, label] of [["nplus1", "N+1"], ["eager", "EAGER"]]) {
    const a = MODE_ANGLE[mode];
    const c = Math.cos(a), s = Math.sin(a);
    out.push(L(k.lineOnTop([x + c * (KNOB_R + 3.2), y + s * (KNOB_R + 3.2)], [x + c * (KNOB_R + 5.6), y + s * (KNOB_R + 5.6)], 0, P), { tone: "mid" }));
    out.push(k.faceTextSvg(k.topMatrix([x + c * (KNOB_R + 9.5), y + 6.2], 0, P, "x"), label, { size: 3, tone: "mid", anchor: "middle" }));
  }
  out.push(S(k.cylinder(x, y, KNOB_R, KNOB_Z, KNOB_TOP - KNOB_Z, P, 40, 0.5), { tone: "mid" }));
  out.push(L(k.knurl(x, y, KNOB_R, KNOB_Z + 0.6, KNOB_TOP - 0.6, 40, P), { tone: "lo" }));
  out.push(L(k.ring(x, y, KNOB_R - 1.4, KNOB_TOP, P, 32), { tone: "faint" }));
  out.push(`<path data-part="pointer" class="iso-line" data-tone="hi" data-free="start" d="${pointerAt(MODE_ANGLE.nplus1)}" style="stroke-width:1.1"/>`);
  out.push(D([at([x, y, KNOB_TOP])], { size: 0.6, tone: "hi" }));
  return out.join("");
}


export const SVG_BODY = [
  plate(),
  cabinet(),
  rails(),
  `<g data-part="shuttle" transform="${k.translateAlong(P, [DOCK_APP, 0, 0])}">${shuttle()}</g>`,
  counter(),
  tray(),
  knob(),
].join("");

export const SIZE = { width: WIDTH, height: HEIGHT };
export const TOTALS = { nplus1: totalMs(PLANS.nplus1), eager: totalMs(PLANS.eager), at100, RTT_MS, EXEC_MS, ROW_MS, N };

/** Everything the live component needs, as plain data. */
export const DATA: NPlusOneData = { P, N, PLANS, DOCK_DB, DOCK_APP, DRAWER_OUT, MODE_ANGLE, KNOB, KNOB_R, KNOB_TOP, FACE_X, DRAWER_T, DRAWER_H, COLS, ROWS, LIVE_ROW };
