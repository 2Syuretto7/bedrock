import "server-only";
import { GAP, gapOf, quick, retry, type Fill } from "@/content/make";
import type { Generator } from "@/engine/learn/items";

/**
 * Reading questions on dictionaries that running the code cannot answer, as
 * Arnav asked: each program has a gap, and the output says what fills it.
 */
const KEYS = ["tea", "rice", "figs", "dal", "jam", "oats", "milk", "bun"];

const dictText = (pairs: [string, number | string][]) =>
  `{${pairs.map(([k, v]) => `${typeof k === "string" && !/^\d+$/.test(k) ? `'${k}'` : k}: ${v}`).join(", ")}}`;
const source = (pairs: [string, number][]) => `{${pairs.map(([k, v]) => `"${k}": ${v}`).join(", ")}}`;

export const reading: Generator[] = [
  quick({
    id: "py.dicts.gap-key",
    concept: "py.dicts",
    slot: "dc-get",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const keys = rng.shuffle(KEYS).slice(0, 4);
        const pairs: [string, number][] = keys.slice(0, 3).map((k) => [k, rng.int(10, 60)]);
        const missing = keys[3];
        const withGet = rng.int(0, 1) === 1;
        const fills: Fill[] = [
          ...pairs.map(([k, v]) => ({ fill: `"${k}"`, prints: String(v) })),
          { fill: `"${missing}"`, prints: withGet ? "0" : "KeyError" },
          { fill: pairs[0][0], prints: "NameError" },
          { fill: String(pairs[1][1]), prints: withGet ? "0" : "KeyError" },
        ];
        // The right key is one the dictionary holds, or, with get, perhaps one it does not.
        const right = withGet && rng.int(0, 2) === 0 ? fills[3] : fills[rng.int(0, 2)];
        const call = withGet ? `d.get(${GAP}, 0)` : `d[${GAP}]`;
        return gapOf(rng, `d = ${source(pairs)}\nprint(${call})\n`, right, fills, {
          explanation:
            right.prints === "0"
              ? `${right.fill} is not a key of d, so get gives back its default, 0. A key in the dictionary gives its value instead.`
              : `${withGet ? `d.get(${right.fill}, 0)` : `d[${right.fill}]`} gives the value stored under the key ${right.fill}: ${right.prints}. A key is looked up by its value, a string in quotes here${withGet ? "" : ", and a key that is not there raises KeyError"}.`,
          hints: [
            `Which key is stored with the value ${right.prints}?`,
            withGet
              ? "What does get give back for a key that is not there?"
              : "A key without quotes is a variable's name.",
          ],
        });
      });
    },
  }),
  quick({
    id: "py.dicts.gap-assign",
    concept: "py.dicts",
    slot: "dc-lookup",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const keys = rng.shuffle(KEYS).slice(0, 3);
        const pairs: [string, number][] = keys.slice(0, 2).map((k) => [k, rng.int(10, 60)]);
        const v = rng.int(1, 9);
        const set = (key: string) =>
          pairs.some(([k]) => k === key)
            ? dictText(pairs.map(([k, x]) => [k, k === key ? v : x]))
            : dictText([...pairs, [key, v]]);
        const fills: Fill[] = [
          ...pairs.map(([k]) => ({ fill: `"${k}"`, prints: set(k) })),
          { fill: `"${keys[2]}"`, prints: set(keys[2]) },
          { fill: pairs[0][0], prints: "NameError" },
          { fill: String(pairs[0][1]), prints: set(String(pairs[0][1])) },
        ];
        const right = fills[rng.int(0, 2)];
        return gapOf(rng, `d = ${source(pairs)}\nd[${GAP}] = ${v}\nprint(d)\n`, right, fills, {
          explanation: `Setting d[key] changes the value of a key that is there and adds a key that is not, at the end. Only ${right.fill} gives ${right.prints}.`,
          hints: ["Is the key already in the dictionary?", "A new key goes at the end; an old one keeps its place."],
        });
      });
    },
  }),
];
