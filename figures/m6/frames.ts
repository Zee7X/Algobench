// Step-by-step frames for module 6: trees.
import { PITCH, cellX } from "@/components/board/scenes";
import { LEVEL, bstFrom, bstInsert, height, layoutBinary, layoutTree, treeScene, type BNode, type Placed, type TNode } from "@/components/board/tree";
import type { Block, BlockState, Frame, Link } from "@/components/board/types";
import type { Lang } from "@/lib/i18n";

const L = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);

/** Ancestor keys of every node, so a path from the root can be lit. */
function parents(nodes: Placed[]) {
  return new Map(nodes.map((n) => [n.key, n.parent]));
}

// ---------------------------------------------------------------------------
// 6.1 Traversal: the same tree visited in four orders. The visited values pile up in a row in front.

export type Order = "pre" | "in" | "post" | "level";
export const TRAVERSAL_TREE = [8, 4, 12, 2, 6, 10, 14];

export function traversalFrames(order: Order, lang: Lang): Frame[] {
  const t = L(lang);
  const root = bstFrom(TRAVERSAL_TREE)!;
  const nodes = layoutBinary(root);
  const up = parents(nodes);
  const outY = height(root) * LEVEL + 10;
  const n = nodes.length;
  const frames: Frame[] = [];
  const visited: number[] = [];

  const scene = (current?: number, path: Set<string> = new Set(), extraNote?: string): Frame["scene"] => {
    const done = new Set(visited.map((v) => `v${v}`));
    const ck = current !== undefined ? `v${current}` : "";
    const { blocks, links } = treeScene(nodes, (k) => (k === ck ? "active" : done.has(k) ? "done" : path.has(k) ? "mark" : "idle"), (k) => (path.has(k) && path.has(up.get(k) ?? "") ? "active" : "idle"));
    const out: Block[] = visited.map((v, i) => ({ id: `o${i}`, x: cellX(i, n, PITCH), y: outY, w: 12, d: 8, h: 5, label: String(v), state: i === visited.length - 1 && current === v ? "active" : "done" }));
    const notes: NonNullable<Frame["scene"]["notes"]> = [{ x: cellX(0, n, PITCH) - 26, y: outY, text: t("urutan", "order"), tone: "mid" }];
    if (extraNote) notes.push({ x: cellX(n - 1, n, PITCH) + 6, y: outY + 16, text: extraNote, tone: "hi" });
    return { blocks: [...blocks, ...out], links, notes };
  };
  const ro = () => `${visited.length} / ${n}`;
  const intro: Record<Order, [string, string]> = {
    pre: ["Pre-order: catat node dulu, lalu kunjungi anak kiri, lalu anak kanan.", "Pre-order: record the node first, then visit the left child, then the right."],
    in: ["In-order: kunjungi anak kiri dulu, catat node, lalu anak kanan.", "In-order: visit the left child first, record the node, then the right."],
    post: ["Post-order: kunjungi kedua anak dulu, baru catat node.", "Post-order: visit both children first, then record the node."],
    level: ["Level-order (BFS): catat tingkat demi tingkat, dari atas ke bawah, memakai antrean.", "Level-order (BFS): record level by level, top to bottom, using a queue."],
  };
  frames.push({ scene: scene(), say: t(...intro[order]), readout: ro() });

  if (order === "level") {
    const queue: BNode[] = [root];
    while (queue.length) {
      const cur = queue.shift()!;
      visited.push(cur.value);
      if (cur.left) queue.push(cur.left);
      if (cur.right) queue.push(cur.right);
      const q = queue.map((x) => x.value).join(", ") || t("kosong", "empty");
      frames.push({ scene: scene(cur.value, new Set(), `${t("antrean", "queue")}: ${q}`), say: t(`Ambil ${cur.value} dari depan antrean dan catat. Masukkan anak-anaknya ke belakang antrean.`, `Take ${cur.value} from the front of the queue and record it. Add its children to the back of the queue.`), readout: ro() });
    }
  } else {
    const walk = (node: BNode | undefined, path: string[]) => {
      if (!node) return;
      const p = [...path, `v${node.value}`];
      const record = (why: [string, string]) => {
        visited.push(node.value);
        frames.push({ scene: scene(node.value, new Set(p)), say: t(...why), readout: ro() });
      };
      const kids = [node.left?.value, node.right?.value].filter((v) => v !== undefined);
      if (order === "pre") record([`Tiba di ${node.value}: catat sekarang, sebelum anak-anaknya.`, `Arrive at ${node.value}: record it now, before its children.`]);
      walk(node.left, p);
      if (order === "in") record([node.left ? `Kiri ${node.value} sudah selesai: catat ${node.value}, lalu ke kanan.` : `${node.value} tidak punya anak kiri: catat ${node.value}.`, node.left ? `${node.value}'s left side is done: record ${node.value}, then go right.` : `${node.value} has no left child: record ${node.value}.`]);
      walk(node.right, p);
      if (order === "post") record([kids.length ? `Kedua anak ${node.value} (${kids.join(", ")}) sudah dicatat: sekarang giliran ${node.value}.` : `${node.value} tidak punya anak: catat langsung.`, kids.length ? `Both of ${node.value}'s children (${kids.join(", ")}) are recorded: now ${node.value}.` : `${node.value} has no children: record it straight away.`]);
    };
    walk(root, []);
  }
  const end: Record<Order, [string, string]> = {
    pre: ["Akar selalu pertama. Cocok untuk menyalin tree: buat induk dulu, baru anak-anaknya.", "The root always comes first. Good for copying a tree: make the parent, then its children."],
    in: ["Hasilnya urut dari kecil ke besar. Itu terjadi karena tree ini adalah binary search tree.", "The result is sorted, smallest to largest. That happens because this tree is a binary search tree."],
    post: ["Akar selalu terakhir. Cocok untuk menghapus folder: isinya dihapus dulu, baru foldernya.", "The root always comes last. Good for deleting a folder: remove what's inside, then the folder."],
    level: ["Tingkat demi tingkat. Node yang dekat akar ditemukan lebih dulu, dasar dari BFS di graph.", "Level by level. Nodes near the root are found first, the basis of BFS on graphs."],
  };
  frames.push({ scene: scene(), say: `${visited.join(", ")}. ${t(...end[order])}`, readout: ro() });
  return frames;
}

