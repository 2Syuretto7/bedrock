import "server-only";
import { choice, counted, number, output, program, quick, short, slow } from "@/content/make";
import { commas, prints, pyFloat, stops } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";
import { reading } from "./reading";

/** Questions on Arithmetic in Python, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "py.operators.floor-remainder-power",
    concept: "py.operators",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ar-zero",
    version: "1",
    make(rng) {
      const b = rng.int(3, 9);
      const a = b * rng.int(3, 12) + rng.int(1, b - 1);
      const c = rng.int(2, 5);
      const d = rng.int(2, 4);
      const lines = rng.shuffle([
        { code: `print(${a} // ${b})`, out: String(Math.floor(a / b)) },
        { code: `print(${a} % ${b})`, out: String(a % b) },
        { code: `print(${c} ** ${d})`, out: String(c ** d) },
      ]);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: lines.map((l) => l.code).join("\n") + "\n" },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation: `// gives how many whole times one number goes into another, % gives what is left over, and ** raises to a power: ${a} // ${b} is ${Math.floor(a / b)} with ${a % b} left over, and ${c} ** ${d} is ${c ** d}.`,
        hints: [
          `How many whole ${b}s fit into ${a}, and how much is left?`,
          `${c} ** ${d} is ${d} ${c}s multiplied together.`,
        ],
      };
    },
  },
  {
    id: "py.int-float.which",
    concept: "py.int-float",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ar-division",
    version: "1",
    make(rng) {
      const b = rng.pick([2, 4, 5, 8]);
      const exact = b * rng.int(2, 9);
      const inexact = b * rng.int(2, 9) + rng.int(1, b - 1);
      const half = rng.int(1, 9) + 0.5;
      const k = rng.int(2, 6);
      const lines = rng
        .shuffle([
          { code: `print(${exact} / ${b})`, out: pyFloat(exact / b) },
          { code: `print(${inexact} / ${b})`, out: pyFloat(inexact / b) },
          { code: `print(${exact} // ${b})`, out: String(exact / b) },
          { code: `print(${half} * ${k})`, out: pyFloat(half * k) },
        ])
        .slice(0, 3);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: lines.map((l) => l.code).join("\n") + "\n" },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation:
          "/ always gives a float, even when the division comes out exact, so it prints with a point. // on two ints gives an int. Any arithmetic with a float in it gives a float.",
        hints: ["Does / ever give an int?", "A float always prints with a point, even when it is whole."],
      };
    },
  },
  {
    id: "py.precedence.order",
    concept: "py.precedence",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ar-precedence",
    version: "1",
    make(rng) {
      const [a, b, c, d] = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 9), rng.int(2, 5)];
      const forms = [
        { code: `${a} + ${b} * ${c}`, value: a + b * c },
        { code: `(${a} + ${b}) * ${c}`, value: (a + b) * c },
        { code: `${a * 10} - ${b} - ${c}`, value: a * 10 - b - c },
        { code: `${a * 10} - (${b} - ${c})`, value: a * 10 - (b - c) },
        { code: `${a} * ${d} ** 2`, value: a * d ** 2 },
        { code: `(${a} * ${d}) ** 2`, value: (a * d) ** 2 },
        { code: `${a} + ${b * c * 3} // ${c} * 2`, value: a + Math.floor((b * c * 3) / c) * 2 },
        { code: `${a * 10 + b} % ${c} + ${d}`, value: ((a * 10 + b) % c) + d },
      ];
      const lines = rng.shuffle(forms).slice(0, 2);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: lines.map((l) => `print(${l.code})`).join("\n") + "\n" },
        key: { kind: "output", expected: lines.map((l) => String(l.value)).join("\n") },
        explanation:
          "Brackets come first, then **, then *, /, // and % from left to right, then + and − from left to right. Operators at the same level go left to right.",
        hints: [
          "Brackets first, then powers, then * / // %, then + and −.",
          "Operators at the same level are worked from left to right.",
        ],
      };
    },
  },
];

const lines = (xs: string[]) => xs.join("\n") + "\n";
type Row = { code: string; out: string };
const run = (rows: Row[]) => ({
  code: lines(rows.map((r) => `print(${r.code})`)),
  out: rows.map((r) => r.out).join("\n"),
});

const more: Generator[] = [
  // The seven operators, // % and ** above all.
  quick({
    id: "py.operators.units",
    concept: "py.operators",
    slot: "ar-division",
    make(rng) {
      const unit = rng.pick([
        { big: "hours", small: "minutes", size: 60 },
        { big: "minutes", small: "seconds", size: 60 },
        { big: "days", small: "hours", size: 24 },
        { big: "weeks", small: "days", size: 7 },
      ]);
      let n = rng.int(unit.size + 1, unit.size * 12);
      if (n % unit.size === 0) n += 1;
      const whole = Math.floor(n / unit.size);
      return output(
        `print(${n} // ${unit.size}, ${n} % ${unit.size})\n`,
        `${whole} ${n % unit.size}`,
        {
          explanation: `${whole} × ${unit.size} = ${whole * unit.size}, so ${n} ${unit.small} is ${counted(whole, `whole ${unit.big.slice(0, -1)}`, `whole ${unit.big}`)} with ${counted(n % unit.size, unit.small.slice(0, -1), unit.small)} left over. // gives the whole ${unit.big} and % gives what is left.`,
          hints: [`How many whole ${unit.size}s fit into ${n}?`, "What is left once you take those away?"],
        },
        `This program turns ${unit.small} into ${unit.big} and ${unit.small}. What does it print?`,
      );
    },
  }),
  quick({
    id: "py.operators.powers",
    concept: "py.operators",
    slot: "ar-division",
    make(rng) {
      const a = rng.int(2, 6);
      let b = rng.int(2, 4);
      if (b === a) b = a === 2 ? 3 : 2;
      const k = rng.int(2, 7);
      const c = rng.int(2, 15);
      const { code, out } = run(
        rng
          .shuffle([
            { code: `${a} ** ${b}`, out: String(a ** b) },
            { code: `${b} ** ${a}`, out: String(b ** a) },
            { code: `10 ** ${k}`, out: String(10 ** k) },
            { code: `${c} ** 2`, out: String(c ** 2) },
          ])
          .slice(0, 3),
      );
      return output(code, out, {
        explanation: `a ** b multiplies b copies of a together, so ${a} ** ${b} is ${a ** b} while ${b} ** ${a} is ${b ** a}: the order matters. 10 ** ${k} is 1 followed by ${k} zeros.`,
        hints: ["a ** b means b copies of a multiplied together.", "Does swapping the two numbers change the answer?"],
      });
    },
  }),
  quick({
    id: "py.operators.zero",
    concept: "py.operators",
    slot: "ar-zero",
    make(rng) {
      const a = rng.int(10, 99);
      const b = rng.int(2, 9);
      const op = rng.pick(["/", "//", "%"]);
      const zero = rng.pick(["0", `(${b} - ${b})`, `(${b} * 0)`, `(${b} % ${b})`]);
      const first = rng.next() < 0.5;
      const bad = `print(${a} ${op} ${zero})`;
      const good = `print(${a} // ${b})`;
      return choice(
        rng,
        "How does this program end?",
        stops("ZeroDivisionError"),
        [prints("0"), prints(String(a)), prints("inf")],
        {
          code: lines(first ? [bad, good] : [good, bad]),
          run: "error",
          explanation: `The number on the right of ${op} works out to 0, and dividing by 0 has no answer, so Python stops with ZeroDivisionError ${first ? "on the first line, before anything is printed" : "on the second line, after the first has printed"}.`,
          hints: [`Work out what is on the right of ${op} first.`, "What does Python do when asked to divide by 0?"],
        },
      );
    },
  }),
  slow({
    id: "py.operators.write-split",
    concept: "py.operators",
    slot: "ar-write-batches",
    make(rng) {
      const thing = rng.pick([
        { what: "tokens", into: "chunks" },
        { what: "images", into: "batches" },
        { what: "eggs", into: "boxes" },
        { what: "students", into: "teams" },
      ]);
      const k = rng.pick([6, 8, 12, 16, 24, 32, 50, 64, 128]);
      let n = rng.int(k * 3, k * 40);
      if (n % k === 0) n += rng.int(1, k - 1);
      const want = `${Math.floor(n / k)} ${n % k}`;
      return program(
        `You have ${commas(n)} ${thing.what} to put in ${thing.into} of ${k}. Print the number of full ${thing.into}, then the number of ${thing.what} left over, on one line with a space between them.`,
        {
          fileName: "split.py",
          starterCode: `# ${n} ${thing.what}, in ${thing.into} of ${k}.\nprint(${n})\n`,
          tests: `def test_one_line():\n    expect_equal(output().count("\\n"), 1)\n\n\ndef test_two_numbers():\n    expect_equal(len(output().split()), 2)\n\n\ndef test_answer():\n    expect_equal(output(), "${want}\\n")\n`,
        },
        `# ${n} ${thing.what}, in ${thing.into} of ${k}.\nprint(${n} // ${k}, ${n} % ${k})\n`,
        [
          `Which operator counts the full ${thing.into}, and which the ${thing.what} left over?`,
          "print shows two values on one line when you put a comma between them.",
        ],
      );
    },
  }),
  short({
    id: "py.operators.digits",
    seconds: 105,
    concept: "py.operators",
    slot: "ar-zero",
    make(rng) {
      const n = rng.int(1000, 9999);
      const { code, out } = run(
        rng
          .shuffle([
            { code: `${n} % 10`, out: String(n % 10) },
            { code: `${n} // 10 % 10`, out: String(Math.floor(n / 10) % 10) },
            { code: `${n} // 100 % 10`, out: String(Math.floor(n / 100) % 10) },
            { code: `${n} // 1000`, out: String(Math.floor(n / 1000)) },
            { code: `${n} % 100`, out: String(n % 100) },
          ])
          .slice(0, 3),
      );
      return output(
        code,
        out,
        {
          explanation: `% 10 keeps the last digit and // 10 drops it. // and % work from left to right, so ${n} // 10 % 10 first drops the last digit, giving ${Math.floor(n / 10)}, then keeps the new last digit, the tens digit ${Math.floor(n / 10) % 10}.`,
          hints: ["What is left over when you divide by 10?", "// and % are worked from left to right."],
        },
        "This program pulls digits out of a number. What does it print?",
      );
    },
  }),
  short({
    id: "py.operators.trace",
    seconds: 120,
    concept: "py.operators",
    slot: "ar-zero",
    difficulty: 1,
    make(rng) {
      const b = rng.int(3, 9);
      const a = b * rng.int(2, 9) + rng.int(1, b - 1);
      const c = rng.int(3, 9);
      const d = rng.int(4, 11);
      const e = rng.int(50, 200);
      const f = rng.int(2, 4);
      const g = rng.int(2, 5);
      const { code, out } = run(
        rng
          .shuffle([
            { code: `${a} // ${b} * ${b} + ${a} % ${b}`, out: String(a) },
            { code: `${c} ** 2 % ${d}`, out: String(c ** 2 % d) },
            { code: `${e} // ${f} // ${g}`, out: String(Math.floor(Math.floor(e / f) / g)) },
            { code: `${e} % ${d} ** 2`, out: String(e % d ** 2) },
          ])
          .slice(0, 3),
      );
      return output(code, out, {
        explanation: `Work each line one operator at a time: ** first, then * // and % from left to right, then +. ${a} // ${b} * ${b} + ${a} % ${b} gives back ${a}, because the whole groups and what is left add back up to the number you started with.`,
        hints: ["Do ** before anything else on the line.", "Operators at the same level go from left to right."],
      });
    },
  }),

  // int and float: two kinds of number.
  quick({
    id: "py.int-float.type-of",
    concept: "py.int-float",
    slot: "ar-division",
    make(rng) {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      const p = rng.int(2, 3);
      const d = rng.int(1, 9);
      const pool = [
        { code: `${a * b} / ${b}`, kind: "float" },
        { code: `${a * b} // ${b}`, kind: "int" },
        { code: `${a} * ${b}`, kind: "int" },
        { code: `${a} * ${b}.0`, kind: "float" },
        { code: `${a}.0 - ${a}`, kind: "float" },
        { code: `${a} ** ${p}`, kind: "int" },
        { code: `${a}.5 // 1`, kind: "float" },
        { code: `round(${a}.${b}${d})`, kind: "int" },
      ];
      const rows = rng.shuffle(pool).slice(0, 3);
      return output(
        lines(rows.map((r) => `print(type(${r.code}))`)),
        rows.map((r) => `<class '${r.kind}'>`).join("\n"),
        {
          explanation:
            "Arithmetic on two ints gives an int, except /, which always gives a float. If either side is a float, the answer is a float. round with no second number gives an int.",
          hints: ["Does / ever give an int?", "Is there a float anywhere in the line?"],
        },
      );
    },
  }),
  quick({
    id: "py.int-float.exact",
    concept: "py.int-float",
    slot: "ar-division",
    make(rng) {
      const d = rng.int(2, 9);
      const q = rng.int(2, 12);
      const n = d * q;
      const k = rng.int(1, 9);
      const { code, out } = run(
        rng.shuffle([
          { code: `${n} / ${d}`, out: pyFloat(q) },
          { code: `${n} // ${d}`, out: String(q) },
          { code: `${n} / ${d} + ${k}`, out: pyFloat(q + k) },
        ]),
      );
      return output(code, out, {
        explanation: `${n} divides exactly by ${d}, but / still gives a float, so it prints with a point: ${pyFloat(q)}. // on two ints gives an int, ${q}. Adding an int to a float gives a float.`,
        hints: ["Does / give a float even when the division is exact?", "A float always prints with a point."],
      });
    },
  }),
  quick({
    id: "py.int-float.mixed",
    concept: "py.int-float",
    slot: "ar-division",
    make(rng) {
      const a = rng.int(2, 20);
      const b = rng.int(2, 20);
      const c = rng.int(1, 9);
      const k = rng.pick([2, 4, 6]);
      const { code, out } = run(
        rng
          .shuffle([
            { code: `${a} + ${b}.0`, out: pyFloat(a + b) },
            { code: `${c}.5 * ${k}`, out: pyFloat((c + 0.5) * k) },
            { code: `${a} - ${a}.0`, out: "0.0" },
            { code: `${a} * ${b}`, out: String(a * b) },
          ])
          .slice(0, 3),
      );
      return output(code, out, {
        explanation:
          "When either number is a float, the answer is a float, and a float prints with a point even when it is whole. Only arithmetic on two ints, other than /, gives an int.",
        hints: [
          "Look for a point in each line: is either number a float?",
          "A whole float still prints with .0 on the end.",
        ],
      });
    },
  }),
  quick({
    id: "py.int-float.floor-float",
    concept: "py.int-float",
    slot: "ar-division",
    make(rng) {
      const b = rng.int(2, 9);
      const q = rng.int(2, 9);
      const r = rng.int(1, b - 1);
      const a = b * q + r;
      const { code, out } = run(
        rng
          .shuffle([
            { code: `${a} // ${b}`, out: String(q) },
            { code: `${a}.0 // ${b}`, out: pyFloat(q) },
            { code: `${a} % ${b}.0`, out: pyFloat(r) },
            { code: `${a} / ${b} // 1`, out: pyFloat(q) },
          ])
          .slice(0, 3),
      );
      return output(code, out, {
        explanation: `// and % give a whole number of groups and what is left, but they keep the kind of number they are given: with a float on either side, the answer is a float, such as ${pyFloat(q)} rather than ${q}.`,
        hints: [`How many whole ${b}s fit into ${a}?`, "With a float on either side, // and % give a float."],
      });
    },
  }),
  quick({
    id: "py.int-float.round",
    concept: "py.int-float",
    slot: "ar-zero",
    make(rng) {
      const whole = rng.int(1, 30);
      const places = rng.int(1, 2);
      const d1 = rng.int(0, 9);
      const d2 = rng.int(0, 9);
      let d3 = rng.int(1, 9);
      if (places === 2 && d3 === 5) d3 = 6;
      const text = `${whole}.${d1}${d2}${d3}`;
      const x = Number(text);
      const near = Math.round(x);
      const kept = Number(x.toFixed(places));
      return output(lines([`print(round(${text}))`, `print(round(${text}, ${places}))`]), `${near}\n${pyFloat(kept)}`, {
        explanation: `round(x) with no second number rounds to the nearest whole number and gives an int, ${near}. round(x, ${places}) keeps ${places} ${places === 1 ? "place" : "places"} after the point and gives a float, ${pyFloat(kept)}.`,
        hints: ["Which whole number is nearer?", "The second number says how many places to keep after the point."],
      });
    },
  }),
  slow({
    id: "py.int-float.write-rate",
    concept: "py.int-float",
    slot: "ar-write-batches",
    make(rng) {
      const s = rng.pick([4, 5, 8, 10, 16, 20, 25]);
      let n = rng.int(s * 5, s * 300);
      if (n % s !== 0 && (2 * n) % s === 0) n += 1;
      const rate = n / s;
      return program(
        `A model read ${commas(n)} examples in ${s} seconds. Print how many examples it read each second, exactly as Python works it out, then on the next line the same rate rounded to a whole number.`,
        {
          fileName: "rate.py",
          starterCode: `# ${n} examples in ${s} seconds.\nprint(${n} // ${s})\n`,
          tests: `def test_two_lines():\n    expect_equal(output().count("\\n"), 2)\n\n\ndef test_rate():\n    expect_equal(output().split("\\n")[0], "${pyFloat(rate)}")\n\n\ndef test_rounded():\n    expect_equal(output().split("\\n")[1], "${Math.round(rate)}")\n`,
        },
        `# ${n} examples in ${s} seconds.\nprint(${n} / ${s})\nprint(round(${n} / ${s}))\n`,
        [
          "Which division keeps the part after the point?",
          "round with no second number gives the nearest whole number.",
        ],
      );
    },
  }),
  short({
    id: "py.int-float.trace",
    seconds: 105,
    concept: "py.int-float",
    slot: "ar-zero",
    make(rng) {
      const b = rng.int(2, 9);
      const q = rng.int(2, 9);
      const r = rng.int(1, b - 1);
      const a = b * q;
      const c = a + r;
      const { code, out } = run(
        rng
          .shuffle([
            { code: `${a} / ${b} * ${b}`, out: pyFloat(a) },
            { code: `${c} // ${b} * ${b}`, out: String(a) },
            { code: `${c} * 1.0 // ${b}`, out: pyFloat(q) },
            { code: `${c} % ${b} + 0.5`, out: pyFloat(r + 0.5) },
          ])
          .slice(0, 3),
      );
      return output(
        code,
        out,
        {
          explanation:
            "Work left to right and keep track of the kind of number at each step: / makes a float, and once a float appears, every step after it gives a float. // and % on two ints stay ints.",
          hints: [
            "Take one operator at a time, and note whether each result is an int or a float.",
            "Once a float appears, does it ever turn back into an int?",
          ],
        },
        "Some of these lines print an int and some a float. What does the program print?",
      );
    },
  }),
  short({
    id: "py.int-float.count-floats",
    seconds: 120,
    concept: "py.int-float",
    slot: "ar-zero",
    make(rng) {
      const a = rng.int(5, 30);
      const b = rng.int(2, 4);
      const pool = [
        { code: `${a} / ${b}`, kind: "float" },
        { code: `${a} // ${b}`, kind: "int" },
        { code: `${a} % ${b}`, kind: "int" },
        { code: `${a} ** 2`, kind: "int" },
        { code: `${a} + 0.0`, kind: "float" },
        { code: `${a}.0 * ${b}`, kind: "float" },
        { code: `round(${a} / ${b})`, kind: "int" },
        { code: `round(${a} / ${b}, 1)`, kind: "float" },
        { code: `${a} * ${b} - ${a}`, kind: "int" },
        { code: `${a}.0 // ${b}`, kind: "float" },
      ];
      const picks = rng.shuffle(pool).slice(0, 5);
      const exprs = picks.map((p) => p.code);
      const floats = picks.filter((p) => p.kind === "float").length;
      return number("How many of the lines in this program print a float?", floats, {
        code: lines(exprs.map((e) => `print(${e})`)),
        run: { value: `sum(isinstance(v, float) for v in [${exprs.join(", ")}])` },
        explanation: `${floats} of them: ${
          picks
            .filter((p) => p.kind === "float")
            .map((p) => p.code)
            .join(", ") || "none"
        }. / always gives a float, a float anywhere in the line makes the answer a float, and round with a second number gives a float. The rest are ints.`,
        hints: [
          "Look for /, for a number written with a point, and for round with two numbers.",
          "round with only one number gives an int.",
        ],
      });
    },
  }),
  short({
    id: "py.int-float.hair-off",
    seconds: 75,
    concept: "py.int-float",
    slot: "ar-zero",
    version: "2",
    make(rng) {
      const a = rng.int(1, 9);
      const b = rng.int(1, 9);
      const shown = pyFloat(a / 10 + b / 10);
      const exact = pyFloat((a + b) / 10);
      return output(`print(0.${a} + 0.${b})\n`, shown, {
        explanation:
          shown === exact
            ? `Most decimals have no exact binary form, so 0.${a} and 0.${b} are each stored a hair off. Here the errors cancel, the sum is stored as the same float as ${exact}, and Python prints ${exact}.`
            : `Most decimals have no exact binary form, so 0.${a} and 0.${b} are each stored a hair off, and their sum lands a hair away from ${exact}. Python prints the shortest decimal that reads back as the stored float: ${shown}.`,
        hints: [
          "Can 0.1 be stored exactly in binary?",
          "Python prints the shortest decimal that gives back exactly the float it holds.",
        ],
      });
    },
  }),

  // Precedence: who goes first.
  quick({
    id: "py.precedence.times-first",
    concept: "py.precedence",
    slot: "ar-precedence",
    difficulty: -0.5,
    make(rng) {
      const [a, b, c, d] = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 9), rng.int(2, 9)];
      const { code, out } = run(
        rng.shuffle([
          { code: `${a} + ${b} * ${c} - ${d}`, out: String(a + b * c - d) },
          { code: `${a} * ${b} - ${c} * ${d}`, out: String(a * b - c * d) },
        ]),
      );
      return output(code, out, {
        explanation:
          "* is worked out before + and −, so each product is found first and then the additions and subtractions are done from left to right.",
        hints: ["Find every * first.", "Then do + and − from left to right."],
      });
    },
  }),
  quick({
    id: "py.precedence.brackets",
    concept: "py.precedence",
    slot: "ar-precedence",
    difficulty: -0.5,
    make(rng) {
      const [a, b, c] = [rng.int(2, 12), rng.int(2, 12), rng.int(2, 9)];
      const { code, out } = run(
        rng.shuffle([
          { code: `(${a} + ${b}) * ${c}`, out: String((a + b) * c) },
          { code: `${a} + ${b} * ${c}`, out: String(a + b * c) },
        ]),
      );
      return output(code, out, {
        explanation: `Brackets come first, so (${a} + ${b}) * ${c} adds before it multiplies: ${a + b} × ${c} = ${(a + b) * c}. Without them, * goes first: ${a} + ${b * c} = ${a + b * c}.`,
        hints: ["Brackets are worked out before anything else.", "Without brackets, * comes before +."],
      });
    },
  }),
  quick({
    id: "py.precedence.minus-power",
    concept: "py.precedence",
    slot: "ar-precedence",
    difficulty: 0.5,
    make(rng) {
      const a = rng.int(2, 12);
      const b = rng.int(20, 200);
      const { code, out } = run(
        rng.shuffle([
          { code: `-${a} ** 2`, out: String(-(a ** 2)) },
          { code: `(-${a}) ** 2`, out: String(a ** 2) },
          { code: `${b} - ${a} ** 2`, out: String(b - a ** 2) },
        ]),
      );
      return output(code, out, {
        explanation: `** comes before a minus sign in front of a number, so -${a} ** 2 is -(${a} ** 2) = ${-(a ** 2)}, as -x squared is in mathematics. Only (-${a}) ** 2 squares the negative number, giving ${a ** 2}.`,
        hints: [
          "Which comes first: ** or the minus sign in front?",
          "Brackets make the minus sign part of the number being squared.",
        ],
      });
    },
  }),
  quick({
    id: "py.precedence.power-tower",
    concept: "py.precedence",
    slot: "ar-precedence",
    difficulty: 0.5,
    make(rng) {
      const [a, b, c] = rng.pick([
        [2, 3, 2],
        [3, 3, 2],
        [2, 2, 3],
        [2, 4, 2],
        [10, 2, 2],
        [4, 3, 2],
      ]);
      const k = rng.int(2, 9);
      const m = rng.int(2, 9);
      const { code, out } = run(
        rng.shuffle([
          { code: `${a} ** ${b} ** ${c}`, out: String(a ** (b ** c)) },
          { code: `(${a} ** ${b}) ** ${c}`, out: String((a ** b) ** c) },
          { code: `${k} * ${m} ** 2`, out: String(k * m ** 2) },
        ]),
      );
      return output(code, out, {
        explanation: `Powers stack from the right, so ${a} ** ${b} ** ${c} is ${a} ** (${b} ** ${c}) = ${a} ** ${b ** c} = ${a ** (b ** c)}. Brackets on the left change it to ${a ** b} ** ${c} = ${(a ** b) ** c}. And ** comes before *, so ${k} * ${m} ** 2 is ${k} × ${m * m}.`,
        hints: ["Which ** in a row is worked out first, the left or the right?", "** comes before *."],
      });
    },
  }),
  quick({
    id: "py.precedence.left-to-right",
    concept: "py.precedence",
    slot: "ar-precedence",
    make(rng) {
      const [a, b, c] = [rng.int(20, 60), rng.int(2, 15), rng.int(2, 15)];
      const q = rng.int(2, 5);
      const r = rng.int(2, 5);
      const p = q * r * rng.int(2, 9) + rng.int(0, q - 1);
      const { code, out } = run(
        rng
          .shuffle([
            { code: `${a} - ${b} + ${c}`, out: String(a - b + c) },
            { code: `${a} - (${b} + ${c})`, out: String(a - (b + c)) },
            { code: `${p} // ${q} * ${r}`, out: String(Math.floor(p / q) * r) },
            { code: `${p} // (${q} * ${r})`, out: String(Math.floor(p / (q * r))) },
          ])
          .slice(0, 3),
      );
      return output(code, out, {
        explanation:
          "Operators at the same level are worked from left to right: + and − together, and *, /, // and % together. Brackets change that order.",
        hints: [
          "Is either operator higher than the other, or are they at the same level?",
          "At the same level, start from the left.",
        ],
      });
    },
  }),
  quick({
    id: "py.precedence.mod-add",
    concept: "py.precedence",
    slot: "ar-precedence",
    make(rng) {
      const [a, b, c] = [rng.int(2, 30), rng.int(10, 60), rng.int(3, 9)];
      const { code, out } = run(
        rng.shuffle([
          { code: `${a} + ${b} % ${c}`, out: String(a + (b % c)) },
          { code: `(${a} + ${b}) % ${c}`, out: String((a + b) % c) },
        ]),
      );
      return output(code, out, {
        explanation: `% is at the same level as *, so it comes before +: ${a} + ${b} % ${c} is ${a} + ${b % c}. Brackets make the addition happen first: ${a + b} % ${c} = ${(a + b) % c}.`,
        hints: ["Which level is % at: with * or with +?", "Work out the brackets first."],
      });
    },
  }),
  short({
    id: "py.precedence.long",
    seconds: 105,
    concept: "py.precedence",
    slot: "ar-precedence",
    difficulty: 1,
    make(rng) {
      const [a, b, c] = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 6)];
      const e = rng.int(2, 5);
      const d = e * rng.int(2, 9) + rng.int(0, e - 1);
      const m = rng.int(5, 13);
      const f = rng.int(2, 9);
      const { code, out } = run(
        rng
          .shuffle([
            { code: `${a} + ${b} * ${c} ** 2 - ${d} // ${e}`, out: String(a + b * c ** 2 - Math.floor(d / e)) },
            { code: `(${a} + ${b}) * ${c} ** 2 % ${m}`, out: String(((a + b) * c ** 2) % m) },
            { code: `-${c} ** 2 + ${a} * (${b} - ${f})`, out: String(-(c ** 2) + a * (b - f)) },
          ])
          .slice(0, 2),
      );
      return output(code, out, {
        explanation:
          "Brackets first, then **, then the minus sign in front, then *, //, % from left to right, then + and − from left to right. Rewrite the line after each step if it helps.",
        hints: ["Find the ** first and work it out.", "Then do * // % from left to right, and last + and −."],
      });
    },
  }),
  slow({
    id: "py.precedence.fix-mean",
    concept: "py.precedence",
    slot: "ar-write-batches",
    make(rng) {
      const [a, b, c] = [rng.int(40, 99), rng.int(40, 99), rng.int(40, 99)];
      return program(
        `This program should print the mean of three test scores, ${a}, ${b} and ${c}, but the answer is far too big. Fix it.`,
        {
          fileName: "mean.py",
          starterCode: `print(${a} + ${b} + ${c} / 3)\n`,
          tests: `def test_one_line():\n    expect_equal(output().count("\\n"), 1)\n\n\ndef test_mean():\n    expect_close(float(output()), (${a} + ${b} + ${c}) / 3)\n`,
        },
        `print((${a} + ${b} + ${c}) / 3)\n`,
        ["Which operation happens first in this line?", "Brackets make the addition happen before the division."],
      );
    },
  }),
  slow({
    id: "py.precedence.add-brackets",
    concept: "py.precedence",
    slot: "ar-write-batches",
    make(rng) {
      const [a, b, c] = [rng.int(2, 9), rng.int(2, 9), rng.int(5, 12)];
      const d = rng.int(1, 4);
      const forms = [
        { code: `(${a} + ${b}) * ${c} - ${d}`, value: (a + b) * c - d },
        { code: `${a} + ${b} * (${c} - ${d})`, value: a + b * (c - d) },
        { code: `(${a} + ${b}) * (${c} - ${d})`, value: (a + b) * (c - d) },
      ];
      const target = rng.pick(forms);
      return program(
        `Add brackets to the line, without changing any number or operator, so that the program prints \`${target.value}\`.`,
        {
          fileName: "brackets.py",
          starterCode: `print(${a} + ${b} * ${c} - ${d})\n`,
          tests: `def test_one_line():\n    expect_equal(output().count("\\n"), 1)\n\n\ndef test_value():\n    expect_equal(output(), "${target.value}\\n")\n`,
        },
        `print(${target.code})\n`,
        [
          "Work out what the line prints now, and what would have to happen first to get the new answer.",
          "Try brackets round the addition, the subtraction, or both.",
        ],
      );
    },
  }),
];

export const generators = generated([...templates, ...more, ...reading]);
