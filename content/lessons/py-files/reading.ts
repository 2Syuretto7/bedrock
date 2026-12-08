import "server-only";
import { GAP, gapOf, quick, retry, type Fill } from "@/content/make";
import type { Generator } from "@/engine/learn/items";

/**
 * Reading questions on writing files that running the code cannot answer,
 * as Arnav asked: each program has a gap, and the output says what fills it.
 */
const ITEMS = ["tea", "rice", "dal", "oats", "figs", "jam", "milk", "bun", "pens", "pads"];
const FILES = ["log.txt", "list.txt", "notes.txt", "runs.txt", "a.txt"];

const quoted = (s: string) => JSON.stringify(s);

export const reading: Generator[] = [
  quick({
    id: "py.files-write.gap-mode",
    concept: "py.files-write",
    slot: "fw-modes",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const file = rng.pick(FILES);
        const [first, second] = rng.shuffle(ITEMS);
        const fills: Fill[] = [
          { fill: '"a"', prints: `${first}\n${second}` },
          { fill: '"w"', prints: second },
          { fill: '"r"', prints: "UnsupportedOperation" },
          { fill: '"x"', prints: "FileExistsError" },
        ];
        const right = fills[rng.int(0, 1)];
        const program = [
          `with open(${quoted(file)}, "w") as f:`,
          `    f.write(${quoted(first + "\n")})`,
          `with open(${quoted(file)}, ${GAP}) as f:`,
          `    f.write(${quoted(second + "\n")})`,
          `with open(${quoted(file)}) as f:`,
          "    print(f.read())",
        ].join("\n");
        return gapOf(rng, program + "\n", right, fills, {
          explanation:
            right.fill === '"a"'
              ? `"a" appends: it opens the file and writes after what is there, so ${first} stays and ${second} follows it. "w" would empty the file first, "r" only reads, and "x" refuses a file that exists.`
              : `"w" empties the file as it opens it, so only ${second} is left. "a" would keep ${first}, "r" only reads, and "x" refuses a file that exists.`,
          hints: ["Is the first line still in the file at the end?", "Which mode empties a file as it opens it?"],
        });
      });
    },
  }),
  quick({
    id: "py.files-write.gap-write",
    concept: "py.files-write",
    slot: "fw-write",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const file = rng.pick(FILES);
        const items = rng.shuffle(ITEMS).slice(0, rng.int(2, 4));
        const each = (after: string, before = "") => items.map((w) => before + w + after).join("");
        const fills: Fill[] = [
          { fill: 'w + "\\n"', prints: each("\n") },
          { fill: "w", prints: each("") },
          { fill: 'w + " "', prints: each(" ") },
          { fill: 'w + ","', prints: each(",") },
          { fill: 'w + "\\n\\n"', prints: each("\n\n") },
          { fill: '"- " + w + "\\n"', prints: each("\n", "- ") },
          { fill: "w * 2", prints: items.map((w) => w + w).join("") },
        ];
        const [right, ...others] = rng.shuffle(fills);
        const program = [
          `with open(${quoted(file)}, "w") as f:`,
          `    for w in [${items.map(quoted).join(", ")}]:`,
          `        f.write(${GAP})`,
          `with open(${quoted(file)}) as f:`,
          "    print(f.read())",
        ].join("\n");
        return gapOf(rng, program + "\n", right, others, {
          explanation: `write puts exactly the string it is given into the file, and nothing more: no space and no new line of its own. \`${right.fill}\` writes what the file holds here.`,
          hints: ["Does write add a new line by itself?", "What comes between the words in the file?"],
        });
      });
    },
  }),
];