// ---------------------------------------------------------------------------
// 6.2 Binary search tree: search for a value, or insert one.

export const BST_VALUES = [8, 4, 12, 2, 6, 10, 14, 5];

export function bstFrames(target: number, mode: "search" | "insert", lang: Lang): Frame[] {
  const t = L(lang);
  const root = bstFrom(BST_VALUES)!;
  const frames: Frame[] = [];
  const path: string[] = [];
  const draw = (r: BNode, cur?: string, found?: string, fresh?: string): Frame["scene"] => {
    const nodes = layoutBinary(r, 22);
    const on = new Set(path);
    return treeScene(nodes, (k) => (k === fresh || k === found ? "done" : k === cur ? "active" : on.has(k) ? "mark" : "idle"), (k) => (on.has(k) || k === fresh ? "active" : "idle"), { posts: true, w: 18 });
  };
  const goal = mode === "search" ? t(`Kita mencari angka ${target}.`, `We're looking for the number ${target}.`) : t(`Kita ingin menyimpan angka baru, ${target}, di tempat yang benar.`, `We want to store a new number, ${target}, in the right place.`);
  frames.push({ scene: draw(root), say: t(`Angka-angka ini disusun dengan satu aturan: di setiap simpang, angka yang lebih kecil ada di cabang kiri, yang lebih besar di cabang kanan. ${goal} Mulai dari puncak.`, `These numbers are arranged by one rule: at every fork, smaller numbers are down the left branch and bigger ones down the right. ${goal} Start at the top.`), readout: t("0 kali melihat", "0 looks") });
  let node: BNode | undefined = root;
  let steps = 0;
  while (node) {
    steps++;
    const k = `v${node.value}`;
    path.push(k);
    const ro = t(`${steps} kali melihat`, `${steps} look${steps === 1 ? "" : "s"}`);
    if (node.value === target && mode === "search") {
      frames.push({ scene: draw(root, undefined, k), say: t(`Ketemu ${target}! Hanya ${steps} kali melihat, padahal ada ${BST_VALUES.length} angka. Angka di cabang yang tidak kita masuki tidak pernah perlu dilihat.`, `Found ${target}! Only ${steps} looks, though there are ${BST_VALUES.length} numbers. Numbers down the branches we skipped never had to be looked at.`), readout: ro });
      return frames;
    }
    const goLeft: boolean = target < node.value;
    const next: BNode | undefined = goLeft ? node.left : node.right;
    frames.push({
      scene: draw(root, k),
      say: goLeft ? t(`Di sini tertulis ${node.value}. ${target} lebih kecil, jadi belok kiri. Seluruh cabang kanan pasti berisi angka yang lebih besar, jadi tidak perlu dilihat.`, `This one says ${node.value}. ${target} is smaller, so turn left. The whole right branch only holds bigger numbers, so skip it.`) : t(`Di sini tertulis ${node.value}. ${target} lebih besar, jadi belok kanan. Seluruh cabang kiri pasti berisi angka yang lebih kecil, jadi tidak perlu dilihat.`, `This one says ${node.value}. ${target} is bigger, so turn right. The whole left branch only holds smaller numbers, so skip it.`),
      readout: ro,
    });
    if (!next) {
      if (mode === "search") {
        frames.push({ scene: draw(root), say: t(`Cabang itu kosong. Kalau ${target} ada, ia pasti di sana, jadi sekarang kita yakin ${target} tidak ada. Cukup ${steps} kali melihat untuk memastikannya.`, `That branch is empty. If ${target} existed it would have to be there, so now we know it isn't. Just ${steps} looks to be sure.`), readout: ro });
      } else {
        bstInsert(root, target);
        frames.push({ scene: draw(root, undefined, undefined, `v${target}`), say: t(`Cabang itu kosong, jadi ${target} disimpan di situ. Angka lain tidak perlu digeser sama sekali, dan aturannya tetap berlaku.`, `That branch is empty, so ${target} goes there. No other number has to move, and the rule still holds.`), readout: ro });
      }
      return frames;
    }
    node = next;
  }
  return frames;
}

