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
  reduce,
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

/** Two vectors at a known angle, from which the generator makes others by the moves that keep angles. */
const ANGLES: [number[], number[], number][] = [
  [[1, 0, 0], [1, 1, 0], 45],
  [[1, 1, 0], [0, 1, 1], 60],
  [[1, 0, 1], [-1, 1, 0], 120],
  [[1, 1, 0], [-1, 0, 0], 135],
  [[1, 1, 1], [1, 1, -2], 90],
  [[1, 2, 3], [-2, -4, -6], 180],
  [[1, 2, 2], [2, 4, 4], 0],
  [[0, 3, 0], [1, 1, 0], 45],
  [[1, -1, 0], [0, 1, -1], 120],
];

const templates: Generator[] = [
  // Vectors.
  quick({
    id: "la.vectors.combine",
    concept: "la.vectors",
    slot: "vec-combine",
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
  quick({
    id: "la.vectors.length",
    concept: "la.vectors",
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
    concept: "la.vectors",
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
    concept: "la.vectors",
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
  short({
    id: "la.vectors.solve",
    concept: "la.vectors",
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
  slow({
    id: "la.vectors.write",
    concept: "la.vectors",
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

  // The dot product.
  quick({
    id: "la.dot-product.compute",
    concept: "la.dot-product",
    slot: "dot-angle",
    seconds: 50,
    make(rng) {
      const n = rng.pick([3, 3, 4]);
      const u = randomVec(rng, n);
      const v = randomVec(rng, n);
      const value = dotOf(u, v);
      const item = number(`What is $${vTex(u)} \\cdot ${vTex(v)}$?`, value, {
        check: `sum(a * b for a, b in zip(${vPy(u)}, ${vPy(v)}))`,
        explanation: `Multiply matching entries and add: ${u.map((x, i) => `${s(x)} × ${v[i] < 0 ? `(${s(v[i])})` : v[i]}`).join(" + ")} = ${s(value)}.`,
        hints: ["Pair the entries in the same places.", "Add the products, minding the signs."],
      });
      const unsigned = u.reduce((t, x, i) => t + Math.abs(x * v[i]), 0);
      const sums = u.reduce((t, x) => t + x, 0) * v.reduce((t, x) => t + x, 0);
      return {
        ...item,
        wrong: mistakes(String(value), [unsigned, -value, sums, value + u[0], value - 1].map(String)),
      };
    },
  }),
  quick({
    id: "la.dot-product.perpendicular",
    concept: "la.dot-product",
    slot: "dot-angle",
    seconds: 55,
    make(rng) {
      for (;;) {
        const n = rng.pick([2, 3]);
        const u = randomVec(rng, n, -4, 4);
        const v = randomVec(rng, n, -5, 5);
        // k goes in place `at` of v, and place `j` of v is set so that u · v = 0.
        const [at, j] = rng.shuffle(u.map((_, i) => i)).slice(0, 2);
        if (u[at] === 0 || u[j] === 0) continue;
        const k = rng.int(-6, 6);
        v[at] = k;
        v[j] = 0;
        const need = -dotOf(u, v);
        if (need % u[j] !== 0 || Math.abs(need / u[j]) > 9) continue;
        v[j] = need / u[j] + 0;
        const shown = v.map((x, i) => (i === at ? "k" : String(x)));
        const item = number(`For which number $k$ are $${vTex(u)}$ and $(${shown.join(", ")})$ perpendicular?`, k, {
          check: `next(k for k in range(-20, 21) if sum(a * b for a, b in zip(${vPy(u)}, [${shown.join(", ")}])) == 0)`,
          explanation: `Perpendicular means a dot product of 0. Here it is ${u
            .map((x, i) => `${s(x)} × ${i === at ? "k" : v[i] < 0 ? `(${s(v[i])})` : v[i]}`)
            .join(" + ")}, which is 0 when k = ${s(k)}.`,
          hints: ["Perpendicular vectors have dot product 0.", "Write the dot product out and solve for k."],
        });
        return { ...item, wrong: mistakes(String(k), [-k, k + 1, k - 2, 0, 2 * k, k + 3].map(String)) };
      }
    },
  }),
  quick({
    id: "la.dot-product.kind",
    concept: "la.dot-product",
    slot: "dot-angle",
    seconds: 50,
    make(rng) {
      const kind = rng.pick(["acute", "right", "obtuse"] as const);
      for (;;) {
        const u = randomVec(rng, 3, -4, 4);
        const v = randomVec(rng, 3, -4, 4);
        const d = dotOf(u, v);
        if (dotOf(u, u) === 0 || dotOf(v, v) === 0) continue;
        if ((kind === "right") !== (d === 0) || (kind === "acute" && d <= 0) || (kind === "obtuse" && d >= 0)) continue;
        const item = word(
          `Is the angle between $${vTex(u)}$ and $${vTex(v)}$ acute, a right angle or obtuse? Answer acute, right or obtuse.`,
          kind,
          {
            check: `(lambda d: 'acute' if d > 0 else 'right' if d == 0 else 'obtuse')(sum(a * b for a, b in zip(${vPy(u)}, ${vPy(v)})))`,
            explanation: `The dot product is ${u.map((x, i) => `${s(x)} × ${v[i] < 0 ? `(${s(v[i])})` : v[i]}`).join(" + ")} = ${s(d)}, which has the sign of the cosine of the angle: ${
              d > 0
                ? "positive, so the angle is acute"
                : d === 0
                  ? "0, so the angle is a right angle"
                  : "negative, so the angle is obtuse"
            }.`,
            hints: ["Work out the dot product.", "Its sign is the sign of cos θ."],
          },
        );
        return { ...item, wrong: ["acute", "right", "obtuse", "straight"].filter((w) => w !== kind) };
      }
    },
  }),
  short({
    id: "la.dot-product.angle",
    concept: "la.dot-product",
    slot: "dot-angle",
    seconds: 80,
    make(rng) {
      const [u0, v0] = rng.pick(ANGLES);
      // Moves that keep the angle: the same reordering and the same sign changes of both, and positive scalings.
      const order = rng.shuffle([0, 1, 2]);
      const signs = [0, 1, 2].map(() => (rng.int(0, 1) === 0 ? 1 : -1));
      const move = (v: number[], k: number) => order.map((i, j) => v[i] * signs[j] * k + 0);
      const u = move(u0, rng.pick([1, 1, 2]));
      const v = move(v0, rng.pick([1, 1, 2, 3]));
      const d = dotOf(u, v);
      const degrees = Math.round((Math.acos(d / Math.sqrt(dotOf(u, u) * dotOf(v, v))) * 180) / Math.PI);
      return number(`What is the angle between $${vTex(u)}$ and $${vTex(v)}$, in degrees?`, degrees, {
        check: `round(${M}.degrees(${M}.acos(sum(a * b for a, b in zip(${vPy(u)}, ${vPy(v)})) / ${M}.sqrt(sum(a * a for a in ${vPy(u)}) * sum(b * b for b in ${vPy(v)})))), 6)`,
        explanation: `The dot product is ${s(d)}, and the lengths are √${dotOf(u, u)} and √${dotOf(v, v)}, so cos θ = ${s(d)}/√${dotOf(u, u) * dotOf(v, v)}, which is ${s(Number(Math.cos((degrees * Math.PI) / 180).toFixed(4)))}: the cosine of ${degrees} degrees.`,
        hints: ["Find the dot product and both lengths.", "cos θ is the dot product over the product of the lengths."],
      });
    },
  }),
  short({
    id: "la.dot-product.projection",
    concept: "la.dot-product",
    slot: "dot-project",
    seconds: 85,
    make(rng) {
      for (;;) {
        const n = rng.pick([2, 3]);
        const u = randomVec(rng, n, -3, 3);
        const v = randomVec(rng, n, -4, 5);
        const uu = dotOf(u, u);
        const uv = dotOf(u, v);
        if (uu === 0 || uv === 0) continue;
        const k = rng.int(0, n - 1);
        if (u[k] === 0) continue;
        return expression(
          `What is the ${nth(k + 1)} entry of the projection of $${vTex(v)}$ onto $${vTex(u)}$? Give it as a fraction or a whole number.`,
          fracTex(uv * u[k], uu),
          {
            check: `${F}(${uv}, ${uu}) * ${u[k]}`,
            explanation: `The projection of v onto u is ((u · v)/(u · u)) u. Here u · v = ${s(uv)} and u · u = ${uu}, so it is ${fracText(uv, uu)} × ${vText(u)}, whose ${nth(k + 1)} entry is ${fracText(uv * u[k], uu)}.`,
            hints: ["Which vector is projected onto which?", "Work out (u · v)/(u · u) and multiply u by it."],
          },
        );
      }
    },
  }),
  short({
    id: "la.dot-product.expand",
    concept: "la.dot-product",
    slot: "dot-project",
    seconds: 80,
    make(rng) {
      const a = rng.int(1, 6);
      const b = rng.int(1, 6);
      const d = rng.int(-a * b, a * b);
      const kind = rng.pick(["plus", "minus", "mixed"] as const);
      if (kind === "mixed") {
        const value = a * a - b * b;
        return number(`$|u| = ${a}$, $|v| = ${b}$ and $u \\cdot v = ${d}$. What is $(u + v) \\cdot (u - v)$?`, value, {
          check: `${a} ** 2 - ${d} + ${d} - ${b} ** 2`,
          explanation: `Expand: (u + v) · (u − v) = u · u − u · v + v · u − v · v. The middle two cancel, as the dot product does not care about order, leaving |u|² − |v|² = ${a * a} − ${b * b} = ${s(value)}. The dot product ${s(d)} plays no part.`,
          hints: ["Expand as you would (x + y)(x − y).", "u · v and v · u are equal."],
        });
      }
      const sign = kind === "plus" ? 1 : -1;
      const value = a * a + 2 * sign * d + b * b;
      return number(
        `$|u| = ${a}$, $|v| = ${b}$ and $u \\cdot v = ${d}$. What is $|u ${kind === "plus" ? "+" : "-"} v|^2$?`,
        value,
        {
          check: `${a} ** 2 + 2 * (${sign}) * (${d}) + ${b} ** 2`,
          explanation: `Write the length squared as a dot product and expand: |u ${kind === "plus" ? "+" : "−"} v|² = |u|² ${kind === "plus" ? "+" : "−"} 2u · v + |v|² = ${a * a} ${sign * d < 0 ? "−" : "+"} ${Math.abs(2 * d)} + ${b * b} = ${s(value)}.`,
          hints: ["A length squared is a vector dotted with itself.", "Expand it as you would a squared bracket."],
        },
      );
    },
  }),
  slow({
    id: "la.dot-product.write",
    concept: "la.dot-product",
    slot: "dot-project",
    make(rng) {
      for (;;) {
        const u = randomVec(rng, 2, -3, 3);
        const v = randomVec(rng, 2, -5, 5);
        const uu = dotOf(u, u);
        if (uu === 0) continue;
        const uv = dotOf(u, v);
        // Python prints each Fraction as Fraction(p, q), whole numbers as Fraction(p, 1).
        const along = u.map((x) => reduce(uv * x, uu));
        const across = v.map((x, i) => reduce(x * uu - uv * u[i], uu));
        const shown = (xs: [number, number][]) => `[${xs.map(([p, q]) => `Fraction(${p}, ${q})`).join(", ")}]`;
        return program(
          `Define \`split(v, u)\` that returns the pair \`(along, across)\`: the projection of \`v\` onto \`u\` and what is left, \`v\` minus it, each a list of \`Fraction\`s, so that \`along\` is a multiple of \`u\`, \`across\` is perpendicular to \`u\`, and they add up to \`v\`. It raises \`ValueError\` when \`u\` is the zero vector. Then print \`split(${vPy(v)}, ${vPy(u)})\`.`,
          {
            fileName: "split.py",
            starterCode: "from fractions import Fraction\n\n\ndef split(v, u):\n    return [], []\n",
            tests: `from fractions import Fraction\n\n\ndef test_split():\n    expect_equal(split([4, 2], [1, 1]), ([3, 3], [1, -1]))\n    expect_equal(split([1, 2, 3], [0, 0, 2]), ([0, 0, 3], [1, 2, 0]))\n    expect_equal(split([1, 0], [1, 1]), ([Fraction(1, 2), Fraction(1, 2)], [Fraction(1, 2), Fraction(-1, 2)]))\n\n\ndef test_parts():\n    along, across = split([3, -1, 4], [1, 2, 2])\n    expect_equal(sum(a * b for a, b in zip(across, [1, 2, 2])), 0)\n    expect_equal([a + b for a, b in zip(along, across)], [3, -1, 4])\n\n\ndef test_zero():\n    with expect_raises(ValueError):\n        split([1, 2], [0, 0])\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`(${shown(along)}, ${shown(across)})\n`)})\n`,
          },
          `from fractions import Fraction\n\n\ndef dot(u, v):\n    return sum(x * y for x, y in zip(u, v))\n\n\ndef split(v, u):\n    if dot(u, u) == 0:\n        raise ValueError("cannot project onto the zero vector")\n    scale = Fraction(dot(u, v), dot(u, u))\n    along = [scale * x for x in u]\n    return along, [a - b for a, b in zip(v, along)]\n\n\nprint(split(${vPy(v)}, ${vPy(u)}))\n`,
          [
            "The projection is (u · v)/(u · u) times u; make the ratio a Fraction so nothing is rounded.",
            "What is left is v minus the projection, entry by entry.",
          ],
        );
      }
    },
  }),
];

export const generators = generated(templates);
