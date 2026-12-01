// Binary search on a sorted array, recorded step by step.
export const VALUES = [3, 8, 12, 15, 21, 24, 29, 33, 38, 41, 47, 52, 56, 63, 70, 77];

export interface Step {
  lo: number;
  hi: number;
  mid: number;
  value: number;
  verdict: "found" | "go-right" | "go-left";
}

export function binarySteps(values: number[], target: number) {
  const steps: Step[] = [];
  let lo = 0;
  let hi = values.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const value = values[mid];
    const verdict = value === target ? "found" : value < target ? "go-right" : "go-left";
    steps.push({ lo, hi, mid, value, verdict });
    if (verdict === "found") return { steps, index: mid };
    if (verdict === "go-right") lo = mid + 1;
    else hi = mid - 1;
  }
  return { steps, index: -1 };
}

/** Comparisons a linear scan makes for the same target. */
export function linearCompares(values: number[], target: number) {
  const at = values.indexOf(target);
  return at >= 0 ? at + 1 : values.length;
}

/** Worst-case comparisons for n sorted items. */
export const worstBinary = (n: number) => Math.floor(Math.log2(Math.max(1, n))) + 1;
