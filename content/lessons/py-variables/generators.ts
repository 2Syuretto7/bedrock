import "server-only";
import { choice, number, output, program, pyText, quick, short, slow, withTries } from "@/content/make";
import { prints, pyFloat, stops, two, WORDS } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";

const PAIRS = [
  ["width", "height"],
  ["price", "count"],
  ["speed", "hours"],
  ["rows", "columns"],
  ["batch", "steps"],
] as const;

/** Questions on Variables, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "py.variables.names",
    concept: "py.variables",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "var-names",
    version: "1",
    make(rng) {
      const [p, q] = rng.pick(PAIRS);
      const a = rng.int(3, 15);
      const b = rng.int(2, 12);
      const result = rng.pick(["total", "result", "answer"]);
      const code = `${p} = ${a}\n${q} = ${b}\n${result} = ${p} * ${q}\nprint(${result}, ${p} + ${q})\n`;
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code },
        key: { kind: "output", expected: `${a * b} ${a + b}` },
        explanation: `A name stands for the value it was given. ${result} is ${p} * ${q} = ${a} × ${b} = ${a * b}, and ${p} + ${q} is ${a + b}; print puts a space between them.`,
        hints: ["Replace each name by its value.", "print puts a space between its values."],
      };
    },
  },
  {
    id: "py.assignment.reassign",
    concept: "py.assignment",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "var-update",
    version: "1",
    make(rng) {
      const a = rng.int(2, 9);
      const b = rng.int(10, 20);
      const c = rng.int(2, 5);
      const form = rng.int(0, 2);
      if (form === 0) {
        const code = `x = ${a}\nx = x + ${b}\nx = x * ${c}\nprint(x)\n`;
        return {
          prompt: "What does this program print?",
          question: { kind: "output", code },
          key: { kind: "output", expected: String((a + b) * c) },
          explanation: `Python works out the right side with the value x has now, then gives x the result. x becomes ${a}, then ${a} + ${b} = ${a + b}, then ${a + b} × ${c} = ${(a + b) * c}.`,
          hints: ["The right side uses the value x has at that moment.", "Keep a running note of x after each line."],
        };
      }
      if (form === 1) {
        const code = `a = ${a}\nb = ${b}\na = b\nb = a\nprint(a, b)\n`;
        return {
          prompt: "This program tries to swap a and b. What does it print?",
          question: { kind: "output", code },
          key: { kind: "output", expected: `${b} ${b}` },
          explanation: `After a = b, both names refer to ${b}, and ${a} is gone. Then b = a gives b the value a has now, ${b}. So both print as ${b}.`,
          hints: ["After line 3, what is a?", "Does anything still remember the first value of a?"],
        };
      }
      const code = `x = ${a}\ny = x\nx = ${b}\nprint(x, y)\n`;
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code },
        key: { kind: "output", expected: `${b} ${a}` },
        explanation: `y = x gives y the value x had at that moment, ${a}. Giving x a new value afterwards does not change y.`,
        hints: ["y = x copies the value x has on that line.", "Does changing x later change y?"],
      };
    },
  },
  {
    id: "py.tracing.value",
    concept: "py.tracing",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "var-trace",
    version: "1",
    make(rng) {
      const start = rng.int(20, 40);
      const steps: { code: string; apply: (t: number) => number }[] = rng.shuffle([
        (() => {
          const k = rng.int(3, 15);
          return { code: `total = total + ${k}`, apply: (t: number) => t + k };
        })(),
        (() => {
          const k = rng.int(2, 4);
          return { code: `total = total * ${k}`, apply: (t: number) => t * k };
        })(),
        (() => {
          const k = rng.int(2, 5);
          return { code: `total = total - ${k}`, apply: (t: number) => t - k };
        })(),
        (() => {
          const k = rng.int(2, 3);
          return { code: `total = total // ${k}`, apply: (t: number) => Math.floor(t / k) };
        })(),
      ]);
      const step = rng.int(2, 5);
      const code = `step = ${step}\ntotal = ${start}\n${steps[0].code}\n${steps[1].code}\ntotal = total + step\n${steps[2].code}\n${steps[3].code}\n`;
      let traced = start;
      traced = steps[0].apply(traced);
      traced = steps[1].apply(traced);
      traced += step;
      traced = steps[2].apply(traced);
      traced = steps[3].apply(traced);
      return {
        prompt: "What is the value of `total` after this runs?",
        question: { kind: "number", code },
        key: { kind: "number", value: traced },
        explanation:
          "Trace it line by line, keeping a table of each name's value: each line works out its right side with the values so far, then updates total.",
        hints: ["Write down total after every line.", "// rounds down to a whole number."],
        run: { value: "total" },
      };
    },
  },
];

const lines = (xs: string[]) => xs.join("\n") + "\n";

const more: Generator[] = [
  // Names for values.
  quick({
    id: "py.variables.use",
    concept: "py.variables",
    slot: "var-names",
    difficulty: -0.5,
    make(rng) {
      const [p, q] = rng.pick(PAIRS);
      const a = rng.int(2, 30);
      const b = rng.int(2, 12);
      return output(
        lines([`${p} = ${a}`, `${q} = ${b}`, `print(${p} * ${q})`, `print("${p}", ${p})`]),
        `${a * b}\n${p} ${a}`,
        {
          explanation: `Without quotes, ${p} is a name, and Python uses the value it refers to, ${a}. With quotes, "${p}" is just the text ${p}.`,
          hints: ["Which words are names, and which are text in quotes?", "A name is replaced by its value."],
        },
      );
    },
  }),
  quick({
    id: "py.variables.valid-names",
    concept: "py.variables",
    slot: "var-names",
    make(rng) {
      const good = rng
        .shuffle(["max_steps", "_total", "layer2", "learning_rate", "x1", "Total", "batch_size"])
        .slice(0, rng.int(1, 4));
      const bad = rng
        .shuffle(["2nd_layer", "max-steps", "learning rate", "for", "class", "3d", "total$", "if"])
        .slice(0, 5 - good.length);
      const names = rng.shuffle([...good, ...bad]);
      return number(
        `How many of these are allowed as Python names? ${names.map((n) => `\`${n}\``).join(", ")}`,
        good.length,
        {
          explanation: `Names are made of letters, digits and underscores, must not start with a digit, and must not be a reserved word such as for, if or class. The allowed ones are ${good.join(", ")}.`,
          hints: [
            "Look for characters other than letters, digits and underscores.",
            "Does any start with a digit, or is any a word Python keeps for itself?",
          ],
          check: `sum(n.isidentifier() and not __import__("keyword").iskeyword(n) for n in ${JSON.stringify(names)})`,
        },
      );
    },
  }),
  quick({
    id: "py.variables.capitals",
    concept: "py.variables",
    slot: "var-names",
    make(rng) {
      const name = rng.pick(["total", "count", "score", "price", "steps"]);
      const n = rng.int(2, 99);
      const capital = name[0].toUpperCase() + name.slice(1);
      const wrongCase = rng.next() < 0.6;
      const right = wrongCase ? stops("NameError") : prints(String(n));
      return choice(
        rng,
        "How does this program end?",
        right,
        [stops("NameError"), prints(String(n)), prints(name), stops("SyntaxError")],
        {
          code: lines([`${wrongCase ? capital : name} = ${n}`, `print(${name})`]),
          run: wrongCase ? "error" : "stdout",
          explanation: wrongCase
            ? `Capitals count: ${capital} and ${name} are different names. Only ${capital} was given a value, so print(${name}) stops with NameError.`
            : `The name is spelt the same way on both lines, so print shows the value it refers to, ${n}.`,
          hints: [
            "Compare the two names letter by letter, capitals included.",
            "Does Python treat Total and total as the same name?",
          ],
        },
      );
    },
  }),
  quick({
    id: "py.variables.quotes",
    concept: "py.variables",
    slot: "var-update",
    make(rng) {
      const [w, v] = two(rng, WORDS);
      const name = rng.pick(["name", "word", "label", "title"]);
      return output(
        lines([
          `${name} = "${w}"`,
          `print(${name})`,
          `print("${name}")`,
          `${name} = "${v}"`,
          `print(${name}, "${name}")`,
        ]),
        `${w}\n${name}\n${v} ${name}`,
        {
          explanation: `${name} without quotes is the name, so print shows the text it refers to at that moment. "${name}" in quotes is just the text \`${name}\`. Assigning again makes ${name} refer to "${v}".`,
          hints: ["Quotes make text; no quotes make a name.", "Which value does the name refer to on each line?"],
        },
      );
    },
  }),
  short({
    id: "py.variables.error-line",
    seconds: 120,
    concept: "py.variables",
    slot: "var-names",
    make(rng) {
      const [p, q] = rng.pick(PAIRS);
      const a = rng.int(2, 20);
      const b = rng.int(2, 20);
      const slip = rng.pick([
        (n: string) => n[0].toUpperCase() + n.slice(1),
        (n: string) => n + "s",
        (n: string) => n.slice(0, -1),
      ]);
      const code = [`${p} = ${a}`, `${q} = ${b}`, `print(${p} + ${q})`, `area = ${p} * ${q}`, `print(area)`];
      const at = rng.int(2, 4);
      const target = at === 4 ? "area" : rng.pick([p, q]);
      code[at] = code[at].replace(new RegExp(`\\b${target}\\b`), slip(target));
      return number("This program stops with `NameError`. Which line does the error point to?", at + 1, {
        code: lines(code),
        run: "line",
        explanation: `Line ${at + 1} uses a name that was never given a value: it is spelt differently from the one assigned earlier. Python reads names exactly, letter by letter and capital by capital.`,
        hints: ["Compare each name used with the names assigned above it.", "Capitals and single letters count."],
      });
    },
  }),
  slow({
    id: "py.variables.write-rectangle",
    concept: "py.variables",
    slot: "var-write-celsius",
    make(rng) {
      const w = rng.int(3, 40);
      const h = rng.int(3, 40);
      return program(
        `Set \`area\` to the area of the rectangle and \`perimeter\` to the distance round it, working both out from \`width\` and \`height\`, then print them on one line.`,
        {
          fileName: "rectangle.py",
          starterCode: lines([`width = ${w}`, `height = ${h}`, `area = 0`, `perimeter = 0`, `print(area, perimeter)`]),
          tests: withTries(
            `def test_area():\n    expect_equal(area, ${w * h})\n\n\ndef test_perimeter():\n    expect_equal(perimeter, ${2 * (w + h)})\n\n\ndef test_prints_them():\n    expect_equal(output(), "${w * h} ${2 * (w + h)}\\n")\n`,
            [
              [1, 1],
              [rng.int(41, 90), rng.int(3, 40)],
            ].map(([ow, oh]) => ({
              set: { width: `${ow}`, height: `${oh}` },
              names: { area: `${ow * oh}`, perimeter: `${2 * (ow + oh)}` },
              prints: `${ow * oh} ${2 * (ow + oh)}\n`,
            })),
          ),
        },
        lines([
          `width = ${w}`,
          `height = ${h}`,
          `area = width * height`,
          `perimeter = 2 * (width + height)`,
          `print(area, perimeter)`,
        ]),
        ["Area is width times height.", "The perimeter is two widths and two heights."],
      );
    },
  }),
  slow({
    id: "py.variables.fix-names",
    concept: "py.variables",
    slot: "var-names",
    make(rng) {
      const [first, second] = rng
        .shuffle([
          { bad: "learning rate", good: "learning_rate", value: rng.pick(["0.1", "0.5", "0.25"]) },
          { bad: "max-steps", good: "max_steps", value: String(rng.int(2, 9) * 100) },
          { bad: "batch size", good: "batch_size", value: String(rng.pick([16, 32, 64, 128])) },
          { bad: "2nd_size", good: "second_size", value: String(rng.int(2, 99)) },
        ])
        .slice(0, 2);
      const product = Number(first.value) * Number(second.value);
      return program(
        `Python cannot run this program, because two of its names are not allowed. Rename them \`${first.good}\` and \`${second.good}\`, everywhere they appear, so that it runs.`,
        {
          fileName: "names.py",
          starterCode: lines([
            `${first.bad} = ${first.value}`,
            `${second.bad} = ${second.value}`,
            `print(${first.bad} * ${second.bad})`,
          ]),
          tests: `def test_first_name():\n    expect_close(${first.good}, ${first.value})\n\n\ndef test_second_name():\n    expect_close(${second.good}, ${second.value})\n\n\ndef test_prints_product():\n    expect_close(float(output()), ${product})\n`,
        },
        lines([
          `${first.good} = ${first.value}`,
          `${second.good} = ${second.value}`,
          `print(${first.good} * ${second.good})`,
        ]),
        [
          "Names may hold letters, digits and underscores only, and must not start with a digit.",
          "Use an underscore wherever there is a space or a hyphen.",
        ],
      );
    },
  }),
  short({
    id: "py.variables.case",
    seconds: 120,
    concept: "py.variables",
    slot: "var-names",
    make(rng) {
      const name = rng.pick(["count", "total", "score", "size"]);
      const [a, b, c] = [rng.int(1, 9), rng.int(10, 50), rng.int(100, 500)];
      const upper = name.toUpperCase();
      const title = name[0].toUpperCase() + name.slice(1);
      return output(
        lines([
          `${name} = ${a}`,
          `${title} = ${b}`,
          `${upper} = ${c}`,
          `${name} = ${name} + ${title}`,
          `print(${name}, ${upper})`,
        ]),
        `${a + b} ${c}`,
        {
          explanation: `${name}, ${title} and ${upper} are three different names, because capitals count. ${name} becomes ${a} + ${b} = ${a + b}, and ${upper} still refers to ${c}.`,
          hints: ["Are these one name or three?", "Keep a separate note for each spelling."],
        },
      );
    },
  }),

  // Assignment: the right side first, then the name.
  quick({
    id: "py.assignment.augmented",
    concept: "py.assignment",
    slot: "var-update",
    make(rng) {
      const [a, b, c, d] = [rng.int(2, 12), rng.int(2, 15), rng.int(2, 4), rng.int(1, 9)];
      const ops = rng.shuffle([
        { code: `x += ${b}`, f: (x: number) => x + b },
        { code: `x *= ${c}`, f: (x: number) => x * c },
        { code: `x -= ${d}`, f: (x: number) => x - d },
      ]);
      const value = ops.reduce((x, op) => op.f(x), a);
      return output(lines([`x = ${a}`, ...ops.map((o) => o.code), `print(x)`]), String(value), {
        explanation: `x += ${b} is short for x = x + ${b}, and *= and -= work the same way. Updating x one line at a time from ${a}: ${ops.reduce((acc, op) => [...acc, op.f(acc[acc.length - 1])], [a]).join(", ")}.`,
        hints: ["x += 5 means x = x + 5.", "Note the value of x after every line."],
      });
    },
  }),
  quick({
    id: "py.assignment.no-link",
    concept: "py.assignment",
    slot: "var-trace",
    make(rng) {
      const p = rng.int(2, 20);
      let q = rng.int(2, 20);
      if (q === p) q += 1;
      const k = rng.int(2, 5);
      return output(lines([`a = ${p}`, `b = a * ${k}`, `a = ${q}`, `print(a, b)`]), `${q} ${p * k}`, {
        explanation: `b = a * ${k} works out ${p} × ${k} = ${p * k} and gives b that number. b does not remember where it came from, so changing a afterwards leaves b at ${p * k}.`,
        hints: ["What number does b hold right after line 2?", "Does assigning a new value to a change b?"],
      });
    },
  }),
  quick({
    id: "py.assignment.count-up",
    concept: "py.assignment",
    slot: "var-update",
    make(rng) {
      const start = rng.int(0, 10);
      const ups = Array.from({ length: rng.int(3, 6) }, () =>
        rng.pick(["count = count + 1", "count += 1", "count += 2", "count = count - 1"]),
      );
      const value = ups.reduce((c, line) => c + (line.endsWith("- 1") ? -1 : line.endsWith("2") ? 2 : 1), start);
      return number("What is `count` after this runs?", value, {
        code: lines([`count = ${start}`, ...ups]),
        run: { value: "count" },
        explanation:
          "Each line works out the right side with the value count has now, then makes count refer to the result. += and -= are shorthand for the same thing.",
        hints: ["Keep a running note of count.", "count += 2 adds 2 to whatever count is now."],
      });
    },
  }),
  quick({
    id: "py.assignment.floor-update",
    concept: "py.assignment",
    slot: "var-update",
    make(rng) {
      const k = rng.int(2, 5);
      const m = rng.int(3, 9);
      const n = rng.int(50, 500);
      const value = Math.floor(n / k) % m;
      return output(lines([`n = ${n}`, `n //= ${k}`, `n %= ${m}`, `print(n)`]), String(value), {
        explanation: `n //= ${k} makes n refer to ${n} // ${k} = ${Math.floor(n / k)}. Then n %= ${m} makes it ${Math.floor(n / k)} % ${m} = ${value}.`,
        hints: ["n //= 3 means n = n // 3.", "Each line starts from the value the line before left."],
      });
    },
  }),
  quick({
    id: "py.assignment.kinds",
    concept: "py.assignment",
    slot: "var-update",
    make(rng) {
      const b = rng.int(2, 9);
      const a = rng.int(2, 9);
      const c = rng.int(5, 40);
      return output(
        lines([`x = ${a * b}`, `x /= ${b}`, `y = ${c}`, `y //= 2`, `print(x, y)`]),
        `${pyFloat(a)} ${Math.floor(c / 2)}`,
        {
          explanation: `x /= ${b} is x = x / ${b}, and / always gives a float, so x becomes ${pyFloat(a)}. y //= 2 keeps an int: ${Math.floor(c / 2)}.`,
          hints: ["Which operator is hiding in /= and in //=?", "Does / ever give an int?"],
        },
      );
    },
  }),
  short({
    id: "py.assignment.weight",
    seconds: 105,
    concept: "py.assignment",
    slot: "var-update",
    make(rng) {
      const w = rng.int(2, 12);
      const lr = rng.pick([0.5, 0.25, 0.125]);
      const grad = rng.int(-8, 8) || 4;
      const value = w - lr * grad;
      return number("What is `w` after this runs?", value, {
        code: lines([`w = ${w}`, `learning_rate = ${lr}`, `gradient = ${grad}`, `w = w - learning_rate * gradient`]),
        run: { value: "w" },
        explanation: `The right side is worked out first, with the current w: ${w} − ${lr} × ${grad < 0 ? `(${grad})` : grad} = ${w} − ${lr * grad < 0 ? `(${lr * grad})` : lr * grad} = ${value}. Then w is made to refer to that.`,
        hints: ["Work out the whole right side first, with w as it is now.", "* comes before -."],
      });
    },
  }),
  slow({
    id: "py.assignment.write-score",
    concept: "py.assignment",
    slot: "var-write-celsius",
    make(rng) {
      const [s, b, p] = [rng.int(10, 60), rng.int(5, 20), rng.int(1, 9)];
      return program(
        `Update \`score\` in three steps, each a line that changes it: add \`bonus\` to it, then double it, then take \`penalty\` away. Print it at the end.`,
        {
          fileName: "score.py",
          starterCode: lines([
            `score = ${s}`,
            `bonus = ${b}`,
            `penalty = ${p}`,
            `# Update score here.`,
            `print(score)`,
          ]),
          tests: withTries(
            `def test_score():\n    expect_equal(score, ${(s + b) * 2 - p})\n\n\ndef test_others_unchanged():\n    expect_equal((bonus, penalty), (${b}, ${p}))\n\n\ndef test_prints_score():\n    expect_equal(output(), "${(s + b) * 2 - p}\\n")\n`,
            [
              [rng.int(61, 99), rng.int(21, 40), rng.int(10, 30)],
              [0, 0, 1],
            ].map(([os, ob, op]) => ({
              set: { score: `${os}`, bonus: `${ob}`, penalty: `${op}` },
              names: { score: `${(os + ob) * 2 - op}` },
              prints: `${(os + ob) * 2 - op}\n`,
            })),
          ),
        },
        lines([
          `score = ${s}`,
          `bonus = ${b}`,
          `penalty = ${p}`,
          `score += bonus`,
          `score *= 2`,
          `score -= penalty`,
          `print(score)`,
        ]),
        ["score += bonus adds bonus to score.", "Each step starts from the value the step before left."],
      );
    },
  }),
  slow({
    id: "py.assignment.write-rotate",
    concept: "py.assignment",
    slot: "var-write-celsius",
    difficulty: 1,
    make(rng) {
      const [x, y, z] = rng.shuffle(WORDS).slice(0, 3);
      return program(
        `Rotate the three values: \`a\` should end up with what \`b\` holds, \`b\` with what \`c\` holds, and \`c\` with what \`a\` held. Use assignment, and do not type any of the words again.`,
        {
          fileName: "rotate.py",
          starterCode: lines([`a = "${x}"`, `b = "${y}"`, `c = "${z}"`, `# Rotate them here.`, `print(a, b, c)`]),
          tests: withTries(
            `def test_a():\n    expect_equal(a, "${y}")\n\n\ndef test_b():\n    expect_equal(b, "${z}")\n\n\ndef test_c():\n    expect_equal(c, "${x}")\n`,
            [rng.shuffle(WORDS.filter((word) => ![x, y, z].includes(word))).slice(0, 3)].map(([p, q, r]) => ({
              set: { a: pyText(p), b: pyText(q), c: pyText(r) },
              names: { a: pyText(q), b: pyText(r), c: pyText(p) },
              prints: `${q} ${r} ${p}\n`,
            })),
          ),
        },
        lines([`a = "${x}"`, `b = "${y}"`, `c = "${z}"`, `old_a = a`, `a = b`, `b = c`, `c = old_a`, `print(a, b, c)`]),
        [
          "Once a is given b's value, its old value is gone unless another name still refers to it.",
          "Keep a's value in a new name first.",
        ],
      );
    },
  }),

  // Tracing: a table of values, line by line.
  quick({
    id: "py.tracing.two-names",
    concept: "py.tracing",
    slot: "var-trace",
    make(rng) {
      const p = rng.int(2, 9);
      const q = rng.int(1, 5);
      const a1 = p;
      const b1 = a1 + q;
      const a2 = a1 * b1;
      const b2 = b1 - a2;
      return output(lines([`a = ${p}`, `b = a + ${q}`, `a = a * b`, `b = b - a`, `print(a, b)`]), `${a2} ${b2}`, {
        explanation: `Trace it: a is ${a1}, then b is ${b1}, then a becomes ${a1} × ${b1} = ${a2}, then b becomes ${b1} − ${a2} = ${b2}. Each line uses the values left by the lines above it.`,
        hints: ["Write a table with a column for a and a column for b.", "Line 4 uses the new value of a."],
      });
    },
  }),
  quick({
    id: "py.tracing.print-each",
    concept: "py.tracing",
    slot: "var-trace",
    make(rng) {
      const a = rng.int(2, 20);
      const k = rng.int(2, 4);
      const b = rng.int(1, 15);
      const steps = [a, a * k, a * k - b];
      return output(
        lines([`x = ${a}`, `print(x)`, `x = x * ${k}`, `print(x)`, `x = x - ${b}`, `print(x)`]),
        steps.join("\n"),
        {
          explanation: `Each print shows x as it is at that moment: ${steps.join(", then ")}.`,
          hints: ["What is x at each print?", "Each update starts from the value x has just before it."],
        },
      );
    },
  }),
  quick({
    id: "py.tracing.temp-swap",
    concept: "py.tracing",
    slot: "var-trace",
    make(rng) {
      const [p, q] = two(rng, WORDS);
      return output(
        lines([`a = "${p}"`, `b = "${q}"`, `t = a`, `a = b`, `b = t`, `print(a, b, t)`]),
        `${q} ${p} ${p}`,
        {
          explanation: `t keeps a's first value, ${p}. a then takes b's value, ${q}, and b takes t's, ${p}. t itself still refers to ${p}.`,
          hints: ["Trace three columns: a, b and t.", "Does t change after line 3?"],
        },
      );
    },
  }),
  quick({
    id: "py.tracing.final",
    concept: "py.tracing",
    slot: "var-trace",
    make(rng) {
      const [x0, y0] = [rng.int(2, 9), rng.int(2, 9)];
      const k = rng.int(2, 5);
      const code = [`x = ${x0}`, `y = ${y0}`, `x = x + y`, `y = x - y`, `x = x * ${k}`];
      const x1 = x0 + y0;
      const y1 = x1 - y0;
      const x2 = x1 * k;
      const ask = rng.pick(["x", "y"]);
      return number(`What is \`${ask}\` after this runs?`, ask === "x" ? x2 : y1, {
        code: lines(code),
        run: { value: ask },
        explanation: `Trace it: x is ${x0} and y is ${y0}; x becomes ${x1}; y becomes ${x1} − ${y0} = ${y1}; x becomes ${x1} × ${k} = ${x2}.`,
        hints: ["Keep a table of x and y after every line.", "Line 4 uses the new x."],
      });
    },
  }),
  quick({
    id: "py.tracing.counter",
    concept: "py.tracing",
    slot: "var-trace",
    make(rng) {
      const s = rng.int(0, 20);
      const k = rng.int(1, 5);
      const code = [
        `count = ${s}`,
        `step = ${k}`,
        `count = count + step`,
        `step = step * 2`,
        `count = count + step`,
        `step = step * 2`,
        `count = count + step`,
      ];
      const value = s + k + 2 * k + 4 * k;
      return number("What is `count` after this runs?", value, {
        code: lines(code),
        run: { value: "count" },
        explanation: `step doubles between the additions, so count grows by ${k}, then ${2 * k}, then ${4 * k}: ${s} + ${k} + ${2 * k} + ${4 * k} = ${value}.`,
        hints: ["Trace count and step together.", "Which value of step does each addition use?"],
      });
    },
  }),
  short({
    id: "py.tracing.three-names",
    seconds: 150,
    concept: "py.tracing",
    slot: "var-trace",
    difficulty: 1,
    make(rng) {
      const [x0, y0, z0] = [rng.int(1, 9), rng.int(1, 9), rng.int(1, 9)];
      let [x, y, z] = [x0, y0, z0];
      const code = [`x = ${x0}`, `y = ${y0}`, `z = ${z0}`];
      const steps = rng.shuffle([
        () => ((z = x + y), "z = x + y"),
        () => ((x = z - y), "x = z - y"),
        () => ((y = y * x), "y = y * x"),
        () => ((z = z + x * 2), "z = z + x * 2"),
      ]);
      for (const step of steps) code.push(step());
      const ask = rng.pick(["x", "y", "z"] as const);
      const value = { x, y, z }[ask];
      return number(`What is \`${ask}\` after this runs?`, value, {
        code: lines(code),
        run: { value: ask },
        explanation: `Trace x, y and z after every line, using only the row above each time. At the end x is ${x}, y is ${y} and z is ${z}.`,
        hints: ["Make a table with a column for each name.", "Each line uses the newest values."],
      });
    },
  }),
  slow({
    id: "py.tracing.fix-order",
    concept: "py.tracing",
    slot: "var-write-steps",
    make(rng) {
      let total = rng.int(61, 600);
      if (total % 60 === 0) total += 7;
      const hours = Math.floor(total / 60);
      const minutes = total - hours * 60;
      return program(
        `This program should split \`total\` minutes into whole \`hours\` and the \`minutes\` left over, but two of its lines are in the wrong order. Put them right.`,
        {
          fileName: "order.py",
          starterCode: lines([
            `total = ${total}`,
            `minutes = total - hours * 60`,
            `hours = total // 60`,
            `print(hours, minutes)`,
          ]),
          tests: withTries(
            `def test_hours():\n    expect_equal(hours, ${hours})\n\n\ndef test_minutes():\n    expect_equal(minutes, ${minutes})\n\n\ndef test_prints_both():\n    expect_equal(output(), "${hours} ${minutes}\\n")\n`,
            [rng.int(1, 59), 60 * rng.int(2, 9), rng.int(601, 1500)].map((t) => ({
              set: { total: `${t}` },
              names: { hours: `${Math.floor(t / 60)}`, minutes: `${t % 60}` },
              prints: `${Math.floor(t / 60)} ${t % 60}\n`,
            })),
          ),
        },
        lines([`total = ${total}`, `hours = total // 60`, `minutes = total - hours * 60`, `print(hours, minutes)`]),
        [
          "Trace it: which name is used before it has a value?",
          "A line can only use names that earlier lines have set.",
        ],
      );
    },
  }),
  short({
    id: "py.tracing.descend",
    seconds: 135,
    concept: "py.tracing",
    slot: "var-write-steps",
    make(rng) {
      const target = rng.int(-5, 10);
      const w0 = target + rng.int(6, 30);
      let w = w0;
      const code = [`w = ${w0}`];
      for (let i = 0; i < 3; i++) {
        const grad = w - target;
        code.push(`grad = w - ${br(target)}`, `w = w - grad // 2`);
        w = w - Math.floor(grad / 2);
      }
      return number("This program nudges `w` towards a target three times. What is `w` at the end?", w, {
        code: lines(code),
        run: { value: "w" },
        explanation: `Each round works out how far w is from ${target}, then moves w back by half of that, rounded down. Tracing w through the three rounds ends at ${w}.`,
        hints: ["Trace grad and w together, round by round.", "// rounds down."],
      });
    },
  }),
];

/** A number in code, bracketed when negative. */
function br(n: number) {
  return n < 0 ? `(${n})` : String(n);
}

export const generators = generated([...templates, ...more]);
