// The Algobench mark: one isometric block, the unit every figure is built from.
// The top face is the accent; the two sides are the light and shaded faces.
export function LogoMark({ size = 28, title }: { size?: number; title?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title} className="logo-mark">
      <path d="M16 3.5 28 10 16 16.5 4 10Z" fill="var(--accent)" />
      <path d="M4 10 16 16.5V29L4 22.5Z" fill="var(--text)" />
      <path d="M28 10 16 16.5V29L28 22.5Z" fill="var(--muted)" />
      <path d="M16 3.5 28 10V22.5L16 29 4 22.5V10Z M4 10 16 16.5 28 10 M16 16.5V29" fill="none" stroke="var(--bg)" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <LogoMark />
      <span className="logo-word">Algobench</span>
    </span>
  );
}
