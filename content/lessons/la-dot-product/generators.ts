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
    id: "la.dot-product.expand",
    concept: "la.dot-product",
    slot: "dot-angle",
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
  // Projection.
  short({
    id: "la.dot-product.projection",
    concept: "la.projection",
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
  slow({
    id: "la.dot-product.write",
    concept: "la.projection",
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
  // Projection, more.
  quick({
    id: "la.projection.coefficient",
    concept: "la.projection",
    slot: "dot-project",
    seconds: 55,
    make(rng) {
      for (;;) {
        const u = randomVec(rng, 3, -3, 3);
        const uu = dotOf(u, u);
        if (uu === 0) continue;
        const c = nz(rng, -3, 3);
        // v = c u + w with w across u, so v · u = c |u|².
        const w = randomVec(rng, 3, -3, 3);
        const across = plus(w, times(-dotOf(w, u) / uu, u));
        if (across.some((x) => !Number.isInteger(x))) continue;
        const v = plus(times(c, u), across);
        const vu = dotOf(v, u);
        const item = number(`The projection of $v = ${vTex(v)}$ onto $u = ${vTex(u)}$ is $cu$. What is $c$?`, c, {
          check: `sum(a * b for a, b in zip(${vPy(v)}, ${vPy(u)})) / sum(a * a for a in ${vPy(u)})`,
          explanation: `c = (v · u) / (u · u) = ${s(vu)} / ${uu} = ${s(c)}.`,
          hints: ["The projection of v onto u is ((v · u) / (u · u)) u.", "Work out the two dot products."],
        });
        return { ...item, wrong: mistakes(String(c), [vu, -c, uu, c + 1].map(String)) };
      }
    },
  }),
  quick({
    id: "la.projection.across",
    concept: "la.projection",
    slot: "dot-project",
    seconds: 60,
    make(rng) {
      for (;;) {
        const u = [nz(rng, -3, 3), rng.int(-3, 3)];
        const c = nz(rng, -3, 3);
        const t = nz(rng, -2, 2);
        const across = [-u[1] * t + 0, u[0] * t + 0];
        const v = plus(times(c, u), across);
        const k = rng.int(0, 1);
        const value = across[k];
        const item = number(
          `What is the ${nth(k + 1)} entry of $v - p$, where $p$ is the projection of $v = ${vTex(v)}$ onto $u = ${vTex(u)}$?`,
          value,
          {
            check: `(lambda v, u: v[${k}] - sum(a * b for a, b in zip(v, u)) / sum(a * a for a in u) * u[${k}])(${vPy(v)}, ${vPy(u)})`,
            explanation: `v · u = ${s(dotOf(v, u))} and u · u = ${dotOf(u, u)}, so p = ${s(c)}u = ${vText(times(c, u))}, and v − p = ${vText(across)}, which is perpendicular to u.`,
            hints: ["Find the projection first.", "What is left is v minus it."],
          },
        );
        return { ...item, wrong: mistakes(String(value), [c * u[k], v[k], -value, value + 1].map(String)) };
      }
    },
  }),
  // Cauchy–Schwarz, more.
  quick({
    id: "la.cauchy-schwarz.largest",
    concept: "la.cauchy-schwarz",
    slot: "cs-bound",
    seconds: 45,
    make(rng) {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      const smallest = rng.int(0, 1) === 0;
      const value = smallest ? -a * b : a * b;
      const item = number(
        `$|u| = ${a}$ and $|v| = ${b}$. What is the ${smallest ? "smallest" : "largest"} value $u \\cdot v$ can take?`,
        value,
        {
          check: `${smallest ? "-" : ""}${a} * ${b}`,
          explanation: `By Cauchy–Schwarz, |u · v| ≤ |u||v| = ${a * b}, with equality when the vectors point ${smallest ? "opposite ways" : "the same way"}. So the ${smallest ? "smallest" : "largest"} value is ${s(value)}.`,
          hints: ["Cauchy–Schwarz bounds |u · v|.", `When is the bound reached?`],
        },
      );
      return { ...item, wrong: mistakes(String(value), [-value, a + b, a * a + b * b, 0].map(String)) };
    },
  }),
  quick({
    id: "la.cauchy-schwarz.given",
    concept: "la.cauchy-schwarz",
    slot: "cs-bound",
    seconds: 55,
    make(rng) {
      const [u, length] = wholeLength(rng, 3);
      const b = rng.int(2, 6);
      const value = length * b;
      const item = number(
        `$u = ${vTex(u)}$ and $v$ is any vector of length ${b}. What is the largest value $u \\cdot v$ can take?`,
        value,
        {
          check: `${M}.sqrt(sum(x * x for x in ${vPy(u)})) * ${b}`,
          explanation: `|u| = √(${u.map((x) => x * x).join(" + ")}) = ${length}, and Cauchy–Schwarz gives u · v ≤ |u||v| = ${length} × ${b} = ${value}, reached when v points the same way as u.`,
          hints: ["Find |u|.", "Cauchy–Schwarz: u · v ≤ |u||v|."],
        },
      );
      const sum = u.reduce((t, x) => t + x, 0);
      return {
        ...item,
        wrong: mistakes(String(value), [length * length * b, sum * b, length + b, value + b].map(String)),
      };
    },
  }),
  short({
    id: "la.cauchy-schwarz.max",
    concept: "la.cauchy-schwarz",
    slot: "cs-bound",
    seconds: 80,
    make(rng) {
      const [a, length] = wholeLength(rng, rng.pick([2, 3]));
      const r = rng.int(1, 4);
      const names = ["x", "y", "z"].slice(0, a.length);
      const terms = a
        .map((c, i) => (c === 0 ? null : `${c < 0 ? "-" : "+"} ${Math.abs(c) === 1 ? "" : Math.abs(c)}${names[i]}`))
        .filter(Boolean)
        .join(" ")
        .replace(/^\+ /, "")
        .replace(/^- /, "-");
      const listed = names.length === 2 ? "$x$ and $y$" : "$x$, $y$ and $z$";
      const value = length * r;
      return number(
        `${listed} are real numbers with $${names.map((n) => `${n}^2`).join(" + ")} = ${r * r}$. What is the largest value $${terms}$ can take?`,
        value,
        {
          check: `${M}.sqrt(sum(c * c for c in ${vPy(a)})) * ${r}`,
          explanation: `The expression is ${vText(a)} · (${names.join(", ")}), and (${names.join(", ")}) has length ${r}. By Cauchy–Schwarz it is at most ${length} × ${r} = ${value}, reached when (${names.join(", ")}) is ${r}/${length} times ${vText(a)}.`,
          hints: ["Write the expression as a dot product.", "What is the length of each vector?"],
        },
      );
    },
  }),
];

export const generators = generated(templates);
