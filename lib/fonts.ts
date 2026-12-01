import { Archivo, Inter, JetBrains_Mono } from "next/font/google";

// Display: Archivo stretched wide and heavy, for headings. Body: Inter, tuned for long reading.
// Mono: labels, code and readouts.
export const display = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display", display: "swap" });
export const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });
export const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

export const fontVars = `${display.variable} ${body.variable} ${mono.variable}`;
