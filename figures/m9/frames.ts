// Step-by-step frames for module 9: dynamic programming.
import { PITCH, cellX, row } from "@/components/board/scenes";
import { layoutTree, treeScene, type TNode } from "@/components/board/tree";
import type { Block, BlockState, Frame } from "@/components/board/types";
import type { Lang } from "@/lib/i18n";

const L = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);

// ---------------------------------------------------------------------------
// 9.1 fib(n) as a tree of calls, with and without a memo. The tree grows one call per frame.

export function memoFrames(n: number, memo: boolean, lang: Lang): Frame[] {
  const t = L(lang);
  let id = 0;
  const calls: Array<{ key: string; k: number; hit: boolean }> = [];
  const cache = new Map<number, number>();
  const doneAt = new Map<number, number>(); // value k is known from this call index on
  const finish = (k: number) => {
    if (!doneAt.has(k)) doneAt.set(k, calls.length - 1);
  };
  const fib = (k: number): { node: TNode; value: number } => {
    const key = `c${id++}`;
    if (memo && cache.has(k)) {
      calls.push({ key, k, hit: true });
      return { node: { key, label: `f${k}`, children: [] }, value: cache.get(k)! };
    }
    calls.push({ key, k, hit: false });
    if (k < 2) {
      cache.set(k, k);
      finish(k);
      return { node: { key, label: `f${k}`, children: [] }, value: k };
    }
    const a = fib(k - 1), b = fib(k - 2);
    cache.set(k, a.value + b.value);
    finish(k);
    return { node: { key, label: `f${k}`, children: [a.node, b.node] }, value: a.value + b.value };
  };
  const { node: root, value } = fib(n);
  const nodes = layoutTree(root, 15);
  const frames: Frame[] = [];
  const memoRow = (upto: number): Block[] => {
    if (!memo) return [];
    const known = new Set([...doneAt].filter(([, at]) => at <= upto).map(([k]) => k));
    const y = Math.max(...nodes.map((p) => p.y)) + 22;
    return Array.from({ length: n + 1 }, (_, k): Block => ({ id: `m${k}`, x: cellX(k, n + 1, PITCH), y, w: 12, d: 8, h: 5, label: known.has(k) ? String(cache.get(k)) : "", sub: `f${k}`, state: known.has(k) ? "done" : "ghost" }));
  };
  const total = calls.length;
  const hits = calls.filter((c) => c.hit).length;
  const ro = (i: number) => t(`${i} panggilan`, `${i} call${i === 1 ? "" : "s"}`);
  for (let i = 0; i < total; i++) {
    const shown = new Set(calls.slice(0, i + 1).map((c) => c.key));
    const c = calls[i];
    const same = !memo ? calls.slice(0, i).filter((x) => x.k === c.k).length : 0;
    const placed = nodes.filter((p) => shown.has(p.key));
    const s = treeScene(placed, (k) => (k === c.key ? (c.hit ? "mark" : "active") : calls.find((x) => x.key === k)!.hit ? "mark" : "idle"));
    frames.push({
      scene: { blocks: [...s.blocks, ...memoRow(i)], links: s.links },
      say: c.hit ? t(`f(${c.k}) sudah ada di memo: ambil jawabannya, tidak memanggil apa-apa lagi.`, `f(${c.k}) is already in the memo: take the answer, no further calls.`) : c.k < 2 ? t(`f(${c.k}) = ${c.k}: kasus dasar.`, `f(${c.k}) = ${c.k}: a base case.`) : same ? t(`f(${c.k}) dihitung lagi, untuk ke-${same + 1} kalinya. Pekerjaan yang sama diulang dari nol.`, `f(${c.k}) is worked out again, for time number ${same + 1}. The same work is redone from scratch.`) : t(`f(${c.k}) butuh f(${c.k - 1}) dan f(${c.k - 2}).`, `f(${c.k}) needs f(${c.k - 1}) and f(${c.k - 2}).`),
      readout: ro(i + 1),
    });
  }
  const s = treeScene(nodes, (k) => (calls.find((x) => x.key === k)!.hit ? "mark" : "done"));
  frames.push({
    scene: { blocks: [...s.blocks, ...memoRow(total - 1)], links: s.links },
    say: memo ? t(`fib(${n}) = ${value} dengan ${total} panggilan, ${hits} di antaranya langsung dari memo. Setiap nilai dihitung sekali: O(n).`, `fib(${n}) = ${value} in ${total} calls, ${hits} of them straight from the memo. Every value is worked out once: O(n).`) : t(`fib(${n}) = ${value}, tapi butuh ${total} panggilan. Setiap n naik satu, jumlah panggilan bertambah sekitar 1,6 kali lipat. fib(40) butuh lebih dari 300 juta panggilan.`, `fib(${n}) = ${value}, but it took ${total} calls. Each time n goes up by one, the number of calls grows about 1.6 times. fib(40) needs over 300 million calls.`),
    readout: ro(total),
  });
  return frames;
}

