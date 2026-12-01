// Step-by-step frames for frontend cases F1 to F6: the event loop, events, the virtual DOM,
// re-renders, debounce and throttle, and list virtualization.
import { cellX, row } from "@/components/board/scenes";
import { layoutTree, treeScene, type TNode } from "@/components/board/tree";
import type { Block, BlockState, Frame, Link } from "@/components/board/types";
import type { Lang } from "@/lib/i18n";

const L = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);
const note = (x: number, y: number, text: string, tone: "hi" | "mid" | "lo" = "mid") => ({ x, y, text, tone });

// ---------------------------------------------------------------------------
// F1 The event loop: call stack, microtask queue, task queue, and what gets printed.

interface LoopState {
  stack: string[];
  micro: string[];
  tasks: string[];
  out: string[];
}

function loopScene(s: LoopState, lang: Lang, hot?: "stack" | "micro" | "tasks" | "out"): Frame["scene"] {
  const t = L(lang);
  const blocks: Block[] = [];
  const H = 7;
  s.stack.forEach((f, i) => blocks.push({ id: `st${i}`, x: -56, y: 0, z: i * H, w: 30, d: 14, h: H - 0.6, label: f, state: i === s.stack.length - 1 ? "active" : "idle" }));
  if (!s.stack.length) blocks.push({ id: "st-empty", x: -56, y: 0, w: 30, d: 14, h: 1, label: "", state: "ghost" });
  const lane = (items: string[], y: number, prefix: string, st: BlockState) => items.forEach((x, i) => blocks.push({ id: `${prefix}${x}`, x: cellX(i, 4, 20) + 22, y, w: 18, d: 9, h: 5, label: x, state: i === 0 ? st : "idle" }));
  lane(s.micro, -20, "mi", hot === "micro" ? "active" : "mark");
  lane(s.tasks, 4, "ta", hot === "tasks" ? "active" : "idle");
  s.out.forEach((o, i) => blocks.push({ id: `o${i}`, x: cellX(i, 6, 14), y: 34, w: 11, d: 8, h: 4, label: o, state: i === s.out.length - 1 && hot === "out" ? "active" : "done" }));
  return {
    blocks,
    notes: [note(-56, 14, "call stack"), note(-26, -20, "microtask"), note(-26, 4, "task"), note(cellX(0, 6, 14) - 18, 34, t("output", "output"))],
  };
}

