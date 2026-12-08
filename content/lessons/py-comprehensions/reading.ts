import "server-only";
import { GAP, gapOf, quick, retry, type Fill } from "@/content/make";
import { pyDiv, pyMod } from "@/content/shared";
import { listRepr, splitWords } from "@/lib/viz/python";
import type { Generator } from "@/engine/learn/items";

/**
 * Reading questions on split, join and comprehensions that running the code
 * cannot answer, as Arnav asked: each program has a gap, and the output says
 * what fills it.
 */
const WORDS = ["red", "green", "blue", "ink", "pen", "pad", "tea", "dal", "rice", "oak", "elm", "ash"];
const SEPARATORS = [" ", ", ", "", "-", "_", "+", " | ", ":"];

const numbers = (xs: number[]) => `[${xs.join(", ")}]`;

/** Comprehension bodies, as code and as what they make of each x. */
const MAPS: [string, (x: number) => number][] = [
  ["x * 2", (x) => x * 2],
  ["x + 1", (x) => x + 1],
  ["x ** 2", (x) => x ** 2],
  ["x // 2", (x) => pyDiv(x, 2)],
  ["x % 3", (x) => pyMod(x, 3)],
  ["x", (x) => x],
  ["-x", (x) => -x],
  ["x * 10", (x) => x * 10],
  ["x - 1", (x) => x - 1],
];

export const reading: Generator[] = [
  quick({
    id: "py.split-join.gap-join",
    concept: "py.split-join",
    slot: "sj-join",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const words = rng.shuffle(WORDS).slice(0, rng.int(2, 4));
        const fills = SEPARATORS.map((s) => ({ fill: JSON.stringify(s), prints: words.join(s) }));
        const [right, ...others] = rng.shuffle(fills);
        return gapOf(rng, `words = ${listRepr(words)}\nprint(${GAP}.join(words))\n`, right, others, {
          explanation: `join puts the string it is called on between each pair of words, never before the first or after the last: ${right.fill} gives ${right.prints || "the words run together"}.`,
          hints: ["What sits between the words in the output?", "join never adds anything at the ends."],
        });
      });
    },
  }),
  quick({
    id: "py.split-join.gap-split",
    concept: "py.split-join",
    slot: "sj-split",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const words = rng.shuffle(WORDS).slice(0, rng.int(3, 4));
        // Commas and spaces between the words, so that each way to split it gives a different list.
        let text = words[0];
        for (const w of words.slice(1)) text += rng.pick([", ", ",", ",  ", " ", "  "]) + w;
        const fills: Fill[] = [
          { fill: "split()", prints: listRepr(splitWords(text)) },
          ...[" ", ",", ", "].map((s) => ({ fill: `split(${JSON.stringify(s)})`, prints: listRepr(text.split(s)) })),
          { fill: 'split("  ")', prints: listRepr(text.split("  ")) },
        ];
        const [right, ...others] = rng.shuffle(fills);
        return gapOf(rng, `text = ${JSON.stringify(text)}\nprint(text.${GAP})\n`, right, others, {
          explanation: `split() with nothing in the brackets splits at every run of spaces and drops them; split with a string splits at exactly that string, each time it comes, and keeps everything else, spaces and empty strings included. Only \`${right.fill}\` gives ${right.prints}.`,
          hints: [
            "Does any item in the output keep a comma or a space?",
            "Is there an empty string in the output? Only splitting at an exact string makes one.",
          ],
        });
      });
    },
  }),
  quick({
    id: "py.comprehensions.gap-map",
    concept: "py.comprehensions",
    slot: "co-map",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const nums = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
        const fills = MAPS.map(([code, f]) => ({ fill: code, prints: numbers(nums.map(f)) }));
        const [right, ...others] = rng.shuffle(fills);
        // Leaving each number as it is makes a fair wrong option, but too easy a right one.
        if (right.fill === "x") return null;
        return gapOf(rng, `nums = ${numbers(nums)}\nprint([${GAP} for x in nums])\n`, right, others, {
          explanation: `The expression before for is worked out once for each x in nums, in order: \`${right.fill}\` turns ${numbers(nums)} into ${right.prints}.`,
          hints: [`Take the first number, ${nums[0]}: what did it become?`, "Check the rule on a second number too."],
        });
      });
    },
  }),
  quick({
    id: "py.comprehensions.gap-filter",
    concept: "py.comprehensions",
    slot: "co-filter",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const nums = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, 6);
        const k = rng.pick(nums);
        const conditions: [string, (x: number) => boolean][] = [
          [`x > ${k}`, (x) => x > k],
          [`x < ${k}`, (x) => x < k],
          [`x >= ${k}`, (x) => x >= k],
          [`x != ${k}`, (x) => x !== k],
          ["x % 2 == 0", (x) => x % 2 === 0],
          ["x % 2 == 1", (x) => x % 2 === 1],
          ["x % 3 == 0", (x) => x % 3 === 0],
        ];
        const fills = conditions.map(([code, keep]) => ({ fill: code, prints: numbers(nums.filter(keep)) }));
        const [right, ...others] = rng.shuffle(fills);
        // The right condition keeps some numbers and leaves out some, so the output shows what it does.
        const kept = nums.filter(conditions.find(([code]) => code === right.fill)![1]).length;
        if (kept < 2 || kept > nums.length - 2) return null;
        return gapOf(rng, `nums = ${numbers(nums)}\nprint([x for x in nums if ${GAP}])\n`, right, others, {
          explanation: `The condition after if keeps each x for which it is True, in the order of nums: \`${right.fill}\` keeps ${right.prints}.`,
          hints: ["Which numbers of nums were left out?", "Check the condition on one number kept and one left out."],
        });
      });
    },
  }),
];
