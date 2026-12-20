import "server-only";
import { output, program, pyText, quick, short, slow, withTries, word } from "@/content/make";
import { WORDS } from "@/content/shared";
import type { Rng } from "@/engine/review/random";
import { generated, type Generator } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";
const py = (b: boolean) => (b ? "True" : "False");

type Op = ">" | ">=" | "<" | "<=" | "==" | "!=";
const OPS: Op[] = [">", ">=", "<", "<=", "==", "!="];
const compare = (a: number, op: Op, b: number) =>
  op === ">"
    ? a > b
    : op === ">="
      ? a >= b
      : op === "<"
        ? a < b
        : op === "<="
          ? a <= b
          : op === "=="
            ? a === b
            : a !== b;

/** A value near a threshold, often on it, so >= and > part company. */
const near = (rng: Rng, t: number) => rng.pick([t - rng.int(1, 9), t, t, t + rng.int(1, 9)]);

/** Values with how they print and whether they count as true. */
const VALUES = [
  { code: "0", truthy: false },
  { code: "7", truthy: true },
  { code: "-3", truthy: true },
  { code: "0.0", truthy: false },
  { code: '""', truthy: false },
  { code: '"0"', truthy: true },
  { code: '" "', truthy: true },
  { code: '"False"', truthy: true },
  { code: "None", truthy: false },
  { code: "False", truthy: false },
] as const;