export function loopFrames(program: "order" | "blocking", lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  const s: LoopState = { stack: [], micro: [], tasks: [], out: [] };
  const push = (say: string, hot?: "stack" | "micro" | "tasks" | "out", readout?: string) => frames.push({ scene: loopScene({ stack: [...s.stack], micro: [...s.micro], tasks: [...s.tasks], out: [...s.out] }, lang, hot), say, readout: readout ?? `output: ${s.out.join(" ") || "-"}` });
  if (program === "order") {
    push(t("console.log('A'); setTimeout(() => log('B'), 0); Promise.resolve().then(() => log('C')); console.log('D'). Apa urutan yang tercetak?", "console.log('A'); setTimeout(() => log('B'), 0); Promise.resolve().then(() => log('C')); console.log('D'). In what order does it print?"));
    s.stack = ["script"];
    push(t("Seluruh script masuk ke call stack dan berjalan dari atas ke bawah tanpa berhenti.", "The whole script goes onto the call stack and runs top to bottom without stopping."), "stack");
    s.out.push("A");
    push(t("console.log('A') langsung berjalan: cetak A.", "console.log('A') runs right away: print A."), "out");
    s.tasks.push("B");
    push(t("setTimeout(…, 0) tidak menjalankan apa-apa sekarang. Ia menaruh callback B di task queue. '0 ms' artinya 'secepatnya setelah ini', bukan 'sekarang'.", "setTimeout(…, 0) runs nothing now. It puts callback B in the task queue. '0 ms' means 'as soon as possible after this', not 'now'."), "tasks");
    s.micro.push("C");
    push(t("Promise.then menaruh callback C di microtask queue, antrean terpisah yang lebih diprioritaskan.", "Promise.then puts callback C in the microtask queue, a separate queue with higher priority."), "micro");
    s.out.push("D");
    push(t("console.log('D') langsung berjalan: cetak D.", "console.log('D') runs right away: print D."), "out");
    s.stack = [];
    push(t("Script selesai, call stack kosong. Sekarang event loop bekerja: kosongkan semua microtask dulu, baru ambil satu task.", "The script is done and the call stack is empty. Now the event loop takes over: drain every microtask first, then take one task."), "stack");
    s.micro = [];
    s.stack = ["C"];
    s.out.push("C");
    push(t("Microtask C berjalan: cetak C. Promise selalu menang dari setTimeout.", "Microtask C runs: print C. Promises always beat setTimeout."), "out");
    s.stack = [];
    s.tasks = [];
    s.stack = ["B"];
    s.out.push("B");
    push(t("Microtask kosong, jadi ambil task pertama: B. Cetak B.", "No microtasks left, so take the first task: B. Print B."), "out");
    s.stack = [];
    push(t("Urutannya A, D, C, B. Kode yang berjalan sekarang dulu, lalu microtask (Promise, await), lalu task (setTimeout, klik, network).", "The order is A, D, C, B. Code running now goes first, then microtasks (Promise, await), then tasks (setTimeout, clicks, network)."));
    return frames;
  }
  push(t("Sebuah handler menjalankan loop berat selama 3 detik (misalnya memfilter 1 juta baris). Di tengahnya, pengguna mengklik tombol.", "A handler runs a heavy loop for 3 seconds (say filtering a million rows). Halfway through, the user clicks a button."));
  s.stack = ["filter()"];
  push(t("filter() berjalan di call stack. JavaScript di halaman punya satu thread: selama ini berjalan, tidak ada yang lain yang bisa jalan.", "filter() runs on the call stack. JavaScript on the page has one thread: while it runs, nothing else can."), "stack", t("detik 1", "second 1"));
  s.tasks.push(t("klik", "click"));
  push(t("Pengguna mengklik. Browser menaruh event klik di task queue, tapi tidak bisa menjalankannya: call stack masih sibuk.", "The user clicks. The browser puts the click event in the task queue, but can't run it: the call stack is still busy."), "tasks", t("detik 2", "second 2"));
  s.tasks.push(t("render", "paint"));
  push(t("Browser juga ingin menggambar ulang layar, tapi itu pun harus menunggu. Halaman terlihat beku: tombol tidak bereaksi, animasi berhenti.", "The browser wants to repaint the screen too, but that has to wait as well. The page looks frozen: buttons don't react, animations stop."), "tasks", t("detik 3", "second 3"));
  s.stack = [];
  s.out.push("filter");
  push(t("Akhirnya filter() selesai dan call stack kosong.", "Finally filter() finishes and the call stack is empty."), "out", t("detik 3", "second 3"));
  s.stack = [t("klik", "click")];
  s.tasks.shift();
  s.out.push(t("klik", "click"));
  push(t("Baru sekarang klik diproses, sekitar 1,5 detik setelah pengguna menekannya. Lebih dari 100 ms terasa lambat; lebih dari 1 detik terasa rusak.", "Only now is the click handled, about 1.5 seconds after the user pressed it. Over 100 ms feels slow; over a second feels broken."), "out", t("tertunda 1,5 s", "delayed 1.5 s"));
  s.stack = [];
  push(t("Perbaikannya: pecah kerja berat menjadi potongan kecil (await scheduler.yield() atau setTimeout di antara potongan), atau pindahkan ke Web Worker yang punya thread sendiri.", "The fix: break heavy work into small chunks (await scheduler.yield() or a setTimeout between chunks), or move it to a Web Worker, which has its own thread."), undefined, t("satu thread", "one thread"));
  return frames;
}

