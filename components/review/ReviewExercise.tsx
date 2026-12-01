"use client";

import * as React from "react";
import Link from "next/link";
import { href } from "@/lib/curriculum";
import type { Lang, Text } from "@/lib/i18n";

export interface Exercise {
  id: string;
  title: Text;
  context: Text;
  code: string[];
  /** 0-based line numbers that are a correct answer. */
  lines: number[];
  kinds: Record<Lang, string[]>;
  kind: number;
  explain: Text;
  fix: string;
  /** Optional growth table: steps for the given code and for the fix. */
  growth?: Array<{ n: number; before: number; after: number }>;
  related?: Array<{ path: string; title: Text }>;
}

const S = {
  id: { n: "Latihan", pickLine: "1. Klik baris yang bermasalah.", pickKind: "2. Apa masalahnya?", check: "Periksa", retry: "Ulangi", ok: "Tepat.", lineOnly: "Barisnya benar, jenis masalahnya belum.", kindOnly: "Jenis masalahnya benar, barisnya belum.", wrong: "Belum tepat.", before: "Langkah kode asli", after: "Langkah setelah diperbaiki", learn: "Pelajari", locale: "id-ID" },
  en: { n: "Exercise", pickLine: "1. Click the faulty line.", pickKind: "2. What is the problem?", check: "Check", retry: "Retry", ok: "Correct.", lineOnly: "Right line, wrong kind of problem.", kindOnly: "Right kind of problem, wrong line.", wrong: "Not quite.", before: "Steps, original code", after: "Steps, fixed code", learn: "Learn", locale: "en-US" },
} as const;

export function ReviewExercise({ ex, index, lang }: { ex: Exercise; index: number; lang: Lang }) {
  const t = S[lang];
  const nf = new Intl.NumberFormat(t.locale);
  const [line, setLine] = React.useState<number | null>(null);
  const [kind, setKind] = React.useState<number | null>(null);
  const [checked, setChecked] = React.useState(false);
  const lineOk = line !== null && ex.lines.includes(line);
  const kindOk = kind === ex.kind;

  return (
    <article className="review" aria-labelledby={`${ex.id}-title`}>
      <h2 id={`${ex.id}-title`}>
        <span className="muted">{t.n} {index + 1}.</span> {ex.title[lang]}
      </h2>
      <p>{ex.context[lang]}</p>
      <p className="muted">{t.pickLine}</p>
      <ol className="review-code">
        {ex.code.map((text, i) => {
          const state = checked ? (ex.lines.includes(i) ? "answer" : i === line ? "wrong" : undefined) : i === line ? "picked" : undefined;
          return (
            <li key={i}>
              <button type="button" data-state={state} aria-pressed={i === line} disabled={checked} onClick={() => setLine(i)}>
                <span className="ln">{i + 1}</span>
                <code>{text || " "}</code>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="muted">{t.pickKind}</p>
      <div className="quiz-options">
        {ex.kinds[lang].map((label, j) => (
          <button key={label} type="button" className="quiz-option" disabled={checked} data-state={checked ? (j === ex.kind ? "right" : j === kind ? "wrong" : undefined) : undefined} aria-pressed={j === kind} onClick={() => setKind(j)}>
            {label}
          </button>
        ))}
      </div>
      <div className="controls">
        <button type="button" className="button" disabled={checked || line === null || kind === null} onClick={() => setChecked(true)}>
          {t.check}
        </button>
        {checked ? (
          <button type="button" className="link-button" onClick={() => (setLine(null), setKind(null), setChecked(false))}>
            {t.retry}
          </button>
        ) : null}
      </div>
      {checked ? (
        <div className="review-result" role="status">
          <p>
            <strong>{lineOk && kindOk ? t.ok : lineOk ? t.lineOnly : kindOk ? t.kindOnly : t.wrong}</strong> {ex.explain[lang]}
          </p>
          <pre className="review-fix">
            <code>{ex.fix}</code>
          </pre>
          {ex.growth ? (
            <table className="bo-table">
              <thead>
                <tr>
                  <th scope="col">n</th>
                  <th scope="col">{t.before}</th>
                  <th scope="col">{t.after}</th>
                </tr>
              </thead>
              <tbody>
                {ex.growth.map((g) => (
                  <tr key={g.n}>
                    <th scope="row">{nf.format(g.n)}</th>
                    <td>{nf.format(g.before)}</td>
                    <td>{nf.format(g.after)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
          {ex.related?.length ? (
            <p className="muted">
              {t.learn}:{" "}
              {ex.related.map((r, i) => (
                <React.Fragment key={r.path}>
                  {i ? ", " : ""}
                  <Link href={href(lang, r.path)}>{r.title[lang]}</Link>
                </React.Fragment>
              ))}
            </p>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
