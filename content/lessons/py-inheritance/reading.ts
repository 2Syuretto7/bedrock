import "server-only";
import { GAP, gapOf, quick, retry, type Fill } from "@/content/make";
import type { Generator } from "@/engine/learn/items";

/**
 * Reading questions on inheritance that running the code cannot answer, as
 * Arnav asked: each program has a gap, and the output says what fills it.
 */
const FAMILIES = [
  ["Base", "Middle", "Top"],
  ["Shape", "Polygon", "Square"],
  ["Animal", "Bird", "Parrot"],
  ["Account", "Savings", "Junior"],
];
const METHODS = ["describe", "parts", "labels", "layers"];
const list = (xs: string[]) => `[${xs.map((x) => `'${x}'`).join(", ")}]`;

export const reading: Generator[] = [
  quick({
    id: "py.inheritance.gap-super",
    concept: "py.inheritance",
    slot: "ih-inherit",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const [a, b, c] = rng.pick(FAMILIES);
        const m = rng.pick(METHODS);
        const [wa, wb, wc] = [a, b, c].map((n) => n.toLowerCase());
        const fills: Fill[] = [
          { fill: `super().${m}()`, prints: list([wa, wb, wc]) },
          { fill: "[]", prints: list([wb, wc]) },
          { fill: `${a}().${m}()`, prints: list([wa, wb, wc]) },
          { fill: `self.${m}()`, prints: "RecursionError" },
          { fill: `[${`"${wa}"`}] * 2`, prints: list([wa, wa, wb, wc]) },
          { fill: `super().${m}() * 2`, prints: list([wa, wa, wb, wc]) },
          { fill: `[${`"${wc}"`}]`, prints: list([wc, wb, wc]) },
        ];
        const right = rng.pick([fills[0], fills[1], fills[4], fills[6]]);
        const program = [
          `class ${a}:`,
          `    def ${m}(self):`,
          `        return ["${wa}"]`,
          "",
          `class ${b}(${a}):`,
          `    def ${m}(self):`,
          `        return ${GAP} + ["${wb}"]`,
          "",
          `class ${c}(${b}):`,
          `    def ${m}(self):`,
          `        return super().${m}() + ["${wc}"]`,
          "",
          `print(${c}().${m}())`,
        ].join("\n");
        return gapOf(rng, program + "\n", right, fills, {
          explanation: `${c}'s ${m} adds "${wc}" to what ${b}'s gives, and ${b}'s adds "${wb}" to whatever fills the gap. super() there means ${a}'s ${m}; self.${m}() would call ${c}'s again, and again, until Python stops it. With \`${right.fill}\`, the list is ${right.prints}.`,
          hints: [
            `What comes before "${wb}" in the output?`,
            `Which class's ${m} does super() reach from inside ${b}?`,
          ],
        });
      });
    },
  }),
  quick({
    id: "py.protocols.gap-abc",
    concept: "py.protocols",
    slot: "pt-protocols",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const name = rng.pick(["Bag", "Shelf", "Deck", "Crate", "Queue"]);
        const order = rng.shuffle(["Sized", "Iterable", "Container"]);
        const has = (method: string) => (abc: string) =>
          (abc === "Sized" && method === "__len__") ||
          (abc === "Iterable" && method === "__iter__") ||
          (abc === "Container" && method === "__contains__");
        const prints = (method: string) => order.map((abc) => (has(method)(abc) ? "True" : "False")).join(" ");
        const fills: Fill[] = ["__len__", "__iter__", "__contains__", "size", "__bool__", "__next__"].map((m) => ({
          fill: m,
          prints: prints(m),
        }));
        const right = fills[rng.int(0, 2)];
        const program = [
          "from collections.abc import Container, Iterable, Sized",
          "",
          `class ${name}:`,
          `    def ${GAP}(self, *args):`,
          "        return None",
          "",
          `print(${order.map((abc) => `isinstance(${name}(), ${abc})`).join(", ")})`,
        ].join("\n");
        return gapOf(rng, program + "\n", right, fills, {
          explanation: `isinstance against Sized, Iterable or Container asks only whether the class has the one method each names, __len__, __iter__ or __contains__, whatever it does: a protocol is a set of methods, not a parent class. With \`${right.fill}\`, it prints ${right.prints}.`,
          hints: [
            "Which method does each of Sized, Iterable and Container look for?",
            "Does isinstance check what the method returns?",
          ],
        });
      });
    },
  }),
];
