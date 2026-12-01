"use client";

import * as React from "react";
import Link from "next/link";

export interface Exercise {
  id: string;
  title: string;
  context: string;
  code: string[];
  /** 0-based line numbers that are a correct answer. */
  lines: number[];
  kinds: string[];
  kind: number;
  explain: string;
  fix: string;
  /** Optional growth table: steps for the given code and for the fix. */
  growth?: Array<{ n: number; before: number; after: number }>;
  related?: Array<{ href: string; title: string }>;
}

const id = new Intl.NumberFormat("id-ID");

export function ReviewExercise({ ex, index }: { ex: Exercise; index: number }) {
  const [line, setLine] = React.useState<number | null>(null);
  const [kind, setKind] = React.useState<number | null>(null);
  const [checked, setChecked] = React.useState(false);
  const lineOk = line !== null && ex.lines.includes(line);
  const kindOk = kind === ex.kind;

  return (
    <article className="review" aria-labelledby={`${ex.id}-title`}>
      <h2 id={`${ex.id}-title`}>
        <span className="muted">Latihan {index + 1}.</span> {ex.title}
      </h2>
      <p>{ex.context}</p>
      <p className="muted">1. Klik baris yang bermasalah.</p>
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
      <p className="muted">2. Apa masalahnya?</p>
      <div className="quiz-options">
        {ex.kinds.map((label, j) => (
          <button key={label} type="button" className="quiz-option" disabled={checked} data-state={checked ? (j === ex.kind ? "right" : j === kind ? "wrong" : undefined) : undefined} aria-pressed={j === kind} onClick={() => setKind(j)}>
            {label}
          </button>
        ))}
      </div>
      <div className="controls">
        <button type="button" className="button" disabled={checked || line === null || kind === null} onClick={() => setChecked(true)}>
          Periksa
        </button>
        {checked ? (
          <button type="button" className="link-button" onClick={() => (setLine(null), setKind(null), setChecked(false))}>
            Ulangi
          </button>
        ) : null}
      </div>
      {checked ? (
        <div className="review-result" role="status">
          <p>
            <strong>{lineOk && kindOk ? "Tepat." : lineOk ? "Barisnya benar, jenis masalahnya belum." : kindOk ? "Jenis masalahnya benar, barisnya belum." : "Belum tepat."}</strong> {ex.explain}
          </p>
          <pre className="review-fix">
            <code>{ex.fix}</code>
          </pre>
          {ex.growth ? (
            <table className="bo-table">
              <thead>
                <tr>
                  <th scope="col">n</th>
                  <th scope="col">Langkah kode asli</th>
                  <th scope="col">Langkah setelah diperbaiki</th>
                </tr>
              </thead>
              <tbody>
                {ex.growth.map((g) => (
                  <tr key={g.n}>
                    <th scope="row">{id.format(g.n)}</th>
                    <td>{id.format(g.before)}</td>
                    <td>{id.format(g.after)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
          {ex.related?.length ? (
            <p className="muted">
              Pelajari:{" "}
              {ex.related.map((r, i) => (
                <React.Fragment key={r.href}>
                  {i ? ", " : ""}
                  <Link href={r.href}>{r.title}</Link>
                </React.Fragment>
              ))}
            </p>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
