"use client";

import * as React from "react";
import { Plate } from "@/components/iso/react/draw";
import type { KeyMark } from "@/components/iso/iso-kit";
import { Board, type BoardCamera } from "./Board";
import { boundsOf, type AsMap, type BlockState, type Frame } from "./types";
import { usePlain } from "@/components/lesson/FigureNumber";
import type { Lang } from "@/lib/i18n";

const S = {
  id: { reset: "Ulang", back: "Mundur", step: "Maju", play: "Putar", pause: "Jeda", replay: "Putar lagi", of: "dari", hint: "Maju / mundur · panah kiri/kanan" },
  en: { reset: "Reset", back: "Back", step: "Step", play: "Play", pause: "Pause", replay: "Replay", of: "of", hint: "Step / back · left/right arrows" },
} as const;

const STEP_MS = 1800;

const AUTO = {
  id: { active: "yang bergerak sekarang", compare: "yang sedang diperiksa", mark: "sudah dilewati / ditandai", done: "selesai / hasil", out: "sudah tidak dipakai" },
  en: { active: "moving now", compare: "being checked", mark: "passed / marked", done: "finished / the result", out: "no longer used" },
} as const;
const reducedMotion = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export interface StepPlayerProps {
  lang: Lang;
  fig: string;
  title: string;
  label: string;
  caption: string;
  keys?: Array<{ mark: KeyMark; label: string }>;
  frames: Frame[];
  camera?: Partial<BoardCamera>;
  /** Inputs that change the frames (target value, array, …), shown under the controls. */
  children?: React.ReactNode;
  /** One plain sentence above the figure: what to look at. */
  watch?: string;
  /** What each colour means in this figure, in everyday words. */
  legend?: Array<{ state: BlockState; label: string }>;
  /** Which real object each block is drawn as (lockers, wagons, books, ...). */
  as?: AsMap;
}

// Shows one frame at a time. The first time the figure scrolls into view it plays through once
// and stops on the last frame; it never loops. Picking an option plays that option once.
// Step, Back, Reset and the arrow keys stop playback. Reduced-motion users get no autoplay.
export function StepPlayer({ lang, fig, title, label, caption, keys = [], frames, camera, children, watch, legend, as }: StepPlayerProps) {
  const t = S[lang];
  const pagePlain = usePlain();
  const [i, setI] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const last = frames.length - 1;
  const cam: BoardCamera = { width: 640, height: 340, text: 1.25, azimuth: 64, elevation: 40, ...camera };
  // A legend for every figure: the figure's own words, or plain defaults for the colours it uses.
  const shown = React.useMemo(() => {
    if (legend?.length) return legend;
    const used = new Set<BlockState>();
    for (const f of frames) for (const b of f.scene.blocks) used.add(b.state ?? "idle");
    const words = AUTO[lang];
    return (["active", "compare", "mark", "done", "out"] as const).filter((s) => used.has(s)).map((s) => ({ state: s, label: words[s] }));
  }, [legend, frames, lang]);
  const bounds = React.useMemo(() => boundsOf(frames), [frames]);
  const root = React.useRef<HTMLDivElement>(null);
  const touched = React.useRef(false);
  const first = React.useRef(true);

  // New frames (the reader picked another option): back to the start and play that option once.
  React.useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setI(0);
    setPlaying(!reducedMotion());
  }, [frames]);

  // Play once when the figure is first mostly on screen.
  React.useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (reducedMotion()) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          if (!touched.current) setPlaying(true);
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  React.useEffect(() => {
    if (!playing) return;
    if (i >= last) return setPlaying(false);
    const timer = window.setTimeout(() => setI((n) => Math.min(last, n + 1)), STEP_MS);
    return () => window.clearTimeout(timer);
  }, [playing, i, last]);

  const frame = frames[Math.min(i, last)];
  const go = (n: number) => {
    touched.current = true;
    setPlaying(false);
    setI(Math.max(0, Math.min(last, n)));
  };
  const toggle = () => {
    touched.current = true;
    if (i >= last) {
      setI(0);
      setPlaying(true);
    } else setPlaying((p) => !p);
  };

  return (
    <div className="sp" ref={root} onPointerDownCapture={() => (touched.current = true)}>
      {watch && !pagePlain?.watch ? (
        <p className="sp-watch">
          <strong>{lang === "id" ? "Perhatikan" : "Watch"}:</strong> {watch}
        </p>
      ) : null}
      <Plate fig={fig} title={title} hint={t.hint} readout={frame.readout ?? `${i + 1} ${t.of} ${frames.length}`} keys={keys} caption={caption}>
        <div
          className="sp-board"
          tabIndex={0}
          role="group"
          aria-label={title}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") (e.preventDefault(), go(i + 1));
            if (e.key === "ArrowLeft") (e.preventDefault(), go(i - 1));
            if (e.key === "Home") (e.preventDefault(), go(0));
            if (e.key === "End") (e.preventDefault(), go(last));
            if (e.key === " ") (e.preventDefault(), toggle());
          }}
        >
          <Board scene={frame.scene} bounds={bounds} camera={cam} label={label} as={as} />
        </div>
        <p className="sp-swipe" aria-hidden="true">
          {lang === "id" ? "Geser gambar ke samping untuk melihat semuanya" : "Swipe the picture sideways to see all of it"}
        </p>
        {shown.length ? (
          <ul className="sp-legend" aria-label={lang === "id" ? "Arti warna" : "What the colours mean"}>
            {shown.map((l) => (
              <li key={l.state}>
                <span className="sp-chip" data-state={l.state} aria-hidden="true" />
                {l.label}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="sp-bar">
          <div className="controls">
            <button type="button" className="button btn-primary sp-play" onClick={toggle}>
              {playing ? t.pause : i >= last ? t.replay : t.play}
            </button>
            <button type="button" className="button" onClick={() => go(i - 1)} disabled={i === 0}>
              {t.back}
            </button>
            <button type="button" className="button" onClick={() => go(i + 1)} disabled={i >= last}>
              {t.step}
            </button>
            <button type="button" className="button" onClick={() => go(0)} disabled={i === 0}>
              {t.reset}
            </button>
            <span className="muted sp-count">{lang === "id" ? `Langkah ${i + 1} dari ${frames.length}` : `Step ${i + 1} of ${frames.length}`}</span>
          </div>
          <div className="sp-progress" aria-hidden="true">
            <span style={{ width: `${frames.length > 1 ? (i / last) * 100 : 100}%` }} />
          </div>
          <p className="sp-say" role="status">
            {frame.say}
          </p>
        </div>
      </Plate>
      {children ? <div className="hm-panel sp-inputs">{children}</div> : null}
    </div>
  );
}
