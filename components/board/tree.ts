// Tree layouts for the board: the root stands at the back, each level one step closer to the reader.
import type { Block, BlockState, Link } from "./types";

export const LEVEL = 24;

export interface BNode {
  value: number;
  left?: BNode;
  right?: BNode;
}

/** Insert into a binary search tree (duplicates go right). Returns the root. */
export function bstInsert(root: BNode | undefined, value: number): BNode {
  if (!root) return { value };
  if (value < root.value) root.left = bstInsert(root.left, value);
  else root.right = bstInsert(root.right, value);
  return root;
}

export function bstFrom(values: number[]): BNode | undefined {
  let root: BNode | undefined;
  for (const v of values) root = bstInsert(root, v);
  return root;
}

export function height(n?: BNode): number {
  return n ? 1 + Math.max(height(n.left), height(n.right)) : 0;
}

export interface Placed {
  key: string;
  x: number;
  y: number;
  label: string;
  depth: number;
  parent?: string;
}

/** Binary tree layout: x follows the in-order position, so a BST reads left to right in order. */
export function layoutBinary(root: BNode | undefined, pitch = 16): Placed[] {
  const out: Placed[] = [];
  let i = 0;
  const walk = (n: BNode | undefined, depth: number, parent?: string) => {
    if (!n) return;
    const key = `v${n.value}`;
    const at = out.length;
    out.push({ key, x: 0, y: depth * LEVEL, label: String(n.value), depth, parent });
    walk(n.left, depth + 1, key);
    out[at].x = i++ * pitch;
    walk(n.right, depth + 1, key);
  };
  walk(root, 0);
  const mid = (Math.max(0, i - 1) * pitch) / 2;
  for (const p of out) p.x -= mid;
  return out;
}

export interface TNode {
  key: string;
  label: string;
  children: TNode[];
}

/** General tree layout: leaves get consecutive slots, a parent sits over the middle of its children. */
export function layoutTree(root: TNode, pitch = 16): Placed[] {
  const out: Placed[] = [];
  let slot = 0;
  const walk = (n: TNode, depth: number, parent?: string): number => {
    const at = out.length;
    out.push({ key: n.key, x: 0, y: depth * LEVEL, label: n.label, depth, parent });
    if (!n.children.length) out[at].x = slot++ * pitch;
    else {
      const xs = n.children.map((c) => walk(c, depth + 1, n.key));
      out[at].x = (xs[0] + xs[xs.length - 1]) / 2;
    }
    return out[at].x;
  };
  walk(root, 0);
  const mid = (Math.max(0, slot - 1) * pitch) / 2;
  for (const p of out) p.x -= mid;
  return out;
}

/** Blocks and parent-child lines for a placed tree. */
export function treeScene(nodes: Placed[], state: (key: string) => BlockState = () => "idle", edge: (child: string) => Link["state"] = () => "idle", opts: { w?: number; dy?: number; dx?: number; posts?: boolean } = {}): { blocks: Block[]; links: Link[] } {
  const { w = 12, dy = 0, dx = 0, posts = false } = opts;
  const at = new Map(nodes.map((n) => [n.key, n]));
  // As signposts, deeper levels stand a little lower, so the tree still reads top to bottom from the side.
  const postH = (n: Placed) => 11 - n.depth * 1.5;
  const blocks: Block[] = nodes.map((n) => (posts ? { id: n.key, x: n.x + dx, y: n.y + dy, w, h: postH(n), label: n.label, state: state(n.key), kind: "post" as const } : { id: n.key, x: n.x + dx, y: n.y + dy, w, d: 10, h: 8, label: n.label, state: state(n.key) }));
  const links: Link[] = nodes.filter((n) => n.parent).map((n) => {
    const p = at.get(n.parent!)!;
    return { from: [p.x + dx, p.y + dy], to: [n.x + dx, n.y + dy], state: edge(n.key), ...(posts ? { z: (postH(p) + postH(n)) / 2 - 3 } : {}) };
  });
  return { blocks, links };
}
