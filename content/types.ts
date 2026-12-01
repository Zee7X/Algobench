import type * as React from "react";

export interface Lesson {
  /** One sentence shown under the title. */
  summary: string;
  minutes: number;
  level: "dasar" | "menengah" | "lanjut";
  Body: () => React.ReactNode;
}
