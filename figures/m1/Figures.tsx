"use client";

import * as React from "react";
import { StepPlayer } from "@/components/board/StepPlayer";
import { accessFrames, dequeFrames, dynamicArrayFrames, linkedListFrames, type DequeOp } from "./frames";
import type { Lang } from "@/lib/i18n";
import { objects } from "@/components/board/as";

// The real object each figure draws its blocks as.
const AS_DYNAMICARRAY = objects([[/^o\d/, "locker"]]);
const AS_LINKEDLIST = objects([[/^n\d/, "wagon"]]);
const AS_ACCESS = objects([[/^c\d/, "locker"], [/^n\d/, "wagon"]]);
const AS_DEQUE = objects([[/^c\d/, "locker"]]);

const pick = (lang: Lang) => (id: string, en: string) => (lang === "id" ? id : en);

export function DynamicArrayFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const frames = React.useMemo(() => dynamicArrayFrames(9, lang), [lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 1.1"
      title={t("Dynamic array: penuh, lalu pindah", "Dynamic array: fill up, then move")}
      label={t("Deretan tempat penyimpanan. Tempat kosong digambar pipih; saat penuh, deretan baru dua kali lebih panjang dibuat dan isi lama (di belakang, redup) disalin.", "A row of storage slots. Empty slots are drawn flat; when it fills up, a new row twice as long is made and the old contents (behind, dimmed) are copied over.")}
      caption={t("Sembilan push ke array yang mulai dengan 2 tempat. Kebanyakan push hanya mengisi tempat kosong; sesekali semua isi disalin ke tempat baru yang dua kali lebih besar.", "Nine pushes into an array that starts with 2 slots. Most pushes just fill a free slot; now and then everything is copied into new storage twice the size.")}
      frames={frames}
      as={AS_DYNAMICARRAY}
      camera={{ height: 320 }}
    />
  );
}

export function LinkedListFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [at, setAt] = React.useState(1);
  const values = [3, 8, 5, 1, 9];
  const frames = React.useMemo(() => linkedListFrames(values, at, 7, lang), [at, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 1.2"
      title={t("Linked list: menyisipkan node", "Linked list: inserting a node")}
      label={t("Lima node yang dihubungkan garis berpanah dari setiap node ke node berikutnya. Node baru bernilai 7 disisipkan setelah posisi yang dipilih.", "Five nodes joined by arrows from each node to the next. A new node holding 7 is inserted after the chosen position.")}
      caption={t("Untuk sampai ke sebuah posisi, linked list harus berjalan dari head. Setelah sampai, menyisipkan hanya mengubah dua penunjuk.", "To reach a position, a linked list has to walk from head. Once there, inserting only changes two pointers.")}
      frames={frames}
      as={AS_LINKEDLIST}
      camera={{ height: 300 }}
    >
      <span className="muted">{t("sisipkan 7 setelah posisi:", "insert 7 after position:")}</span>
      {[0, 1, 2, 3].map((i) => (
        <button key={i} type="button" className="button" aria-pressed={i === at} onClick={() => setAt(i)}>
          {i} ({values[i]})
        </button>
      ))}
    </StepPlayer>
  );
}

export function AccessFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [mode, setMode] = React.useState<"array" | "list">("array");
  const values = [4, 9, 2, 7, 5, 1];
  const frames = React.useMemo(() => accessFrames(values, 4, mode, lang), [mode, lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 1.3"
      title={t("Membaca elemen ke-4", "Reading element 4")}
      label={t("Enam nilai yang sama, sekali sebagai array dan sekali sebagai linked list, untuk membaca elemen di indeks 4.", "The same six values, once as an array and once as a linked list, reading the element at index 4.")}
      caption={t("Array menghitung letak elemennya dan langsung ke sana. Linked list harus mengikuti penunjuk satu per satu.", "An array works out where the element is and goes straight there. A linked list has to follow the pointers one by one.")}
      frames={frames}
      as={AS_ACCESS}
      camera={{ height: 300 }}
    >
      <span className="muted">{t("simpan sebagai:", "store as:")}</span>
      <button type="button" className="button" aria-pressed={mode === "array"} onClick={() => setMode("array")}>
        array
      </button>
      <button type="button" className="button" aria-pressed={mode === "list"} onClick={() => setMode("list")}>
        linked list
      </button>
    </StepPlayer>
  );
}

export function DequeFigure({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const ops: Array<[DequeOp, number?]> = [["pushBack", 2], ["pushFront", 9], ["pushBack", 4], ["popFront"], ["popBack"], ["pushFront", 1]];
  const frames = React.useMemo(() => dequeFrames(ops, lang), [lang]);
  return (
    <StepPlayer
      lang={lang}
      fig="Fig 1.6"
      title={t("Deque: dua pintu", "Deque: two doors")}
      label={t("Sebaris nilai dengan ujung depan dan belakang. Setiap langkah menambah atau mengambil di salah satu ujung.", "A row of values with a front and a back end. Each step adds or removes at one of the ends.")}
      caption={t("Deque menggabungkan stack dan queue: kedua ujungnya bisa dipakai untuk masuk dan keluar, dan semuanya O(1).", "A deque combines a stack and a queue: both ends can be used to add and remove, all in O(1).")}
      frames={frames}
      as={AS_DEQUE}
      camera={{ height: 300 }}
    />
  );
}
