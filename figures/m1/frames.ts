// Step-by-step frames for module 1: arrays, linked lists, deques.
import { cellX, row, rowScene, type Cell } from "@/components/board/scenes";
import type { Block, Frame, Link } from "@/components/board/types";
import type { Lang } from "@/lib/i18n";

const L = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);

// 1.1 A dynamic array: fixed-size storage that doubles and copies when it fills up.
export function dynamicArrayFrames(count: number, lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  let cap = 2;
  const items: number[] = [];
  let copies = 0;
  const scene = (highlight: number, old?: number[]): Frame["scene"] => {
    const cells: Cell[] = Array.from({ length: cap }, (_, i) => (i < items.length ? { label: String(items[i]), state: i === highlight ? "active" : "idle" } : { label: "", state: "ghost", h: 2 }));
    const blocks = row(cells, { y: 10, x0: cellX(0, 16), prefix: "n" });
    const extra: Block[] = old ? row(old.map((v) => ({ label: String(v), state: "out" as const })), { y: -18, x0: cellX(0, 16), prefix: "o", index: false }) : [];
    return { blocks: [...blocks, ...extra] };
  };
  frames.push({ scene: scene(-1), say: t(`Array kosong dengan kapasitas ${cap}.`, `An empty array with capacity ${cap}.`), readout: t(`0 dari ${cap} · 0 salinan`, `0 of ${cap} · 0 copies`) });
  for (let v = 1; v <= count; v++) {
    if (items.length === cap) {
      const old = [...items];
      cap *= 2;
      copies += old.length;
      frames.push({ scene: scene(-1, old), say: t(`Penuh. Siapkan tempat baru dua kali lebih besar (${cap}) dan salin ${old.length} elemen lama.`, `Full. Set up new storage twice as big (${cap}) and copy the ${old.length} old elements.`), readout: t(`${items.length} dari ${cap} · ${copies} salinan`, `${items.length} of ${cap} · ${copies} copies`) });
    }
    items.push(v);
    frames.push({ scene: scene(items.length - 1), say: t(`push(${v}) masuk ke tempat kosong berikutnya: satu langkah.`, `push(${v}) goes into the next free slot: one step.`), readout: t(`${items.length} dari ${cap} · ${copies} salinan`, `${items.length} of ${cap} · ${copies} copies`) });
  }
  const avg = (count + copies) / count;
  const avgText = lang === "id" ? avg.toFixed(1).replace(".", ",") : avg.toFixed(1);
  frames.push({ scene: scene(-1), say: t(`${count} push dan ${copies} salinan: rata-rata ${avgText} langkah per push. Salinan total tidak pernah lebih dari 2 kali jumlah elemen, jadi rata-ratanya tetap di bawah 3 langkah berapa pun banyaknya push: O(1).`, `${count} pushes and ${copies} copies: ${avgText} steps per push on average. Copies never add up to more than twice the number of elements, so the average stays under 3 steps however many pushes: O(1).`), readout: t(`${items.length} dari ${cap} · ${copies} salinan`, `${items.length} of ${cap} · ${copies} copies`) });
  return frames;
}

// Linked-list layout: nodes in a row with arrows from each to the next.
const PITCH = 32;
function listScene(values: Array<string | number>, states: Record<number, Cell["state"]> = {}, extra: Block[] = [], linkStates: Record<number, Link["state"]> = {}, y = 0): Frame["scene"] {
  const n = values.length;
  const x = (i: number) => cellX(i, Math.max(n, 6), PITCH);
  const blocks: Block[] = values.map((v, i) => ({ id: `n${v}`, x: x(i), y, w: 12, d: 12, label: String(v), state: states[i] ?? "idle", sub: i === 0 ? "head" : undefined }));
  const links: Link[] = values.slice(1).map((_, i) => ({ from: [x(i), y], to: [x(i + 1), y], directed: true, state: linkStates[i] ?? "idle" }));
  return { blocks: [...blocks, ...extra], links };
}

