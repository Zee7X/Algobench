"use client";

import * as React from "react";
import { Plate } from "@/components/iso/react/draw";
import type { KeyMark } from "@/components/iso/iso-kit";
import { Board, type BoardCamera } from "./Board";
import { boundsOf, type Frame } from "./types";
import type { Lang } from "@/lib/i18n";

const S = {
  id: { reset: "Ulang", back: "Mundur", step: "Maju", play: "Putar", pause: "Jeda", of: "dari", hint: "Maju / mundur · panah kiri/kanan", start: "Tekan Maju untuk mulai." },
  en: { reset: "Reset", back: "Back", step: "Step", play: "Play", pause: "Pause", of: "of", hint: "Step / back · left/right arrows", start: "Press Step to begin." },
} as const;

export interface StepPlayerProps {
  lang: Lang;
  fig: string;
  title: string;
  label: string;
  caption: string;
  keys?: Array<{ mark: KeyMark; label: string }>;
  frames: Frame[];
  camera?: Partial<BoardCamera>;
  /** Inputs that change the frames (target value, array, …), shown above the controls. */
  children?: React.ReactNode;
}

// Shows one frame at a time. Nothing moves on its own: the reader steps forward and back,
// or presses Play, which runs to the last frame and stops there.
export function StepPlayer({ lang, fig, title, label, caption, keys = [], frames, camera, children }: StepPlayerProps) {
  const t = S[lang];
  const [i, setI] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const last = frames.length - 1;
  const cam: BoardCamera = { width: 640, height: 340, ...camera };
  const bounds = React.useMemo(() => boundsOf(frames), [frames]);

  React.useEffect(() => {
    setI(0);
    setPlaying(false);
  }, [frames]);

  React.useEffect(() => {
    if (!playing) return;
    if (i >= last) return setPlaying(false);
    const timer = window.setTimeout(() => setI((n) => Math.min(last, n + 1)), 900);
    return () => window.clearTimeout(timer);
  }, [playing, i, last]);

  const frame = frames[Math.min(i, last)];
  const go = (n: number) => {
    setPlaying(false);
    setI(Math.max(0, Math.min(last, n)));
  };

  return (
    <div className="sp">
      <Plate fig={fig} title={title} hint={t.hint} readout={frame.readout ?? `${i + 1} ${t.of} ${frames.length}`} keys={keys} caption={caption}>
        <div
          tabIndex={0}
          role="group"
          aria-label={title}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") (e.preventDefault(), go(i + 1));
            if (e.key === "ArrowLeft") (e.preventDefault(), go(i - 1));
            if (e.key === "Home") (e.preventDefault(), go(0));
            if (e.key === "End") (e.preventDefault(), go(last));
          }}
        >
          <Board scene={frame.scene} bounds={bounds} camera={cam} label={label} />
        </div>
      </Plate>
      {children ? <div className="hm-panel sp-inputs">{children}</div> : null}
      <div className="controls">
        <button type="button" className="button" onClick={() => go(0)} disabled={i === 0}>
          {t.reset}
        </button>
        <button type="button" className="button" onClick={() => go(i - 1)} disabled={i === 0}>
          {t.back}
        </button>
        <button type="button" className="button" aria-pressed={false} onClick={() => go(i + 1)} disabled={i >= last}>
          {t.step}
        </button>
        <button type="button" className="button button-quiet" onClick={() => (i >= last ? (setI(0), setPlaying(true)) : setPlaying((p) => !p))}>
          {playing ? t.pause : t.play}
        </button>
        <span className="muted">
          {i + 1} / {frames.length}
        </span>
      </div>
      <p className="sp-say" role="status">
        {frame.say}
      </p>
    </div>
  );
}
