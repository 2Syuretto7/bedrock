/**
 * The versioning visual of Software design and code review: version 1.4.0
 * of a library's tokenize, three callers written against it, and six
 * changes a maintainer might make. For each change the visual shows what
 * each caller now prints, or the error it stops with, and the version the
 * change calls for. Every result is checked against real Python in
 * tests/unit/viz-design.test.ts.
 */

export const CHANGES = [
  "add a keyword-only limit",
  "make lower keyword-only",
  "rename lower to casefold",
  "change lower's default to False",
  "split on any run of spaces",
  "return a tuple",
] as const;
export type Change = (typeof CHANGES)[number];

const BODY = ["    if lower:", "        text = text.lower()", '    return text.split(" ")'];

/** The library as it is at 1.4.0. */
export const ORIGINAL = ["def tokenize(text, lower=True):", ...BODY];

/** The library after the change, and the line the change touched, counted from 0. */
export function changedLibrary(change: Change): { lines: string[]; touched: number } {
  switch (change) {
    case "add a keyword-only limit":
      return {
        lines: [
          "def tokenize(text, lower=True, *, limit=None):",
          ...BODY.slice(0, 2),
          '    tokens = text.split(" ")',
          "    return tokens if limit is None else tokens[:limit]",
        ],
        touched: 0,
      };
    case "make lower keyword-only":
      return { lines: ["def tokenize(text, *, lower=True):", ...BODY], touched: 0 };
    case "rename lower to casefold":
      return {
        lines: ["def tokenize(text, casefold=True):", "    if casefold:", ...BODY.slice(1)],
        touched: 0,
      };
    case "change lower's default to False":
      return { lines: ["def tokenize(text, lower=False):", ...BODY], touched: 0 };
    case "split on any run of spaces":
      return { lines: [ORIGINAL[0], ...BODY.slice(0, 2), "    return text.split()"], touched: 3 };
    case "return a tuple":
      return { lines: [ORIGINAL[0], ...BODY.slice(0, 2), '    return tuple(text.split(" "))'], touched: 3 };
  }
}

/** The three callers, each written against 1.4.0. */
export const CALLERS = [
  'print(tokenize("Hello World"))',
  'print(tokenize("Hello World", False))',
  'print(tokenize(text="Hello  World", lower=False))',
];

const BEFORE = ["['hello', 'world']", "['Hello', 'World']", "['Hello', '', 'World']"];

/** What each caller prints, or the last line of the error it stops with, after the change. */
export function callerResults(change: Change | null): string[] {
  switch (change) {
    case null:
    case "add a keyword-only limit":
      return BEFORE;
    case "make lower keyword-only":
      return [BEFORE[0], "TypeError: tokenize() takes 1 positional argument but 2 were given", BEFORE[2]];
    case "rename lower to casefold":
      return [BEFORE[0], BEFORE[1], "TypeError: tokenize() got an unexpected keyword argument 'lower'"];
    case "change lower's default to False":
      return ["['Hello', 'World']", BEFORE[1], BEFORE[2]];
    case "split on any run of spaces":
      return [BEFORE[0], BEFORE[1], "['Hello', 'World']"];
    case "return a tuple":
      return ["('hello', 'world')", "('Hello', 'World')", "('Hello', '', 'World')"];
  }
}

/** How each caller fares: unchanged, a different result, or broken. */
export function fates(change: Change): ("same" | "different" | "breaks")[] {
  return callerResults(change).map((r, i) =>
    r.startsWith("TypeError") ? "breaks" : r === BEFORE[i] ? "same" : "different",
  );
}

/** The version the change calls for, and why. */
export const NEXT_VERSION: Record<Change, { version: string; why: string }> = {
  "add a keyword-only limit": {
    version: "1.5.0, a minor release",
    why: "Something new, and every existing call works as before.",
  },
  "make lower keyword-only": {
    version: "2.0.0, a major release",
    why: "A call that passed lower by position now fails.",
  },
  "rename lower to casefold": {
    version: "2.0.0, a major release",
    why: "A call that named lower now fails. Keeping lower as a deprecated alias for a while would make this a minor release.",
  },
  "change lower's default to False": {
    version: "2.0.0, a major release",
    why: "Nothing fails, but a call that relied on the default gets a different answer, silently: the worst kind of break.",
  },
  "split on any run of spaces": {
    version: "1.4.1, a patch",
    why: "A bug fix, so a patch. Yet a caller that passed two spaces sees a different answer: with enough callers, some code depends on every behaviour, bugs included.",
  },
  "return a tuple": {
    version: "2.0.0, a major release",
    why: "Every call runs, but every answer is a different type: code that appends to the result, or compares it with a list, breaks.",
  },
};
