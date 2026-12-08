import "server-only";
import { GAP, gapNumber, gapOf, quick, retry, short } from "@/content/make";
import { WORDS } from "@/content/shared";
import type { Generator } from "@/engine/learn/items";

/**
 * Reading questions on f-strings that running the code cannot answer, as
 * Arnav asked: each program has a gap, and the output says what fills it.
 */
const NAMES = ["Asha", "Ravi", "Meera", "Kabir", "Zoya", "Dev"];

/** A float with five places and no ties, so rounding it to fewer places is never in doubt. */
function someFloat(rng: { int(lo: number, hi: number): number }) {
  const whole = rng.int(1, 99);
  const digits = [rng.int(1, 9), rng.int(1, 9), rng.int(1, 9), rng.int(1, 8), rng.int(1, 9)];
  return { text: `${whole}.${digits.join("")}`, value: Number(`${whole}.${digits.join("")}`) };
}

export const reading: Generator[] = [
  quick({
    id: "py.f-strings.gap-prefix",
    concept: "py.f-strings",
    slot: "tx-fstring",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const name = rng.pick(NAMES);
        const n = rng.int(2, 9);
        const thing = rng.pick(WORDS);
        const forms = [
          { fill: `f"{name} has {n} ${thing}s"`, prints: `${name} has ${n} ${thing}s` },
          { fill: `"{name} has {n} ${thing}s"`, prints: `{name} has {n} ${thing}s` },
          { fill: `f"name has n ${thing}s"`, prints: `name has n ${thing}s` },
          { fill: `f"{name} has {n + 1} ${thing}s"`, prints: `${name} has ${n + 1} ${thing}s` },
          { fill: `f"{name} has {n * 2} ${thing}s"`, prints: `${name} has ${n * 2} ${thing}s` },
          { fill: `f"{name}has{n}${thing}s"`, prints: `${name}has${n}${thing}s` },
        ];
        const [right, ...others] = rng.shuffle(forms);
        return gapOf(rng, `name = "${name}"\nn = ${n}\nprint(${GAP})\n`, right, others, {
          explanation: `Only an f in front makes the braces work out what is in them. \`${right.fill}\` prints ${right.prints}: everything outside the braces is printed as it is, spaces included.`,
          hints: [
            "Without the f, braces are printed as they are.",
            "Inside the braces, Python works the expression out; outside them, the text is printed as typed.",
          ],
        });
      });
    },
  }),
  quick({
    id: "py.f-strings.gap-places",
    concept: "py.f-strings",
    slot: "tx-fstring",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const x = someFloat(rng);
        const forms = [0, 1, 2, 3].map((p) => ({ fill: `.${p}f`, prints: x.value.toFixed(p) }));
        const [right, ...others] = rng.shuffle(forms);
        return gapOf(rng, `x = ${x.text}\nprint(f"{x:${GAP}}")\n`, right, others, {
          explanation: `\`:${right.fill}\` shows x rounded to ${right.fill[1]} decimal places: ${right.prints}.`,
          hints: ["The digit after the dot says how many decimal places to show.", "The last place shown is rounded."],
        });
      });
    },
  }),
  short({
    id: "py.f-strings.gap-width",
    concept: "py.f-strings",
    slot: "tx-fstring",
    seconds: 90,
    make(rng) {
      const x = someFloat(rng);
      const places = rng.int(1, 4);
      return gapNumber(
        "This program prints what is shown below. What whole number goes in the gap?",
        `x = ${x.text}\nprint(f"x is {x:.${GAP}f}")\n`,
        places,
        `x is ${x.value.toFixed(places)}`,
        {
          explanation: `The output shows ${places} decimal place${places === 1 ? "" : "s"}, and \`:.${places}f\` rounds x to that many.`,
          hints: ["Count the digits after the decimal point.", "The format .Nf shows N decimal places."],
        },
      );
    },
  }),
];