// ---------------------------------------------------------------------------
// F2 Event bubbling: a click on a button travels up through its ancestors.

const DOM: TNode = {
  key: "ul",
  label: "ul",
  children: [1, 2, 3].map((i) => ({ key: `li${i}`, label: `li ${i}`, children: [{ key: `btn${i}`, label: "button", children: [] }] })),
};

export function bubbleFrames(mode: "each" | "delegate", lang: Lang): Frame[] {
  const t = L(lang);
  const root: TNode = { key: "body", label: "body", children: [DOM] };
  const nodes = layoutTree(root, 26);
  const listeners = mode === "each" ? ["li1", "li2", "li3"] : ["ul"];
  const path = ["btn2", "li2", "ul", "body"];
  const frames: Frame[] = [];
  const scene = (upto: number, fired?: string): Frame["scene"] => {
    const reached = new Set(path.slice(0, upto + 1));
    const s = treeScene(nodes, (k) => (k === fired ? "done" : k === path[upto] ? "active" : reached.has(k) ? "mark" : listeners.includes(k) ? "compare" : "idle"), (k) => (reached.has(k) && reached.has(nodes.find((n) => n.key === k)?.parent ?? "") ? "active" : "idle"), { w: 18 });
    const ear = listeners.map((k): Block => {
      const n = nodes.find((x) => x.key === k)!;
      return { id: `ear${k}`, x: n.x + 13, y: n.y, w: 5, d: 5, h: 4, label: "", state: k === fired ? "done" : "compare" };
    });
    return { blocks: [...s.blocks, ...ear], links: s.links, notes: [note(nodes.find((n) => n.key === "body")!.x + 22, 0, "document", "lo")] };
  };
  const ro = () => t(`${listeners.length} listener`, `${listeners.length} listener${listeners.length === 1 ? "" : "s"}`);
  frames.push({ scene: scene(-1), say: mode === "each" ? t("Daftar dengan 3 item. Setiap li punya event listener sendiri (kotak kecil di sampingnya).", "A list of 3 items. Each li has its own event listener (the small box beside it).") : t("Daftar yang sama, tapi hanya ul yang punya satu event listener (event delegation).", "The same list, but only the ul has a single event listener (event delegation)."), readout: ro() });
  for (let i = 0; i < path.length; i++) {
    const k = path[i];
    const fires = listeners.includes(k);
    frames.push({
      scene: scene(i, fires ? k : undefined),
      say: i === 0 ? t("Pengguna mengklik tombol di item 2. Elemen ini adalah event.target.", "The user clicks the button in item 2. This element is event.target.") : fires ? (mode === "each" ? t(`Event naik (bubble) ke ${k.replace("li", "li ")}, yang punya listener: handler berjalan.`, `The event bubbles up to ${k.replace("li", "li ")}, which has a listener: the handler runs.`) : t("Event naik ke ul. Listener di sini berjalan dan memakai event.target.closest('li') untuk tahu item mana yang diklik: item 2.", "The event bubbles up to the ul. The listener here runs and uses event.target.closest('li') to find which item was clicked: item 2.")) : t(`Event terus naik ke ${k.replace("li", "li ")}. Tidak ada listener di sini.`, `The event keeps bubbling up to ${k.replace("li", "li ")}. No listener here.`),
      readout: ro(),
    });
  }
  frames.push({ scene: scene(path.length - 1), say: mode === "each" ? t("Bekerja, tapi 1.000 item berarti 1.000 listener, dan item yang ditambahkan belakangan harus ingat dipasangi listener baru.", "It works, but 1,000 items means 1,000 listeners, and items added later must remember to get a listener of their own.") : t("Satu listener menangani semua item, termasuk item yang ditambahkan nanti, karena setiap klik pasti naik melewati ul.", "One listener handles every item, including ones added later, because every click bubbles up through the ul."), readout: ro() });
  return frames;
}

