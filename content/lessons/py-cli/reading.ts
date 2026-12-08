import "server-only";
import { quick, retry, whichCommand } from "@/content/make";
import { listRepr } from "@/lib/viz/python";
import type { Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/**
 * Reading questions on sys.argv that running the code cannot answer, as
 * Arnav asked: the program and what it printed are shown, and the learner
 * picks the command line that ran it.
 */
const FILES = ["show.py", "run.py", "args.py", "words.py"];
const WORDS = ["ink", "pen", "pad", "tea", "dal", "oak", "elm", "fig"];

/** What a program prints for the words after python3, or the error it stops with. */
type Reads = (argv: string[]) => string;

/**
 * A command-line question: the right command line and three others whose
 * program prints something else, or null when there are too few.
 */
function pick(
  rng: Rng,
  program: string,
  reads: Reads,
  right: string[],
  candidates: string[][],
  words: { explanation: string; hints: string[] },
) {
  const line = (argv: string[]) => `python3 ${argv.join(" ")}`;
  const prints = reads(right);
  const seen = new Set([line(right)]);
  const wrong = rng.shuffle(candidates).filter((argv) => {
    if (seen.has(line(argv)) || reads(argv) === prints) return false;
    seen.add(line(argv));
    return true;
  });
  if (wrong.length < 3) return null;
  return whichCommand(rng, program, line(right), wrong.slice(0, 3).map(line), prints, words);
}

const at = (argv: string[], k: number) => {
  const v = k < 0 ? argv[argv.length + k] : argv[k];
  if (v === undefined) throw new Error("IndexError");
  return v;
};
const safely =
  (reads: Reads): Reads =>
  (argv) => {
    try {
      return reads(argv);
    } catch {
      return "IndexError";
    }
  };

export const reading: Generator[] = [
  quick({
    id: "py.argv.which-command",
    concept: "py.argv",
    slot: "cl-argv",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const file = rng.pick(FILES);
        const words = rng.shuffle(WORDS).slice(0, rng.int(2, 4));
        const k = rng.int(1, words.length);
        const forms: [string, Reads][] = [
          [`print(sys.argv[${k}], len(sys.argv))`, (a) => `${at(a, k)} ${a.length}`],
          ["print(sys.argv[-1], sys.argv[1])", (a) => `${at(a, -1)} ${at(a, 1)}`],
          ["print(sys.argv[0], len(sys.argv[1:]))", (a) => `${at(a, 0)} ${a.length - 1}`],
        ];
        const [code, reads] = rng.pick(forms);
        const right = [file, ...words];
        const others = rng.pick(FILES.filter((f) => f !== file));
        const extra = WORDS.find((w) => !words.includes(w))!;
        const candidates = [
          [file, ...[...words].reverse()],
          [file, ...words.slice(1)],
          [file, ...words, extra],
          [file, extra, ...words],
          [others, ...words],
          [file, ...words.slice(0, -1)],
          [file, words[1] ?? extra, words[0], ...words.slice(2)],
        ];
        return pick(rng, `import sys\n\n${code}\n`, safely(reads), right, candidates, {
          explanation: `sys.argv is the program's file name, ${file}, at index 0, and then each word after it, so this command line gives ${listRepr(right)} and the program prints what is shown. python3 itself is not in the list.`,
          hints: [
            "Which word of the command line is sys.argv[0]?",
            "Count the items in sys.argv, the file name included.",
          ],
        });
      });
    },
  }),
  quick({
    id: "py.argv.which-numbers",
    concept: "py.argv",
    slot: "cl-strings",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const [a, b] = [rng.int(2, 9), rng.int(2, 9)];
        const file = rng.pick(["calc.py", "add.py", "sum.py"]);
        const code = "print(sys.argv[1] + sys.argv[2], int(sys.argv[1]) + int(sys.argv[2]))";
        const reads: Reads = (argv) => `${at(argv, 1)}${at(argv, 2)} ${Number(at(argv, 1)) + Number(at(argv, 2))}`;
        const right = [file, String(a), String(b)];
        const candidates = [
          [file, String(b), String(a)],
          [file, `${a}${b}`, "0"],
          [file, String(a + b), "0"],
          [file, String(a), String(b + 1)],
          [file, String(a + 1), String(b)],
          [file, `${a}${b}`],
          [file, String(a * b), "1"],
        ];
        return pick(rng, `import sys\n\n${code}\n`, safely(reads), right, candidates, {
          explanation: `Every item of sys.argv is a string, so + joins the words ${a} and ${b} into ${a}${b}; int turns each into a number first, so the second sum is ${a + b}.`,
          hints: [
            "What type is each item of sys.argv?",
            "Which half of the output joins strings, and which adds numbers?",
          ],
        });
      });
    },
  }),
];
