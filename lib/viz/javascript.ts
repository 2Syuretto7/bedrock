/**
 * The same expression in Python and in JavaScript: what each gives for two
 * values and an operator. JavaScript's side is worked out by JavaScript
 * itself, since the page runs it; Python's follows Python's rules, and the
 * tests check every pair against real Python.
 */
import { inspect } from "@/runners/typescript/inspect";

export type Value = 0 | 1 | "1" | "" | true | null | [];

/** The values the visual offers, as JavaScript writes them, with Python's spelling beside. */
export const VALUES: { js: string; py: string; make: () => Value }[] = [
  { js: "0", py: "0", make: () => 0 },
  { js: "1", py: "1", make: () => 1 },
  { js: '"1"', py: '"1"', make: () => "1" },
  { js: '""', py: '""', make: () => "" },
  { js: "true", py: "True", make: () => true },
  { js: "null", py: "None", make: () => null },
  { js: "[]", py: "[]", make: () => [] },
];

/** Each operator in JavaScript, and what Python writes for it. */
export const OPERATORS = ["+", "==", "===", "<"] as const;
export type Operator = (typeof OPERATORS)[number];
export const PYTHON_OPERATOR: Record<Operator, string> = { "+": "+", "==": "==", "===": "==", "<": "<" };

export function inJavaScript(a: Value, op: Operator, b: Value): string {
  const [x, y] = [a, b] as [never, never];
  switch (op) {
    case "+":
      return inspect(x + y);
    case "==":
      // The loose comparison is the point.
      return inspect(x == y);
    case "===":
      return inspect(x === y);
    case "<":
      return inspect(x < y);
  }
}

const kind = (v: Value) =>
  v === null
    ? "NoneType"
    : Array.isArray(v)
      ? "list"
      : typeof v === "string"
        ? "str"
        : typeof v === "boolean"
          ? "bool"
          : "int";
const isNumber = (v: Value) => kind(v) === "int" || kind(v) === "bool";
const bool = (b: boolean) => (b ? "True" : "False");

export function inPython(a: Value, op: Operator, b: Value): string {
  const alike = isNumber(a) && isNumber(b) ? "number" : kind(a) === kind(b) ? kind(a) : null;
  if (op === "==" || op === "===") {
    if (alike === "number") return bool(Number(a) === Number(b));
    if (alike === "list" || alike === "NoneType") return "True";
    return bool(alike === "str" && a === b);
  }
  if (alike === "number") return op === "+" ? String(Number(a) + Number(b)) : bool(Number(a) < Number(b));
  if (alike === "str") return op === "+" ? `'${String(a) + String(b)}'` : bool(String(a) < String(b));
  if (alike === "list") return op === "+" ? "[]" : "False";
  return "TypeError";
}

/** Whether each language takes a value for true in an if. */
export const trueInJavaScript = (v: Value) => Boolean(v);
export const trueInPython = (v: Value) => !(v === 0 || v === "" || v === null || Array.isArray(v));