// ---------------------------------------------------------------------------
// F3 Virtual DOM diff: insert X at the top of a list, matched by position or by key.

export function diffFrames(keyed: boolean, lang: Lang): Frame[] {
  const t = L(lang);
  const oldL = ["A", "B", "C"], newL = ["X", "A", "B", "C"];
  const frames: Frame[] = [];
  const P = 18;
  const ops: string[] = [];
  const scene = (lit: number, links: Link[], st: (i: number) => BlockState): Frame["scene"] => ({
    blocks: [...row(oldL.map((k, i) => ({ label: k, state: (i === lit ? "compare" : "idle") as BlockState, sub: "" })), { y: -16, pitch: P, prefix: "o", x0: cellX(1, 4, P) }), ...row(newL.map((k, i) => ({ label: k, state: st(i), sub: "" })), { y: 18, pitch: P, prefix: "n" })],
    links,
    notes: [note(cellX(0, 4, P) - 20, -16, t("lama", "old")), note(cellX(0, 4, P) - 20, 18, t("baru", "new"))],
  });
  const ox = (i: number) => cellX(1, 4, P) + i * P;
  const nx = (i: number) => cellX(i, 4, P);
  const ro = () => t(`${ops.length} operasi DOM`, `${ops.length} DOM operation${ops.length === 1 ? "" : "s"}`);
  frames.push({ scene: scene(-1, [], () => "idle"), say: t("Daftar lama A, B, C. State berubah dan daftar baru menjadi X, A, B, C (X ditambahkan di atas). React membandingkan keduanya untuk mencari perubahan DOM sesedikit mungkin.", "The old list is A, B, C. State changes and the new list is X, A, B, C (X added at the top). React compares the two to find the fewest DOM changes."), readout: ro() });
  if (!keyed) {
    const done: number[] = [];
    newL.forEach((k, i) => {
      const o = oldL[i];
      if (o === undefined) ops.push(`append ${k}`);
      else if (o !== k) ops.push(`${o} -> ${k}`);
      done.push(i);
      frames.push({
        scene: scene(i < oldL.length ? i : -1, o !== undefined ? [{ from: [nx(i), 18], to: [ox(i), -16], state: o === k ? "done" : "active" }] : [], (j) => (j === i ? (o === k ? "done" : "compare") : done.includes(j) ? (oldL[j] === newL[j] ? "done" : "mark") : "idle")),
        say: o === undefined ? t(`Posisi ${i}: tidak ada elemen lama, jadi buat ${k} baru dan tambahkan.`, `Position ${i}: no old element, so create ${k} and append it.`) : t(`Tanpa key, React mencocokkan menurut posisi. Posisi ${i}: lama ${o}, baru ${k}. Beda, jadi ubah isi elemen ${o} menjadi ${k}.`, `Without keys, React matches by position. Position ${i}: old ${o}, new ${k}. Different, so rewrite element ${o} to show ${k}.`),
        readout: ro(),
      });
    });
    frames.push({ scene: scene(-1, [], (j) => (j < oldL.length ? "mark" : "active")), say: t(`${ops.length} operasi untuk satu sisipan, dan setiap item di bawahnya diubah. Kalau item punya state sendiri (input yang sedang diketik, checkbox), state itu tetap di posisi lama dan sekarang menempel ke item yang salah.`, `${ops.length} operations for one insert, and every item below it was rewritten. If items have their own state (a half-typed input, a checkbox), that state stays at the old position and is now attached to the wrong item.`), readout: ro() });
    return frames;
  }
  const links: Link[] = [];
  newL.forEach((k, i) => {
    const o = oldL.indexOf(k);
    if (o < 0) ops.push(`insert ${k}`);
    else links.push({ from: [nx(i), 18], to: [ox(o), -16], state: "done" });
    frames.push({ scene: scene(o, [...links], (j) => (j === i ? (o < 0 ? "active" : "done") : j < i ? (oldL.includes(newL[j]) ? "done" : "active") : "idle")), say: o < 0 ? t(`key="${k}" tidak ada di daftar lama: buat dan sisipkan ${k} di posisi ${i}.`, `key="${k}" isn't in the old list: create ${k} and insert it at position ${i}.`) : t(`key="${k}" ada di daftar lama. Pakai elemen yang sama, tidak ada yang diubah.`, `key="${k}" is in the old list. Reuse the same element; nothing changes.`), readout: ro() });
  });
  frames.push({ scene: scene(-1, links, (j) => (j === 0 ? "active" : "done")), say: t("Satu operasi: sisipkan X. A, B, dan C dipakai ulang lengkap dengan state-nya. Itulah gunanya key, dan kenapa key={index} tidak membantu saat urutan berubah.", "One operation: insert X. A, B and C are reused along with their state. That's what keys are for, and why key={index} doesn't help when the order changes."), readout: ro() });
  return frames;
}

