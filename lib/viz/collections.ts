/**
 * Lists, dictionaries and tuples, worked out for the visuals of Lists, dictionaries and strings:
 * slicing a list, names that share one list, what a comprehension makes, a
 * dictionary counting words, and a table indexed twice.
 * tests/unit/viz.test.ts runs each one in real Python and checks it. Pure,
 * and safe to send to the browser.
 */
import { sliceIndexes, strRepr } from "./python";

export type Item = string | number;

/** A value as Python shows it inside a list: text in quotes. */
export const itemRepr = (v: Item) => (typeof v === "string" ? strRepr(v) : String(v));

/** A list as Python prints it. */
export const listText = (xs: readonly Item[]) => `[${xs.map(itemRepr).join(", ")}]`;

// ---------------------------------------------------------------------------
// Slicing a list

export const SLICE_LISTS = {
  letters: ["a", "b", "c", "d", "e", "f"],
  marks: [72, 85, 64, 90, 58],
  days: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
} as const;

export type SliceListName = keyof typeof SLICE_LISTS;

/** The slice as it is written: letters[1:4], letters[::2], letters[-3:]. */
export function sliceCall(name: string, start: number | null, stop: number | null, step: number): string {
  const s = start === null ? "" : String(start);
  const e = stop === null ? "" : String(stop);
  return step === 1 ? `${name}[${s}:${e}]` : `${name}[${s}:${e}:${step}]`;
}

/** The positions a slice takes, in order, and the list it makes. */
export function sliceList(xs: readonly Item[], start: number | null, stop: number | null, step: number) {
  const taken = sliceIndexes(xs.length, start, stop, step);
  return { taken, result: taken.map((i) => xs[i]) };
}

// ---------------------------------------------------------------------------
// Names that share a list

/** A name and the list it stands for, by the list's number in `lists`. */
export type Binding = { name: string; list: number };

export type ShareStep = {
  /** The line just run, counted from 0. */
  line: number;
  /** Where the program is: at the top level, or inside a call. */
  where: "program" | "call";
  names: Binding[];
  /** Every list there is at this step, in the order they were made. */
  lists: number[][];
  printed: string;
};

export type ShareProgram = { lines: string[]; steps: ShareStep[]; note: string };

export const SHARING: Record<"alias" | "copy" | "rebind" | "call", ShareProgram> = {
  alias: {
    lines: ["a = [1, 2, 3]", "b = a", "b.append(4)", "print(a)"],
    steps: [
      { line: 0, where: "program", names: [{ name: "a", list: 0 }], lists: [[1, 2, 3]], printed: "" },
      {
        line: 1,
        where: "program",
        names: [
          { name: "a", list: 0 },
          { name: "b", list: 0 },
        ],
        lists: [[1, 2, 3]],
        printed: "",
      },
      {
        line: 2,
        where: "program",
        names: [
          { name: "a", list: 0 },
          { name: "b", list: 0 },
        ],
        lists: [[1, 2, 3, 4]],
        printed: "",
      },
      {
        line: 3,
        where: "program",
        names: [
          { name: "a", list: 0 },
          { name: "b", list: 0 },
        ],
        lists: [[1, 2, 3, 4]],
        printed: "[1, 2, 3, 4]\n",
      },
    ],
    note: "b = a makes no new list: b is a second name for the one list, so appending through b changes what a shows too.",
  },
  copy: {
    lines: ["a = [1, 2, 3]", "b = a.copy()", "b.append(4)", "print(a)"],
    steps: [
      { line: 0, where: "program", names: [{ name: "a", list: 0 }], lists: [[1, 2, 3]], printed: "" },
      {
        line: 1,
        where: "program",
        names: [
          { name: "a", list: 0 },
          { name: "b", list: 1 },
        ],
        lists: [
          [1, 2, 3],
          [1, 2, 3],
        ],
        printed: "",
      },
      {
        line: 2,
        where: "program",
        names: [
          { name: "a", list: 0 },
          { name: "b", list: 1 },
        ],
        lists: [
          [1, 2, 3],
          [1, 2, 3, 4],
        ],
        printed: "",
      },
      {
        line: 3,
        where: "program",
        names: [
          { name: "a", list: 0 },
          { name: "b", list: 1 },
        ],
        lists: [
          [1, 2, 3],
          [1, 2, 3, 4],
        ],
        printed: "[1, 2, 3]\n",
      },
    ],
    note: "copy makes a second list with the same items, so the two names stand for different lists, and changing one leaves the other alone.",
  },
  rebind: {
    lines: ["a = [1, 2, 3]", "b = a", "b = b + [4]", "print(a)"],
    steps: [
      { line: 0, where: "program", names: [{ name: "a", list: 0 }], lists: [[1, 2, 3]], printed: "" },
      {
        line: 1,
        where: "program",
        names: [
          { name: "a", list: 0 },
          { name: "b", list: 0 },
        ],
        lists: [[1, 2, 3]],
        printed: "",
      },
      {
        line: 2,
        where: "program",
        names: [
          { name: "a", list: 0 },
          { name: "b", list: 1 },
        ],
        lists: [
          [1, 2, 3],
          [1, 2, 3, 4],
        ],
        printed: "",
      },
      {
        line: 3,
        where: "program",
        names: [
          { name: "a", list: 0 },
          { name: "b", list: 1 },
        ],
        lists: [
          [1, 2, 3],
          [1, 2, 3, 4],
        ],
        printed: "[1, 2, 3]\n",
      },
    ],
    note: "b + [4] makes a new list, and the assignment points b at it. The list a stands for is never changed.",
  },
  call: {
    lines: ["def add_zero(xs):", "    xs.append(0)", "", "a = [1, 2, 3]", "add_zero(a)", "print(a)"],
    steps: [
      { line: 0, where: "program", names: [], lists: [], printed: "" },
      { line: 3, where: "program", names: [{ name: "a", list: 0 }], lists: [[1, 2, 3]], printed: "" },
      {
        line: 1,
        where: "call",
        names: [
          { name: "a", list: 0 },
          { name: "xs", list: 0 },
        ],
        lists: [[1, 2, 3, 0]],
        printed: "",
      },
      { line: 4, where: "program", names: [{ name: "a", list: 0 }], lists: [[1, 2, 3, 0]], printed: "" },
      { line: 5, where: "program", names: [{ name: "a", list: 0 }], lists: [[1, 2, 3, 0]], printed: "[1, 2, 3, 0]\n" },
    ],
    note: "The parameter xs is given the list a stands for, not a copy of it, so the call changes the caller's list.",
  },
};

