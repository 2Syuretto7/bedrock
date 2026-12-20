import "server-only";
import { number, output, program, pyText, quick, short, slow, withTries } from "@/content/make";
import { gcd, WORDS } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** The digits of a positive whole number, last first. */
const digitsFromRight = (n: number) => String(n).split("").reverse().map(Number);

const templates: Generator[] = [
  // while.
  quick({
    id: "py.while.step",
    concept: "py.while",
    slot: "wh-loop",
    difficulty: -0.5,
    make(rng) {
      const up = rng.next() < 0.5;
      const d = rng.int(2, 6);
      const s = up ? rng.int(0, 10) : rng.int(20, 40);
      const passes = rng.int(2, 5);
      // A limit that the counter reaches exactly or overshoots, so <= and < both matter.
      const exact = rng.next() < 0.5;
      const limit = up
        ? s + d * passes + (exact ? 0 : rng.int(1, d - 1))
        : s - d * passes - (exact ? 0 : rng.int(1, d - 1));
      const op = up ? rng.pick(["<", "<="]) : rng.pick([">", ">="]);
      const holds = (n: number) =>
        op === "<" ? n < limit : op === "<=" ? n <= limit : op === ">" ? n > limit : n >= limit;
      const printed: number[] = [];
      let n = s;
      while (holds(n)) {
        printed.push(n);
        n = up ? n + d : n - d;
      }
      return output(
        lines([
          `n = ${s}`,
          `while n ${op} ${limit}:`,
          "    print(n)",
          `    n = n ${up ? "+" : "-"} ${d}`,
          'print("end", n)',
        ]),
        [...printed.map(String), `end ${n}`].join("\n"),
        {
          explanation: `n takes the values ${[...printed, n].join(", ")}. The body runs for each value that passes n ${op} ${limit}, and the first that fails ends the loop; it is still in n when end prints.`,
          hints: ["List the values n takes.", `Check n ${op} ${limit} before every pass, including the last.`],
        },
      );
    },
  }),
  quick({
    id: "py.while.lines",
    concept: "py.while",
    slot: "wh-loop",
    make(rng) {
      const m = rng.int(2, 5);
      const a = rng.int(1, 5);
      const limit = rng.pick([50, 100, 200, 500, 1000]);
      const values: number[] = [];
      for (let x = a; x < limit; x *= m) values.push(x);
      return number("How many lines does this program print?", values.length, {
        code: lines([`x = ${a}`, `while x < ${limit}:`, "    print(x)", `    x = x * ${m}`]),
        run: "lines",
        explanation: `x takes the values ${values.join(", ")}, each below ${limit}, so the body runs ${values.length} times. The next value, ${values.at(-1)! * m}, fails the test and ends the loop.`,
        hints: ["Write down the values x takes.", "Stop at the first value that fails the condition."],
      });
    },
  }),
  quick({
    id: "py.while.final",
    concept: "py.while",
    slot: "wh-stop",
    make(rng) {
      const halve = rng.next() < 0.5;
      const start = rng.int(30, 999);
      const t = halve ? rng.int(1, 9) : rng.int(0, 20);
      const d = rng.int(3, 9);
      let n = start;
      const seen = [n];
      while (n > t) {
        n = halve ? Math.floor(n / 2) : n - d;
        seen.push(n);
      }
      const shown = seen.length > 8 ? [...seen.slice(0, 3), "…", ...seen.slice(-3)] : seen;
      return number("What number does `n` hold after this runs?", n, {
        code: lines([`n = ${start}`, `while n > ${t}:`, `    n = ${halve ? "n // 2" : `n - ${d}`}`]),
        run: { value: "n" },
        explanation: `n goes ${shown.join(", ")}. The loop ends at the first value that is not more than ${t}, which is ${n}.`,
        hints: ["Follow n pass by pass.", `The loop stops at the first value that is not more than ${t}.`],
      });
    },
  }),
  short({
    id: "py.while.digits",
    seconds: 150,
    concept: "py.while",
    slot: "wh-digits",
    make(rng) {
      const n = rng.int(100, 99999);
      const sum = rng.next() < 0.5;
      const ds = digitsFromRight(n);
      if (sum) {
        return output(
          lines([
            `n = ${n}`,
            "total = 0",
            "while n > 0:",
            "    total = total + n % 10",
            "    n = n // 10",
            "print(total)",
          ]),
          String(ds.reduce((a, b) => a + b, 0)),
          {
            explanation: `n % 10 is the last digit and n // 10 drops it, so the loop adds the digits ${ds.join(", ")} one by one, from the right, and stops when n reaches 0.`,
            hints: ["What are n % 10 and n // 10 for a whole number?", "So what does each pass add?"],
          },
        );
      }
      return output(lines([`n = ${n}`, "while n > 0:", "    print(n % 10)", "    n = n // 10"]), ds.join("\n"), {
        explanation: `n % 10 is the last digit and n // 10 is everything before it, so the loop prints the digits of ${n} from the right, one to a line, and stops when n reaches 0.`,
        hints: ["What is n % 10 for a whole number?", "What does n // 10 leave?"],
      });
    },
  }),
  short({
    id: "py.while.euclid",
    seconds: 165,
    concept: "py.while",
    slot: "wh-digits",
    make(rng) {
      const g = rng.int(2, 12);
      let [p, q] = [rng.int(2, 15), rng.int(2, 15)];
      while (gcd(p, q) !== 1 || p === q) [p, q] = [rng.int(2, 15), rng.int(2, 15)];
      const [a0, b0] = p > q ? [g * p, g * q] : [g * q, g * p];
      const rows: string[] = [];
      let [a, b] = [a0, b0];
      while (b !== 0) {
        const r = a % b;
        a = b;
        b = r;
        rows.push(`${a} ${b}`);
      }
      return output(
        lines([
          `a = ${a0}`,
          `b = ${b0}`,
          "while b != 0:",
          "    r = a % b",
          "    a = b",
          "    b = r",
          "    print(a, b)",
          'print("gcd:", a)',
        ]),
        [...rows, `gcd: ${a}`].join("\n"),
        {
          explanation: `This is Euclid's algorithm: each pass replaces a and b by b and a % b, and prints them. The remainders shrink until b is 0, and then a is the greatest common divisor, ${a}.`,
          hints: ["Work out a % b on each pass.", "The loop stops when b becomes 0."],
        },
      );
    },
  }),
  slow({
    id: "py.while.write-multiples",
    concept: "py.while",
    slot: "wh-write",
    make(rng) {
      const k = rng.int(3, 12);
      const limit = k * rng.int(4, 8) + rng.int(0, k - 1);
      const values: number[] = [];
      for (let v = k; v < limit; v += k) values.push(v);
      return program(
        `With a \`while\` loop, print the multiples of ${k} that are below \`limit\`, from ${k} up, one to a line.`,
        {
          fileName: "multiples.py",
          starterCode: `limit = ${limit}\n`,
          tests: withTries(
            `def test_limit_unchanged():\n    expect_equal(limit, ${limit})\n\n\ndef test_lines():\n    expect_equal(output(), "${values.join("\\n")}\\n")\n`,
            // Just past a multiple, on one, and below the first.
            [k + 1, 3 * k, k, limit + 5 * k].map((cap) => {
              let shown = "";
              for (let v = k; v < cap; v += k) shown += `${v}\n`;
              return { set: { limit: `${cap}` }, prints: shown };
            }),
          ),
        },
        `limit = ${limit}\nm = ${k}\nwhile m < limit:\n    print(m)\n    m = m + ${k}\n`,
        [`Start a variable at ${k}.`, `While it is below the limit, print it and add ${k}.`],
      );
    },
  }),
  slow({
    id: "py.while.write-digits",
    concept: "py.while",
    slot: "wh-write",
    make(rng) {
      const n = rng.int(1, 9999999);
      const count = String(n).length;
      return program(
        `With a \`while\` loop and \`//\`, set \`digits\` to how many digits \`n\` has, without turning it into text. Then print \`${n} has ${count} digits\`.`,
        {
          fileName: "digits.py",
          starterCode: `n = ${n}\n`,
          tests: withTries(
            `def test_digits():\n    expect_equal(digits, ${count})\n\n\ndef test_line():\n    expect_equal(output(), "${n} has ${count} digits\\n")\n`,
            [1, 10, 99, 100000, 12345678901].map((m) => ({
              set: { n: `${m}` },
              names: { digits: `${String(m).length}` },
              prints: `${m} has ${String(m).length} digits\n`,
            })),
          ),
        },
        `n = ${n}\ndigits = 0\nm = n\nwhile m > 0:\n    m = m // 10\n    digits = digits + 1\nprint(f"{n} has {digits} digits")\n`,
        [
          "n // 10 drops the last digit.",
          "Count the passes until nothing is left, working on a copy so n keeps its value for the print.",
        ],
      );
    },
  }),

  // Accumulators.
  quick({
    id: "py.accumulator.sum",
    concept: "py.accumulator",
    slot: "wh-total",
    difficulty: -0.5,
    make(rng) {
      const a = rng.int(1, 10);
      const d = rng.int(1, 4);
      const count = rng.int(3, 6);
      const b = a + d * (count - 1) + rng.int(0, d - 1);
      const values: number[] = [];
      for (let i = a; i <= b; i += d) values.push(i);
      const total = values.reduce((s, v) => s + v, 0);
      return output(
        lines([
          "total = 0",
          `i = ${a}`,
          `while i <= ${b}:`,
          "    total = total + i",
          `    i = i + ${d}`,
          "print(total)",
        ]),
        String(total),
        {
          explanation: `i takes the values ${values.join(", ")}, and each is added to total, which started at 0: ${values.join(" + ")} = ${total}.`,
          hints: ["Which values does i take?", "Add them up, starting from 0."],
        },
      );
    },
  }),
  quick({
    id: "py.accumulator.count-letter",
    concept: "py.accumulator",
    slot: "wh-total",
    make(rng) {
      const word = rng.pick(WORDS);
      const letter = rng.pick([...new Set(word.split(""))].concat(["z", "q"]));
      const count = word.split("").filter((c) => c === letter).length;
      return output(
        lines([
          `word = "${word}"`,
          "count = 0",
          "i = 0",
          "while i < len(word):",
          `    if word[i] == "${letter}":`,
          "        count = count + 1",
          "    i = i + 1",
          "print(count)",
        ]),
        String(count),
        {
          explanation: `i runs over every index of ${word}, and count goes up by 1 each time the letter there is ${letter}. ${word} has ${count} of them.`,
          hints: ["Which indexes does i take?", `How many times does ${letter} appear in ${word}?`],
        },
      );
    },
  }),
  short({
    id: "py.accumulator.product",
    seconds: 120,
    concept: "py.accumulator",
    slot: "wh-total",
    make(rng) {
      const name = rng.pick(["product", "result", "p"]);
      const step = rng.pick([1, 1, 2]);
      const a = rng.int(1, 5);
      const b = a + step * rng.int(2, 4);
      const values: number[] = [];
      for (let i = a; i <= b; i += step) values.push(i);
      const product = values.reduce((x, y) => x * y, 1);
      return number(`What number does \`${name}\` hold after this runs?`, product, {
        code: lines([
          `${name} = 1`,
          `i = ${a}`,
          `while i <= ${b}:`,
          `    ${name} = ${name} * i`,
          `    i = i + ${step}`,
        ]),
        run: { value: name },
        explanation: `${name} starts at 1, the value that leaves a product unchanged, and is multiplied by each of ${values.join(", ")}: the answer is ${values.join(" × ")} = ${product}.`,
        hints: ["Which values of i does the body see?", "Multiply them together, starting from 1."],
      });
    },
  }),
  slow({
    id: "py.accumulator.write-sum",
    concept: "py.accumulator",
    slot: "wh-write",
    make(rng) {
      const k = rng.int(2, 9);
      const n = rng.int(20, 120);
      const sumTo = (top: number) => {
        let sum = 0;
        for (let v = k; v <= top; v += k) sum += v;
        return sum;
      };
      const total = sumTo(n);
      return program(
        `With a \`while\` loop, set \`total\` to the sum of the multiples of ${k} from ${k} up to \`n\`, including \`n\` if it is one. Then print \`Total: ${total}\` from it.`,
        {
          fileName: "sum_multiples.py",
          starterCode: `n = ${n}\n`,
          tests: withTries(
            `def test_n_unchanged():\n    expect_equal(n, ${n})\n\n\ndef test_total():\n    expect_equal(total, ${total})\n\n\ndef test_line():\n    expect_equal(output(), "Total: ${total}\\n")\n`,
            // Below the first multiple, on one, and just past one.
            [k - 1, 5 * k, 5 * k + 1, n + rng.int(30, 90)].map((top) => ({
              set: { n: `${top}` },
              names: { total: `${sumTo(top)}` },
              prints: `Total: ${sumTo(top)}\n`,
            })),
          ),
        },
        `n = ${n}\ntotal = 0\nm = ${k}\nwhile m <= n:\n    total = total + m\n    m = m + ${k}\nprint(f"Total: {total}")\n`,
        [
          "Start total at 0 before the loop.",
          `Step through ${k}, ${2 * k}, ${3 * k} and so on while you are at most n, adding each.`,
        ],
      );
    },
  }),
  slow({
    id: "py.accumulator.write-count",
    concept: "py.accumulator",
    slot: "wh-write",
    make(rng) {
      const [w1, w2] = [rng.pick(WORDS), rng.pick(WORDS)];
      const text = `${w1} ${w2}`;
      const letter = rng.pick([...new Set(text.replace(" ", "").split(""))]);
      const count = text.split("").filter((c) => c === letter).length;
      return program(
        `Without using \`count\`, set \`found\` to how many times \`"${letter}"\` appears in \`text\`, with a \`while\` loop over its indexes. Then print \`${letter}: ${count}\` from it.`,
        {
          fileName: "count_letter.py",
          starterCode: `text = "${text}"\n`,
          tests: withTries(
            `def test_text_unchanged():\n    expect_equal(text, "${text}")\n\n\ndef test_found():\n    expect_equal(found, ${count})\n\n\ndef test_line():\n    expect_equal(output(), "${letter}: ${count}\\n")\n`,
            ["", letter, `${letter}.${letter}${letter}`, "..."].map((t) => {
              const n = t.split("").filter((c) => c === letter).length;
              return { set: { text: pyText(t) }, names: { found: `${n}` }, prints: `${letter}: ${n}\n` };
            }),
          ),
        },
        `text = "${text}"\nfound = 0\ni = 0\nwhile i < len(text):\n    if text[i] == "${letter}":\n        found = found + 1\n    i = i + 1\nprint(f"${letter}: {found}")\n`,
        [
          "Start a counter at 0, and an index at 0.",
          "While the index is below len(text), look at text[i], then move on by 1.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
