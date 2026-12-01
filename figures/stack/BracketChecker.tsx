"use client";

import * as React from "react";
import { bracketSteps } from "./model";
import type { Lang } from "@/lib/i18n";

const EXAMPLES = ["{[()()]}", "([)]", "((a + b) * c", "fn(x[0]) { return y; }"];
const S = {
  id: {
    say: { push: "push", pop: "pop (pasangan cocok)", skip: "lewati", mismatch: "tidak cocok dengan atas stack", empty: "stack kosong, tidak ada pasangan" },
    balanced: "Seimbang: semua kurung punya pasangan.",
    badAt: (i: number) => `Tidak seimbang di posisi ${i}.`,
    leftover: "Tidak seimbang: masih ada kurung buka di stack.",
    text: "Teks",
    position: "Posisi pemeriksaan",
    stack: "Isi stack",
    start: "Tekan Langkah untuk mulai.",
    step: "Langkah",
    toEnd: "Sampai selesai",
    reset: "Ulang",
  },
  en: {
    say: { push: "push", pop: "pop (pair matches)", skip: "skip", mismatch: "does not match the top of the stack", empty: "stack is empty, no partner" },
    balanced: "Balanced: every bracket has a partner.",
    badAt: (i: number) => `Not balanced at position ${i}.`,
    leftover: "Not balanced: opening brackets are left on the stack.",
    text: "Text",
    position: "Checker position",
    stack: "Stack contents",
    start: "Press Step to begin.",
    step: "Step",
    toEnd: "Run to end",
    reset: "Reset",
  },
} as const;

export function BracketChecker({ lang }: { lang: Lang }) {
  const t = S[lang];
  const [text, setText] = React.useState(EXAMPLES[0]);
  const [step, setStep] = React.useState(0);
  const { steps, balanced } = React.useMemo(() => bracketSteps(text), [text]);
  const shown = steps.slice(0, step);
  const current = shown[shown.length - 1];
  const finished = step >= steps.length;
  const verdict = !finished ? null : balanced ? t.balanced : current && (current.action === "mismatch" || current.action === "empty") ? t.badAt(current.index + 1) : t.leftover;

  return (
    <div className="bracket">
      <label>
        <span>{t.text}</span>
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
      <p className="bracket-text" aria-label={t.position}>
        {[...text].map((ch, i) => (
          <span key={i} data-state={current && i === current.index ? "now" : current && i < current.index ? "done" : undefined}>
            {ch === " " ? "\u00a0" : ch}
          </span>
        ))}
      </p>
      <div className="bracket-stack" aria-label={t.stack}>
        <span className="muted">stack:</span>
        {(current?.stack ?? []).map((ch, i) => (
          <code key={i}>{ch}</code>
        ))}
      </div>
      <p className="bracket-say" role="status">
        {current ? `'${current.char}': ${t.say[current.action]}` : t.start} {verdict}
      </p>
      <div className="controls">
        <button type="button" className="button" disabled={finished} onClick={() => setStep((s) => s + 1)}>
          {t.step}
        </button>
        <button type="button" className="button" disabled={finished} onClick={() => setStep(steps.length)}>
          {t.toEnd}
        </button>
        <button type="button" className="button" onClick={() => setStep(0)}>
          {t.reset}
        </button>
      </div>
    </div>
  );
}
