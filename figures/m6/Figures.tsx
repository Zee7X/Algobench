"use client";

import * as React from "react";
import { StepPlayer } from "@/components/board/StepPlayer";
import { balanceFrames, bstFrames, btreeFrames, traversalFrames, trieFrames, type Order } from "./frames";
import type { Lang } from "@/lib/i18n";

const pick = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);
const tall = { height: 420 };

export function TraversalFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [order, setOrder] = React.useState<Order>("in");
  const frames = React.useMemo(() => traversalFrames(order, lang), [order, lang]);
  const names: Array<[Order, string]> = [
    ["pre", "pre-order"],
    ["in", "in-order"],
    ["post", "post-order"],
    ["level", "level-order"],
  ];
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 6.1"
      title={t("Empat cara mengunjungi tree yang sama", "Four ways to visit the same tree")}
      label={t("Sebuah binary tree dengan 7 node; akar di belakang, daun paling dekat. Di depan, baris urutan terisi setiap kali sebuah node dicatat.", "A binary tree with 7 nodes; the root at the back, the leaves nearest. In front, the order row fills each time a node is recorded.")}
      caption={t("Tree dan node yang sama, hanya waktu pencatatannya yang berbeda. Jalur yang menyala adalah panggilan rekursif yang sedang berjalan.", "Same tree, same nodes; only the moment each one is recorded changes. The lit path is the recursive calls in progress.")}
      frames={frames}
      camera={tall}
    >
      {names.map(([k, name]) => (
        <button key={k} type="button" className="button" aria-pressed={k === order} onClick={() => setOrder(k)}>
          {name}
        </button>
      ))}
    </StepPlayer>
  );
}

export function BstFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const options: Array<[string, number, "search" | "insert"]> = [
    [t("cari 5", "find 5"), 5, "search"],
    [t("cari 11", "find 11"), 11, "search"],
    [t("simpan 11", "store 11"), 11, "insert"],
  ];
  const [o, setO] = React.useState(0);
  const frames = React.useMemo(() => bstFrames(options[o][1], options[o][2], lang), [o, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 6.2"
      title={t("Mencari dengan belok kiri atau kanan", "Searching by turning left or right")}
      watch={t("di setiap simpang hanya ada satu pertanyaan, lebih kecil atau lebih besar? Setiap jawaban membuang satu cabang penuh, jadi yang dilihat hanya satu jalur dari atas ke bawah.", "every fork asks just one question: smaller or bigger? Each answer throws away a whole branch, so you only ever look along one path from the top down.")}
      label={t("Angka-angka tersusun seperti pohon terbalik: puncaknya di belakang, cabangnya menyebar ke depan. Jalur yang menyala adalah jalan yang sudah ditempuh.", "The numbers are arranged like an upside-down tree: the top at the back, branches spreading towards you. The lit path is the way taken so far.")}
      legend={[
        { state: "compare", label: t("angka yang sedang dilihat", "the number being looked at") },
        { state: "mark", label: t("jalan yang sudah dilewati", "the way taken so far") },
        { state: "done", label: t("ketemu / tempat menyimpan", "found / where it's stored") },
      ]}
      caption={t("Ini binary search dalam bentuk pohon, dan pohon ini bisa bertambah tanpa menggeser angka lain.", "This is binary search in tree form, and the tree can grow without moving any other number.")}
      frames={frames}
      camera={{ height: 420, text: 1.5, azimuth: 90, elevation: 62 }}
    >
      {options.map(([name], i) => (
        <button key={i} type="button" className="button" aria-pressed={i === o} onClick={() => setO(i)}>
          {name}
        </button>
      ))}
    </StepPlayer>
  );
}

