import type * as React from "react";
import type { Lang, Text } from "@/lib/i18n";

export interface Lesson {
  /** One sentence shown under the title. */
  summary: Text;
  minutes: number;
  level: "dasar" | "menengah" | "lanjut";
  Body: (props: { lang: Lang }) => React.ReactNode;
}

/** Pick the string for a language: L(lang)("teks", "text"). */
export const pick =
  (lang: Lang) =>
  <T,>(id: T, en: T): T =>
    lang === "id" ? id : en;