// ---------------------------------------------------------------------------
// F4 Re-renders: typing in a search box re-renders the whole tree, or only what changed.

const APP: TNode = {
  key: "App",
  label: "App",
  children: [
    { key: "Header", label: "Header", children: [] },
    { key: "List", label: "List", children: ["Item 1", "Item 2", "Item 3"].map((l, i) => ({ key: `I${i + 1}`, label: l, children: [] })) },
    { key: "Footer", label: "Footer", children: [] },
  ],
};

export function renderFrames(memo: boolean, lang: Lang): Frame[] {
  const t = L(lang);
  const nodes = layoutTree(APP, 26);
  const frames: Frame[] = [];
  // after the keystroke only List's props change (the filtered items), and only Item 2's highlight changes
  const changed = new Set(["App", "List", "I2"]);
  const order = ["App", "Header", "List", "I1", "I2", "I3", "Footer"];
  const rendered: string[] = [];
  const skipped: string[] = [];
  const scene = (cur?: string): Frame["scene"] => treeScene(nodes, (k) => (k === cur ? (skipped.includes(k) ? "done" : "active") : rendered.includes(k) ? "compare" : skipped.includes(k) ? "done" : "idle"), () => "idle", { w: 22 });
  const ro = () => t(`${rendered.length} render`, `${rendered.length} render${rendered.length === 1 ? "" : "s"}`);
  frames.push({ scene: scene(), say: t("App menyimpan state query untuk kotak pencarian. Pengguna mengetik satu huruf, jadi state App berubah.", "App holds the query state for a search box. The user types one letter, so App's state changes."), readout: ro() });
  for (const k of order) {
    const parentRendered = k === "App" || rendered.includes(nodes.find((n) => n.key === k)!.parent!);
    if (!parentRendered) continue;
    if (!memo || changed.has(k)) {
      rendered.push(k);
      frames.push({ scene: scene(k), say: k === "App" ? t("App render ulang karena state-nya berubah.", "App re-renders because its state changed.") : changed.has(k) ? t(`${k.replace("I", "Item ")} render ulang: props-nya memang berubah.`, `${k.replace("I", "Item ")} re-renders: its props really changed.`) : t(`${k.replace("I", "Item ")} ikut render ulang hanya karena induknya render, padahal props-nya sama persis.`, `${k.replace("I", "Item ")} re-renders just because its parent did, even though its props are exactly the same.`), readout: ro() });
    } else {
      skipped.push(k);
      frames.push({ scene: scene(k), say: t(`${k.replace("I", "Item ")} dibungkus React.memo. Props-nya dibandingkan dengan sebelumnya: sama, jadi render dilewati dan hasil lama dipakai.`, `${k.replace("I", "Item ")} is wrapped in React.memo. Its props are compared with last time: the same, so the render is skipped and the old result reused.`), readout: ro() });
    }
  }
  frames.push({ scene: scene(), say: memo ? t(`${rendered.length} dari 7 komponen render. Memo hanya bekerja kalau props benar-benar sama; objek atau fungsi baru yang dibuat setiap render (style={{…}}, onClick={() => …}) selalu dianggap berbeda. Untuk itu ada useMemo dan useCallback.`, `${rendered.length} of 7 components rendered. Memo only works when props really are equal; objects or functions created fresh each render (style={{…}}, onClick={() => …}) always count as different. That's what useMemo and useCallback are for.`) : t("Ketujuh komponen render ulang untuk satu huruf. Untuk daftar kecil ini tidak masalah; untuk daftar 1.000 item dengan komponen berat, pengetikan terasa tersendat.", "All seven components re-rendered for one letter. For this small list that's fine; for a 1,000-item list of heavy components, typing starts to stutter."), readout: ro() });
  return frames;
}

