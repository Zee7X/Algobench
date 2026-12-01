export function Code({ children, caption }: { children: string; caption?: string }) {
  return (
    <figure className="code">
      {caption ? <figcaption>{caption}</figcaption> : null}
      <pre>
        <code>{children.replace(/^\n/, "").replace(/\s+$/, "")}</code>
      </pre>
    </figure>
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
  return (
    <aside className="gist">
      <strong>{title}</strong>
      <div>{children}</div>
    </aside>
  );
}
