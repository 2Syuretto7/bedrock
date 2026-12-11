import "server-only";
import { mistakes } from "@/content/algebra";
import {
  dotOf,
  F,
  fracTex,
  fracText,
  nz,
  plus,
  randomVec,
  s,
  times,
  vPy,
  vTex,
  vText,
  wholeLength,
} from "@/content/linear";
import { expression, nth, number, program, quick, short, slow, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const M = "__import__('math')";

/** a as a coefficient in front of a vector in TeX: 2u, -u, u. */
const coef = (a: number, name: string) => `${a === 1 ? "" : a === -1 ? "-" : a}${name}`;

/** An equation in a and b for words, with terms that are 0 left out: 2a − b = 7. */
function equation(x: number, y: number, rhs: number): string {
  const terms = [
    [x, "a"],
    [y, "b"],
  ].filter(([c]) => c !== 0) as [number, string][];
  const text = terms
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 ? name : `${Math.abs(c)}${name}`;
      return i === 0 ? `${c < 0 ? "−" : ""}${size}` : ` ${c < 0 ? "−" : "+"} ${size}`;
    })
    .join("");
  return `${text} = ${s(rhs)}`;
}

const templates: Generator[] = [
  // Vectors.
  quick({
    id: "la.vectors.combine",
    concept: "la.vectors",
    slot: "vec-add",
    seconds: 50,
    make(rng) {
      const u = randomVec(rng, 3);
      const v = randomVec(rng, 3);
      const a = rng.pick([2, 3, -2, -1, -3]);
      const b = rng.pick([1, -1, 2, -2, 3]);
      const k = rng.int(0, 2);
      const value = a * u[k] + b * v[k];
      const item = number(
        `$u = ${vTex(u)}$ and $v = ${vTex(v)}$. What is the ${nth(k + 1)} entry of $${coef(a, "u")} ${b < 0 ? "-" : "+"} ${coef(Math.abs(b), "v")}$?`,
        value,
        {
          check: `(${a}) * (${u[k]}) + (${b}) * (${v[k]})`,
          explanation: `Work entry by entry: the ${nth(k + 1)} entries are ${s(u[k])} and ${s(v[k])}, so the answer is ${s(a)} × ${u[k] < 0 ? `(${s(u[k])})` : u[k]} + ${s(b)} × ${v[k] < 0 ? `(${s(v[k])})` : v[k]} = ${s(value)}.`,
          hints: [`Only the ${nth(k + 1)} entries matter.`, "Scale each, then add."],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [a * u[k] - b * v[k], u[k] + b * v[k], a * u[k] + v[k], a * v[k] + b * u[k], value + 1].map(String),
        ),
      };
    },
  }),
  // Linear combinations.
  short({
    id: "la.vectors.solve",
    concept: "la.linear-combinations",
    slot: "vec-combine",
    seconds: 80,
    make(rng) {
      for (;;) {
        const u = [nz(rng, -3, 3), rng.int(-3, 3)];
        const v = [rng.int(-3, 3), nz(rng, -3, 3)];
        if (u[0] * v[1] - u[1] * v[0] === 0) continue;
        const a = nz(rng, -4, 4);
        const b = nz(rng, -4, 4);
        const w = plus(times(a, u), times(b, v));
        const askA = rng.int(0, 1) === 0;
        return number(
          `The numbers $a$ and $b$ make $a${vTex(u)} + b${vTex(v)} = ${vTex(w)}$. What is $${askA ? "a" : "b"}$?`,
          askA ? a : b,
          {
            check: `next(${askA ? "a" : "b"} for a in range(-9, 10) for b in range(-9, 10) if a * ${vPy(u)}[0] + b * ${vPy(v)}[0] == ${w[0]} and a * ${vPy(u)}[1] + b * ${vPy(v)}[1] == ${w[1]})`,
            explanation: `Each entry gives an equation: ${equation(u[0], v[0], w[0])} and ${equation(u[1], v[1], w[1])}. Solving them together gives a = ${s(a)} and b = ${s(b)}; check: ${s(a)} × ${vText(u)} + ${s(b)} × ${vText(v)} = ${vText(w)}.`,
            hints: ["Write one equation for each entry.", "Eliminate one of the unknowns, as for any pair."],
          },
        );
      }
    },
  }),
  // Length.
  quick({
    id: "la.vectors.length",
    concept: "la.length",
    slot: "vec-length",
    seconds: 50,
    make(rng) {
      const [v, length] = wholeLength(rng);
      const scale = rng.pick([1, 1, 2]);
      const w = times(scale, v);
      const value = length * scale;
      const squares = w.map((x) => x * x);
      const item = number(`What is the length of the vector $${vTex(w)}$?`, value, {
        check: `${M}.sqrt(sum(x * x for x in ${vPy(w)}))`,
        explanation: `Square each entry, add, and take the square root: ${squares.join(" + ")} = ${value * value}, and √${value * value} = ${value}.`,
        hints: ["Square each entry first; minus signs go.", "Add the squares, then take the square root."],
      });
      const sizes = w.reduce((t, x) => t + Math.abs(x), 0);
      const sum = w.reduce((t, x) => t + x, 0);
      return {
        ...item,
        wrong: mistakes(String(value), [sizes, value * value, Math.abs(sum), value + 1, value - 1].map(String)),
      };
    },
  }),
  quick({
    id: "la.vectors.distance",
    concept: "la.length",
    slot: "vec-length",
    seconds: 55,
    make(rng) {
      const [d, value] = wholeLength(rng, rng.pick([2, 3]));
      const p = randomVec(rng, d.length, -5, 5);
      const q = plus(p, d);
      const item = number(`What is the distance between the points $${vTex(p)}$ and $${vTex(q)}$?`, value, {
        check: `${M}.dist(${vPy(p)}, ${vPy(q)})`,
        explanation: `The vector from the first point to the second is ${vText(d)}, and its length is √(${d.map((x) => x * x).join(" + ")}) = ${value}.`,
        hints: ["Subtract the points entry by entry.", "The distance is the length of the difference."],
      });
      const sizes = d.reduce((t, x) => t + Math.abs(x), 0);
      const sumLength = Math.round(Math.sqrt(dotOf(plus(p, q), plus(p, q))));
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [sizes, value * value, sumLength, Math.max(...d.map(Math.abs)), value + 1, value - 1].map(String),
        ),
      };
    },
  }),
  short({
    id: "la.vectors.unit",
    concept: "la.length",
    slot: "vec-length",
    seconds: 70,
    make(rng) {
      const [v, length] = wholeLength(rng);
      const k = rng.int(0, v.length - 1);
      return expression(
        `The unit vector pointing the same way as $${vTex(v)}$ is $u$. What is the ${nth(k + 1)} entry of $u$? Give it as a fraction.`,
        fracTex(v[k], length),
        {
          check: `${F}(${v[k]}, ${length})`,
          explanation: `The length of ${vText(v)} is √(${v.map((x) => x * x).join(" + ")}) = ${length}, and dividing every entry by it gives a vector of length 1 the same way, so the ${nth(k + 1)} entry is ${fracText(v[k], length)}.`,
          hints: ["Find the length of the vector.", "Divide the entry by the length."],
        },
      );
    },
  }),
  slow({
    id: "la.vectors.write",
    concept: "la.length",
    slot: "vec-length",
    make(rng) {
      const target = randomVec(rng, 2, -3, 3);
      const points = Array.from({ length: 4 }, () => randomVec(rng, 2, -5, 5));
      const distances = points.map((p) => Math.hypot(p[0] - target[0], p[1] - target[1]));
      const best = distances.indexOf(Math.min(...distances));
      return program(
        `Define \`distance(p, q)\`, the distance between two points given as lists, which raises \`ValueError\` when they differ in size, and \`nearest(target, points)\`, which returns the point in the list \`points\` nearest to \`target\`, the earliest on a tie, and raises \`ValueError\` when the list is empty. Then print \`nearest(${vPy(target)}, ${`[${points.map(vPy).join(", ")}]`})\`.`,
        {
          fileName: "nearest.py",
          starterCode: "def distance(p, q):\n    return 0.0\n\n\ndef nearest(target, points):\n    return None\n",
          tests: `def test_distance():\n    expect_close(distance([1, 1], [4, 5]), 5)\n    expect_close(distance([0, 0, 0], [2, 3, 6]), 7)\n    with expect_raises(ValueError):\n        distance([1, 2], [1, 2, 3])\n\n\ndef test_nearest():\n    expect_equal(nearest([0, 0], [[3, 4], [1, 1], [-1, 0]]), [-1, 0])\n    expect_equal(nearest([0, 0], [[0, 2], [2, 0]]), [0, 2])\n    with expect_raises(ValueError):\n        nearest([0, 0], [])\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${vPy(points[best])}\n`)})\n`,
        },
        `import math\n\n\ndef distance(p, q):\n    if len(p) != len(q):\n        raise ValueError("points of different sizes")\n    return math.sqrt(sum((a - b) ** 2 for a, b in zip(p, q)))\n\n\ndef nearest(target, points):\n    if not points:\n        raise ValueError("no points")\n    best = points[0]\n    for p in points[1:]:\n        if distance(target, p) < distance(target, best):\n            best = p\n    return best\n\n\nprint(nearest(${vPy(target)}, [${points.map(vPy).join(", ")}]))\n`,
        [
          "The distance is the length of the difference of the two points.",
          "Keep the nearest point so far and replace it only when another is strictly nearer.",
        ],
      );
    },
  }),
  quick({
    id: "la.vectors.arrow",
    concept: "la.vectors",
    slot: "vec-add",
    seconds: 45,
    make(rng) {
      const n = rng.pick([2, 3]);
      const p = randomVec(rng, n, -6, 6);
      const q = randomVec(rng, n, -6, 6);
      const k = rng.int(0, n - 1);
      if (q[k] === p[k]) q[k] += 3;
      const right = q[k] - p[k];
      const item = number(
        `What is the ${nth(k + 1)} entry of the vector from the point $P = ${vTex(p)}$ to the point $Q = ${vTex(q)}$?`,
        right,
        {
          check: `${vPy(q)}[${k}] - (${p[k]})`,
          explanation: `The arrow from P to Q is Q − P, since P + (Q − P) = Q. Its ${nth(k + 1)} entry is ${s(q[k])} − ${p[k] < 0 ? `(${s(p[k])})` : p[k]} = ${s(right)}.`,
          hints: ["The vector from P to Q is Q − P.", "Subtract the start from the end."],
        },
      );
      return { ...item, wrong: mistakes(String(right), [-right, q[k] + p[k], right + 1].map(String)) };
    },
  }),
  short({
    id: "la.vectors.parallel",
    concept: "la.vectors",
    slot: "vec-add",
    seconds: 60,
    make(rng) {
      for (;;) {
        const v = randomVec(rng, 3, -4, 5);
        if (v.filter((x) => x !== 0).length < 2) continue;
        const c = rng.pick([-3, -2, 2, 3, -1]);
        const w = times(c, v);
        const k = rng.int(0, 2);
        const known = [0, 1, 2].find((i) => i !== k && v[i] !== 0)!;
        const shown = w.map((x, i) => (i === k ? "k" : String(x)));
        return number(`For which number $k$ is $(${shown.join(", ")})$ a multiple of $${vTex(v)}$?`, w[k], {
          check: `(${w[known]}) / (${v[known]}) * (${v[k]})`,
          explanation: `The ${nth(known + 1)} entries say the multiple is ${s(w[known])} ÷ ${s(v[known])} = ${s(c)}, and the other known entry agrees. So k = ${s(c)} × ${v[k] < 0 ? `(${s(v[k])})` : v[k]} = ${s(w[k])}.`,
          hints: [
            "Use a pair of entries you know to find the multiple.",
            "Apply the same multiple to the entry with k.",
          ],
        });
      }
    },
  }),
  // Linear combinations, more.
  quick({
    id: "la.linear-combinations.coefficient",
    concept: "la.linear-combinations",
    slot: "vec-combine",
    seconds: 55,
    make(rng) {
      for (;;) {
        const u = randomVec(rng, 2, -3, 4);
        const v = randomVec(rng, 2, -3, 4);
        if (u[0] * v[1] - u[1] * v[0] === 0) continue;
        const a = nz(rng, -4, 4);
        const b = rng.pick([2, 3, -1, -2]);
        const w = plus(times(a, u), times(b, v));
        const i = u[0] !== 0 ? 0 : 1;
        const item = number(`$${vTex(w)} = a${vTex(u)} + ${b === -1 ? "-" : b}${vTex(v)}$. What is $a$?`, a, {
          check: `(${w[i]} - (${b}) * (${v[i]})) / (${u[i]})`,
          explanation: `Take ${s(b)} times ${vText(v)} = ${vText(times(b, v))} away from both sides: a${vText(u)} = ${vText(plus(w, times(-b, v)))}, so a = ${s(a)}.`,
          hints: ["Move the known multiple to the other side.", "Then compare one entry."],
        });
        return { ...item, wrong: mistakes(String(a), [-a, a + 1, b, a * 2].map(String)) };
      }
    },
  }),
  quick({
    id: "la.linear-combinations.span",
    concept: "la.linear-combinations",
    slot: "vec-combine",
    seconds: 45,
    make(rng) {
      for (;;) {
        const n = rng.pick([2, 3]);
        const u = randomVec(rng, n, -3, 4);
        if (u.every((x) => x === 0)) continue;
        const parallel = rng.int(0, 2) === 0;
        const v = parallel ? times(rng.pick([-2, 2, 3, -1]), u) : randomVec(rng, n, -3, 4);
        const cross =
          n === 2
            ? [u[0] * v[1] - u[1] * v[0]]
            : [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const isParallel = cross.every((x) => x === 0);
        if (!parallel && (isParallel || v.every((x) => x === 0))) continue;
        const answer = isParallel ? "line" : "plane";
        const crossPy =
          n === 2
            ? `[(${u[0]}) * (${v[1]}) - (${u[1]}) * (${v[0]})]`
            : `[(${u[1]}) * (${v[2]}) - (${u[2]}) * (${v[1]}), (${u[2]}) * (${v[0]}) - (${u[0]}) * (${v[2]}), (${u[0]}) * (${v[1]}) - (${u[1]}) * (${v[0]})]`;
        const item = word(
          `In $\\mathbb{R}^${n}$, do all the linear combinations of $${vTex(u)}$ and $${vTex(v)}$ fill a point, a line, a plane, or all of space?`,
          answer,
          {
            accept: [`a ${answer}`],
            check: `'line' if all(x == 0 for x in ${crossPy}) else 'plane'`,
            explanation: isParallel
              ? `${vText(v)} is a multiple of ${vText(u)}, so every combination is a multiple of ${vText(u)}: they fill a line through the origin.`
              : `Neither vector is a multiple of the other, so their combinations fill a plane through the origin${n === 2 ? ", which in ℝ² is the whole plane" : "; two vectors can never fill all of ℝ³"}.`,
            hints: ["Is one vector a multiple of the other?", "Two vectors that are not parallel fill a plane."],
          },
        );
        return { ...item, wrong: ["point", "line", "plane", "space"].filter((w) => w !== answer) };
      }
    },
  }),
];

export const generators = generated(templates);
