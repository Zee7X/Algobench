"use client";

import * as React from "react";

/** The figure label for the topic being shown ("Gambar 4.4"), so every figure is numbered from the curriculum, not by hand. */
export const FigureNumber = React.createContext<string | null>(null);

export function FigureNumberProvider({ label, children }: { label: string; children: React.ReactNode }) {
  return <FigureNumber.Provider value={label}>{children}</FigureNumber.Provider>;
}

export const useFigureNumber = () => React.useContext(FigureNumber);