const templates: Generator[] = [
  // if, else and indentation.
  quick({
    id: "py.if.threshold",
    concept: "py.if",
    slot: "if-block",
    difficulty: -0.5,
    make(rng) {
      const name = rng.pick(["level", "speed", "score", "load", "count"]);
      const t = rng.int(10, 90);
      const v = near(rng, t);
      const op = rng.pick(OPS);
      const [yes, also] = rng.pick([
        ["Too high", "Slowing down"],
        ["Alert", "Logging it"],
        ["Over the line", "Sending a warning"],
      ]);
      const after = rng.pick(["Done", "Checked", "Next"]);
      const holds = compare(v, op, t);
      return output(
        lines([
          `${name} = ${v}`,
          `if ${name} ${op} ${t}:`,
          `    print("${yes}")`,
          `    print("${also}")`,
          `print("${after}")`,
        ]),
        holds ? `${yes}\n${also}\n${after}` : after,
        {
          explanation: `${v} ${op} ${t} is ${py(holds)}, so the indented block ${holds ? "runs, both lines of it" : "is skipped, both lines of it"}. The last line has no indent, so it runs either way.`,
          hints: [`Is ${v} ${op} ${t} True or False?`, "Which lines are indented under the if?"],
        },
      );
    },
  }),
  quick({
    id: "py.if.parity",
    concept: "py.if",
    slot: "if-else",
    make(rng) {
      const k = rng.int(2, 6);
      const n = rng.next() < 0.5 ? k * rng.int(2, 20) : k * rng.int(2, 20) + rng.int(1, k - 1);
      const divides = n % k === 0;
      return output(
        lines([
          `n = ${n}`,
          `if n % ${k} == 0:`,
          `    print(n, "divides by ${k}")`,
          "else:",
          `    print(n, "leaves a remainder")`,
          'print("checked")',
        ]),
        `${divides ? `${n} divides by ${k}` : `${n} leaves a remainder`}\nchecked`,
        {
          explanation: `${n} % ${k} is ${n % k}, so the condition is ${py(divides)} and only the ${divides ? "if" : "else"} block runs. Exactly one of the two blocks runs, and the last line runs either way.`,
          hints: [`What is ${n} % ${k}?`, "How many of the two blocks can run?"],
        },
      );
    },
  }),
  quick({
    id: "py.if.truthy",
    concept: "py.if",
    slot: "if-truthy",
    make(rng) {
      const [a, b] = rng.shuffle([...VALUES]);
      return output(
        lines([
          `a = ${a.code}`,
          `b = ${b.code}`,
          "if a:",
          '    print("a counts as true")',
          "else:",
          '    print("a counts as false")',
          "if b:",
          '    print("b counts as true")',
          'print("end")',
        ]),
        [a.truthy ? "a counts as true" : "a counts as false", ...(b.truthy ? ["b counts as true"] : []), "end"].join(
          "\n",
        ),
        {
          explanation: `An if judges any value by its truthiness: zero, empty text, None and False count as false, and everything else as true. ${a.code} is ${a.truthy ? "truthy" : "falsy"} and ${b.code} is ${b.truthy ? "truthy" : "falsy"}.`,
          hints: [
            "Only zero, empty text, None and False count as false.",
            "Text that is not empty counts as true, whatever it says.",
          ],
        },
      );
    },
  }),
  quick({
    id: "py.if.syntax",
    concept: "py.if",
    slot: "if-indent",
    seconds: 30,
    make(rng) {
      const name = rng.pick(["x", "n", "score", "level"]);
      const v = rng.int(1, 99);
      const t = rng.int(1, 99);
      const said = rng.pick(WORDS);
      const form = rng.pick([
        {
          code: [`${name} = ${v}`, `if ${name} > ${t}:`, `print("${said}")`],
          error: "IndentationError",
          why: "an if must be followed by an indented block, and the print line starts at the left edge",
        },
        {
          code: [`${name} = ${v}`, `if ${name} > ${t}`, `    print("${said}")`],
          error: "SyntaxError",
          why: "the if line has no colon at the end",
        },
        {
          code: [`${name} = ${v}`, `    print(${name})`],
          error: "IndentationError",
          why: "a line is indented with no block for it to belong to",
        },
        {
          code: [`${name} = ${v}`, `if ${name} = ${t}:`, `    print("${said}")`],
          error: "SyntaxError",
          why: "one equals sign gives a name a value; asking whether two values are equal needs ==",
        },
      ]);
      return {
        ...word("What error does this program stop with?", form.error, {
          code: lines(form.code),
          run: "error",
          explanation: `Python reads the whole program before running any of it, and stops with ${form.error} because ${form.why}. Nothing runs, not even the first line.`,
          hints: [
            "Look at the colon and the indents.",
            "An IndentationError is about where lines start; other mistakes of form are SyntaxErrors.",
          ],
        }),
        wrong:
          form.error === "IndentationError"
            ? ["NameError", "TypeError", "ValueError"]
            : ["IndentationError", "NameError", "TypeError"],
      };
    },
  }),
  short({
    id: "py.if.sequence",
    seconds: 150,
    concept: "py.if",
    slot: "if-else",
    make(rng) {
      let x = rng.int(1, 20);
      const t1 = rng.int(5, 15);
      const t2 = rng.int(5, 15);
      const add = rng.int(2, 9);
      const k = rng.int(2, 4);
      const code = [
        `x = ${x}`,
        `if x < ${t1}:`,
        `    x = x + ${add}`,
        `if x < ${t2}:`,
        `    x = x * ${k}`,
        "else:",
        `    x = x - ${k}`,
        "print(x)",
      ];
      const first = x < t1;
      if (first) x += add;
      const second = x < t2;
      const after = x;
      x = second ? x * k : x - k;
      return output(lines(code), String(x), {
        explanation: `${first ? `x < ${t1} holds, so x becomes ${after}` : `x < ${t1} is False, so x stays ${after}`}. The second if asks about x as it is now: ${after} < ${t2} is ${py(second)}, so x becomes ${x}.`,
        hints: ["What is x after the first if?", "The second condition is checked with the new value of x."],
      });
    },
  }),
  slow({
    id: "py.if.write-max",
    concept: "py.if",
    slot: "if-write",
    make(rng) {
      const a = rng.int(-50, 99);
      let b = rng.int(-50, 99);
      while (b === a) b = rng.int(-50, 99);
      const big = Math.max(a, b);
      return program(
        `Without using \`max\`, set \`bigger\` to the larger of \`a\` and \`b\` with an \`if\` and an \`else\`. Then print \`Bigger: ${big}\` from it.`,
        {
          fileName: "bigger.py",
          starterCode: `a = ${a}\nb = ${b}\n`,
          tests: withTries(
            `def test_unchanged():\n    expect_equal((a, b), (${a}, ${b}))\n\n\ndef test_bigger():\n    expect_equal(bigger, ${big})\n\n\ndef test_line():\n    expect_equal(output(), "Bigger: ${big}\\n")\n`,
            [
              [b, a],
              [3, 3],
              [-5, -2],
            ].map(([x, y]) => ({
              set: { a: `${x}`, b: `${y}` },
              names: { bigger: `${Math.max(x, y)}` },
              prints: `Bigger: ${Math.max(x, y)}\n`,
            })),
          ),
        },
        `a = ${a}\nb = ${b}\nif a > b:\n    bigger = a\nelse:\n    bigger = b\nprint(f"Bigger: {bigger}")\n`,
        ["Ask whether a > b.", "Each branch sets bigger to one of the two."],
      );
    },
  }),
  slow({
    id: "py.if.write-parity",
    concept: "py.if",
    slot: "if-write",
    make(rng) {
      const n = rng.int(-99, 999);
      const kind = n % 2 === 0 ? "even" : "odd";
      const name = rng.pick(["n", "count", "steps", "total"]);
      return program(
        `Set \`kind\` to \`"even"\` or \`"odd"\` to describe \`${name}\`, with an \`if\` and an \`else\`. Then print \`${n} is ${kind}\` from it.`,
        {
          fileName: "parity.py",
          starterCode: `${name} = ${n}\n`,
          tests: withTries(
            `def test_unchanged():\n    expect_equal(${name}, ${n})\n\n\ndef test_kind():\n    expect_equal(kind, "${kind}")\n\n\ndef test_line():\n    expect_equal(output(), "${n} is ${kind}\\n")\n`,
            [n + 1, 0, -3].map((m) => {
              const k = m % 2 === 0 ? "even" : "odd";
              return { set: { [name]: `${m}` }, names: { kind: pyText(k) }, prints: `${m} is ${k}\n` };
            }),
          ),
        },
        `${name} = ${n}\nif ${name} % 2 == 0:\n    kind = "even"\nelse:\n    kind = "odd"\nprint(f"{${name}} is {kind}")\n`,
        ["A number is even when its remainder on division by 2 is 0.", `${name} % 2 == 0 asks exactly that.`],
      );
    },
  }),

  // elif.
  quick({
    id: "py.elif.band",
    concept: "py.elif",
    slot: "elif-chain",
    difficulty: -0.5,
    make(rng) {
      const t1 = rng.int(5, 30);
      const t2 = t1 + rng.int(5, 30);
      const t3 = t2 + rng.int(5, 30);
      const v = rng.pick([near(rng, t1), near(rng, t2), near(rng, t3), rng.int(0, t3 + 20)]);
      const name = rng.pick(["t", "size", "load", "wait"]);
      const labels = rng.pick([
        ["low", "medium", "high", "extreme"],
        ["short", "fair", "long", "very long"],
        ["cool", "warm", "hot", "scorching"],
      ]);
      const out = v < t1 ? labels[0] : v < t2 ? labels[1] : v < t3 ? labels[2] : labels[3];
      return output(
        lines([
          `${name} = ${v}`,
          `if ${name} < ${t1}:`,
          `    print("${labels[0]}")`,
          `elif ${name} < ${t2}:`,
          `    print("${labels[1]}")`,
          `elif ${name} < ${t3}:`,
          `    print("${labels[2]}")`,
          "else:",
          `    print("${labels[3]}")`,
        ]),
        out,
        {
          explanation: `Python checks from the top and runs only the first branch whose condition holds. For ${v}, that is the branch printing ${out}; the rest of the chain is skipped.`,
          hints: ["Check the conditions in order, from the top.", `Which is the first one that holds for ${v}?`],
        },
      );
    },
  }),
  quick({
    id: "py.elif.first-true",
    concept: "py.elif",
    slot: "elif-order",
    make(rng) {
      const low = rng.int(10, 40);
      const mid = low + rng.int(10, 25);
      const high = mid + rng.int(10, 25);
      const x = rng.pick([rng.int(0, low - 1), rng.int(low, high + 30), high + rng.int(1, 20)]);
      const name = rng.pick(["mark", "score", "points"]);
      const out = x >= low ? "Pass" : "Try again";
      return output(
        lines([
          `${name} = ${x}`,
          `if ${name} >= ${low}:`,
          '    print("Pass")',
          `elif ${name} >= ${mid}:`,
          '    print("Merit")',
          `elif ${name} >= ${high}:`,
          '    print("Distinction")',
          "else:",
          '    print("Try again")',
        ]),
        out,
        {
          explanation: `${x} >= ${low} is ${py(x >= low)}. ${x >= low ? "So Pass prints and the chain is over: with the widest test first, the narrower ones below it can never be reached." : "So are the narrower tests below it, and the else runs."}`,
          hints: ["Which condition is checked first?", "Once one branch runs, is anything else in the chain checked?"],
        },
      );
    },
  }),
  quick({
    id: "py.elif.fizz",
    concept: "py.elif",
    slot: "elif-chain",
    make(rng) {
      const n = rng.pick([15 * rng.int(1, 6), 3 * rng.int(1, 30), 5 * rng.int(1, 18), rng.int(1, 99)]);
      const out = n % 15 === 0 ? "FizzBuzz" : n % 3 === 0 ? "Fizz" : n % 5 === 0 ? "Buzz" : String(n);
      return output(
        lines([
          `n = ${n}`,
          "if n % 15 == 0:",
          '    print("FizzBuzz")',
          "elif n % 3 == 0:",
          '    print("Fizz")',
          "elif n % 5 == 0:",
          '    print("Buzz")',
          "else:",
          "    print(n)",
        ]),
        out,
        {
          explanation: `${n} % 15 is ${n % 15}, ${n} % 3 is ${n % 3} and ${n} % 5 is ${n % 5}. The first condition that holds decides, so it prints ${out}.`,
          hints: ["Work out each remainder.", "Only the first branch that holds runs."],
        },
      );
    },
  }),
  short({
    id: "py.elif.no-else",
    seconds: 150,
    concept: "py.elif",
    slot: "elif-chain",
    make(rng) {
      const word = rng.pick(WORDS);
      const letter = rng.pick(["a", "e", "z", "x", "o"]);
      const size = rng.int(4, 9);
      const first = rng.pick(["b", "m", "t", "s"]);
      const tests = [
        { code: `word[0] == "${first}"`, holds: word[0] === first, says: `starts with ${first}` },
        { code: `"${letter}" in word`, holds: word.includes(letter), says: `has the letter ${letter}` },
        { code: `len(word) > ${size}`, holds: word.length > size, says: "is long" },
      ];
      const hit = tests.find((t) => t.holds);
      return output(
        lines([
          `word = "${word}"`,
          `if ${tests[0].code}:`,
          `    print("${tests[0].says}")`,
          `elif ${tests[1].code}:`,
          `    print("${tests[1].says}")`,
          `elif ${tests[2].code}:`,
          `    print("${tests[2].says}")`,
          'print("done")',
        ]),
        hit ? `${hit.says}\ndone` : "done",
        {
          explanation: hit
            ? `The first condition that holds for ${word} is ${hit.code}, so only its branch runs, and then the line after the chain.`
            : `No condition holds for ${word}, and with no else no branch runs at all. Only the line after the chain prints.`,
          hints: [
            `Check each condition for ${word}, in order.`,
            "What happens when no condition holds and there is no else?",
          ],
        },
      );
    },
  }),
  slow({
    id: "py.elif.write-band",
    concept: "py.elif",
    slot: "if-write",
    make(rng) {
      const a = rng.int(10, 50);
      const b = a + rng.int(10, 50);
      const n = rng.pick([rng.int(0, a - 1), a, rng.int(a, b - 1), b, rng.int(b, b + 60)]);
      const size = n < a ? "small" : n < b ? "medium" : "large";
      return program(
        `Set \`size\` to \`"small"\` when \`n\` is below ${a}, \`"medium"\` when it is below ${b}, and \`"large"\` otherwise, with one chain of \`if\`, \`elif\` and \`else\`. Then print \`${n} is ${size}\` from it.`,
        {
          fileName: "size.py",
          starterCode: `n = ${n}\n`,
          tests: withTries(
            `def test_n_unchanged():\n    expect_equal(n, ${n})\n\n\ndef test_size():\n    expect_equal(size, "${size}")\n\n\ndef test_line():\n    expect_equal(output(), "${n} is ${size}\\n")\n`,
            // Each side of both boundaries.
            [a - 1, a, b - 1, b, b + 100].map((m) => {
              const k = m < a ? "small" : m < b ? "medium" : "large";
              return { set: { n: `${m}` }, names: { size: pyText(k) }, prints: `${m} is ${k}\n` };
            }),
          ),
        },
        `n = ${n}\nif n < ${a}:\n    size = "small"\nelif n < ${b}:\n    size = "medium"\nelse:\n    size = "large"\nprint(f"{n} is {size}")\n`,
        [`Test n < ${a} first, then n < ${b}.`, "Whatever is left over goes in the else."],
      );
    },
  }),
  slow({
    id: "py.elif.write-fizz",
    concept: "py.elif",
    slot: "if-write",
    make(rng) {
      const n = rng.pick([15 * rng.int(1, 6), 3 * rng.int(1, 30), 5 * rng.int(1, 18), rng.int(1, 99)]);
      const say = n % 15 === 0 ? "FizzBuzz" : n % 3 === 0 ? "Fizz" : n % 5 === 0 ? "Buzz" : String(n);
      return program(
        'Set `say` to `"FizzBuzz"` when `n` divides by both 3 and 5, `"Fizz"` when it divides by 3 only, `"Buzz"` when it divides by 5 only, and to `n` as text otherwise. Use one chain of `if`, `elif` and `else`, then print `say`.',
        {
          fileName: "fizz.py",
          starterCode: `n = ${n}\n`,
          tests: withTries(
            `def test_n_unchanged():\n    expect_equal(n, ${n})\n\n\ndef test_say():\n    expect_equal(say, "${say}")\n\n\ndef test_line():\n    expect_equal(output(), "${say}\\n")\n`,
            [45, 9, 10, 7].map((m) => {
              const k = m % 15 === 0 ? "FizzBuzz" : m % 3 === 0 ? "Fizz" : m % 5 === 0 ? "Buzz" : String(m);
              return { set: { n: `${m}` }, names: { say: pyText(k) }, prints: `${k}\n` };
            }),
          ),
        },
        `n = ${n}\nif n % 15 == 0:\n    say = "FizzBuzz"\nelif n % 3 == 0:\n    say = "Fizz"\nelif n % 5 == 0:\n    say = "Buzz"\nelse:\n    say = str(n)\nprint(say)\n`,
        [
          "Which test must come first, so it is not hidden by another?",
          "A number divides by both 3 and 5 exactly when it divides by 15.",
          "str(n) turns the number into text.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