export function BalanceFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const orders: Array<[string, number[]]> = [
    [t("urutan acak", "mixed order"), [4, 2, 6, 1, 3, 5, 7]],
    [t("sudah urut", "already sorted"), [1, 2, 3, 4, 5, 6, 7]],
  ];
  const [o, setO] = React.useState(0);
  const frames = React.useMemo(() => balanceFrames(orders[o][1], lang), [o, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 6.3"
      title={t("Angka yang sama, bentuk yang berbeda", "Same numbers, different shapes")}
      label={t("Angka 1 sampai 7 disisipkan satu per satu ke BST yang kosong. Node yang baru masuk menyala.", "The numbers 1 to 7 are inserted one by one into an empty BST. The newest node lights up.")}
      caption={t("BST tidak mengatur bentuknya sendiri. Urutan data masuk menentukan tingginya, dan tinggi menentukan kecepatan mencari.", "A plain BST doesn't manage its own shape. The order data arrives in decides its height, and the height decides how fast a search is.")}
      frames={frames}
      camera={{ height: 460 }}
    >
      {orders.map(([name], i) => (
        <button key={i} type="button" className="button" aria-pressed={i === o} onClick={() => setO(i)}>
          {name}
        </button>
      ))}
    </StepPlayer>
  );
}

export function BtreeFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"btree" | "bst">("btree");
  const [target, setTarget] = React.useState(35);
  const frames = React.useMemo(() => btreeFrames(target, mode, lang), [target, mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 6.4"
      title={t("Berapa kali harus membaca disk?", "How many disk reads?")}
      label={t("Sebelas kunci yang sama disimpan dua cara: B-tree dengan beberapa kunci per node, atau binary tree dengan satu kunci per node.", "The same eleven keys stored two ways: a B-tree with several keys per node, or a binary tree with one key per node.")}
      caption={t("Membaca satu node dari disk jauh lebih lambat daripada membandingkan kunci di memori. Node yang lebar membuat tree pendek, jadi bacaannya lebih sedikit.", "Reading one node from disk is far slower than comparing keys in memory. Wide nodes make the tree short, so there are fewer reads.")}
      frames={frames}
      camera={tall}
    >
      <button type="button" className="button" aria-pressed={mode === "btree"} onClick={() => setMode("btree")}>
        B-tree
      </button>
      <button type="button" className="button" aria-pressed={mode === "bst"} onClick={() => setMode("bst")}>
        binary tree
      </button>
      <span className="muted">{t("cari:", "find:")}</span>
      {[35, 55, 33].map((v) => (
        <button key={v} type="button" className="button" aria-pressed={v === target} onClick={() => setTarget(v)}>
          {v}
        </button>
      ))}
    </StepPlayer>
  );
}

export function TrieFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const options: Array<[string, string, "word" | "prefix"]> = [
    [t('kata "cat"', 'word "cat"'), "cat", "word"],
    [t('awalan "ca"', 'prefix "ca"'), "ca", "prefix"],
    [t('kata "ca"', 'word "ca"'), "ca", "word"],
    [t('awalan "co"', 'prefix "co"'), "co", "prefix"],
  ];
  const [o, setO] = React.useState(0);
  const frames = React.useMemo(() => trieFrames(options[o][1], options[o][2], lang), [o, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 6.5"
      title={t("Trie: satu huruf per node", "A trie: one letter per node")}
      label={t("Trie berisi car, cart, cat, do, dan dog. Akar di belakang; setiap langkah ke depan adalah satu huruf. Huruf terakhir sebuah kata berupa balok yang lebih tinggi.", "A trie holding car, cart, cat, do and dog. The root is at the back; every step forward is one letter. The last letter of a stored word is a taller block.")}
      caption={t("Mencari kata butuh langkah sebanyak hurufnya, tidak tergantung berapa banyak kata yang disimpan.", "Looking up a word takes one step per letter, no matter how many words are stored.")}
      frames={frames}
      camera={tall}
    >
      {options.map(([name], i) => (
        <button key={i} type="button" className="button" aria-pressed={i === o} onClick={() => setO(i)}>
          {name}
        </button>
      ))}
    </StepPlayer>
  );
}
