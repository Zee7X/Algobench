// A bounded stack, as the figure and the exercises use it.
export const CAPACITY = 8;

export type Op = { kind: "push"; value: number } | { kind: "pop"; value: number | undefined };

export function push(stack: number[], value: number): { stack: number[]; ok: boolean } {
  if (stack.length >= CAPACITY) return { stack, ok: false };
  return { stack: [...stack, value], ok: true };
}

export function pop(stack: number[]): { stack: number[]; value: number | undefined } {
  if (!stack.length) return { stack, value: undefined };
  return { stack: stack.slice(0, -1), value: stack[stack.length - 1] };
}

export const peek = (stack: number[]) => stack[stack.length - 1];

// Balanced brackets, step by step: each step is what the checker does with one character.
const PAIRS: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
export interface BracketStep {
  index: number;
  char: string;
  action: "push" | "pop" | "skip" | "mismatch" | "empty";
  stack: string[];
}
export function bracketSteps(text: string): { steps: BracketStep[]; balanced: boolean } {
  const stack: string[] = [];
  const steps: BracketStep[] = [];
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (char === "(" || char === "[" || char === "{") {
      stack.push(char);
      steps.push({ index, char, action: "push", stack: [...stack] });
    } else if (PAIRS[char]) {
      if (!stack.length) {
        steps.push({ index, char, action: "empty", stack: [] });
        return { steps, balanced: false };
      }
      if (stack[stack.length - 1] !== PAIRS[char]) {
        steps.push({ index, char, action: "mismatch", stack: [...stack] });
        return { steps, balanced: false };
      }
      stack.pop();
      steps.push({ index, char, action: "pop", stack: [...stack] });
    } else steps.push({ index, char, action: "skip", stack: [...stack] });
  }
  return { steps, balanced: stack.length === 0 };
}
