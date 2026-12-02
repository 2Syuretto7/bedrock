import "server-only";
import { pyFloat } from "@/content/shared";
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
      const lines = rng.shuffle([
        { code: `print(abs(-${a}), abs(${a - 60}))`, out: `${a} ${Math.abs(a - 60)}` },
        { code: `print(${which}(${xs.join(", ")}))`, out: String(which === "max" ? Math.max(...xs) : Math.min(...xs)) },
        { code: `print(round(${k}.5))`, out: String(k % 2 === 0 ? k : k + 1) },
        { code: `print(round(${x}, 2))`, out: pyFloat(Math.round(m / 10) / 100) },
      ]).slice(0, 3);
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
      const lines = rng.shuffle([
        { code: `print(bin(${n}))`, out: `0b${n.toString(2)}` },
        { code: `print(hex(${h}))`, out: `0x${h.toString(16)}` },
        { code: `print(int("${bits}", 2))`, out: String(Number.parseInt(bits, 2)) },
        { code: `print(f"{${k}:08b}")`, out: k.toString(2).padStart(8, "0") },
      ]).slice(0, 3);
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

export const generators = generated(templates);
