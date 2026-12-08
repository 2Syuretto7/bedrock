import "server-only";
import { output, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import { reading } from "./reading";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const PROGRAMS = ["show.py", "run.py", "tool.py", "main.py", "args.py"];
const WORDS = ["red", "tea", "data.csv", "fast", "7", "kiwi", "notes.txt", "42", "blue"];

/** Distinct wrong answers, none of them the right one, as many as there are up to three. */
const others = (right: string, wrong: string[]) => [...new Set(wrong)].filter((w) => w !== right).slice(0, 3);

const templates: Generator[] = [
  // sys.argv.
  quick({
    id: "py.cli.argv-index",
    concept: "py.argv",
    slot: "cl-argv",
    seconds: 40,
    make(rng) {
      const prog = rng.pick(PROGRAMS);
      const ws = rng.shuffle(WORDS).slice(0, rng.int(3, 4));
      const argv = [prog, ...ws];
      const kind = rng.pick(["index", "len", "last"] as const);
      const k = rng.int(1, ws.length - 1);
      const code =
        kind === "index" ? `print(sys.argv[${k}])` : kind === "len" ? "print(len(sys.argv))" : "print(sys.argv[-1])";
      const right = kind === "index" ? argv[k] : kind === "len" ? String(argv.length) : argv.at(-1)!;
      const wrong =
        kind === "index"
          ? others(right, [argv[k + 1], argv[k - 1], "python3", argv[k + 2] ?? prog])
          : kind === "len"
            ? others(right, [String(ws.length), String(argv.length + 1), String(ws.length - 1)])
            : others(right, [argv.at(-2)!, prog, "python3"]);
      const item = output(lines(["import sys", "", code]), right, {
        command: `python3 ${argv.join(" ")}`,
        explanation: `sys.argv is the program's name, ${prog}, then each word after it: ${argv.length} items, with ${prog} at index 0.`,
        hints: ["What is at index 0 of sys.argv?", "Count the words after python3."],
      });
      return { ...item, wrong };
    },
  }),
  quick({
    id: "py.cli.argv-types",
    concept: "py.argv",
    slot: "cl-strings",
    seconds: 40,
    make(rng) {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      const kind = rng.pick(["repeat", "double", "join", "add"] as const);
      const code = {
        repeat: "print(sys.argv[1] * 2)",
        double: "print(int(sys.argv[1]) * 2)",
        join: "print(sys.argv[1] + sys.argv[2])",
        add: "print(int(sys.argv[1]) + int(sys.argv[2]))",
      }[kind];
      const answers = {
        repeat: `${a}${a}`,
        double: String(2 * a),
        join: `${a}${b}`,
        add: String(a + b),
      };
      const right = answers[kind];
      const pairs = { repeat: "double", double: "repeat", join: "add", add: "join" } as const;
      const wrong = others(right, [answers[pairs[kind]], String(Number(right) + 1), `${a} ${b}`, String(a * b)]);
      const item = output(lines(["import sys", "", code]), right, {
        command: `python3 calc.py ${a} ${b}`,
        explanation:
          kind === "repeat" || kind === "join"
            ? `Every word in sys.argv is a string, so ${kind === "repeat" ? "* 2 repeats it" : "+ joins the two strings"}: ${right}.`
            : `int turns each word into a number first, so this is arithmetic: ${right}.`,
        hints: ["What type is each item of sys.argv?", "Is int used before the arithmetic?"],
      });
      return { ...item, wrong };
    },
  }),
  short({
    id: "py.cli.argv-sum",
    concept: "py.argv",
    slot: "cl-strings",
    seconds: 55,
    make(rng) {
      const nums = Array.from({ length: rng.int(3, 5) }, () => rng.int(1, 20));
      const limit = rng.int(5, 12);
      const kind = rng.pick(["sum", "count"] as const);
      const body =
        kind === "sum"
          ? [
              "total = 0",
              "for word in sys.argv[1:]:",
              `    if int(word) > ${limit}:`,
              "        total += int(word)",
              "print(total)",
            ]
          : ["n = 0", "for word in sys.argv[2:]:", `    if int(word) > ${limit}:`, "        n += 1", "print(n)"];
      const counted = kind === "sum" ? nums : nums.slice(1);
      const big = counted.filter((x) => x > limit);
      const right = kind === "sum" ? String(big.reduce((s, x) => s + x, 0)) : String(big.length);
      return output(lines(["import sys", "", ...body]), right, {
        command: `python3 big.py ${nums.join(" ")}`,
        explanation: `The loop reads sys.argv from index ${kind === "sum" ? 1 : 2}, ${counted.join(", ")}, and turns each into an int. Those above ${limit} are ${big.length ? big.join(", ") : "none"}, so it prints ${right}.`,
        hints: [`Which words does sys.argv[${kind === "sum" ? 1 : 2}:] give?`, `Which of them are above ${limit}?`],
      });
    },
  }),

  // argparse.
  quick({
    id: "py.cli.parse-times",
    concept: "py.argparse",
    slot: "cl-argparse",
    seconds: 50,
    make(rng) {
      const word = rng.pick(["ab", "hi", "ok", "na", "yo"]);
      const fallback = rng.int(2, 3);
      const times = rng.pick([null, 1, 2, 3, 4]);
      const upper = rng.pick([true, false]);
      const parts = rng.shuffle([word, ...(times === null ? [] : [`--times ${times}`]), ...(upper ? ["--upper"] : [])]);
      const n = times ?? fallback;
      const shown = (w: string, k: number) => w.repeat(k);
      const right = shown(upper ? word.toUpperCase() : word, n);
      const wrong = others(right, [
        shown(upper ? word.toUpperCase() : word, times ?? 1),
        shown(upper ? word : word.toUpperCase(), n),
        shown(upper ? word.toUpperCase() : word, n + 1),
        upper ? word.toUpperCase() : word,
        shown(upper ? word.toUpperCase() : word, fallback),
      ]);
      const item = output(
        lines([
          "import argparse",
          "",
          "parser = argparse.ArgumentParser()",
          'parser.add_argument("word")',
          `parser.add_argument("--times", type=int, default=${fallback})`,
          'parser.add_argument("--upper", action="store_true")',
          "args = parser.parse_args()",
          "word = args.word.upper() if args.upper else args.word",
          "print(word * args.times)",
        ]),
        right,
        {
          command: `python3 rep.py ${parts.join(" ")}`,
          explanation: `${times === null ? `--times is left out, so it is its default, ${fallback}` : `--times takes ${times}`}, and --upper is ${upper ? "there, so True" : "left out, so False"}: the word is printed ${n === 1 ? "once" : `${n} times`}${upper ? " in capitals" : ""}.`,
          hints: ["What is an option when it is left out?", "What is a store_true flag when it is there?"],
        },
      );
      return { ...item, wrong };
    },
  }),
  quick({
    id: "py.cli.parse-flag",
    concept: "py.argparse",
    slot: "cl-errors",
    seconds: 45,
    make(rng) {
      const fallback = rng.int(1, 3);
      const verbose = rng.pick([true, false]);
      const level = rng.pick([null, 4, 5, 7]);
      const parts = rng.shuffle([...(verbose ? ["--verbose"] : []), ...(level === null ? [] : [`--level ${level}`])]);
      const py = (b: boolean) => (b ? "True" : "False");
      const right = `${py(verbose)} ${level ?? fallback}`;
      const wrong = others(right, [
        `${py(!verbose)} ${level ?? fallback}`,
        `${verbose ? "True" : "None"} ${level ?? "None"}`,
        `${py(verbose)} ${level === null ? 0 : fallback}`,
        `${py(!verbose)} ${level === null ? "None" : fallback}`,
      ]);
      const item = output(
        lines([
          "import argparse",
          "",
          "parser = argparse.ArgumentParser()",
          'parser.add_argument("--verbose", action="store_true")',
          `parser.add_argument("--level", type=int, default=${fallback})`,
          "args = parser.parse_args()",
          "print(args.verbose, args.level)",
        ]),
        right,
        {
          command: `python3 log.py${parts.length ? ` ${parts.join(" ")}` : ""}`,
          explanation: `--verbose is ${verbose ? "on the line, so True" : "not on the line, so False"}, and --level is ${
            level === null ? `left out, so its default, ${fallback}` : `given as ${level}`
          }.`,
          hints: ["A store_true flag is True only if it is on the line.", "An option left out takes its default."],
        },
      );
      return { ...item, wrong };
    },
  }),
  short({
    id: "py.cli.parse-sum",
    concept: "py.argparse",
    slot: "cl-argparse",
    seconds: 60,
    make(rng) {
      const a = rng.int(2, 12);
      const b = rng.int(2, 12);
      const fallback = rng.int(2, 4);
      const scale = rng.pick([null, 3, 5, 10]);
      const minus = rng.pick([true, false]);
      const option = scale === null ? [] : [`--scale ${scale}`];
      const parts = rng.pick([
        [String(a), String(b), ...option],
        [...option, String(a), String(b)],
        [String(a), ...option, String(b)],
      ]);
      const k = scale ?? fallback;
      const right = String((minus ? a - b : a + b) * k);
      return output(
        lines([
          "import argparse",
          "",
          "parser = argparse.ArgumentParser()",
          'parser.add_argument("a", type=int)',
          'parser.add_argument("b", type=int)',
          `parser.add_argument("--scale", type=int, default=${fallback})`,
          "args = parser.parse_args()",
          `print((args.a ${minus ? "-" : "+"} args.b) * args.scale)`,
        ]),
        right,
        {
          command: `python3 calc.py ${parts.join(" ")}`,
          explanation: `The two words without dashes are a = ${a} and b = ${b}, in order, wherever --scale comes. scale is ${k}${
            scale === null ? ", its default" : ""
          }: (${a} ${minus ? "-" : "+"} ${b}) × ${k} = ${right}.`,
          hints: ["Which words are the positional arguments, in order?", "Is --scale on the line?"],
        },
      );
    },
  }),
];

export const generators = generated([...templates, ...reading]);