// ---------------------------------------------------------------------------
// 9.2 Tabulation: paths across a grid moving only right or down, filled cell by cell.

export function gridFrames(rows: number, cols: number, lang: Lang): Frame[] {
  const t = L(lang);
  const P = 18;
  const x = (c: number) => (c - (cols - 1) / 2) * P;
  const y = (r: number) => (r - (rows - 1) / 2) * P;
  const dp: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0));
  const filled = new Set<string>();
  const frames: Frame[] = [];
  const scene = (cur?: [number, number]): Frame["scene"] => {
    const blocks: Block[] = [];
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const k = `${r},${c}`;
        const isCur = cur && cur[0] === r && cur[1] === c;
        const dep = cur && ((r === cur[0] - 1 && c === cur[1]) || (r === cur[0] && c === cur[1] - 1));
        const state: BlockState = isCur ? "active" : dep ? "compare" : filled.has(k) ? (r === rows - 1 && c === cols - 1 ? "done" : "idle") : "ghost";
        blocks.push({ id: `g${k}`, x: x(c), y: y(r), w: 14, d: 14, h: filled.has(k) ? 4 + Math.min(4, Math.log2(dp[r][c] + 1)) : 1.5, label: filled.has(k) ? String(dp[r][c]) : "", state });
      }
    return { blocks, notes: [{ x: x(0), y: y(0) - 14, text: t("mulai", "start"), tone: "mid" }, { x: x(cols - 1), y: y(rows - 1) + 14, text: t("tujuan", "goal"), tone: "mid" }] };
  };
  frames.push({ scene: scene(), say: t(`Grid ${rows} × ${cols}. Dari pojok kiri atas ke kanan bawah, hanya boleh ke kanan atau ke bawah. Ada berapa rute?`, `A ${rows} × ${cols} grid. From the top-left corner to the bottom-right, moving only right or down. How many routes are there?`), readout: t("0 kotak", "0 cells") });
  let n = 0;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      dp[r][c] = r === 0 || c === 0 ? 1 : dp[r - 1][c] + dp[r][c - 1];
      filled.add(`${r},${c}`);
      n++;
      const say = r === 0 && c === 0 ? t("Kotak awal: 1 rute (diam di sini).", "The start cell: 1 route (stay put).") : r === 0 || c === 0 ? t(`Tepi ${r === 0 ? "atas" : "kiri"}: hanya ada 1 cara ke sini, lurus.`, `The ${r === 0 ? "top" : "left"} edge: only 1 way here, straight.`) : t(`Ke kotak ini hanya bisa dari atas (${dp[r - 1][c]}) atau dari kiri (${dp[r][c - 1]}). ${dp[r - 1][c]} + ${dp[r][c - 1]} = ${dp[r][c]}. Keduanya sudah terisi.`, `This cell can only be reached from above (${dp[r - 1][c]}) or from the left (${dp[r][c - 1]}). ${dp[r - 1][c]} + ${dp[r][c - 1]} = ${dp[r][c]}. Both are already filled in.`);
      frames.push({ scene: scene([r, c]), say, readout: t(`${n} kotak`, `${n} cells`) });
    }
  frames.push({ scene: scene(), say: t(`${dp[rows - 1][cols - 1]} rute, setelah mengisi ${rows * cols} kotak, masing-masing dengan satu penjumlahan. Mencoba semua rute satu per satu akan jauh lebih lama untuk grid yang besar.`, `${dp[rows - 1][cols - 1]} routes, after filling ${rows * cols} cells with one addition each. Trying every route one by one would take far longer on a big grid.`), readout: t(`${rows * cols} kotak`, `${rows * cols} cells`) });
  return frames;
}

