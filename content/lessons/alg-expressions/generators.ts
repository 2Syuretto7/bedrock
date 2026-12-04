import "server-only";
import { collect, mistakes, nonZero, plain, put, python, tex, texSpaced, type Term } from "@/content/algebra";
import { expression, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const LETTER_PAIRS = [
  ["x", "y"],
  ["a", "b"],
  ["p", "q"],
  ["m", "n"],
] as const;

const templates: Generator[] = [
  // Expressions and substitution.
  quick({
    id: "alg.expressions.substitute",
    concept: "alg.expressions",
    slot: "ex-substitute",
    difficulty: -0.5,
    make(rng) {
      const a = rng.int(2, 5);
      const b = nonZero(rng, -9, 9);
      const c = rng.int(-9, 9);
      const k = rng.pick([-4, -3, -2, 2, 3, 4]);
      const terms: Term[] = [
        [a, "x^2"],
        [b, "x"],
        [c, ""],
      ];
      const value = a * k * k + b * k + c;
      const item = number(`Work out $${texSpaced(terms)}$ when $x = ${k}$.`, value, {
        explanation: `Put ${put(k)} in for x and square it before multiplying: ${a} × ${k * k} = ${a * k * k}. Then ${b} × ${put(k)} = ${b * k}, and ${a * k * k} + ${put(b * k)} + ${put(c)} = ${value}.`,
        hints: [
          k < 0 ? "Put the negative number in brackets before squaring it." : `Square ${k} before multiplying by ${a}.`,
          "Work out each term, keeping its sign, then add them.",
        ],
        check: `${a}*(${k})**2 + ${b}*(${k}) + ${c}`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String((a * k) ** 2 + b * k + c),
          String(a * k * k - b * k + c),
          String(a * 2 * k + b * k + c),
          String(-a * k * k + b * k + c),
        ]),
      };
    },
  }),
  quick({
    id: "alg.expressions.words",
    concept: "alg.expressions",
    slot: "ex-words",
    make(rng) {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      const n = rng.pick(["n", "x", "k", "m"]);
      const forms = [
        {
          words: `${a} more than ${b} times a number $${n}$`,
          right: `${b}${n}+${a}`,
          check: `${b}*${n} + ${a}`,
          wrong: [`${a}${n}+${b}`, `${b}(${n}+${a})`, `${b}${n}-${a}`],
          why: `${b} times the number is ${b}${n}, and ${a} more adds ${a}.`,
        },
        {
          words: `${a} less than ${b} times a number $${n}$`,
          right: `${b}${n}-${a}`,
          check: `${b}*${n} - ${a}`,
          wrong: [`${a}-${b}${n}`, `${b}(${n}-${a})`, `${b}${n}+${a}`],
          why: `${b} times the number is ${b}${n}, and ${a} less takes ${a} away from it.`,
        },
        {
          words: `${b} times the sum of a number $${n}$ and ${a}`,
          right: `${b}(${n}+${a})`,
          check: `${b}*(${n} + ${a})`,
          wrong: [`${b}${n}+${a}`, `${n}+${a * b}`, `${b}+${n}+${a}`],
          why: `The sum comes first, so it goes in a bracket: (${n} + ${a}), then times ${b}.`,
        },
        {
          words: `the square of a number $${n}$, take away ${a}`,
          right: `${n}^2-${a}`,
          check: `${n}**2 - ${a}`,
          wrong: [`(${n}-${a})^2`, `2${n}-${a}`, `${a}-${n}^2`],
          why: `The square of the number is ${n}², and taking away ${a} gives ${n}² − ${a}.`,
        },
        {
          words: `half of the sum of a number $${n}$ and ${a}`,
          right: `\\frac{${n}+${a}}{2}`,
          check: `(${n} + ${a})/2`,
          wrong: [`\\frac{${n}}{2}+${a}`, `2(${n}+${a})`, `\\frac{${n}+2}{${a}}`],
          why: `The sum is ${n} + ${a}, and half of all of it is the sum over 2.`,
        },
      ];
      const form = rng.pick(forms);
      const item = expression(`Write an expression for ${form.words}.`, form.right, {
        explanation: `${form.why} Read the words in order: what is done first goes in a bracket, or under the fraction line.`,
        hints: ["What is done to the number first?", "Does the words' order make a bracket necessary?"],
        check: form.check,
      });
      return { ...item, wrong: mistakes(form.right, form.wrong) };
    },
  }),
  short({
    id: "alg.expressions.two-letters",
    seconds: 75,
    concept: "alg.expressions",
    slot: "ex-substitute",
    make(rng) {
      const a = nonZero(rng, -5, 5);
      const b = nonZero(rng, -5, 5);
      const p = rng.int(2, 5);
      const q = rng.int(2, 6);
      const forms = [
        { tex: `${p}a^2 - ${q}b`, value: p * a * a - q * b, check: `${p}*(${a})**2 - ${q}*(${b})` },
        { tex: `${p}(a - b)^2`, value: p * (a - b) ** 2, check: `${p}*((${a}) - (${b}))**2` },
        {
          tex: `a^2 - b^2 + ${q}ab`,
          value: a * a - b * b + q * a * b,
          check: `(${a})**2 - (${b})**2 + ${q}*(${a})*(${b})`,
        },
        { tex: `${p}ab - a + b`, value: p * a * b - a + b, check: `${p}*(${a})*(${b}) - (${a}) + (${b})` },
      ];
      const form = rng.pick(forms);
      return number(`Work out $${form.tex}$ when $a = ${a}$ and $b = ${b}$.`, form.value, {
        explanation: `Put ${put(a)} in for a and ${put(b)} in for b, in brackets, then follow the order of operations: brackets, then powers, then multiplying, then adding and taking away. The value is ${form.value}.`,
        hints: [
          "Write every multiplication sign back in, and put the numbers in brackets.",
          "Powers before multiplying, and keep each term's sign.",
        ],
        check: form.check,
      });
    },
  }),
  short({
    id: "alg.expressions.formula",
    seconds: 75,
    concept: "alg.expressions",
    slot: "ex-substitute",
    make(rng) {
      const forms = [
        () => {
          const d = rng.int(2, 30);
          const base = rng.pick([40, 50, 60]);
          const rate = rng.pick([12, 15, 18, 20]);
          return number(
            `A taxi ride of $d$ km costs $C = ${base} + ${rate}d$ rupees. What does a ride of ${d} km cost, in rupees?`,
            base + rate * d,
            {
              explanation: `${rate}d means ${rate} × d, so C = ${base} + ${rate} × ${d} = ${base} + ${rate * d} = ${base + rate * d}.`,
              hints: [`Put ${d} in place of d.`, "Multiply before adding."],
              check: `${base} + ${rate}*${d}`,
            },
          );
        },
        () => {
          const c = rng.int(-8, 20) * 5;
          return number(
            `A temperature of $C$ degrees Celsius is $F = 1.8C + 32$ degrees Fahrenheit. What is ${c} degrees Celsius in Fahrenheit?`,
            Math.round((1.8 * c + 32) * 10) / 10,
            {
              explanation: `F = 1.8 × ${put(c)} + 32 = ${Math.round(1.8 * c * 10) / 10} + 32 = ${Math.round((1.8 * c + 32) * 10) / 10}.`,
              hints: [`Put ${c} in place of C.`, "Multiply by 1.8 before adding 32."],
              check: `1.8*(${c}) + 32`,
            },
          );
        },
        () => {
          const u = rng.int(0, 10);
          const a = rng.pick([2, 4, 6, 10]);
          const t = rng.int(2, 8);
          const s = u * t + (a * t * t) / 2;
          return number(
            `Something starts at $u = ${u}$ m/s and speeds up by $a = ${a}$ m/s every second. After $t$ seconds it has gone $s = ut + \\frac{1}{2}at^2$ metres. How far has it gone after ${t} seconds?`,
            s,
            {
              explanation: `ut = ${u} × ${t} = ${u * t}, and ½at² = ½ × ${a} × ${t * t} = ${(a * t * t) / 2}. Together s = ${s}.`,
              hints: [`Put u = ${u}, a = ${a} and t = ${t} in.`, "Square t before multiplying."],
              check: `${u}*${t} + ${a}*${t}**2/2`,
            },
          );
        },
        () => {
          const [a, b] = [rng.int(2, 12), rng.int(2, 12)];
          const h = rng.int(2, 10);
          const area = ((a + b) * h) / 2;
          return number(
            `A trapezium with parallel sides $a$ and $b$, a distance $h$ apart, has area $A = \\frac{1}{2}(a + b)h$. What is its area when $a = ${a}$, $b = ${b}$ and $h = ${h}$?`,
            area,
            {
              explanation: `The bracket first: a + b = ${a + b}. Half of ${a + b} is ${(a + b) / 2}, and times ${h} gives ${area}.`,
              hints: ["Work out the bracket first.", "Then halve and multiply by h."],
              check: `(${a} + ${b})*${h}/2`,
            },
          );
        },
      ];
      return rng.pick(forms)();
    },
  }),

  // Collecting like terms.
  quick({
    id: "alg.like-terms.collect",
    concept: "alg.like-terms",
    slot: "ex-like",
    difficulty: -0.5,
    seconds: 40,
    make(rng) {
      const [x, y] = rng.pick(LETTER_PAIRS);
      let terms: Term[];
      let right: Term[];
      do {
        terms = rng.shuffle([
          [nonZero(rng, -9, 9), x],
          [nonZero(rng, -9, 9), y],
          [nonZero(rng, -9, 9), x],
          [nonZero(rng, -9, 9), y],
        ] as Term[]);
        if (terms[0][0] < 0) terms[0] = [-terms[0][0], terms[0][1]];
        right = collect(terms);
      } while (right.some(([c]) => c === 0));
      const [[cx], [cy]] = [right.find(([, l]) => l === x)!, right.find(([, l]) => l === y)!];
      const xs = terms.filter(([, l]) => l === x).map(([c]) => c);
      const ys = terms.filter(([, l]) => l === y).map(([c]) => c);
      const answer = tex(right);
      const item = expression(`Simplify $${texSpaced(terms)}$.`, answer, {
        explanation: `The ${x} terms add to ${plain(tex([[cx, x]]))} and the ${y} terms to ${plain(tex([[cy, y]]))}, each term keeping the sign in front of it. ${x} and ${y} terms are different kinds, so they stay apart.`,
        hints: [`Which terms are ${x} terms?`, "Each term keeps the sign in front of it."],
        check: python(right),
      });
      return {
        ...item,
        key: { kind: "expression", expected: answer, form: "expanded" },
        wrong: mistakes(answer, [
          tex([[cx + cy, `${x}${y}`]]),
          tex([
            [xs[0] - xs[1], x],
            [cy, y],
          ]),
          tex([
            [cx, x],
            [ys[0] - ys[1], y],
          ]),
          tex([[cx + cy, x]]),
        ]),
      };
    },
  }),
  quick({
    id: "alg.like-terms.product",
    concept: "alg.like-terms",
    slot: "ex-multiply",
    seconds: 35,
    make(rng) {
      const [x, y] = rng.pick(LETTER_PAIRS);
      const p = nonZero(rng, -6, 9);
      const q = rng.int(2, 9);
      const same = rng.next() < 0.5;
      const right = same ? tex([[p * q, `${x}^2`]]) : tex([[p * q, `${x}${y}`]]);
      const first = tex([[p, x]]);
      const second = tex([[q, same ? x : y]]);
      const item = expression(`Simplify $${first} \\times ${second}$.`, right, {
        explanation: `Gather the numbers and the letters: ${plain(String(p))} × ${q} = ${plain(String(p * q))}, and ${same ? `${x} × ${x} = ${x}²` : `${x} × ${y} = ${x}${y}`}.`,
        hints: [
          "Multiply the numbers, then the letters.",
          same ? `What is ${x} × ${x}?` : "Two different letters multiplied sit side by side.",
        ],
        check: same ? `${p * q}*${x}**2` : `${p * q}*${x}*${y}`,
      });
      return {
        ...item,
        wrong: mistakes(right, [
          same ? tex([[p + q, `${x}^2`]]) : tex([[p + q, `${x}${y}`]]),
          tex([[p * q, x]]),
          same
            ? tex([[p + q, x]])
            : tex([
                [p, x],
                [q, y],
              ]),
          tex([[-p * q, same ? `${x}^2` : `${x}${y}`]]),
        ]).filter((w) => w !== "0"),
      };
    },
  }),
  short({
    id: "alg.like-terms.squares",
    seconds: 105,
    concept: "alg.like-terms",
    slot: "ex-like",
    make(rng) {
      const x = rng.pick(["x", "a", "t", "n"]);
      let terms: Term[];
      let right: Term[];
      do {
        terms = rng.shuffle([
          [nonZero(rng, -6, 6), `${x}^2`],
          [nonZero(rng, -9, 9), x],
          [nonZero(rng, -9, 9), ""],
          [nonZero(rng, -6, 6), `${x}^2`],
          [nonZero(rng, -9, 9), x],
          [nonZero(rng, -9, 9), ""],
        ] as Term[]);
        right = collect(terms).sort((p, q) => q[1].length - p[1].length || (q[1] === "" ? -1 : 1));
      } while (right.filter(([c]) => c !== 0).length < 2);
      return {
        ...expression(`Simplify $${texSpaced(terms)}$.`, tex(right), {
          explanation: `Sort the terms into three kinds, ${x}², ${x} and plain numbers, and add the coefficients of each kind. ${x}² and ${x} are different kinds, so they never combine.`,
          hints: [
            `List the ${x}² terms, the ${x} terms and the numbers separately.`,
            "Each term keeps the sign in front of it.",
          ],
          check: python(right),
        }),
        key: { kind: "expression", expected: tex(right), form: "expanded" },
      };
    },
  }),
  short({
    id: "alg.like-terms.perimeter",
    seconds: 105,
    concept: "alg.like-terms",
    slot: "ex-like",
    make(rng) {
      const x = rng.pick(["x", "y", "a"]);
      const sides: Term[][] = Array.from({ length: rng.int(3, 4) }, () => [
        [rng.int(1, 5), x],
        [rng.int(-4, 9), ""],
      ]);
      const right = collect(sides.flat());
      const shape = sides.length === 3 ? "triangle" : "four-sided field";
      return {
        ...expression(
          `A ${shape} has sides ${sides
            .map((s) => `$${texSpaced(s)}$`)
            .join(", ")
            .replace(/, ([^,]*)$/, " and $1")} metres long. Write its perimeter in metres, as simply as you can.`,
          tex(right),
          {
            explanation: `The perimeter is the sum of the sides. Collect the ${x} terms and the numbers separately to get ${plain(texSpaced(right))}.`,
            hints: ["Add all the sides.", `Collect the ${x} terms, then the numbers.`],
            check: python(right),
          },
        ),
        key: { kind: "expression", expected: tex(right), form: "expanded" },
      };
    },
  }),
];

export const generators = generated(templates);
