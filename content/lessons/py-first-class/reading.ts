import "server-only";
import { GAP, gapOf, quick, retry, type Fill } from "@/content/make";
import { listRepr } from "@/lib/viz/python";
import type { Generator } from "@/engine/learn/items";

/**
 * Reading questions on functions as values that running the code cannot
 * answer, as Arnav asked: each program has a gap, and the output says what
 * fills it.
 */
const WORDS = ["kiwi", "fig", "plum", "pea", "mango", "lime", "date", "guava", "apple", "jam"];

/** One-argument functions, as defined in the program and as what they give. */
const FUNCTIONS: [string, string, (n: number) => number][] = [
  ["double", "n * 2", (n) => n * 2],
  ["triple", "n * 3", (n) => n * 3],
  ["inc", "n + 1", (n) => n + 1],
  ["square", "n * n", (n) => n * n],
  ["dec", "n - 1", (n) => n - 1],
];

/** A stable sort by key, as sorted is. */
const sortedBy = <T, K extends number | string>(xs: T[], key: (x: T) => K) =>
  [...xs].sort((a, b) => {
    const [ka, kb] = [key(a), key(b)];
    return ka < kb ? -1 : ka > kb ? 1 : 0;
  });

/** Compares two keys as Python does: numbers, strings, or a pair of a number and a string, item by item. */
function compareKeys(a: number | string | [number, string], b: number | string | [number, string]): number {
  if (Array.isArray(a) && Array.isArray(b)) return a[0] !== b[0] ? a[0] - b[0] : a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0;
  return a < b ? -1 : a > b ? 1 : 0;
}

export const reading: Generator[] = [
  quick({
    id: "py.first-class.gap-key",
    concept: "py.key-functions",
    version: "2",
    slot: "fc-key",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const words = rng.shuffle(WORDS).slice(0, 4);
        const fills: Fill[] = [
          { fill: "len", prints: listRepr(sortedBy(words, (w) => w.length)) },
          { fill: "None", prints: listRepr(sortedBy(words, (w) => w)) },
          { fill: "lambda w: -len(w)", prints: listRepr(sortedBy(words, (w) => -w.length)) },
          { fill: "lambda w: w[-1]", prints: listRepr(sortedBy(words, (w) => w.at(-1)!)) },
          { fill: "lambda w: w[1]", prints: listRepr(sortedBy(words, (w) => w[1])) },
          { fill: "len(w)", prints: "NameError" },
          { fill: "len()", prints: "TypeError" },
        ];
        const right = fills[rng.int(0, 4)];
        return gapOf(rng, `words = ${listRepr(words)}\nprint(sorted(words, key=${GAP}))\n`, right, fills, {
          explanation: `key takes a function, which sorted calls on each word to get what to compare; the words keep their order where those are equal. With \`${right.fill}\`, the words come out as ${right.prints}.`,
          hints: [
            "What do the words in the output have in order: their lengths, their letters, or something else?",
            "key is given a function, not a call of one.",
          ],
        });
      });
    },
  }),
  quick({
    id: "py.first-class.gap-value",
    concept: "py.first-class",
    slot: "fc-values",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const [[f, fBody, fOf], [g, gBody, gOf]] = rng.shuffle(FUNCTIONS);
        const n = rng.int(2, 9);
        const fills: Fill[] = [
          { fill: f, prints: String(fOf(n)) },
          { fill: g, prints: String(gOf(n)) },
          { fill: `lambda n: ${f}(${g}(n))`, prints: String(fOf(gOf(n))) },
          { fill: `lambda n: ${g}(${f}(n))`, prints: String(gOf(fOf(n))) },
          { fill: `${f}(${n})`, prints: "TypeError" },
          { fill: `${g}(${f})`, prints: "TypeError" },
        ];
        const right = fills[rng.int(0, 3)];
        const program = [
          `def ${f}(n):`,
          `    return ${fBody}`,
          "",
          `def ${g}(n):`,
          `    return ${gBody}`,
          "",
          `h = ${GAP}`,
          `print(h(${n}))`,
        ].join("\n");
        return gapOf(rng, program + "\n", right, fills, {
          explanation: `A function is a value, so h can name one without calling it, and h(${n}) then calls it; a lambda makes a new function on the spot. ${f}(${n}) is a number, which cannot be called. \`${right.fill}\` makes h(${n}) give ${right.prints}.`,
          hints: [
            "Is the gap given a function, or the result of calling one?",
            "In a lambda that calls one function on another's result, which runs first?",
          ],
        });
      });
    },
  }),
  quick({
    id: "py.first-class.gap-max",
    concept: "py.key-functions",
    slot: "fc-key",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const names = rng.shuffle(["asha", "ravi", "mira", "dev", "zoya", "kiran", "om"]).slice(0, 4);
        const marks = new Map(names.map((n) => [n, rng.pick([55, 60, 72, 85, 85, 90])]));
        /** max with a key, as Python's: the first item whose key is largest. */
        const maxBy = (key: (n: string) => number | string | [number, string]) =>
          names.reduce((best, n) => (compareKeys(key(n), key(best)) > 0 ? n : best));
        const fills: Fill[] = [
          { fill: "marks.get", prints: maxBy((n) => marks.get(n)!) },
          { fill: "len", prints: maxBy((n) => n.length) },
          { fill: "None", prints: maxBy((n) => n) },
          { fill: "lambda n: -marks[n]", prints: maxBy((n) => -marks.get(n)!) },
          { fill: "lambda n: n[-1]", prints: maxBy((n) => n.at(-1)!) },
          { fill: "lambda n: (marks[n], n)", prints: maxBy((n) => [marks.get(n)!, n]) },
          { fill: "marks", prints: "TypeError" },
        ];
        const right = fills[rng.int(0, 5)];
        const program = `marks = {${names.map((n) => `"${n}": ${marks.get(n)}`).join(", ")}}\nprint(max(marks, key=${GAP}))\n`;
        return gapOf(rng, program, right, fills, {
          explanation: `max goes through the dictionary's keys, the names, and compares what the key function gives for each; on a tie it keeps the first it met. With \`${right.fill}\`, that is ${right.prints}.`,
          hints: [
            "What does max go through when it is given a dictionary?",
            "What would each name be compared by, and who comes first on a tie?",
          ],
        });
      });
    },
  }),
];
