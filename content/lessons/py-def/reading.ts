import "server-only";
import { GAP, gapNumber, gapOf, quick, retry, short } from "@/content/make";
import type { Generator } from "@/engine/learn/items";

/**
 * Reading questions on defining and calling functions that running the
 * code cannot answer, as Arnav asked: each program has a gap, and the
 * output says what fills it.
 */
const NAMES = ["greet", "line", "cheer", "beep", "tick", "banner"];
const SAYS = ["hello", "--", "hooray", "beep", "tick", "== ok =="];

export const reading: Generator[] = [
  quick({
    id: "py.def.gap-call",
    concept: "py.def",
    slot: "df-order",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const k = rng.int(0, NAMES.length - 1);
        const [name, says] = [NAMES[k], SAYS[k]];
        const [first, last] = rng.pick([
          ["start", "end"],
          ["A", "B"],
          ["one", "two"],
        ]);
        const forms = [
          { fill: `${name}()`, prints: [first, says, last] },
          { fill: name, prints: [first, last] },
          { fill: `print("${name}")`, prints: [first, name, last] },
          { fill: `print(${name}())`, prints: [first, says, "None", last] },
          { fill: `${name}(); ${name}()`, prints: [first, says, says, last] },
        ].map((f) => ({ fill: f.fill, prints: f.prints.join("\n") }));
        const [right, ...others] = rng.shuffle(forms);
        return gapOf(
          rng,
          `def ${name}():\n    print("${says}")\n\nprint("${first}")\n${GAP}\nprint("${last}")\n`,
          right,
          others,
          {
            explanation: `The body of ${name} runs only when it is called, with brackets: \`${name}()\`. A bare \`${name}\` names the function and does nothing, and a function with no return gives back None, which print shows.`,
            hints: [
              "Does the line call the function, or only name it?",
              "What does a call to a function with no return give back?",
            ],
          },
        );
      });
    },
  }),
  short({
    id: "py.def.gap-calls",
    concept: "py.def",
    slot: "df-order",
    seconds: 90,
    make(rng) {
      const k = rng.int(0, NAMES.length - 1);
      const [name, says] = [NAMES[k], SAYS[k]];
      const n = rng.int(2, 6);
      const extra = rng.int(0, 1);
      const lines = [`def ${name}():`, `    print("${says}")`, "", `for k in range(${GAP}):`, `    ${name}()`];
      if (extra) lines.push(`${name}()`);
      lines.push('print("done")');
      return gapNumber(
        "This program prints what is shown below. What whole number goes in the gap?",
        lines.join("\n") + "\n",
        n,
        [...Array(n + extra).fill(says), "done"].join("\n"),
        {
          explanation: `Each call prints ${says} once. The output shows it ${n + extra} times${extra ? ", and one of those is the call after the loop" : ""}, so the loop calls ${name} ${n} times: range(${n}).`,
          hints: [
            "Each call of the function prints one line.",
            extra ? "One call is not in the loop." : "range(n) makes n passes.",
          ],
        },
      );
    },
  }),
];
