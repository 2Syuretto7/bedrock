import "server-only";
import { GAP, gapOf, quick, retry, type Fill } from "@/content/make";
import type { Generator } from "@/engine/learn/items";

/**
 * Reading questions on exceptions of your own that running the code cannot
 * answer, as Arnav asked: each program has a gap, and the output says what
 * fills it.
 */
const FAMILIES = [
  { base: "AppError", one: "NotFound", two: "Denied" },
  { base: "ShopError", one: "OutOfStock", two: "BadPrice" },
  { base: "StoreError", one: "Missing", two: "Locked" },
];
const NAMES = ["tea", "rice", "dal", "salt", "milk", "jam"];

export const reading: Generator[] = [
  quick({
    id: "py.custom-exceptions.gap-except",
    concept: "py.custom-exceptions",
    slot: "ce-errors",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const f = rng.pick(FAMILIES);
        const [x, y] = rng.shuffle(NAMES).slice(0, 2);
        const order = rng.shuffle([x, y]);
        // x raises the first kind, y the second; the clause in the gap is tried first, then the base class.
        const raised = (name: string) => (name === x ? f.one : f.two);
        const catches: Record<string, (kind: string) => boolean> = {
          [f.one]: (kind) => kind === f.one,
          [f.two]: (kind) => kind === f.two,
          [f.base]: () => true,
          Exception: () => true,
          [`(${f.one}, ${f.two})`]: () => true,
          KeyError: () => false,
          ValueError: () => false,
        };
        const prints = (clause: string) =>
          order.map((name) => (catches[clause](raised(name)) ? `first ${name}` : `second ${name}`)).join("\n");
        const fills: Fill[] = Object.keys(catches).map((clause) => ({ fill: clause, prints: prints(clause) }));
        const right = rng.pick([fills[0], fills[1], fills[2], fills[5]]);
        const program = [
          `class ${f.base}(Exception):`,
          "    pass",
          "",
          `class ${f.one}(${f.base}):`,
          "    pass",
          "",
          `class ${f.two}(${f.base}):`,
          "    pass",
          "",
          "def fetch(name):",
          `    if name == "${x}":`,
          `        raise ${f.one}(name)`,
          `    raise ${f.two}(name)`,
          "",
          `for name in ${`["${order[0]}", "${order[1]}"]`}:`,
          "    try:",
          "        fetch(name)",
          `    except ${GAP}:`,
          '        print("first", name)',
          `    except ${f.base}:`,
          '        print("second", name)',
        ].join("\n");
        return gapOf(rng, program + "\n", right, fills, {
          explanation: `Python tries the except clauses in order, and a clause catches the class it names and every subclass of it. ${x} raises ${f.one} and ${y} raises ${f.two}, both kinds of ${f.base}. With \`${right.fill}\` first, the output is as shown.`,
          hints: ["Which error does each name raise?", "Which of the two clauses catches each one first?"],
        });
      });
    },
  }),
];