// ---------------------------------------------------------------------------
// F5 Debounce and throttle, told as someone typing "sweater" into a shop's search box.
// Back row: each letter as it's typed. Front row: each time the site asks the server for results.

export const KEYS_AT = [0, 1, 2, 3, 7, 8, 14];
const WORD = "sweater";
const END = 18;

export function rateLimitFrames(mode: "raw" | "debounce" | "throttle", lang: Lang): Frame[] {
  const t = L(lang);
  const K = 11;
  const X = (u: number) => (u - END / 2) * K;
  const frames: Frame[] = [];
  const fired: Array<{ at: number; text: string }> = [];
  const WAIT = 3, GAP = 4;
  let pending: number | null = null;
  let lastFire = -Infinity;
  const typedAt = (u: number) => WORD.slice(0, KEYS_AT.filter((k) => k <= u).length);
  const scene = (now: number): Frame["scene"] => {
    const blocks: Block[] = KEYS_AT.filter((k) => k <= now).map((k, i): Block => ({ id: `k${i}`, x: X(k), y: -12, w: 9, d: 9, h: 7, label: WORD[i], state: k === now ? "active" : "idle" }));
    fired.forEach((f, i) => blocks.push({ id: `f${i}`, x: X(f.at), y: 16, w: 10, d: 10, h: 9, label: String(i + 1), state: f.at === now ? "active" : "done" }));
    if (mode === "debounce" && pending !== null) blocks.push({ id: "timer", x: X(pending), y: 16, w: 10, d: 10, h: 2, label: "", state: "ghost" });
    const ticks = [0, 5, 10, 15].map((u) => note(X(u), 30, t(`${u / 10} detik`, `${u / 10} s`), "lo"));
    return { blocks, notes: [note(X(0) - 26, -12, t("huruf", "letters")), note(X(0) - 26, 16, t("tanya server", "asks server")), ...ticks] };
  };
  const ro = () => t(`server ditanya ${fired.length}×`, `server asked ${fired.length}×`);
  const intro = {
    raw: t("Seseorang mengetik \"sweater\" di kotak pencarian toko online, dengan dua kali jeda berpikir. Di versi ini, setiap huruf langsung membuat situs bertanya ke server: \"ada produk apa untuk teks ini?\"", "Someone types \"sweater\" into an online shop's search box, pausing twice to think. In this version, every letter makes the site ask the server straight away: \"what products match this text?\""),
    debounce: t(`Versi "tunggu jeda": situs menunggu sampai orang itu berhenti mengetik selama ${WAIT / 10} detik, baru bertanya ke server. Setiap huruf baru membuat penantian diulang dari awal. Istilah teknisnya debounce.`, `The "wait for a pause" version: the site waits until the person has stopped typing for ${WAIT / 10} seconds, and only then asks the server. Every new letter restarts the wait. The technical name is debounce.`),
    throttle: t(`Versi "batasi": situs boleh bertanya ke server paling sering sekali setiap ${GAP / 10} detik. Huruf yang datang di antaranya tidak membuat pertanyaan baru. Istilah teknisnya throttle.`, `The "cap it" version: the site may ask the server at most once every ${GAP / 10} seconds. Letters arriving in between don't trigger a new question. The technical name is throttle.`),
  }[mode];
  frames.push({ scene: scene(-1), say: intro, readout: ro() });
  for (let now = 0; now <= END; now++) {
    const key = KEYS_AT.includes(now);
    const parts: string[] = [];
    if (mode === "debounce" && pending !== null && now === pending) {
      fired.push({ at: now, text: typedAt(now) });
      pending = null;
      parts.push(t(`Sudah ${WAIT / 10} detik tidak ada huruf baru. Sekarang tanya server dengan "${typedAt(now)}".`, `${WAIT / 10} seconds with no new letter. Now ask the server with "${typedAt(now)}".`));
    }
    if (key) {
      const text = typedAt(now);
      const ch = text[text.length - 1];
      if (mode === "raw") {
        fired.push({ at: now, text });
        parts.push(t(`Huruf "${ch}". Tanya server: produk untuk "${text}"?`, `Letter "${ch}". Ask the server: products for "${text}"?`));
      } else if (mode === "debounce") {
        pending = now + WAIT;
        parts.push(t(`Huruf "${ch}". Belum bertanya; mulai menunggu lagi dari nol.`, `Letter "${ch}". Don't ask yet; start waiting again from zero.`));
      } else if (now - lastFire >= GAP) {
        fired.push({ at: now, text });
        lastFire = now;
        parts.push(t(`Huruf "${ch}", dan sudah cukup lama sejak pertanyaan terakhir. Tanya server dengan "${text}".`, `Letter "${ch}", and it's been long enough since the last question. Ask the server with "${text}".`));
      } else parts.push(t(`Huruf "${ch}", tapi pertanyaan terakhir baru ${(now - lastFire) / 10} detik lalu. Jangan tanya dulu.`, `Letter "${ch}", but the last question was only ${(now - lastFire) / 10} s ago. Don't ask yet.`));
    }
    if (parts.length) frames.push({ scene: scene(now), say: parts.join(" "), readout: ro() });
  }
  const end = {
    raw: t(`Server ditanya ${fired.length} kali untuk satu kata, termasuk untuk "s", "sw", dan "swe" yang tidak dibutuhkan siapa pun. Dengan ribuan pengunjung, server sibuk menjawab pertanyaan yang langsung dibuang.`, `The server was asked ${fired.length} times for one word, including for "s", "sw" and "swe" that nobody needed. With thousands of visitors, the server is busy answering questions that are thrown away at once.`),
    debounce: t(`Server hanya ditanya ${fired.length} kali, setiap kali orang itu berhenti sejenak: ${fired.map((f) => `"${f.text}"`).join(", ")}. Cocok untuk kotak pencarian.`, `The server was asked only ${fired.length} times, each time the person paused: ${fired.map((f) => `"${f.text}"`).join(", ")}. A good fit for search boxes.`),
    throttle: t(`Server ditanya ${fired.length} kali, dengan jarak yang teratur selama orang itu mengetik: ${fired.map((f) => `"${f.text}"`).join(", ")}. Cocok untuk hal yang terus-menerus, seperti menggulir halaman.`, `The server was asked ${fired.length} times, evenly spaced while the person typed: ${fired.map((f) => `"${f.text}"`).join(", ")}. A good fit for continuous things, like scrolling a page.`),
  }[mode];
  frames.push({ scene: scene(END), say: end, readout: ro() });
  return frames;
}

