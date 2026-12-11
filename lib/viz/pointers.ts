/**
 * Small C programs, stepped a line at a time, for the visual of the lesson
 * on C: what each variable holds after each line, a pointer by the place it
 * points to. Every state is held against gcc's own run of the program in
 * tests/unit/viz-pointers.test.ts, so the visual never shows what C would
 * not do.
 */

export type CType = "int" | "char" | "int *" | "char *";

/** A variable of the program; an array is one variable with `length` elements. */
export type Variable = { name: string; type: CType; length?: number };

/** A value after a line: a number, or for a pointer the place it points to, such as "b" or "xs[2]". */
export type Value = number | string;

export type PointerProgram = {
  title: string;
  lines: string[];
  variables: Variable[];
  /** After each line, every place declared so far and its value: "a", or "xs[0]" for an element. */
  states: Record<string, Value>[];
  /** After each line, a sentence on what it did. */
  notes: string[];
};

const ints = (name: string, values: number[]) =>
  Object.fromEntries(values.map((v, i) => [`${name}[${i}]`, v])) as Record<string, number>;

const chars = (name: string, text: string, length: number) =>
  Object.fromEntries(Array.from({ length }, (_, i) => [`${name}[${i}]`, i < text.length ? text.charCodeAt(i) : 0]));

export const PROGRAMS: PointerProgram[] = [
  {
    title: "A pointer to a variable",
    lines: ["int a = 3;", "int b = 7;", "int *p = &a;", "*p = 10;", "p = &b;", "*p = *p + a;"],
    variables: [
      { name: "a", type: "int" },
      { name: "b", type: "int" },
      { name: "p", type: "int *" },
    ],
    states: [
      { a: 3 },
      { a: 3, b: 7 },
      { a: 3, b: 7, p: "a" },
      { a: 10, b: 7, p: "a" },
      { a: 10, b: 7, p: "b" },
      { a: 10, b: 17, p: "b" },
    ],
    notes: [
      "a is given four bytes of memory, holding 3.",
      "b is given the next four bytes, holding 7.",
      "p holds the address of a. On a 64-bit machine an address is eight bytes.",
      "*p is the int at the address in p, which is a, so this sets a to 10 without naming it.",
      "p now holds the address of b. a keeps its 10.",
      "*p reads b, 7, and adds a, 10, then stores 17 back in b.",
    ],
  },
  {
    title: "Walking an array",
    lines: ["int xs[4] = {5, 8, 13, 21};", "int *p = xs;", "p = p + 2;", "*p = 0;", "p[1] = p[-1] + 1;"],
    variables: [
      { name: "xs", type: "int", length: 4 },
      { name: "p", type: "int *" },
    ],
    states: [
      ints("xs", [5, 8, 13, 21]),
      { ...ints("xs", [5, 8, 13, 21]), p: "xs[0]" },
      { ...ints("xs", [5, 8, 13, 21]), p: "xs[2]" },
      { ...ints("xs", [5, 8, 0, 21]), p: "xs[2]" },
      { ...ints("xs", [5, 8, 0, 9]), p: "xs[2]" },
    ],
    notes: [
      "The four ints sit side by side, four bytes each, sixteen bytes in all.",
      "An array's name used as a value is the address of its first element, so p points at xs[0].",
      "Adding 2 to an int pointer moves it two ints on, which is eight bytes, to xs[2].",
      "*p is xs[2], now 0.",
      "p[1] is *(p + 1), which is xs[3], and p[-1] is xs[1], 8, so xs[3] becomes 9.",
    ],
  },
  {
    title: "A string",
    lines: ['char s[6] = "hello";', "char *p = s + 1;", "*p = 'a';", "p = p + 3;", "*p = '\\0';"],
    variables: [
      { name: "s", type: "char", length: 6 },
      { name: "p", type: "char *" },
    ],
    states: [
      chars("s", "hello", 6),
      { ...chars("s", "hello", 6), p: "s[1]" },
      { ...chars("s", "hallo", 6), p: "s[1]" },
      { ...chars("s", "hallo", 6), p: "s[4]" },
      { ...chars("s", "hall", 6), p: "s[4]" },
    ],
    notes: [
      "A string is an array of chars, one byte each, ending in a zero byte. The sixth byte holds that zero.",
      "p points at s[1], the e. A char is one byte, so s + 1 is one byte on.",
      "The e becomes an a: the string now reads hallo.",
      "p moves three chars on, to the o in s[4].",
      "A zero byte in s[4] ends the string early: printed with %s, s now reads hall. The sixth byte still holds its zero, but nothing reads that far.",
    ],
  },
];

/** How many bytes one element of a type takes on 64-bit Linux. */
export const SIZES: Record<CType, number> = { int: 4, char: 1, "int *": 8, "char *": 8 };

export const BASE = 0x1000;

export type Cell = {
  /** The place, such as "a" or "xs[2]". */
  place: string;
  variable: Variable;
  address: number;
  size: number;
};

/** Where each place of a program lives: one after another from BASE, each aligned to its size, as a compiler lays them out. */
export function layout(program: PointerProgram): Cell[] {
  const cells: Cell[] = [];
  let at = BASE;
  for (const variable of program.variables) {
    const size = SIZES[variable.type];
    at = Math.ceil(at / size) * size;
    const count = variable.length ?? 1;
    for (let i = 0; i < count; i++) {
      cells.push({ place: variable.length ? `${variable.name}[${i}]` : variable.name, variable, address: at, size });
      at += size;
    }
  }
  return cells;
}

/** The address a pointer's value stands for. */
export function addressOf(program: PointerProgram, place: string): number {
  const cell = layout(program).find((c) => c.place === place);
  if (!cell) throw new Error(`${place} is not a place in ${program.title}`);
  return cell.address;
}

/** The places whose value a line changed, or that it declared. */
export function changedBy(program: PointerProgram, step: number): string[] {
  const now = program.states[step];
  const before = step > 0 ? program.states[step - 1] : {};
  return Object.keys(now).filter((k) => !(k in before) || before[k] !== now[k]);
}

/** A char's value as C writes it: 'h', or '\0' for the zero byte. */
export const charText = (v: number) => (v === 0 ? "'\\0'" : `'${String.fromCharCode(v)}'`);
