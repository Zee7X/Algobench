import type { Metadata } from "next";
import Link from "next/link";
import "@/components/iso/iso.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Algobench: belajar algoritma lewat mesin interaktif", template: "%s · Algobench" },
  description: "Struktur data, algoritma, dan studi kasus backend serta frontend, dijelaskan sebagai mesin interaktif. Gratis, berbahasa Indonesia.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="iso" data-theme="light">
        <header className="site-header">
          <Link href="/" className="brand">
            Algobench
          </Link>
          <nav aria-label="Jalur belajar">
            <Link href="/dsa/">DSA</Link>
            <Link href="/backend/">Backend</Link>
            <Link href="/frontend/">Frontend</Link>
            <Link href="/latihan/">Latihan</Link>
            <Link href="/tentang/">Tentang</Link>
          </nav>
        </header>
        <main className="page">{children}</main>
        <footer className="site-footer">
          <p>
            Algobench · Visual dibangun dengan kit <a href="https://github.com/wheresryan22/anatomy">Anatomy</a> (MIT).
          </p>
        </footer>
      </body>
    </html>
  );
}
