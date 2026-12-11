import "server-only";
import { mistakes } from "@/content/algebra";
import { cppMain, fencedCpp } from "@/content/cpp";
import { cppProgram, number, quick, retry, short, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const ARGUMENT_REGISTERS = ["edi", "esi", "edx", "ecx"];

const templates: Generator[] = [
  // Optimisation levels, inlining and assembly.
  quick({
    id: "cpp.optimisation-levels.registers",
    concept: "cpp.optimisation-levels",
    slot: "opt-inline",
    seconds: 35,
    make(rng) {
      const count = rng.int(2, 4);
      const names = rng.shuffle(["a", "b", "c", "n", "k", "x", "y", "m"]).slice(0, count);
      const k = rng.int(0, count - 1);
      const fn = rng.pick(["mix", "blend", "step", "pick", "score"]);
      const answer = ARGUMENT_REGISTERS[k];
      return {
        ...word(
          `On x86-64 Linux, \`int ${fn}(${names.map((n) => `int ${n}`).join(", ")})\` is called. In which 32-bit register does \`${names[k]}\` arrive?`,
          answer,
          {
            explanation: `Integer arguments arrive in edi, esi, edx and ecx, in order. ${names[k]} is argument ${k + 1}, so it is in ${answer}; the result will go back in eax.`,
            hints: ["The order is edi, esi, edx, ecx.", "Count which argument it is."],
            check: `["edi", "esi", "edx", "ecx"][${JSON.stringify(names)}.index("${names[k]}")]`,
          },
        ),
        wrong: [...ARGUMENT_REGISTERS.filter((r) => r !== answer), "eax"].slice(0, 3),
      };
    },
  }),
  quick({
    id: "cpp.optimisation-levels.fold",
    concept: "cpp.optimisation-levels",
    slot: "opt-levels",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const [a, b, c] = [rng.int(2, 12), rng.int(2, 12), rng.int(1, 30)];
        const shape = rng.pick(["mul-add", "add-mul", "square-sub"] as const);
        const body =
          shape === "mul-add"
            ? [`int x = ${a};`, `int y = x * ${b};`, `return y + ${c};`]
            : shape === "add-mul"
              ? [`int x = ${a} + ${b};`, `return x * ${(c % 9) + 2};`]
              : [`int x = ${a};`, `return x * x - ${c};`];
        const value = shape === "mul-add" ? a * b + c : shape === "add-mul" ? (a + b) * ((c % 9) + 2) : a * a - c;
        const check =
          shape === "mul-add"
            ? `${a} * ${b} + ${c}`
            : shape === "add-mul"
              ? `(${a} + ${b}) * ${(c % 9) + 2}`
              : `${a} * ${a} - ${c}`;
        const wrong = mistakes(String(value), [
          String(shape === "mul-add" ? a * (b + c) : shape === "add-mul" ? a + b * ((c % 9) + 2) : a * (a - c)),
          String(value + 1),
          String(shape === "square-sub" ? 2 * a - c : a * b),
        ]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `At -O2, g++ compiles this function to \`mov eax, N\` and \`ret\`. What number is N?\n\n${fencedCpp(["int f() {", ...body.map((l) => `    ${l}`), "}"].join("\n"))}`,
            value,
            {
              explanation: `Every value here is known at compile time, so constant folding works the whole function out: ${check} = ${value}. Only the answer is left, put in eax, where an int is returned.`,
              hints: [
                "Nothing depends on input, so it can all be worked out in advance.",
                "Follow the arithmetic line by line.",
              ],
              check,
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "cpp.optimisation-levels.inlined",
    concept: "cpp.optimisation-levels",
    slot: "opt-inline",
    seconds: 70,
    make(rng) {
      const [p, q, r] = [rng.int(2, 5), rng.int(1, 9), rng.int(3, 6)];
      const op = rng.pick(["+", "-"] as const);
      const f = (x: number) => p * x + q;
      let total = 0;
      for (let i = 1; i <= r; i++) total = op === "+" ? total + f(i) : total - f(i) + 2 * i;
      const loop = op === "+" ? "total += step(i);" : "total = total - step(i) + 2 * i;";
      return cppProgram(
        cppMain(
          ["cstdio"],
          ["int total = 0;", `for (int i = 1; i <= ${r}; ++i) ${loop}`, 'std::printf("%d\\n", total);'],
          [`int step(int x) { return ${p} * x + ${q}; }`],
        ),
        String(total),
        {
          explanation: `At -O3 g++ inlines step and folds the loop away, but by the as-if rule it prints what the program as written prints. step(i) is ${p}i + ${q}; working through i = 1 to ${r} gives ${total}.`,
          hints: ["Optimisation never changes the output of a correct program.", "Work each pass of the loop in turn."],
        },
        "At -O3 g++ inlines `step` and works the whole loop out at compile time. What does the program print?",
      );
    },
  }),

  // Vectorisation and SIMD.
  quick({
    id: "cpp.vectorisation.lanes",
    concept: "cpp.vectorisation",
    slot: "vec-simd",
    seconds: 35,
    make(rng) {
      return retry(() => {
        const [reg, bits] = rng.pick([
          ["xmm", 128],
          ["ymm", 256],
          ["zmm", 512],
        ] as [string, number][]);
        const [type, size] = rng.pick([
          ["float", 4],
          ["double", 8],
          ["int", 4],
          ["short", 2],
          ["int8_t", 1],
        ] as [string, number][]);
        const lanes = bits / 8 / size;
        // Either the lanes in one register, or how many packed additions an array of whole registers needs.
        const many = rng.next() < 0.6;
        const m = rng.int(3, 40);
        const value = many ? m : lanes;
        const wrong = many
          ? mistakes(String(m), [
              String(m * lanes),
              String(m * 2),
              String(Math.max(1, Math.round(m / 2))),
              String(m * size),
            ])
          : mistakes(String(lanes), [String(bits / size), String(lanes * 2), String(lanes / 2), String(bits / 32)]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            many
              ? `Two arrays of ${m * lanes} \`${type}\` values, ${size} byte${size === 1 ? "" : "s"} each, are added element by element with packed additions on ${bits}-bit \`${reg}\` registers. How many packed additions does it take?`
              : `A ${bits}-bit \`${reg}\` register is filled with \`${type}\` values of ${size} byte${size === 1 ? "" : "s"} each. How many does one packed instruction work on at once?`,
            value,
            {
              explanation: many
                ? `${bits} bits is ${bits / 8} bytes, which hold ${lanes} ${type}s, so each packed addition does ${lanes} elements: ${m * lanes} / ${lanes} = ${m}.`
                : `${bits} bits is ${bits / 8} bytes, and ${bits / 8} / ${size} = ${lanes} ${type}s.`,
              hints: ["Turn the register's bits into bytes.", "Then divide by the size of one value."],
              check: many ? `${m * lanes} // (${bits} // 8 // ${size})` : `${bits} // 8 // ${size}`,
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "cpp.vectorisation.split",
    concept: "cpp.vectorisation",
    slot: "vec-simd",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const width = rng.pick([4, 8, 16]);
        const n = rng.int(20, 2000);
        if (n % width === 0) return null;
        const passes = rng.next() < 0.5;
        const value = passes ? Math.floor(n / width) : n % width;
        const wrong = mistakes(String(value), [
          String(passes ? Math.ceil(n / width) : width - (n % width)),
          String(passes ? n % width : Math.floor(n / width)),
          String(passes ? Math.floor(n / width) * width : 0),
        ]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A loop over ${n} elements is vectorised to handle ${width} at a time, with a scalar tail loop for what is left. ${
              passes ? "How many passes does the vector loop make?" : "How many elements does the scalar tail handle?"
            }`,
            value,
            {
              explanation: `${n} = ${Math.floor(n / width)} × ${width} + ${n % width}, so the vector loop makes ${Math.floor(n / width)} passes over ${
                Math.floor(n / width) * width
              } elements and the tail handles the last ${n % width}.`,
              hints: [`How many whole groups of ${width} fit in ${n}?`, "The tail is what is left over."],
              check: passes ? `${n} // ${width}` : `${n} % ${width}`,
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "cpp.vectorisation.lane-sums",
    concept: "cpp.vectorisation",
    slot: "vec-reduce",
    seconds: 75,
    make(rng) {
      const width = rng.pick([2, 4]);
      const n = rng.int(width * 2 + 1, width * 3 + width - 1);
      const a = Array.from({ length: n }, () => rng.int(1, 9));
      const whole = n - (n % width);
      const lanes = Array.from({ length: width }, (_, k) =>
        a
          .slice(0, whole)
          .filter((_, i) => i % width === k)
          .reduce((s, x) => s + x, 0),
      );
      const total = a.reduce((s, x) => s + x, 0);
      return cppProgram(
        cppMain(
          ["cstdio"],
          [
            `int a[${n}] = {${a.join(", ")}};`,
            `int lane[${width}] = {${Array(width).fill(0).join(", ")}};`,
            "int i = 0;",
            `for (; i + ${width} <= ${n}; i += ${width})`,
            `    for (int k = 0; k < ${width}; ++k) lane[k] += a[i + k];`,
            `int total = ${lanes.map((_, k) => `lane[${k}]`).join(" + ")};`,
            `for (; i < ${n}; ++i) total += a[i];`,
            `std::printf("${lanes.map(() => "%d ").join("")}%d\\n", ${lanes.map((_, k) => `lane[${k}]`).join(", ")}, total);`,
          ],
        ),
        `${lanes.join(" ")} ${total}`,
        {
          explanation: `The vector part covers the first ${whole} elements in groups of ${width}: lane k adds element k of each group, giving ${lanes.join(", ")}. The tail adds the last ${n - whole} one at a time, so the total is the sum of all ${n}, ${total}.`,
          hints: [
            `How many whole groups of ${width} are there?`,
            "Elements after the last whole group go to the tail.",
          ],
        },
        `This program adds up an array the way a vectorised loop does, in ${width} lanes. What does it print?`,
      );
    },
  }),
];

export const generators = generated(templates);
