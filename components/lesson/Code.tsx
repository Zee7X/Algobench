"use client";

import * as React from "react";
import { useLessonLang, usePlain } from "./FigureNumber";

// Code is for readers who program. Beginners can read every lesson without it,
// so each block starts folded with a one-line label of what it shows.
export function Code({ children, caption }: { children: string; caption?: string }) {
  const lang = useLessonLang();
  return (
    <details className="code-fold">
      <summary>
        <span className="code-fold-tag">{lang === "id" ? "Kode untuk programmer" : "Code, for programmers"}</span>
        {caption ? <span className="code-fold-caption">{caption}</span> : null}
      </summary>
      <figure className="code">
        <pre>
          <code>{children.replace(/^\n/, "").replace(/\s+$/, "")}</code>
        </pre>
      </figure>
    </details>
  );
}

export function Note({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <aside className="note">
      <strong>{title}</strong>
      <div>{children}</div>
    </aside>
  );
}

/** The short version of a lesson: what to remember if you remember nothing else. */
export function Gist({ title, children }: { title: string; children: React.ReactNode }) {
  const plain = usePlain();
  const lang = useLessonLang();
  if (!plain?.gist)
    return (
      <aside className="gist">
        <strong>{title}</strong>
        <div>{children}</div>
      </aside>
    );
  return (
    <aside className="gist">
      <strong>{title}</strong>
      <div>
        <p>{plain.gist}</p>
      </div>
      <details className="gist-tech">
        <summary>{lang === "id" ? "Ringkasan teknis" : "Technical summary"}</summary>
        <div>{children}</div>
      </details>
    </aside>
  );
}
