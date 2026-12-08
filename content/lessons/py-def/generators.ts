import "server-only";
import { number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import { reading } from "./reading";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const CAPTURE = `import contextlib
import io


def printed_by(call):
    buffer = io.StringIO()
    with contextlib.redirect_stdout(buffer):
        call()
    return buffer.getvalue()
`;

const NAMES = ["beep", "chime", "ring", "knock", "clap", "buzz"];
const WORDS = ["Ready", "Steady", "Go", "Stop", "Wait", "Next"];

const templates: Generator[] = [
  // Defining and calling.
  quick({
    id: "py.def.calls",
    concept: "py.def",
    slot: "df-define",
    difficulty: -0.5,
    seconds: 40,
    make(rng) {
      const name = rng.pick(NAMES);
      const [before, after] = rng.shuffle(WORDS).slice(0, 2);
      // A program of top-level prints and calls, in a random order.
      const steps = rng.shuffle([
        ...Array.from({ length: rng.int(1, 3) }, () => "call"),
        "before",
        ...(rng.next() < 0.5 ? ["after"] : []),
      ]);
      const code = [`def ${name}():`, `    print("${name}!")`, ""];
      const out: string[] = [];
      for (const step of steps) {
        if (step === "call") {
          code.push(`${name}()`);
          out.push(`${name}!`);
        } else {
          const word = step === "before" ? before : after;
          code.push(`print("${word}")`);
          out.push(word);
        }
      }
      const calls = steps.filter((s) => s === "call").length;
      return output(lines(code), out.join("\n"), {
        explanation: `The def line makes ${name} and prints nothing. After that, each line runs in order: ${calls === 1 ? "the one call runs" : `each of the ${calls} calls runs`} the body and prints ${name}!, and the other prints happen where they stand.`,
        hints: ["What does the def line itself print?", "Go down the program, one line at a time."],
      });
    },
  }),
  quick({
    id: "py.def.when",
    concept: "py.def",
    slot: "df-order",
    seconds: 45,
    make(rng) {
      const name = rng.pick(NAMES);
      const [a, b, c] = rng.shuffle(WORDS).slice(0, 3);
      const callAt = rng.int(0, 2);
      const code = [`print("${a}")`, `def ${name}():`, `    print("${b}")`, `print("${c}")`];
      const tail = Array.from({ length: callAt + 1 }, () => `${name}()`);
      const out = [a, c, ...tail.map(() => b)];
      return output(lines([...code, ...tail]), out.join("\n"), {
        explanation: `The body of ${name} runs only when ${name} is called, after ${a} and ${c} have been printed. ${tail.length === 1 ? "The one call at the end prints" : `Each of the ${tail.length} calls at the end prints`} ${b}.`,
        hints: [`When does the body of ${name} run?`, "Follow the program from the top."],
      });
    },
  }),
  short({
    id: "py.def.count-calls",
    concept: "py.def",
    slot: "df-define",
    seconds: 75,
    make(rng) {
      const name = rng.pick(NAMES);
      const a = rng.int(2, 5);
      const b = rng.int(2, 4);
      const extra = rng.int(0, 2);
      const lineCount = rng.int(1, 2);
      const calls = a * b + extra;
      const body = Array.from({ length: lineCount }, (_, k) => `    print("${name} ${k + 1}")`);
      return number("How many lines does this program print?", calls * lineCount, {
        code: lines([
          `def ${name}():`,
          ...body,
          "",
          `for i in range(${a}):`,
          `    for j in range(${b}):`,
          `        ${name}()`,
          ...Array.from({ length: extra }, () => `${name}()`),
        ]),
        run: "lines",
        explanation: `The nested loops call ${name} ${a} × ${b} = ${a * b} times${extra ? `, and the last line${extra === 1 ? "" : "s"} call${extra === 1 ? "s" : ""} it ${extra} more` : ""}: ${calls} calls. Each call prints ${lineCount} line${lineCount === 1 ? "" : "s"}, so ${calls * lineCount} lines in all.`,
        hints: ["How many lines does one call print?", "How many times is the function called?"],
      });
    },
  }),
  slow({
    id: "py.def.write-border",
    concept: "py.def",
    slot: "df-write",
    make(rng) {
      const mark = rng.pick(["*", "#", "~", "+", "-"]);
      const width = rng.int(8, 24);
      const title = rng.pick(["Menu", "Scores", "Today", "Contents", "Results"]);
      const line = mark.repeat(width);
      return program(
        `Define a function \`border()\` that prints a line of ${width} \`${mark}\` characters. Then, using it, print a border, the line \`${title}\`, and a border again.`,
        {
          fileName: "border.py",
          starterCode: `# Define border() here, then use it.\n`,
          tests: `${CAPTURE}\n\ndef test_border_prints_one_line():\n    expect_equal(printed_by(border), "${line}\\n")\n\n\ndef test_program():\n    expect_equal(output(), "${line}\\n${title}\\n${line}\\n")\n`,
        },
        `def border():\n    print("${mark}" * ${width})\n\n\nborder()\nprint("${title}")\nborder()\n`,
        ["The body of border is one print.", "Define border before you call it."],
      );
    },
  }),

  // Parameters and arguments.
  quick({
    id: "py.parameters.calls",
    concept: "py.parameters",
    slot: "df-params",
    difficulty: -0.5,
    seconds: 45,
    make(rng) {
      const [name, param] = rng.pick([
        ["double", "n"],
        ["shift", "x"],
        ["show", "value"],
        ["scale", "k"],
      ]);
      const m = rng.int(2, 5);
      const c = rng.int(-3, 6);
      const body = c === 0 ? `${param} * ${m}` : `${param} * ${m} ${c < 0 ? "-" : "+"} ${Math.abs(c)}`;
      const args = rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, rng.int(2, 3));
      const out = args.map((a) => String(a * m + c));
      return output(
        lines([`def ${name}(${param}):`, `    print(${body})`, "", ...args.map((a) => `${name}(${a})`)]),
        out.join("\n"),
        {
          explanation: `Each call runs the body with ${param} set to its argument: ${args.map((a, i) => `${param} = ${a} gives ${out[i]}`).join(", ")}.`,
          hints: [`What value does ${param} take in each call?`, `Work out ${body} for that value.`],
        },
      );
    },
  }),
  quick({
    id: "py.parameters.expressions",
    concept: "py.parameters",
    slot: "df-params",
    seconds: 50,
    make(rng) {
      const x = rng.int(2, 6);
      const d = rng.int(1, 4);
      const op = rng.pick([
        { code: "a + b", f: (a: number, b: number) => a + b },
        { code: "a - b", f: (a: number, b: number) => a - b },
        { code: "a * b", f: (a: number, b: number) => a * b },
      ]);
      const calls = [
        { text: `combine(x, ${d})`, a: x, b: d },
        { text: `combine(x + ${d}, x)`, a: x + d, b: x },
        { text: `combine(${d} * 2, x - 1)`, a: d * 2, b: x - 1 },
      ];
      const picked = rng.shuffle(calls).slice(0, 2);
      const out = picked.map((c) => String(op.f(c.a, c.b)));
      return output(
        lines(["def combine(a, b):", `    print(${op.code})`, "", `x = ${x}`, ...picked.map((c) => c.text)]),
        out.join("\n"),
        {
          explanation: `Each argument is worked out before the body runs, and the first goes to a, the second to b: ${picked.map((c, i) => `${c.text} runs with a = ${c.a} and b = ${c.b}, printing ${out[i]}`).join("; ")}.`,
          hints: ["Work out each argument first, with x as it is.", "The first argument goes to a, the second to b."],
        },
      );
    },
  }),
  short({
    id: "py.parameters.trace",
    concept: "py.parameters",
    slot: "df-count",
    seconds: 90,
    make(rng) {
      const p = rng.int(2, 9);
      const q = rng.int(2, 9);
      const r = rng.int(1, 3);
      const out = [String(p * 2 + q), String(q * 2 + p + r), String((p + r) * 2 + (q - r))];
      return output(
        lines([
          "def report(first, second):",
          "    print(first * 2 + second)",
          "",
          `p = ${p}`,
          `q = ${q}`,
          "report(p, q)",
          `report(q, p + ${r})`,
          `report(p + ${r}, q - ${r})`,
        ]),
        out.join("\n"),
        {
          explanation: `Each call matches its arguments to first and second by position, whatever they are called outside: (${p}, ${q}) prints ${out[0]}, (${q}, ${p + r}) prints ${out[1]}, and (${p + r}, ${q - r}) prints ${out[2]}.`,
          hints: ["Work out the two arguments of each call.", "The first argument is first, the second is second."],
        },
      );
    },
  }),
  slow({
    id: "py.parameters.write-table",
    concept: "py.parameters",
    slot: "df-write",
    make(rng) {
      const n = rng.int(2, 12);
      const upto = rng.int(3, 6);
      const row = (k: number, u: number) => Array.from({ length: u }, (_, i) => `${k} x ${i + 1} = ${k * (i + 1)}`);
      return program(
        `Define \`table(n, upto)\` that prints the \`n\` times table from \`n x 1\` up to \`n x upto\`, one line each, such as \`${n} x 1 = ${n}\`. Then call it to print the ${n} times table up to ${upto}.`,
        {
          fileName: "table.py",
          starterCode: `# Define table(n, upto), then call it.\n`,
          tests: `${CAPTURE}\n\ndef test_three_up_to_two():\n    expect_equal(printed_by(lambda: table(3, 2)), "3 x 1 = 3\\n3 x 2 = 6\\n")\n\n\ndef test_seven_up_to_four():\n    expect_equal(printed_by(lambda: table(7, 4)), "${row(7, 4).join("\\n")}\\n")\n\n\ndef test_program():\n    expect_equal(output(), "${row(n, upto).join("\\n")}\\n")\n`,
        },
        `def table(n, upto):\n    for k in range(1, upto + 1):\n        print(f"{n} x {k} = {n * k}")\n\n\ntable(${n}, ${upto})\n`,
        ["Loop k from 1 up to upto, including upto.", "An f-string builds each line from n and k."],
      );
    },
  }),
];

export const generators = generated([...templates, ...reading]);