// ---------------------------------------------------------------------------
// 9.3a Coin change: the fewest coins for every amount from 0 up.

export function coinFrames(coins: number[], amount: number, lang: Lang): Frame[] {
  const t = L(lang);
  const dp: number[] = [0];
  const pickC: number[] = [0];
  const frames: Frame[] = [];
  const n = amount + 1;
  const scene = (cur?: number, looked: number[] = [], path: number[] = []): Frame["scene"] => ({
    blocks: row(
      Array.from({ length: n }, (_, a) => ({ label: a < dp.length ? (dp[a] === Infinity ? "x" : String(dp[a])) : "", state: (a === cur ? "active" : path.includes(a) ? "done" : looked.includes(a) ? "compare" : a < dp.length ? "idle" : "ghost") as BlockState, sub: String(a) })),
    ),
    notes: [{ x: cellX(0, n) - 22, y: 0, text: t("koin", "coins"), tone: "mid" }, { x: cellX(0, n) - 22, y: 14, text: t("jumlah", "amount"), tone: "lo" }],
  });
  frames.push({ scene: scene(0), say: t(`Koin ${coins.join(", ")}. Untuk setiap jumlah 0 sampai ${amount}, catat jumlah koin paling sedikit. Jumlah 0 butuh 0 koin.`, `Coins ${coins.join(", ")}. For every amount from 0 to ${amount}, record the fewest coins. Amount 0 needs 0 coins.`), readout: t("dp[0] = 0", "dp[0] = 0") });
  for (let a = 1; a <= amount; a++) {
    let best = Infinity, bc = 0;
    const tries: string[] = [];
    const looked: number[] = [];
    for (const c of coins)
      if (c <= a) {
        looked.push(a - c);
        tries.push(`${c} + dp[${a - c}]`);
        if (dp[a - c] + 1 < best) {
          best = dp[a - c] + 1;
          bc = c;
        }
      }
    dp.push(best);
    pickC.push(bc);
    frames.push({ scene: scene(a, looked), say: t(`Jumlah ${a}: koin terakhir bisa ${coins.filter((c) => c <= a).join(" atau ")}. Coba ${tries.join(", ")}. Terbaik: koin ${bc}, lalu sisanya ${a - bc} yang sudah diketahui butuh ${dp[a - bc]}. Total ${best}.`, `Amount ${a}: the last coin could be ${coins.filter((c) => c <= a).join(" or ")}. Try ${tries.join(", ")}. Best: coin ${bc}, then the remaining ${a - bc}, already known to need ${dp[a - bc]}. Total ${best}.`), readout: `dp[${a}] = ${best}` });
  }
  const path: number[] = [];
  const used: number[] = [];
  for (let a = amount; a > 0; a -= pickC[a]) {
    path.push(a);
    used.push(pickC[a]);
  }
  path.push(0);
  frames.push({ scene: scene(undefined, [], path), say: t(`${amount} butuh ${dp[amount]} koin: ${used.join(" + ")}. Ikuti koin yang dipilih mundur dari ${amount}. Greedy (Modul 5) memberi 3 koin di sini; DP menimbang semua pilihan.`, `${amount} needs ${dp[amount]} coins: ${used.join(" + ")}. Follow the chosen coins back from ${amount}. Greedy (Module 5) gave 3 coins here; DP weighs every choice.`), readout: `dp[${amount}] = ${dp[amount]}` });
  return frames;
}

// ---------------------------------------------------------------------------
// 9.3b Longest common subsequence of two words, as a 2D table.