// 1.2 Linked list: walk to a position, then insert a new node after it.
export function linkedListFrames(values: number[], index: number, value: number, lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  frames.push({ scene: listScene(values), say: t("Setiap node menyimpan nilai dan penunjuk ke node berikutnya. Kita hanya tahu node pertama (head).", "Each node holds a value and a pointer to the next node. We only know the first node (head)."), readout: t("0 langkah", "0 steps") });
  for (let i = 0; i <= index; i++) {
    const states: Record<number, Cell["state"]> = {};
    for (let j = 0; j < i; j++) states[j] = "out";
    states[i] = "compare";
    const ls: Record<number, Link["state"]> = {};
    if (i > 0) ls[i - 1] = "active";
    frames.push({ scene: listScene(values, states, [], ls), say: i === 0 ? t("Mulai dari head.", "Start at head.") : t(`Ikuti penunjuk ke node berikutnya (${values[i]}).`, `Follow the pointer to the next node (${values[i]}).`), readout: t(`${i + 1} langkah`, `${i + 1} step${i ? "s" : ""}`) });
  }
  const fresh: Block = { id: `n${value}`, x: cellX(index, Math.max(values.length, 6), PITCH) + PITCH / 2, y: 22, w: 12, d: 12, label: String(value), state: "active" };
  const st: Record<number, Cell["state"]> = { [index]: "compare" };
  const s1 = listScene(values, st, [fresh]);
  s1.links = [...(s1.links ?? []).filter((_, i) => i !== index), ...(index + 1 < values.length ? [{ from: [fresh.x, fresh.y] as [number, number], to: [cellX(index + 1, Math.max(values.length, 6), PITCH), 0] as [number, number], directed: true, state: "active" as const }] : []), { from: [cellX(index, Math.max(values.length, 6), PITCH), 0], to: [fresh.x, fresh.y], directed: true, state: "active" }];
  frames.push({ scene: s1, say: t(`Buat node ${value}. Arahkan penunjuknya ke node setelah ${values[index]}, lalu arahkan ${values[index]} ke node baru. Tidak ada node lain yang digeser.`, `Make node ${value}. Point it at the node after ${values[index]}, then point ${values[index]} at the new node. No other node moves.`), readout: t(`${index + 1} langkah + 2 penunjuk`, `${index + 1} steps + 2 pointers`) });
  const after = [...values.slice(0, index + 1), value, ...values.slice(index + 1)];
  frames.push({ scene: listScene(after, { [index + 1]: "done" }), say: t(`Selesai. Mencari posisinya butuh ${index + 1} langkah; menyisipkannya hanya mengubah 2 penunjuk.`, `Done. Finding the spot took ${index + 1} steps; inserting only changed 2 pointers.`), readout: t(`${index + 1} langkah + 2 penunjuk`, `${index + 1} steps + 2 pointers`) });
  return frames;
}

// 1.3 Reading element i: an array jumps there, a linked list walks there.
export function accessFrames(values: number[], index: number, mode: "array" | "list", lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  if (mode === "array") {
    frames.push({ scene: rowScene(values.map((v) => ({ label: String(v) }))), say: t("Elemen array duduk berdempetan di memori. Alamat elemen ke-i bisa dihitung langsung: awal + i × ukuran.", "Array elements sit side by side in memory. The address of element i can be worked out directly: start + i × size."), readout: t("0 langkah", "0 steps") });
    frames.push({ scene: rowScene(values.map((v, i) => ({ label: String(v), state: i === index ? "done" : "idle" })), { pointers: { i: index } }), say: t(`Langsung lompat ke indeks ${index}: nilainya ${values[index]}. Satu langkah, berapa pun indeksnya.`, `Jump straight to index ${index}: its value is ${values[index]}. One step, whatever the index.`), readout: t("1 langkah", "1 step") });
    return frames;
  }
  frames.push({ scene: listScene(values), say: t("Node linked list bisa tersebar di mana saja di memori. Satu-satunya jalan adalah mengikuti penunjuk dari head.", "Linked-list nodes can be anywhere in memory. The only way in is to follow the pointers from head."), readout: t("0 langkah", "0 steps") });
  for (let i = 0; i <= index; i++) {
    const states: Record<number, Cell["state"]> = {};
    for (let j = 0; j < i; j++) states[j] = "out";
    states[i] = i === index ? "done" : "compare";
    frames.push({ scene: listScene(values, states, [], i ? { [i - 1]: "active" } : {}), say: i === index ? t(`Sampai di posisi ${index}: nilainya ${values[index]}, setelah ${index + 1} langkah.`, `Reached position ${index}: its value is ${values[index]}, after ${index + 1} steps.`) : t(`Posisi ${i}, belum sampai. Ikuti penunjuk.`, `Position ${i}, not there yet. Follow the pointer.`), readout: t(`${i + 1} langkah`, `${i + 1} step${i ? "s" : ""}`) });
  }
  return frames;
}

// 1.6 A deque: add and remove at both ends.
export type DequeOp = "pushFront" | "pushBack" | "popFront" | "popBack";
export function dequeFrames(ops: Array<[DequeOp, number?]>, lang: Lang): Frame[] {
  const t = L(lang);
  const frames: Frame[] = [];
  let items: number[] = [5, 7];
  const scene = (hl: number) => rowScene(items.map((v, i) => ({ label: String(v), state: i === hl ? "active" : "idle", sub: i === 0 ? "front" : i === items.length - 1 ? "back" : "" })));
  frames.push({ scene: scene(-1), say: t("Deque: antrean yang bisa ditambah dan dikurangi dari kedua ujung.", "A deque: a line you can add to and take from at both ends."), readout: `[${items.join(", ")}]` });
  for (const [op, v] of ops) {
    let say = "";
    let hl = -1;
    if (op === "pushFront") (items = [v!, ...items]), (hl = 0), (say = t(`pushFront(${v}): masuk di depan.`, `pushFront(${v}): joins at the front.`));
    if (op === "pushBack") (items = [...items, v!]), (hl = items.length - 1), (say = t(`pushBack(${v}): masuk di belakang.`, `pushBack(${v}): joins at the back.`));
    if (op === "popFront") (say = t(`popFront(): ${items[0]} keluar dari depan.`, `popFront(): ${items[0]} leaves from the front.`)), (items = items.slice(1));
    if (op === "popBack") (say = t(`popBack(): ${items[items.length - 1]} keluar dari belakang.`, `popBack(): ${items[items.length - 1]} leaves from the back.`)), (items = items.slice(0, -1));
    frames.push({ scene: scene(hl), say, readout: `[${items.join(", ")}]` });
  }
  return frames;
}
