"use client";

import * as React from "react";
import { bracketSteps } from "./model";

const EXAMPLES = ["{[()()]}", "([)]", "((a + b) * c", "fn(x[0]) { return y; }"];
const SAY = { push: "push", pop: "pop (pasangan cocok)", skip: "lewati", mismatch: "tidak cocok dengan atas stack", empty: "stack kosong, tidak ada pasangan" } as const;

export function BracketChecker() {
  const [text, setText] = React.useState(EXAMPLES[0]);
  const [step, setStep] = React.useState(0);
  const { steps, balanced } = React.useMemo(() => bracketSteps(text), [text]);
  const shown = steps.slice(0, step);
  const current = shown[shown.length - 1];
  const finished = step >= steps.length;
  const verdict = !finished ? null : balanced ? "Seimbang: semua kurung punya pasangan." : current && (current.action === "mismatch" || current.action === "empty") ? `Tidak seimbang di posisi ${current.index + 1}.` : "Tidak seimbang: masih ada kurung buka di stack.";

  return (
    <div className="bracket">
      <label>
        <span>Teks</span>
        <input
          value={text}
          onChange={(e) => {
            setText(e.target.value.slice(0, 40));
            setStep(0);
          }}
          spellCheck={false}
        />
      </label>
      <div className="bracket-examples">
        {EXAMPLES.map((ex) => (
          <button key={ex} type="button" className="link-button" onClick={() => (setText(ex), setStep(0))}>
            {ex}
          </button>
        ))}
      </div>
      <p className="bracket-text" aria-label="Posisi pemeriksaan">
        {[...text].map((ch, i) => (
          <span key={i} data-state={current && i === current.index ? "now" : current && i < current.index ? "done" : undefined}>
            {ch === " " ? "\u00a0" : ch}
          </span>
        ))}
      </p>
      <div className="bracket-stack" aria-label="Isi stack">
        <span className="muted">stack:</span>
        {(current?.stack ?? []).map((ch, i) => (
          <code key={i}>{ch}</code>
        ))}
      </div>
      <p className="bracket-say" role="status">
        {current ? `'${current.char}': ${SAY[current.action]}` : "Tekan Langkah untuk mulai."} {verdict}
      </p>
      <div className="controls">
        <button type="button" className="button" disabled={finished} onClick={() => setStep((s) => s + 1)}>
          Langkah
        </button>
        <button type="button" className="button" disabled={finished} onClick={() => setStep(steps.length)}>
          Sampai selesai
        </button>
        <button type="button" className="button" onClick={() => setStep(0)}>
          Ulang
        </button>
      </div>
    </div>
  );
}