export type ShareName = keyof typeof SHARING;

// ---------------------------------------------------------------------------
// Comprehensions

export const SOURCES = {
  numbers: { name: "nums", variable: "x", items: [3, 8, 5, 12, 7, 10] },
  words: { name: "words", variable: "w", items: ["tea", "coffee", "milk", "juice"] },
} as const;

export type SourceName = keyof typeof SOURCES;

type Fn = (v: Item) => Item;
type Test = (v: Item) => boolean;

const num = (v: Item) => v as number;
const text = (v: Item) => v as string;

export const MAPS: Record<SourceName, Record<string, Fn>> = {
  numbers: {
    x: (v) => v,
    "x * x": (v) => num(v) * num(v),
    "x + 1": (v) => num(v) + 1,
    "x // 2": (v) => Math.floor(num(v) / 2),
    "str(x)": (v) => String(v),
  },
  words: {
    w: (v) => v,
    "w.upper()": (v) => text(v).toUpperCase(),
    "len(w)": (v) => text(v).length,
    "w[0]": (v) => text(v)[0],
    'w + "s"': (v) => `${text(v)}s`,
  },
};

export const FILTERS: Record<SourceName, Record<string, Test>> = {
  numbers: {
    "": () => true,
    "x % 2 == 0": (v) => num(v) % 2 === 0,
    "x > 6": (v) => num(v) > 6,
    "x != 5": (v) => num(v) !== 5,
  },
  words: {
    "": () => true,
    "len(w) > 3": (v) => text(v).length > 3,
    '"e" in w': (v) => text(v).includes("e"),
    'w != "milk"': (v) => v !== "milk",
  },
};

/** The comprehension as written: [x * x for x in nums if x > 6]. */
export function comprehensionText(source: SourceName, map: string, filter: string): string {
  const { name, variable } = SOURCES[source];
  return `[${map} for ${variable} in ${name}${filter ? ` if ${filter}` : ""}]`;
}

/** Each item of the source, whether the filter keeps it, and what it becomes; then the new list. */
export function comprehend(source: SourceName, map: string, filter: string) {
  const fn = MAPS[source][map];
  const test = FILTERS[source][filter];
  const rows = SOURCES[source].items.map((item) => {
    const kept = test(item);
    return { item, kept, value: kept ? fn(item) : null };
  });
  return { rows, result: rows.filter((r) => r.kept).map((r) => r.value as Item) };
}

// ---------------------------------------------------------------------------
// Counting with a dictionary

export const SENTENCES = {
  rain: "the rain in the hills and the rain in the plains",
  tea: "tea and toast and tea and more tea",
  code: "test the code then test it again",
} as const;

export type SentenceName = keyof typeof SENTENCES;

/** A dictionary of counts as Python prints it, in the order its keys were added. */
export const countsText = (counts: [string, number][]) =>
  `{${counts.map(([k, v]) => `${strRepr(k)}: ${v}`).join(", ")}}`;

/** The dictionary after each word of the sentence is counted, and whether that word was new. */
export function countSteps(sentence: string) {
  const counts: [string, number][] = [];
  return sentence.split(" ").map((word) => {
    const at = counts.findIndex(([k]) => k === word);
    if (at === -1) counts.push([word, 1]);
    else counts[at] = [word, counts[at][1] + 1];
    return { word, added: at === -1, counts: counts.map(([k, v]) => [k, v] as [string, number]) };
  });
}

// ---------------------------------------------------------------------------
// A table, indexed twice

export const GRID: readonly (readonly number[])[] = [
  [3, 8, 1, 6],
  [7, 2, 9, 4],
  [5, 0, 6, 2],
];

/** grid[r], grid[r][c], the column [row[c] for row in grid], and sum(grid[r]). */
export function gridRead(r: number, c: number) {
  const rows = GRID.length;
  const cols = GRID[0].length;
  const ri = r < 0 ? r + rows : r;
  const ci = c < 0 ? c + cols : c;
  const row = GRID[ri];
  return {
    ri,
    ci,
    row: [...row],
    cell: row[ci],
    column: GRID.map((x) => x[ci]),
    rowSum: row.reduce((a, b) => a + b, 0),
  };
}
