// A board is a plate with blocks standing on it and lines drawn on its floor.
// Arrays, linked lists, trees, graphs and tables are all built from these three things.

export type Kind = "paper" | "post" | "person" | "database" | "ticket" | "sign" | "tile" | "flag" | "server" | "coin" | "card" | "locker" | "wagon" | "book" | "drawer" | "envelope" | "keycap" | "house" | "page" | "crate";
/** Which object a figure draws each of its blocks as, when the block doesn't say. */
export type AsMap = (b: Block) => Kind | undefined;

export type BlockState = "idle" | "active" | "compare" | "done" | "out" | "mark" | "ghost";

export interface Block {
  id: string;
  /** Floor position of the block's centre. */
  x: number;
  y: number;
  w?: number;
  d?: number;
  /** Height above the floor; defaults to 10. */
  h?: number;
  /** Raised off the floor, for things that sit on top of other things. */
  z?: number;
  /** Text on the block's front face. */
  label?: string;
  /** Small text on the floor in front of the block (an index, a name). */
  sub?: string;
  state?: BlockState;
  /** Draw as a real object instead of a plain block. */
  kind?: Kind;
}

export interface Link {
  from: [number, number];
  to: [number, number];
  /** Draws an arrowhead dot next to the target block. */
  directed?: boolean;
  /** Half-size of the target block, so the dot lands just outside it. */
  gap?: number;
  state?: "idle" | "active" | "done" | "out";
  /** Text at the middle of the line (an edge weight). */
  label?: string;
  /** Draw the line in the air at this height (a rope between two posts) instead of on the floor. */
  z?: number;
}

export interface Scene {
  blocks: Block[];
  links?: Link[];
  /** Floor text that belongs to no block. */
  notes?: Array<{ x: number; y: number; text: string; tone?: "hi" | "mid" | "lo" }>;
  /** Trays and mats lying under the objects. */
  trays?: Array<{ x: number; y: number; w: number; d: number; label?: string }>;
}

export interface Frame {
  scene: Scene;
  /** What happens in this step, in the reader's language. */
  say: string;
  /** Optional short status for the card's corner. */
  readout?: string;
}

export interface Bounds {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** Tallest point any block reaches, for a camera that never moves between frames. */
  z1: number;
}

/** The smallest box that holds every block of every frame. */
export function boundsOf(frames: Frame[], pad = 0): Bounds {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = 10;
  for (const f of frames)
    for (const b of f.scene.blocks) {
      const w = (b.w ?? 12) / 2, d = (b.d ?? 12) / 2;
      x0 = Math.min(x0, b.x - w);
      x1 = Math.max(x1, b.x + w);
      y0 = Math.min(y0, b.y - d);
      y1 = Math.max(y1, b.y + d + (b.sub ? 8 : 0));
      z1 = Math.max(z1, (b.z ?? 0) + (b.h ?? 10));
    }
  for (const f of frames)
    for (const t of f.scene.trays ?? []) {
      x0 = Math.min(x0, t.x - t.w / 2 - 2);
      x1 = Math.max(x1, t.x + t.w / 2 + 2);
      y0 = Math.min(y0, t.y - t.d / 2 - 2);
      y1 = Math.max(y1, t.y + t.d / 2 + 6);
    }
  // Floor labels count too, so text at the edge of a figure is never cut off.
  for (const f of frames)
    for (const n of f.scene.notes ?? []) {
      const half = n.text.length * 1.4;
      x0 = Math.min(x0, n.x - half);
      x1 = Math.max(x1, n.x + half);
      y0 = Math.min(y0, n.y - 3);
      y1 = Math.max(y1, n.y + 3);
    }
  if (!isFinite(x0)) return { x0: -20, y0: -20, x1: 20, y1: 20, z1: 10 };
  return { x0: x0 - pad, y0: y0 - pad, x1: x1 + pad, y1: y1 + pad, z1 };
}
