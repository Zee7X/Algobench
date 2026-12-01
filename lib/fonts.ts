import { JetBrains_Mono, Oswald, Space_Grotesk } from "next/font/google";

// Display: tall condensed light, for headings. Body: a clean grotesk. Mono: labels, code and readouts.
export const display = Oswald({ subsets: ["latin"], weight: ["300", "400"], variable: "--font-display", display: "swap" });
export const body = Space_Grotesk({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-body", display: "swap" });
export const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

export const fontVars = `${display.variable} ${body.variable} ${mono.variable}`;