// ---------------------------------------------------------------------------
// 6.3 The same seven numbers inserted in two orders.

export function balanceFrames(order: number[], lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  let root: BNode | undefined;
  const scene = (fresh?: number): Frame["scene"] => treeScene(layoutBinary(root), (k) => (k === `v${fresh}` ? "active" : "idle"));
  frames.push({ scene: { blocks: [] }, say: t(`Sisipkan ${order.join(", ")} satu per satu ke BST yang kosong.`, `Insert ${order.join(", ")} one by one into an empty BST.`), readout: t("tinggi 0", "height 0") });
  for (const v of order) {
    root = bstInsert(root, v);
    const h = height(root);
    frames.push({ scene: scene(v), say: t(`Sisipkan ${v}. Tinggi tree sekarang ${h}.`, `Insert ${v}. The tree is now ${h} tall.`), readout: t(`tinggi ${h}`, `height ${h}`) });
  }
  const h = height(root);
  const worst = Math.max(...order);
  frames.push({
    scene: scene(),
    say: h === order.length ? t(`Data yang sudah urut membuat tree menjadi satu garis lurus, sama saja dengan linked list. Mencari ${worst} butuh ${h} perbandingan: O(n).`, `Sorted input turns the tree into a straight line, no better than a linked list. Finding ${worst} takes ${h} comparisons: O(n).`) : t(`Tree seimbang: tingginya hanya ${h}. Mencari angka mana pun butuh paling banyak ${h} perbandingan: O(log n).`, `A balanced tree: only ${h} tall. Finding any number takes at most ${h} comparisons: O(log n).`),
    readout: t(`tinggi ${h}`, `height ${h}`),
  });
  return frames;
}

// ---------------------------------------------------------------------------
// 6.4 A B-tree keeps many keys per node, so finding a key reads only a few nodes from disk.

export const BTREE = { root: [20, 40], kids: [[5, 10, 15], [25, 30, 35], [45, 50, 55]] };
const B_KEYS = [...BTREE.kids[0], BTREE.root[0], ...BTREE.kids[1], BTREE.root[1], ...BTREE.kids[2]];

/** A balanced BST holding the same keys, built middle-first. */
function balancedBst(sorted: number[]): BNode | undefined {
  if (!sorted.length) return undefined;
  const m = sorted.length >> 1;
  return { value: sorted[m], left: balancedBst(sorted.slice(0, m)), right: balancedBst(sorted.slice(m + 1)) };
}

