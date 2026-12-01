import "../globals.css";
import { fontVars } from "@/lib/fonts";

export const metadata = { title: "Algobench" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={fontVars}>
      <body>{children}</body>
    </html>
  );
}
