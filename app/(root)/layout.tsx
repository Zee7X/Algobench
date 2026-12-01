import "../globals.css";
import { fontVars } from "@/lib/fonts";

export const metadata = { title: "Algobench" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVars}>
      <body className="iso" data-theme="dark">{children}</body>
    </html>
  );
}