export function btreeFrames(target: number, mode: "btree" | "bst", lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  let reads = 0;
  const ro = () => t(`${reads} kali baca disk`, `${reads} disk read${reads === 1 ? "" : "s"}`);
  if (mode === "bst") {
    const root = balancedBst(B_KEYS)!;
    const nodes = layoutBinary(root);
    const path = new Set<string>();
    const draw = (cur?: string, found?: string) => treeScene(nodes, (k) => (k === found ? "done" : k === cur ? "compare" : path.has(k) ? "mark" : "idle"), (k) => (path.has(k) ? "active" : "idle"));
    frames.push({ scene: draw(), say: t(`${B_KEYS.length} kunci yang sama di binary tree yang seimbang. Satu node = satu kunci = satu kali baca dari disk.`, `The same ${B_KEYS.length} keys in a balanced binary tree. One node = one key = one read from disk.`), readout: ro() });
    let n: BNode | undefined = root;
    while (n) {
      reads++;
      const k = `v${n.value}`;
      path.add(k);
      if (n.value === target) {
        frames.push({ scene: draw(undefined, k), say: t(`Ketemu ${target} setelah ${reads} kali baca disk.`, `Found ${target} after ${reads} disk read${reads === 1 ? "" : "s"}.`), readout: ro() });
        return frames;
      }
      const left: boolean = target < n.value;
      frames.push({ scene: draw(k), say: t(`Baca node ${n.value} dari disk. ${target} ${left ? "<" : ">"} ${n.value}: ke ${left ? "kiri" : "kanan"}.`, `Read node ${n.value} from disk. ${target} ${left ? "<" : ">"} ${n.value}: go ${left ? "left" : "right"}.`), readout: ro() });
      n = left ? n.left : n.right;
    }
    frames.push({ scene: draw(), say: t(`${target} tidak ada, setelah ${reads} kali baca disk.`, `${target} isn't there, after ${reads} disk reads.`), readout: ro() });
    return frames;
  }
  const W = 40, D = 12, gap = 48, y1 = LEVEL + 8;
  const kidX = (i: number) => (i - 1) * gap;
  const draw = (cur?: "root" | number, found = false, path: Array<"root" | number> = []): Frame["scene"] => {
    const st = (id: "root" | number): BlockState => (id === cur ? (found ? "done" : "compare") : path.includes(id) ? "mark" : "idle");
    const blocks: Block[] = [{ id: "root", x: 0, y: 0, w: W - 8, d: D, h: 8, label: BTREE.root.join("  "), state: st("root") }, ...BTREE.kids.map((ks, i): Block => ({ id: `k${i}`, x: kidX(i), y: y1, w: W, d: D, h: 8, label: ks.join("  "), state: st(i) }))];
    const links: Link[] = BTREE.kids.map((_, i) => ({ from: [(i - 1) * 10, 0], to: [kidX(i), y1], state: path.includes(i) || cur === i ? "active" : "idle" }));
    return { blocks, links };
  };
  frames.push({ scene: draw(), say: t(`B-tree dengan ${B_KEYS.length} kunci yang sama. Setiap node berisi beberapa kunci urut dan dibaca dari disk sekaligus.`, `A B-tree with the same ${B_KEYS.length} keys. Each node holds several sorted keys and is read from disk in one go.`), readout: ro() });
  reads++;
  const [a, b] = BTREE.root;
  if (target === a || target === b) {
    frames.push({ scene: draw("root", true), say: t(`Baca akar: ${target} ada di sana. ${reads} kali baca disk.`, `Read the root: ${target} is right there. ${reads} disk read.`), readout: ro() });
    return frames;
  }
  const child = target < a ? 0 : target < b ? 1 : 2;
  const why = child === 0 ? t(`${target} < ${a}`, `${target} < ${a}`) : child === 1 ? t(`${target} di antara ${a} dan ${b}`, `${target} is between ${a} and ${b}`) : t(`${target} > ${b}`, `${target} > ${b}`);
  frames.push({ scene: draw("root"), say: t(`Baca akar [${a}, ${b}]. ${why}: turun ke anak ${["kiri", "tengah", "kanan"][child]}.`, `Read the root [${a}, ${b}]. ${why}: go down to the ${["left", "middle", "right"][child]} child.`), readout: ro() });
  reads++;
  const hit = BTREE.kids[child].includes(target);
  frames.push({ scene: draw(child, hit, ["root"]), say: hit ? t(`Baca node [${BTREE.kids[child].join(", ")}]: ${target} ketemu. Hanya ${reads} kali baca disk.`, `Read node [${BTREE.kids[child].join(", ")}]: found ${target}. Only ${reads} disk reads.`) : t(`Baca node [${BTREE.kids[child].join(", ")}]: ${target} tidak ada. ${reads} kali baca disk.`, `Read node [${BTREE.kids[child].join(", ")}]: ${target} isn't there. ${reads} disk reads.`), readout: ro() });
  return frames;
}

