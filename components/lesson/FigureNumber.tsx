"use client";

import * as React from "react";

/** The figure label for the topic being shown ("Gambar 4.4"), so every figure is numbered from the curriculum, not by hand. */
export const FigureNumber = React.createContext<string | null>(null);
/** The page language, for lesson parts that don't receive it as a prop (code blocks). */
export const LessonLang = React.createContext<"id" | "en">("en");
/** Beginner text for the topic being shown: what to watch in its figure, and the plain summary. */
export const Plain = React.createContext<{ watch?: string; gist?: string } | null>(null);

export function FigureNumberProvider({ label, lang, plain, children }: { label: string; lang: "id" | "en"; plain?: { watch?: string; gist?: string }; children: React.ReactNode }) {
  return (
    <LessonLang.Provider value={lang}>
      <Plain.Provider value={plain ?? null}>
        <FigureNumber.Provider value={label}>{children}</FigureNumber.Provider>
      </Plain.Provider>
    </LessonLang.Provider>
  );
}

export const usePlain = () => React.useContext(Plain);

export const useFigureNumber = () => React.useContext(FigureNumber);
export const useLessonLang = () => React.useContext(LessonLang);