export function lcsFrames(a: string, b: string, lang: Lang): Frame[] {
  const t = L(lang);
  const R = a.length + 1, C = b.length + 1;
  const P = 16;
  const x = (c: number) => (c - (C - 1) / 2) * P;
  const y = (r: number) => (r - (R - 1) / 2) * P;
  const dp: number[][] = Array.from({ length: R }, () => Array(C).fill(0));
  const filled = new Set<string>(); // the zero row and column count as filled
  for (let r = 0; r < R; r++) filled.add(`${r},0`);
  for (let c = 0; c < C; c++) filled.add(`0,${c}`);
  const frames: Frame[] = [];
  const scene = (cur?: [number, number], deps: Array<[number, number]> = [], path: Set<string> = new Set()): Frame["scene"] => {
    const blocks: Block[] = [];
    for (let r = 0; r < R; r++)
      for (let c = 0; c < C; c++) {
        const k = `${r},${c}`;
        const isCur = cur && cur[0] === r && cur[1] === c;
        const dep = deps.some(([dr, dc]) => dr === r && dc === c);
        blocks.push({ id: `l${k}`, x: x(c), y: y(r), w: 12, d: 12, h: filled.has(k) ? 3.5 + dp[r][c] : 1.5, label: filled.has(k) ? String(dp[r][c]) : "", state: isCur ? "active" : path.has(k) ? "done" : dep ? "compare" : filled.has(k) ? "idle" : "ghost" });
      }
    const notes: NonNullable<Frame["scene"]["notes"]> = [];
    for (let c = 1; c < C; c++) notes.push({ x: x(c), y: y(0) - 12, text: b[c - 1], tone: cur && cur[1] === c ? "hi" : "mid" });
    for (let r = 1; r < R; r++) notes.push({ x: x(0) - 13, y: y(r), text: a[r - 1], tone: cur && cur[0] === r ? "hi" : "mid" });
    return { blocks, notes };
  };
  frames.push({ scene: scene(), say: t(`Huruf terpanjang yang muncul berurutan di "${a}" dan "${b}" (tidak harus bersebelahan). Kotak baris i, kolom j = jawaban untuk i huruf pertama "${a}" dan j huruf pertama "${b}".`, `The longest run of letters that appears in order in both "${a}" and "${b}" (not necessarily side by side). The cell at row i, column j = the answer for the first i letters of "${a}" and the first j of "${b}".`), readout: "LCS" });
  for (let r = 1; r < R; r++)
    for (let c = 1; c < C; c++) {
      const same = a[r - 1] === b[c - 1];
      dp[r][c] = same ? dp[r - 1][c - 1] + 1 : Math.max(dp[r - 1][c], dp[r][c - 1]);
      filled.add(`${r},${c}`);
      frames.push({
        scene: scene([r, c], same ? [[r - 1, c - 1]] : [[r - 1, c], [r, c - 1]]),
        say: same ? t(`'${a[r - 1]}' sama dengan '${b[c - 1]}': ambil jawaban tanpa kedua huruf ini (diagonal, ${dp[r - 1][c - 1]}), tambah 1. Jadi ${dp[r][c]}.`, `'${a[r - 1]}' matches '${b[c - 1]}': take the answer without both letters (diagonal, ${dp[r - 1][c - 1]}), plus 1. So ${dp[r][c]}.`) : t(`'${a[r - 1]}' beda dengan '${b[c - 1]}': buang salah satu huruf. Yang terbaik dari atas (${dp[r - 1][c]}) dan kiri (${dp[r][c - 1]}): ${dp[r][c]}.`, `'${a[r - 1]}' differs from '${b[c - 1]}': drop one of the letters. The best of above (${dp[r - 1][c]}) and left (${dp[r][c - 1]}): ${dp[r][c]}.`),
        readout: `LCS = ${dp[r][c]}`,
      });
    }
  const path = new Set<string>();
  let out = "";
  for (let r = R - 1, c = C - 1; r > 0 && c > 0; ) {
    if (a[r - 1] === b[c - 1]) {
      path.add(`${r},${c}`);
      out = a[r - 1] + out;
      r--;
      c--;
    } else if (dp[r - 1][c] >= dp[r][c - 1]) r--;
    else c--;
  }
  frames.push({ scene: scene(undefined, [], path), say: t(`Jawabannya ${dp[R - 1][C - 1]}: "${out}". Kotak yang menyala adalah huruf yang cocok, ditemukan dengan berjalan mundur dari pojok. Inilah dasar git diff: baris yang sama di dua versi file.`, `The answer is ${dp[R - 1][C - 1]}: "${out}". The lit cells are the matching letters, found by walking back from the corner. This is the basis of git diff: the lines two versions of a file share.`), readout: `LCS = ${dp[R - 1][C - 1]}` });
  return frames;
}