// ---------------------------------------------------------------------------
// F6 Virtualization: a 1,000-row list where only the rows near the viewport exist in the DOM.

export function virtualFrames(virtual: boolean, lang: Lang): Frame[] {
  const t = L(lang);
  const SHOW = 20, VIEW = 5, OVER = 2, TOTAL = 1000;
  const P = 11;
  const frames: Frame[] = [];
  const scene = (top: number): Frame["scene"] => {
    const lo = Math.max(0, top - OVER), hi = Math.min(TOTAL - 1, top + VIEW - 1 + OVER);
    const blocks: Block[] = Array.from({ length: SHOW }, (_, i): Block => {
      const inView = i >= top && i < top + VIEW;
      const inDom = !virtual || (i >= lo && i <= hi);
      return { id: `r${i}`, x: cellX(i, SHOW, P), y: 0, w: 9, d: 14, h: inDom ? 6 : 1, label: inDom ? String(i + 1) : "", state: inView ? "active" : inDom ? "idle" : "ghost" };
    });
    const x0 = cellX(top, SHOW, P) - P / 2, x1 = cellX(top + VIEW - 1, SHOW, P) + P / 2, y0 = -11, y1 = 11;
    const links: Link[] = [[[x0, y0], [x1, y0]], [[x1, y0], [x1, y1]], [[x1, y1], [x0, y1]], [[x0, y1], [x0, y0]]].map(([f, to]) => ({ from: f as [number, number], to: to as [number, number], state: "active" }));
    return { blocks, links, notes: [note(cellX(SHOW - 1, SHOW, P) + 22, 0, t("… 980 lagi", "… 980 more"), "lo"), note(cellX(top, SHOW, P), -17, t("layar", "viewport"))] };
  };
  const dom = (top: number) => (virtual ? Math.min(TOTAL - 1, top + VIEW - 1 + OVER) - Math.max(0, top - OVER) + 1 : TOTAL);
  const ro = (top: number) => t(`${dom(top)} baris di DOM`, `${dom(top)} rows in the DOM`);
  frames.push({ scene: scene(0), say: virtual ? t(`Hanya baris yang terlihat (${VIEW}) ditambah ${OVER} cadangan di setiap sisi yang dibuat di DOM. Sisanya digantikan ruang kosong setinggi yang sama, supaya scrollbar tetap benar.`, `Only the visible rows (${VIEW}) plus ${OVER} spare on each side are created in the DOM. The rest is replaced by empty space of the same height, so the scrollbar stays right.`) : t(`Daftar 1.000 baris. Layar hanya muat ${VIEW}, tapi semua 1.000 dibuat sebagai elemen DOM.`, `A 1,000-row list. The screen fits only ${VIEW}, but all 1,000 are created as DOM elements.`), readout: ro(0) });
  for (const top of [3, 7, 12]) frames.push({ scene: scene(top), say: virtual ? t(`Scroll ke baris ${top + 1}. Jendela bergeser: baris yang keluar dihapus, baris yang masuk dibuat. Tetap ${dom(top)} elemen.`, `Scroll to row ${top + 1}. The window slides: rows leaving are removed, rows arriving are created. Still ${dom(top)} elements.`) : t(`Scroll ke baris ${top + 1}. Semua baris sudah ada, tapi browser tetap harus menghitung layout dan menyimpan 1.000 elemen (atau 10.000 kalau tiap baris punya beberapa elemen).`, `Scroll to row ${top + 1}. Every row already exists, but the browser still has to lay out and keep 1,000 elements (or 10,000 if each row has a few).`), readout: ro(top) });
  frames.push({ scene: scene(12), say: virtual ? t(`Berapa pun panjang daftarnya, DOM hanya berisi sekitar ${dom(12)} baris. Ini sliding window (Modul 5) di antarmuka.`, `However long the list, the DOM holds only about ${dom(12)} rows. This is a sliding window (Module 5) in the UI.`) : t("Render awal lambat, memori besar, dan scroll tersendat di perangkat murah. Pilih virtualization untuk membandingkan.", "The first render is slow, memory use is high, and scrolling stutters on cheaper devices. Choose virtualization to compare."), readout: ro(12) });
  return frames;
}

