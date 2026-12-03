import type { Block, BlockState, Link, Scene } from "./types";

export const PITCH = 16;

export interface Cell {
  label: string;
  state?: BlockState;
  /** Height; by default every cell is the same height. */
  h?: number;
  sub?: string;
}

/** A row of cells along x, centred on 0, at depth y. Indices go on the floor unless subs are given. */
export function row(cells: Cell[], { y = 0, pitch = PITCH, w = 12, d = 12, prefix = "c", index = true, x0 }: { y?: number; pitch?: number; w?: number; d?: number; prefix?: string; index?: boolean; x0?: number } = {}): Block[] {
  const start = x0 ?? (-(cells.length - 1) * pitch) / 2;
  return cells.map((c, i) => ({ id: `${prefix}${i}`, x: start + i * pitch, y, w, d, h: c.h ?? 10, label: c.label, state: c.state ?? "idle", sub: c.sub ?? (index ? String(i) : undefined) }));
}

/** x of cell i in a row of n cells. */
export const cellX = (i: number, n: number, pitch = PITCH, x0?: number) => (x0 ?? (-(n - 1) * pitch) / 2) + i * pitch;

/** Small labelled pointer blocks in front of a row: { lo: 0, hi: 7 } -> two flags under cells 0 and 7. */
export function pointers(at: Record<string, number | undefined>, n: number, { y = 22, pitch = PITCH, x0 }: { y?: number; pitch?: number; x0?: number } = {}): Block[] {
  const placed = new Map<number, string[]>();
  for (const [name, i] of Object.entries(at)) if (i !== undefined && i >= 0 && i < n) placed.set(i, [...(placed.get(i) ?? []), name]);
  return [...placed].map(([i, names]) => ({ id: `p-${names.join("-")}`, x: cellX(i, n, pitch, x0), y, w: 12, d: 6, h: 4, label: names.join(","), state: "active" as BlockState, kind: "flag" as const }));
}

/** A whole scene from one row plus optional pointers and notes. */
export function rowScene(cells: Cell[], opts: { pointers?: Record<string, number | undefined>; notes?: Scene["notes"]; links?: Link[]; extra?: Block[] } = {}): Scene {
  const blocks = [...row(cells), ...(opts.pointers ? pointers(opts.pointers, cells.length) : []), ...(opts.extra ?? [])];
  return { blocks, notes: opts.notes, links: opts.links };
}
