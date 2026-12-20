import "server-only";
import { choice, number, output, program, quick, short, slow, withTries } from "@/content/make";
import { gcd, prints, pyFloat, stops } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";

/** Questions on Python's toolbox, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "py.builtins.abs-round-min-max",
    concept: "py.builtins",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pp-wrap",
    version: "1",
    make(rng) {
      const a = rng.int(3, 50);
      const xs = rng.shuffle([rng.int(-9, 30), rng.int(-9, 30), rng.int(-9, 30)]);
      const k = rng.int(1, 9);
      let m = rng.int(1001, 9999);
      if (m % 10 === 5 || m % 10 === 0) m += 3;
      const x = m / 1000;
      const which = rng.pick(["max", "min"] as const);
      const lines = rng
        .shuffle([
          { code: `print(abs(-${a}), abs(${a - 60}))`, out: `${a} ${Math.abs(a - 60)}` },
          {
            code: `print(${which}(${xs.join(", ")}))`,
            out: String(which === "max" ? Math.max(...xs) : Math.min(...xs)),
          },
          { code: `print(round(${k}.5))`, out: String(k % 2 === 0 ? k : k + 1) },
          { code: `print(round(${x}, 2))`, out: pyFloat(Math.round(m / 10) / 100) },
        ])
        .slice(0, 3);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: lines.map((l) => l.code).join("\n") + "\n" },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation:
          "abs gives the distance from 0, max and min pick the largest and smallest, and round(x, n) keeps n digits after the point. A number exactly halfway rounds to the even neighbour, so round(2.5) is 2 and round(3.5) is 4.",
        hints: ["abs never gives a negative number.", "round sends an exact half to the even neighbour."],
      };
    },
  },
  {
    id: "py.imports.math",
    concept: "py.imports",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pp-ceil",
    version: "1",
    make(rng) {
      const s = rng.int(3, 15);
      const whole = rng.int(2, 30);
      const tenths = rng.int(1, 9);
      const batch = rng.pick([8, 16, 32, 64]);
      const items = batch * rng.int(3, 20) + rng.int(1, batch - 1);
      const lines = rng.shuffle([
        { code: `print(math.sqrt(${s * s}))`, out: pyFloat(s) },
        { code: `print(math.floor(${whole}.${tenths}), math.ceil(${whole}.${tenths}))`, out: `${whole} ${whole + 1}` },
        { code: `print(math.ceil(${items} / ${batch}))`, out: String(Math.ceil(items / batch)) },
      ]);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: `import math\n\n${lines.map((l) => l.code).join("\n")}\n` },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation:
          "import math makes the math module's tools available as math.name. math.sqrt always gives a float, so a whole root prints with .0. math.floor rounds down and math.ceil rounds up, each to an int.",
        hints: ["Does math.sqrt give an int or a float?", "floor rounds down, ceil rounds up."],
      };
    },
  },
  {
    id: "py.bases.bin-hex-int",
    concept: "py.bases",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pp-bases",
    version: "1",
    make(rng) {
      const n = rng.int(5, 60);
      const h = rng.int(26, 255);
      const bits = rng.int(9, 120).toString(2);
      const k = rng.int(1, 40);
      const lines = rng
        .shuffle([
          { code: `print(bin(${n}))`, out: `0b${n.toString(2)}` },
          { code: `print(hex(${h}))`, out: `0x${h.toString(16)}` },
          { code: `print(int("${bits}", 2))`, out: String(Number.parseInt(bits, 2)) },
          { code: `print(f"{${k}:08b}")`, out: k.toString(2).padStart(8, "0") },
        ])
        .slice(0, 3);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: lines.map((l) => l.code).join("\n") + "\n" },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation:
          "bin and hex give text with 0b or 0x in front, with hex digits in small letters. int(text, 2) reads text as binary. The format :08b writes a number in binary, padded with zeros to 8 digits.",
        hints: ["bin puts 0b in front, and hex puts 0x.", ":08b pads with zeros on the left to 8 binary digits."],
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
/** Python's round of k + 0.5: the even neighbour. */
const roundHalf = (k: number) => (k % 2 === 0 ? k : k + 1);
const hex2 = (n: number) => n.toString(16).padStart(2, "0");