// ---------------------------------------------------------------------------
// 6.5 A trie: words share their beginnings, one letter per node.

export const TRIE_WORDS = ["car", "cart", "cat", "do", "dog"];

function buildTrie(words: string[]): { root: TNode; ends: Set<string> } {
  const root: TNode = { key: "t", label: "root", children: [] };
  const ends = new Set<string>();
  for (const w of words) {
    let n = root;
    for (const ch of w) {
      let next = n.children.find((c) => c.label === ch);
      if (!next) {
        next = { key: `${n.key}${ch}`, label: ch, children: [] };
        n.children.push(next);
      }
      n = next;
    }
    ends.add(n.key);
  }
  return { root, ends };
}

export function trieFrames(query: string, mode: "word" | "prefix", lang: Lang): Frame[] {
  const t = L(lang);
  const { root, ends } = buildTrie(TRIE_WORDS);
  const nodes = layoutTree(root, 18);
  const frames: Frame[] = [];
  const path: string[] = ["t"];
  const draw = (cur?: string, hits: Set<string> = new Set(), miss = false): Frame["scene"] => {
    const on = new Set(path);
    const s = treeScene(nodes, (k) => (hits.has(k) ? "done" : k === cur ? (miss ? "out" : "compare") : on.has(k) ? "mark" : "idle"), (k) => (on.has(k) ? "active" : "idle"));
    // A word end stands taller than a letter that only leads on.
    return { ...s, blocks: s.blocks.map((b) => (ends.has(b.id) ? { ...b, h: 11.5 } : b)) };
  };
  frames.push({ scene: draw("t"), say: t(`Trie berisi ${TRIE_WORDS.join(", ")}. Setiap node satu huruf; kata yang awalnya sama berbagi jalur. ${mode === "word" ? `Apakah "${query}" ada?` : `Kata apa saja yang diawali "${query}"?`}`, `A trie holding ${TRIE_WORDS.join(", ")}. Each node is one letter; words that start the same share a path. ${mode === "word" ? `Is "${query}" in it?` : `Which words start with "${query}"?`}`), readout: t("0 huruf", "0 letters") });
  let n = root;
  for (let i = 0; i < query.length; i++) {
    const ch = query[i];
    const next = n.children.find((c) => c.label === ch);
    const ro = t(`${i + 1} huruf`, `${i + 1} letter${i ? "s" : ""}`);
    if (!next) {
      frames.push({ scene: draw(n.key, new Set(), true), say: t(`Tidak ada cabang "${ch}" setelah "${query.slice(0, i)}". Berhenti: tidak ada kata yang diawali "${query.slice(0, i + 1)}".`, `There is no "${ch}" branch after "${query.slice(0, i)}". Stop: no word starts with "${query.slice(0, i + 1)}".`), readout: ro });
      return frames;
    }
    n = next;
    path.push(n.key);
    frames.push({ scene: draw(n.key), say: t(`Ikuti cabang "${ch}": "${query.slice(0, i + 1)}".`, `Follow the "${ch}" branch: "${query.slice(0, i + 1)}".`), readout: ro });
  }
  const ro = t(`${query.length} huruf`, `${query.length} letters`);
  if (mode === "word") {
    const ok = ends.has(n.key);
    frames.push({ scene: draw(n.key, ok ? new Set([n.key]) : new Set()), say: ok ? t(`Node terakhir ditandai sebagai akhir kata: "${query}" ada. Butuh ${query.length} langkah, sebanyak huruf di kata itu, berapa pun jumlah kata di trie.`, `The last node is marked as a word end: "${query}" is there. That took ${query.length} steps, one per letter, however many words the trie holds.`) : t(`Jalurnya ada, tapi node terakhir bukan akhir kata. "${query}" hanya awalan, bukan kata yang tersimpan.`, `The path exists, but the last node isn't a word end. "${query}" is only a prefix, not a stored word.`), readout: ro });
    return frames;
  }
  const found: string[] = [];
  const hits = new Set<string>();
  const collect = (x: TNode, word: string) => {
    hits.add(x.key);
    if (ends.has(x.key)) found.push(word);
    for (const c of x.children) collect(c, word + c.label);
  };
  collect(n, query);
  frames.push({ scene: draw(undefined, hits), say: t(`Semua yang ada di bawah node ini diawali "${query}": ${found.join(", ")}. Inilah cara kerja autocomplete.`, `Everything below this node starts with "${query}": ${found.join(", ")}. This is how autocomplete works.`), readout: ro });
  return frames;
}
