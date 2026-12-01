import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "@/components/iso/iso.css";
import "../globals.css";
import { fontVars } from "@/lib/fonts";
import { LANGS, isLang, ui, type Lang } from "@/lib/i18n";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { FreshCheck } from "@/components/site/FreshCheck";

export const dynamicParams = false;
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = ui(isLang(lang) ? lang : "id");
  return {
    title: { default: `Algobench: ${t.tagline}`, template: "%s · Algobench" },
    description: t.heroLead,
    alternates: { languages: { id: "/id/", en: "/en/" } },
  };
}

export default async function LangLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang} className={fontVars}>
      <body className="iso" data-theme="dark">
        <FreshCheck />
        <SiteHeader lang={lang as Lang} />
        {children}
        <SiteFooter lang={lang as Lang} />
      </body>
    </html>
  );
}