const more: Generator[] = [
  // Built-in functions.
  quick({
    id: "py.builtins.max-min",
    concept: "py.builtins",
    slot: "pp-builtins",
    difficulty: -0.5,
    make(rng) {
      const xs = Array.from({ length: rng.int(3, 5) }, () => rng.int(-30, 40));
      const ys = Array.from({ length: 3 }, () => rng.int(-20, 20));
      const { code, out } = run([
        { code: `max(${xs.join(", ")})`, out: String(Math.max(...xs)) },
        { code: `min(${xs.join(", ")})`, out: String(Math.min(...xs)) },
        { code: `max(${ys.join(", ")}) - min(${ys.join(", ")})`, out: String(Math.max(...ys) - Math.min(...ys)) },
      ]);
      return output(code, out, {
        explanation:
          "max gives the largest of its values and min the smallest, however many there are. Negative numbers are smaller the further they are from 0.",
        hints: [
          "Which value is furthest right on the number line, and which furthest left?",
          "Work out max and min before subtracting.",
        ],
      });
    },
  }),
  quick({
    id: "py.builtins.round-half",
    concept: "py.builtins",
    slot: "pp-round",
    make(rng) {
      const ks = Array.from({ length: 3 }, () => rng.int(0, 12));
      const { code, out } = run(ks.map((k) => ({ code: `round(${k}.5)`, out: String(roundHalf(k)) })));
      return output(code, out, {
        explanation: `A number exactly halfway between two whole numbers goes to the even one: ${ks.map((k) => `${k}.5 goes to ${roundHalf(k)}`).join(", ")}.`,
        hints: ["Which of the two neighbours is even?", "Python does not always round a half up."],
      });
    },
  }),
  quick({
    id: "py.builtins.abs",
    concept: "py.builtins",
    slot: "pp-builtins",
    make(rng) {
      const [a, b] = [rng.int(-20, 20), rng.int(-20, 20)];
      const c = rng.int(-99, -1);
      const { code, out } = run(
        rng.shuffle([
          { code: `abs(${a} - ${b < 0 ? `(${b})` : b})`, out: String(Math.abs(a - b)) },
          { code: `abs(${c})`, out: String(-c) },
          { code: `abs(${c}) + ${c}`, out: "0" },
        ]),
      );
      return output(code, out, {
        explanation:
          "abs gives the distance from 0, so it is never negative. A negative number plus its absolute value is 0.",
        hints: ["Work out what is inside the brackets first.", "abs never gives a negative number."],
      });
    },
  }),
  quick({
    id: "py.builtins.nested",
    concept: "py.builtins",
    slot: "pp-builtins",
    make(rng) {
      const a = rng.int(2, 40);
      const b = rng.int(2, 40);
      let m = rng.int(1001, 9999);
      if (m % 1000 === 500) m += 7;
      const x = m / 1000;
      const c = rng.int(1, 12);
      const { code, out } = run(
        rng.shuffle([
          { code: `max(abs(-${a}), ${b})`, out: String(Math.max(a, b)) },
          { code: `min(round(${x}), ${c})`, out: String(Math.min(Math.round(x), c)) },
          { code: `abs(min(-${a}, -${b}))`, out: String(Math.max(a, b)) },
        ]),
      );
      return output(code, out, {
        explanation: "Work from the inside out: the innermost function's result is the value the outer one is given.",
        hints: ["Start with the innermost brackets.", "round with no second number gives the nearest whole number."],
      });
    },
  }),
  short({
    id: "py.builtins.round-column",
    seconds: 75,
    concept: "py.builtins",
    slot: "pp-round",
    make(rng) {
      const ks = Array.from({ length: 4 }, () => rng.int(0, 9));
      const total = ks.reduce((s, k) => s + roundHalf(k), 0);
      return number("What is `total` after this runs?", total, {
        code: `total = ${ks.map((k) => `round(${k}.5)`).join(" + ")}\n`,
        run: { value: "total" },
        explanation: `Each half goes to its even neighbour: ${ks.map((k) => `${k}.5 to ${roundHalf(k)}`).join(", ")}. They add to ${total}. Rounding every half up would have given ${ks.reduce((s, k) => s + k + 1, 0)}.`,
        hints: ["Round each one on its own first.", "Which neighbour of each is even?"],
      });
    },
  }),
  slow({
    id: "py.builtins.write-spread",
    concept: "py.builtins",
    slot: "pp-fix-import",
    make(rng) {
      const xs = Array.from({ length: 5 }, () => rng.int(-40, 60));
      const names = ["a", "b", "c", "d", "e"];
      return program(
        `Set \`spread\` to the largest of the five readings minus the smallest, using \`max\` and \`min\`, and print it. A different set of readings should still give the right answer.`,
        {
          fileName: "spread.py",
          starterCode: lines([...xs.map((x, i) => `${names[i]} = ${x}`), `spread = 0`, `print(spread)`]),
          tests: withTries(
            `def test_spread():\n    expect_equal(spread, ${Math.max(...xs) - Math.min(...xs)})\n\n\ndef test_prints_it():\n    expect_equal(output(), "${Math.max(...xs) - Math.min(...xs)}\\n")\n`,
            [[5, 5, 5, 5, 5], [100, -100, 0, 1, 2], Array.from({ length: 5 }, () => rng.int(-40, 60))].map((ys) => ({
              set: Object.fromEntries(ys.map((y, i) => [names[i], `${y}`])),
              names: { spread: `${Math.max(...ys) - Math.min(...ys)}` },
              prints: `${Math.max(...ys) - Math.min(...ys)}\n`,
            })),
          ),
        },
        lines([
          ...xs.map((x, i) => `${names[i]} = ${x}`),
          `spread = max(a, b, c, d, e) - min(a, b, c, d, e)`,
          `print(spread)`,
        ]),
        ["max(a, b, c, d, e) gives the largest of the five.", "The spread is the largest minus the smallest."],
      );
    },
  }),

  // Importing a module.
  quick({
    id: "py.imports.ceil-batches",
    concept: "py.imports",
    slot: "pp-ceil",
    make(rng) {
      const b = rng.pick([8, 16, 32, 50, 64, 100]);
      let n = rng.int(b * 2, b * 40);
      if (n % b === 0) n += rng.int(1, b - 1);
      const { code, out } = run([
        { code: `${n} // ${b}`, out: String(Math.floor(n / b)) },
        { code: `math.ceil(${n} / ${b})`, out: String(Math.ceil(n / b)) },
      ]);
      return output(
        `import math\n\n${code}`,
        out,
        {
          explanation: `${n} examples make ${Math.floor(n / b)} full batches of ${b} with ${n % b} left over. math.ceil rounds up, so it counts that last smaller batch too: ${Math.ceil(n / b)}.`,
          hints: ["// gives only the full batches.", "math.ceil rounds up to the next whole number."],
        },
        `${n} examples go into batches of ${b}. What does this program print?`,
      );
    },
  }),
  quick({
    id: "py.imports.which-error",
    concept: "py.imports",
    slot: "pp-gcd",
    make(rng) {
      const n = rng.pick([4, 9, 16, 25, 36, 49, 64, 81, 100]);
      const form = rng.pick([
        {
          code: [`import math`, `print(math.squareroot(${n}))`],
          end: stops("AttributeError"),
          run: "error" as const,
          why: "math has no attribute called squareroot: the name after the dot is wrong, so Python stops with AttributeError.",
        },
        {
          code: [`print(math.sqrt(${n}))`],
          end: stops("NameError"),
          run: "error" as const,
          why: "math was never imported, so the name math has no value: NameError.",
        },
        {
          code: [`import math`, `print(sqrt(${n}))`],
          end: stops("NameError"),
          run: "error" as const,
          why: "sqrt lives inside math, so it must be reached as math.sqrt. On its own, sqrt is a name with no value: NameError.",
        },
        {
          code: [`import math`, `print(math.sqrt(${n}))`],
          end: prints(pyFloat(Math.sqrt(n))),
          run: "stdout" as const,
          why: `math.sqrt gives a float, even for a perfect square: ${pyFloat(Math.sqrt(n))}.`,
        },
      ]);
      return choice(
        rng,
        "How does this program end?",
        form.end,
        [stops("AttributeError"), stops("NameError"), prints(pyFloat(Math.sqrt(n))), prints(String(Math.sqrt(n)))],
        {
          code: lines(form.code),
          run: form.run,
          explanation: form.why,
          hints: ["Is math imported before it is used?", "Is the name after the dot one that math has?"],
        },
      );
    },
  }),
  quick({
    id: "py.imports.gcd",
    concept: "py.imports",
    slot: "pp-gcd",
    make(rng) {
      const g = rng.int(2, 30);
      let x: number;
      let y: number;
      do {
        x = rng.int(2, 20);
        y = rng.int(2, 20);
      } while (x === y || gcd(x, y) !== 1);
      const [a, b] = [g * x, g * y];
      return output(
        lines([
          `import math`,
          ``,
          `print(math.gcd(${a}, ${b}))`,
          `print(${a} // math.gcd(${a}, ${b}), ${b} // math.gcd(${a}, ${b}))`,
        ]),
        `${g}\n${x} ${y}`,
        {
          explanation: `math.gcd gives the greatest common divisor, ${g}. Dividing both numbers by it puts the ratio in simplest form, ${x} : ${y}.`,
          hints: ["What is the largest number dividing both?", "Divide each number by it."],
        },
      );
    },
  }),
  quick({
    id: "py.imports.pi",
    concept: "py.imports",
    slot: "pp-gcd",
    make(rng) {
      const k = rng.int(1, 5);
      const r = rng.int(2, 9);
      return output(
        lines([`import math`, ``, `print(round(math.pi, ${k}))`, `print(math.floor(math.pi * ${r}))`]),
        `${pyFloat(Number(Math.PI.toFixed(k)))}\n${Math.floor(Math.PI * r)}`,
        {
          explanation: `math.pi is π to about 16 digits, 3.14159265…. Rounded to ${k} ${k === 1 ? "place" : "places"} it is ${pyFloat(Number(Math.PI.toFixed(k)))}. π × ${r} is about ${(Math.PI * r).toFixed(2)}, and math.floor rounds it down to ${Math.floor(Math.PI * r)}.`,
          hints: ["π is 3.14159265…", "math.floor rounds down to a whole number."],
        },
      );
    },
  }),
  slow({
    id: "py.imports.write-batches",
    concept: "py.imports",
    slot: "pp-fix-import",
    make(rng) {
      const b = rng.pick([16, 32, 64, 128]);
      let n = rng.int(b * 3, b * 50);
      if (n % b === 0) n += rng.int(1, b - 1);
      return program(
        `There are ${n} examples, in batches of ${b}, and the last batch may be smaller. This program prints too few batches. Use \`math.ceil\` to print the right number.`,
        {
          fileName: "batches.py",
          starterCode: `examples = ${n}\nbatch_size = ${b}\nprint(examples // batch_size)\n`,
          tests: withTries(
            `def test_values_unchanged():\n    expect_equal((examples, batch_size), (${n}, ${b}))\n\n\ndef test_batches():\n    expect_equal(output(), "${Math.ceil(n / b)}\\n")\n`,
            [
              [100, 10],
              [1, 64],
              [130, 64],
            ].map(([e, size]) => ({
              set: { examples: `${e}`, batch_size: `${size}` },
              prints: `${Math.ceil(e / size)}\n`,
            })),
          ),
        },
        `import math\n\nexamples = ${n}\nbatch_size = ${b}\nprint(math.ceil(examples / batch_size))\n`,
        ["// counts only the full batches.", "Import math at the top, then round the true division up with math.ceil."],
      );
    },
  }),
  slow({
    id: "py.imports.write-distance",
    concept: "py.imports",
    slot: "pp-fix-import",
    make(rng) {
      const [x, y] = [rng.int(1, 20), rng.int(1, 20)];
      return program(
        `Set \`distance\` to the straight-line distance from the origin to the point (\`x\`, \`y\`), which is the square root of x² + y², using \`math.sqrt\`. Print it to 2 places.`,
        {
          fileName: "distance.py",
          starterCode: `x = ${x}\ny = ${y}\ndistance = 0\nprint(f"{distance:.2f}")\n`,
          tests: withTries(
            `import math\n\n\ndef test_distance():\n    expect_close(distance, math.sqrt(${x * x + y * y}))\n\n\ndef test_prints_it():\n    expect_equal(output(), f"{math.sqrt(${x * x + y * y}):.2f}\\n")\n`,
            [
              { set: { x: "3", y: "4" }, close: { distance: "5.0" }, prints: "5.00\n" },
              { set: { x: "1", y: "1" }, close: { distance: "2 ** 0.5" }, prints: "1.41\n" },
              { set: { x: "0", y: "7" }, close: { distance: "7.0" }, prints: "7.00\n" },
            ],
          ),
        },
        `import math\n\nx = ${x}\ny = ${y}\ndistance = math.sqrt(x ** 2 + y ** 2)\nprint(f"{distance:.2f}")\n`,
        ["Import math at the top of the file.", "math.sqrt(x ** 2 + y ** 2) is the distance."],
      );
    },
  }),

  // Binary and hex in Python.
  quick({
    id: "py.bases.bin-hex",
    concept: "py.bases",
    slot: "pp-bases",
    make(rng) {
      const n = rng.int(2, 255);
      const m = rng.int(10, 4095);
      const { code, out } = run(
        rng.shuffle([
          { code: `bin(${n})`, out: `0b${n.toString(2)}` },
          { code: `hex(${m})`, out: `0x${m.toString(16)}` },
        ]),
      );
      return output(code, out, {
        explanation:
          "bin gives the number in binary and hex in hex, both as text with a prefix: 0b for binary, 0x for hex. Hex digits above 9 are small letters.",
        hints: ["Write the number as a sum of powers of 2, or of 16.", "Remember the prefix."],
      });
    },
  }),
  quick({
    id: "py.bases.read",
    concept: "py.bases",
    slot: "pp-bases",
    make(rng) {
      const bits = rng.int(5, 255).toString(2);
      const hx = rng.int(16, 4095).toString(16);
      const { code, out } = run(
        rng.shuffle([
          { code: `int("${bits}", 2)`, out: String(Number.parseInt(bits, 2)) },
          { code: `int("${hx}", 16)`, out: String(Number.parseInt(hx, 16)) },
        ]),
      );
      return output(code, out, {
        explanation: `int(text, base) reads text written in that base. ${bits} in binary is ${Number.parseInt(bits, 2)}, and ${hx} in hex is ${Number.parseInt(hx, 16)}.`,
        hints: [
          "Each binary place is worth twice the one to its right.",
          "Each hex place is worth 16 times the one to its right.",
        ],
      });
    },
  }),
  quick({
    id: "py.bases.formats",
    concept: "py.bases",
    slot: "pp-bases",
    make(rng) {
      const n = rng.int(2, 63);
      const m = rng.int(16, 255);
      const k = rng.int(0, 9);
      return output(
        lines([`print(f"{${n}:b}")`, `print(f"{${m}:x}")`, `print(f"{${k}:02d}")`]),
        `${n.toString(2)}\n${m.toString(16)}\n${String(k).padStart(2, "0")}`,
        {
          explanation:
            "In an f-string, :b shows a number in binary and :x in hex, with no prefix. :02d shows a whole number with at least two digits, padding with a zero.",
          hints: [":b and :x leave out the 0b and 0x.", ":02d pads to two digits with zeros."],
        },
      );
    },
  }),
  quick({
    id: "py.bases.pad",
    concept: "py.bases",
    slot: "pp-bases",
    make(rng) {
      const n = rng.int(1, 127);
      const m = rng.int(0, 15);
      const w = rng.pick([4, 8, 12]);
      return output(
        lines([`print(f"{${n}:0${w}b}")`, `print(f"{${m}:02x}")`]),
        `${n.toString(2).padStart(w, "0")}\n${hex2(m)}`,
        {
          explanation: `:0${w}b writes ${n} in binary, padded with zeros on the left to ${w} digits. :02x writes ${m} in hex as at least two digits.`,
          hints: ["Write the number in binary first.", "Then add zeros on the left until it is wide enough."],
        },
      );
    },
  }),
  quick({
    id: "py.bases.length",
    concept: "py.bases",
    slot: "pp-bases",
    make(rng) {
      const n = rng.int(2, 5000);
      return number("How many characters long is `text`?", n.toString(2).length + 2, {
        code: `text = bin(${n})\n`,
        run: { value: "len(text)" },
        explanation: `${n} in binary has ${n.toString(2).length} digits, ${n.toString(2)}, and bin puts 0b in front: ${n.toString(2).length + 2} characters.`,
        hints: ["Which power of 2 is just at or below the number?", "Do not forget the two characters of the prefix."],
      });
    },
  }),
  short({
    id: "py.bases.colour",
    seconds: 105,
    concept: "py.bases",
    slot: "pp-bases",
    make(rng) {
      const [r, g, b] = [rng.int(0, 255), rng.int(0, 255), rng.int(0, 255)];
      return output(
        lines([`red = ${r}`, `green = ${g}`, `blue = ${b}`, `print(f"#{red:02x}{green:02x}{blue:02x}")`]),
        `#${hex2(r)}${hex2(g)}${hex2(b)}`,
        {
          explanation: `Each byte, from 0 to 255, is two hex digits: ${r} is ${hex2(r)}, ${g} is ${hex2(g)} and ${b} is ${hex2(b)}. Together they make the web colour code.`,
          hints: ["How many 16s fit into each number, and what is left?", "Digits above 9 are the letters a to f."],
        },
        "This program prints a web colour code. What does it print?",
      );
    },
  }),
  short({
    id: "py.bases.round-trip",
    seconds: 105,
    concept: "py.bases",
    slot: "pp-bases",
    make(rng) {
      const n = rng.int(5, 200);
      const m = rng.int(20, 999);
      return output(
        lines([`a = bin(${n})`, `b = int(a, 2)`, `c = hex(${m})`, `print(a, b + 1, c)`]),
        `0b${n.toString(2)} ${n + 1} 0x${m.toString(16)}`,
        {
          explanation: `a is the text 0b${n.toString(2)}. int reads it back as ${n}, prefix and all, so b + 1 is ${n + 1}. hex gives 0x${m.toString(16)}.`,
          hints: ["Is a text or a number?", "int(text, 2) undoes bin."],
        },
      );
    },
  }),
  slow({
    id: "py.bases.write-byte",
    concept: "py.bases",
    slot: "pp-fix-import",
    make(rng) {
      const n = rng.int(1, 127);
      return program(
        `Print \`n\` as all eight bits of a byte, with leading zeros and no \`0b\`, using an f-string.`,
        {
          fileName: "byte.py",
          starterCode: `n = ${n}\nprint(bin(n))\n`,
          tests: withTries(
            `def test_n_unchanged():\n    expect_equal(n, ${n})\n\n\ndef test_eight_bits():\n    expect_equal(output(), "${n.toString(2).padStart(8, "0")}\\n")\n`,
            [0, 5, 255, rng.int(128, 254)].map((k) => ({
              set: { n: `${k}` },
              prints: `${k.toString(2).padStart(8, "0")}\n`,
            })),
          ),
        },
        `n = ${n}\nprint(f"{n:08b}")\n`,
        [":b shows a number in binary without the prefix.", "A width after a 0, such as :08b, pads with zeros."],
      );
    },
  }),
  slow({
    id: "py.bases.write-clock",
    concept: "py.bases",
    slot: "pp-wrap",
    make(rng) {
      const h = rng.int(0, 23);
      const m = rng.int(0, 9);
      return program(
        `Print the time as a 24-hour clock does, \`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}\`, with two digits for the hour and two for the minute, built from the variables.`,
        {
          fileName: "clock.py",
          starterCode: `hour = ${h}\nminute = ${m}\nprint(hour, ":", minute)\n`,
          tests: withTries(
            `def test_values_unchanged():\n    expect_equal((hour, minute), (${h}, ${m}))\n\n\ndef test_time():\n    expect_equal(output(), "${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}\\n")\n`,
            [
              [9, 5],
              [23, 59],
              [0, 0],
            ].map(([hh, mm]) => ({
              set: { hour: `${hh}`, minute: `${mm}` },
              prints: `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}\n`,
            })),
          ),
        },
        `hour = ${h}\nminute = ${m}\nprint(f"{hour:02d}:{minute:02d}")\n`,
        ["Use one f-string with both values in braces.", ":02d pads a number to two digits with a zero."],
      );
    },
  }),
  short({
    id: "py.bases.hex-sum",
    seconds: 105,
    concept: "py.bases",
    slot: "pp-bases",
    make(rng) {
      const x = rng.int(16, 255);
      const y = rng.int(16, 255);
      return number("What is `total` after this runs? Give it in ordinary decimal.", x + y, {
        code: lines([`a = int("${x.toString(16)}", 16)`, `b = int("${y.toString(16)}", 16)`, `total = a + b`]),
        run: { value: "total" },
        explanation: `${x.toString(16)} in hex is ${x} and ${y.toString(16)} is ${y}, so total is ${x + y}.`,
        hints: [
          "Read each hex number: the left digit is worth 16s.",
          "a and b are ordinary numbers once int has read them.",
        ],
      });
    },
  }),
];

export const generators = generated([...templates, ...more]);
