import "server-only";
import { GAP, gapOf, quick, retry, type Fill } from "@/content/make";
import type { Generator } from "@/engine/learn/items";

/**
 * Reading questions on JSON that running the code cannot answer, as Arnav
 * asked: each program has a gap, and the output says what fills it.
 */
const KEYS = ["ok", "done", "seed", "step", "size", "name", "lr", "note"];

export const reading: Generator[] = [
  quick({
    id: "py.json.gap-back",
    concept: "py.json",
    slot: "js-changes",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const [a, b] = [rng.int(2, 9), rng.int(10, 60)];
        const key = rng.pick(KEYS);
        // Each value, and how it prints after a trip through JSON, with whether it came back equal.
        const fills: Fill[] = [
          { fill: `[${a}, ${b}]`, prints: `[${a}, ${b}] True` },
          { fill: `(${a}, ${b})`, prints: `[${a}, ${b}] False` },
          { fill: `{"${a}": ${b}}`, prints: `{'${a}': ${b}} True` },
          { fill: `{${a}: ${b}}`, prints: `{'${a}': ${b}} False` },
          { fill: `[(${a}, ${b})]`, prints: `[[${a}, ${b}]] False` },
          { fill: `{"${key}": (${a}, ${b})}`, prints: `{'${key}': [${a}, ${b}]} False` },
          { fill: `{"${key}": [${a}, ${b}]}`, prints: `{'${key}': [${a}, ${b}]} True` },
        ];
        const [right, ...others] = rng.shuffle(fills);
        const program = [
          "import json",
          "",
          `data = ${GAP}`,
          "back = json.loads(json.dumps(data))",
          "print(back, back == data)",
        ];
        return gapOf(rng, program.join("\n") + "\n", right, others, {
          explanation: `JSON has lists but no tuples, and its keys are always strings, so a tuple comes back as a list and a whole-number key comes back as a string; anything else comes back as it went. \`${right.fill}\` prints ${right.prints}.`,
          hints: [
            "Which Python types does JSON have no word for?",
            "A value that changed on the way is no longer equal to the one sent.",
          ],
        });
      });
    },
  }),
  quick({
    id: "py.json.gap-dumps",
    concept: "py.json",
    slot: "js-dumps",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const [k1, k2] = rng.shuffle(KEYS);
        const flag = rng.int(0, 1) === 1;
        const [py, js] = flag ? ["True", "true"] : ["False", "false"];
        const n = rng.int(2, 60);
        const fills: Fill[] = [
          { fill: `{"${k1}": ${py}, "${k2}": None}`, prints: `{"${k1}": ${js}, "${k2}": null}` },
          { fill: `{"${k1}": "${js}", "${k2}": "null"}`, prints: `{"${k1}": "${js}", "${k2}": "null"}` },
          { fill: `{"${k1}": ${py}, "${k2}": ${n}}`, prints: `{"${k1}": ${js}, "${k2}": ${n}}` },
          { fill: `[${py}, None]`, prints: `[${js}, null]` },
          { fill: `{"${k1}": ${js}, "${k2}": null}`, prints: "NameError" },
          { fill: `"${k1}: ${py}"`, prints: `"${k1}: ${py}"` },
          { fill: `{"${k1}": ${py}, "${k2}": "${n}"}`, prints: `{"${k1}": ${js}, "${k2}": "${n}"}` },
        ];
        const right = fills[rng.pick([0, 1, 2, 3, 5, 6])];
        return gapOf(rng, `import json\n\nprint(json.dumps(${GAP}))\n`, right, fills, {
          explanation: `json.dumps writes True and False as true and false, None as null, strings in double quotes and numbers as they are. \`${right.fill}\` is written ${right.prints}.`,
          hints: [
            "Is each value in the output in quotes, or bare?",
            "true and null are JSON's words for Python's True and None.",
          ],
        });
      });
    },
  }),
];
