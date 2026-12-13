import "server-only";
import { fracText } from "@/content/linear";
import { counted, expression, number, quick, short } from "@/content/make";
import { choose, frac, normalCdf, pick, probpy, probpyq, probpyr, round, three } from "@/content/probability";
import { generated, type Generator } from "@/engine/learn/items";

/** A number as an option is typed: rounded, with a plain minus sign. */
const opt = (x: number, places = 4) => String(round(x, places));

/** The density of N(mu, s2) in Python, as a lambda. */
const normal = (mu: number, s2: number) =>
  `(lambda x: math.exp(-(x - ${mu}) ** 2 / (2 * ${s2})) / math.sqrt(2 * math.pi * ${s2}))`;

/** e^(−λ) λ^k / k!, for the Poisson generators. */
const poisson = (lam: number, k: number) => {
  let p = Math.exp(-lam);
  for (let i = 1; i <= k; i++) p *= lam / i;
  return p;
};

/** The greatest common divisor, for fractions built here. */
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** A number for an explanation, with a real minus sign. */
const txt = (x: number) => num(x).replace("-", "−");

/** A number for an explanation, bracketed when negative: (−3). */
const par = (x: number) => (x < 0 ? `(${txt(x)})` : txt(x));

/** The linear term of an exponent in TeX: "3t + ", "-t + ", "t + " or nothing. */
const linear = (m: number) => (m === 0 ? "" : m === 1 ? "t + " : m === -1 ? "-t + " : `${m}t + `);

/** "+ 3", "- 2" or nothing, for the constant of a linear function. */
const shift = (b: number) => (b === 0 ? "" : b < 0 ? ` - ${-b}` : ` + ${b}`);

/** A number in a TeX exponent or formula: 2, 0.5, −3 written as -3. */
const num = (x: number) => String(round(x, 4));

/** The functions of a die the discrete generator asks about: words, value, Python. */
const DIE_MAPS = [
  {
    words: (c: number) => `$Y = |X - ${c}|$`,
    f: (x: number, c: number) => Math.abs(x - c),
    py: (c: number) => `abs(x - ${c})`,
  },
  {
    words: (c: number) => `$Y = (X - ${c})^2$`,
    f: (x: number, c: number) => (x - c) ** 2,
    py: (c: number) => `(x - ${c}) ** 2`,
  },
  {
    words: (c: number) => `$Y$ is the remainder when $X$ is divided by ${c}`,
    f: (x: number, c: number) => x % c,
    py: (c: number) => `x % ${c}`,
  },
] as const;

const templates: Generator[] = [
  // The law of a function of a random variable.
  quick({
    id: "prob.transformations.discrete",
    concept: "prob.transformations",
    slot: "pt-functions",
    seconds: 45,
    make(rng) {
      for (;;) {
        const sides = pick(rng, [4, 6, 8, 10, 12] as const);
        const kind = rng.int(0, DIE_MAPS.length - 1);
        const map = DIE_MAPS[kind];
        const c = kind === 2 ? rng.int(2, 5) : rng.int(2, sides - 1);
        const faces = Array.from({ length: sides }, (_, i) => i + 1);
        const values = [...new Set(faces.map((x) => map.f(x, c)))].sort((a, b) => a - b);
        const v = values[rng.int(0, values.length - 1)];
        const from = faces.filter((x) => map.f(x, c) === v);
        const right = frac(from.length, sides);
        // One face only, one face too many, the values taken as equally likely, or one face too few.
        const wrong = three(right, [
          frac(1, sides),
          frac(from.length + 1, sides),
          frac(1, values.length),
          frac(from.length - 1, sides),
        ]);
        if (!wrong || from.length - 1 <= 0) continue;
        return {
          ...expression(
            `A fair ${sides}-sided die, numbered 1 to ${sides}, shows $X$, and ${map.words(c)}. What is $P(Y = ${v})$?`,
            right,
            {
              check: probpyq(`law(lambda x: ${map.py(c)}, list(range(1, ${sides} + 1)))[${v}]`),
              explanation: `Y = ${v} when X is ${from.join(" or ")}: ${counted(from.length, "face")} of ${sides}, so P(Y = ${v}) = ${from.length}/${sides}${fracText(from.length, sides) === `${from.length}/${sides}` ? "" : ` = ${fracText(from.length, sides)}`}.`,
              hints: [`List the faces that give Y = ${v}.`, "Add their chances."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.transformations.linear",
    concept: "prob.transformations",
    slot: "pt-functions",
    seconds: 45,
    make(rng) {
      for (;;) {
        const a = pick(rng, [-3, -2, -0.5, 0.5, 2, 3, 4] as const);
        const b = rng.int(-5, 8);
        const ytex = `Y = ${num(a)}X${shift(b)}`;
        if (rng.int(0, 2) > 0) {
          const mu = rng.int(-4, 10);
          const sigma = rng.int(1, 5);
          const s2 = sigma * sigma;
          const askVar = rng.int(0, 1) === 1;
          const right = askVar ? a * a * s2 : a * mu + b;
          const mistakes = askVar
            ? [Math.abs(a) * s2, a * a * sigma, a * a * s2 + Math.abs(b)]
            : [a * mu, mu + b, a * (mu + b)];
          const wrong = three(
            opt(right),
            mistakes.map((m) => opt(m)),
          );
          if (!wrong) continue;
          const f = normal(mu, s2);
          const [lo, hi] = [mu - 14 * sigma, mu + 14 * sigma];
          return {
            ...number(
              `$X \\sim N(${mu}, ${s2})$ and $${ytex}$. $Y$ is normal: what is its ${askVar ? "variance" : "mean"}?`,
              round(right, 6),
              {
                check: probpy(
                  askVar
                    ? `(lambda f: mass(lambda x: (${a} * x + ${b}) ** 2 * f(x), ${lo}, ${hi}) - mass(lambda x: (${a} * x + ${b}) * f(x), ${lo}, ${hi}) ** 2)(${f})`
                    : `(lambda f: mass(lambda x: (${a} * x + ${b}) * f(x), ${lo}, ${hi}))(${f})`,
                ),
                explanation: askVar
                  ? `Var(aX + b) = a² Var X, and the shift by ${b} spreads nothing: ${opt(a * a)} × ${s2} = ${opt(right)}.`
                  : `E[aX + b] = aE[X] + b = ${txt(a)} × ${par(mu)} ${b < 0 ? "−" : "+"} ${Math.abs(b)} = ${txt(right)}.`,
                hints: askVar
                  ? ["The constant does not change the spread.", "The factor is squared."]
                  : ["A linear change moves the mean the same way.", "Apply it to the mean."],
              },
            ),
            wrong,
          };
        }
        // Uniform: Y is uniform on an interval |a| times as long, so its height is 1/(|a| L).
        const L = pick(rng, [1, 2, 4, 5] as const);
        const ends = [a * 0 + b, a * L + b].sort((p, q) => p - q);
        const y = round(ends[0] + (ends[1] - ends[0]) * pick(rng, [0.25, 0.5, 0.75] as const), 4);
        // Halves: |a| is 0.5 or a whole number, so 2|a| and 2|a|L are whole.
        const twiceA = Math.round(2 * Math.abs(a));
        const twiceLength = twiceA * L;
        const right = frac(2, twiceLength);
        // The height of X, |a| over L, 1/|a|, or the length itself.
        const wrong = three(right, [frac(1, L), frac(twiceA, 2 * L), frac(2, twiceA), frac(twiceLength, 2)]);
        if (!wrong) continue;
        return {
          ...expression(
            `$X$ is uniform on $[0, ${L}]$ and $${ytex}$. What is the density of $Y$ at $y = ${num(y)}$?`,
            right,
            {
              // P(Y ≤ y) as the length of the x in [0, L] with ax + b ≤ y, differentiated by a difference.
              check: probpyq(
                `(lambda G, d: (G(F(${y}) + d) - G(F(${y}) - d)) / (2 * d))(lambda y: (min(${L}, max(0, (y - ${b}) / F(${a}))) if ${a} > 0 else ${L} - min(${L}, max(0, (y - ${b}) / F(${a})))) / F(${L}), F(1, 1000))`,
              ),
              explanation: `Y is uniform on [${txt(ends[0])}, ${txt(ends[1])}], an interval of length ${txt(Math.abs(a))} × ${L} = ${txt(twiceLength / 2)}, so its density there is ${fracText(2, twiceLength)}. By the formula, f_Y(y) = f_X((y − b)/a)/|a| = (1/${L})/${txt(Math.abs(a))}.`,
              hints: ["f_Y(y) = f_X((y − b)/a)/|a|.", `X has density 1/${L} on [0, ${L}].`],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.transformations.power",
    concept: "prob.transformations",
    slot: "pt-functions",
    seconds: 120,
    make(rng) {
      for (;;) {
        const k = rng.int(0, 3);
        const m = rng.int(2, 3);
        const den = rng.int(2, 5);
        const top = rng.int(1, den - 1);
        if (gcd(top, den) !== 1) continue;
        const above = rng.int(0, 1) === 1;
        const [cn, cd] = [top ** m, den ** m];
        const [pn, pd] = [top ** (k + 1), den ** (k + 1)];
        const right = above ? frac(pd - pn, pd) : frac(pn, pd);
        const law = k === 0 ? "is uniform on $[0, 1]$" : `has density $${k + 1}x${k === 1 ? "" : `^${k}`}$ on $[0, 1]$`;
        const coeffs = Array.from({ length: k + 1 }, (_, i) => (i === k ? k + 1 : 0));
        const cdf = k === 0 ? "x" : `x^${k + 1}`;
        return expression(
          `$X$ ${law}, and $Y = X^${m}$. What is $P(Y ${above ? ">" : "\\le"} \\tfrac{${cn}}{${cd}})$? Give an exact fraction.`,
          right,
          {
            check: probpyq(
              `(lambda x0: ${above ? "1 - " : ""}pint([${coeffs.join(", ")}], 0, x0))(next(F(u, v) for v in range(1, 30) for u in range(v + 1) if F(u, v) ** ${m} == F(${cn}, ${cd})))`,
            ),
            explanation: `As X is not negative, Y ${above ? ">" : "≤"} ${cn}/${cd} exactly when X ${above ? ">" : "≤"} ${top}/${den}, the ${m === 2 ? "square" : "cube"} root. X has CDF ${cdf} on [0, 1], so P(X ≤ ${top}/${den}) = ${pn}/${pd}${above ? `, and the chance asked for is 1 − ${pn}/${pd} = ${fracText(pd - pn, pd)}` : ""}.`,
            hints: ["Rewrite the event about Y as an event about X.", `Undo the power ${m}: X is not negative.`],
          },
        );
      }
    },
  }),

  // Sums of independent variables.
  quick({
    id: "prob.sums.dice",
    concept: "prob.sums",
    slot: "pt-sums",
    seconds: 50,
    make(rng) {
      for (;;) {
        const s1 = pick(rng, [4, 6, 8, 10, 12] as const);
        const s2 = pick(rng, [4, 6, 8, 10, 12] as const);
        const t = rng.int(3, s1 + s2 - 1);
        const lo = Math.max(1, t - s2);
        const hi = Math.min(s1, t - 1);
        const count = hi - lo + 1;
        const right = frac(count, s1 * s2);
        // Every k up to t − 1 counted, the totals taken as equally likely, or one way too many or too few.
        const wrong = three(right, [
          frac(t - 1, s1 * s2),
          frac(1, s1 + s2 - 1),
          frac(count + 1, s1 * s2),
          frac(count - 1, s1 * s2),
        ]);
        if (!wrong || count < 2) continue;
        const same = s1 === s2;
        return {
          ...expression(
            same
              ? `Two fair ${s1}-sided dice, numbered 1 to ${s1}, are thrown. What is the chance that their total is ${t}?`
              : `A fair ${s1}-sided die and a fair ${s2}-sided die, each numbered from 1, are thrown. What is the chance that their total is ${t}?`,
            right,
            {
              check: probpyq(
                `conv(law(lambda v: v, list(range(1, ${s1} + 1))), law(lambda v: v, list(range(1, ${s2} + 1))))[${t}]`,
              ),
              explanation: `The first die shows k and the second ${t} − k, which must lie from 1 to ${s2}, so k runs from ${lo} to ${hi}: ${counted(count, "way")}, each with chance 1/${s1 * s2}. So the chance is ${count}/${s1 * s2}${fracText(count, s1 * s2) === `${count}/${s1 * s2}` ? "" : ` = ${fracText(count, s1 * s2)}`}.`,
              hints: ["Run k over the first die's faces.", `The second die must show ${t} − k.`],
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.sums.families",
    concept: "prob.sums",
    slot: "pt-sums",
    seconds: 60,
    make(rng) {
      for (;;) {
        if (rng.int(0, 1) === 0) {
          const [l1, l2] = [rng.int(1, 5), rng.int(1, 5)];
          const k = rng.int(0, 7);
          const L = l1 + l2;
          const right = round(poisson(L, k), 3);
          if (right < 0.01) continue;
          // One mean only, the two chances multiplied, or a count one out.
          const mistakes = [
            poisson(Math.max(l1, l2), k),
            poisson(l1, k) * poisson(l2, k),
            poisson(L, k + 1),
            poisson(L, k - 1),
          ]
            .filter((m) => m >= 0.0005 && m < 1)
            .map((m) => opt(m, 3));
          const wrong = three(opt(right, 3), mistakes);
          if (!wrong) continue;
          return {
            ...number(
              `$X \\sim \\text{Poisson}(${l1})$ and $Y \\sim \\text{Poisson}(${l2})$ are independent. What is $P(X + Y = ${k})$, to 3 decimal places?`,
              right,
              {
                check: probpyr(`sum(pois(${l1}, j) * pois(${l2}, ${k} - j) for j in range(${k} + 1))`, 3),
                explanation: `Independent Poissons add, so X + Y is Poisson with mean ${L}, and P(X + Y = ${k}) = e^(−${L}) × ${L}^${k}/${k}! ≈ ${opt(right, 3)}.`,
                hints: ["Independent Poissons add.", "Add the means."],
              },
            ),
            wrong,
          };
        }
        const [v1, v2] = pick(rng, [
          [9, 16],
          [16, 9],
          [36, 64],
          [5, 4],
          [7, 9],
          [12, 13],
          [1, 3],
          [2, 7],
          [20, 16],
        ] as const);
        const sd = Math.sqrt(v1 + v2);
        const [m1, m2] = [rng.int(-5, 10), rng.int(-5, 10)];
        const z = pick(rng, [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2] as const);
        const c = m1 + m2 + z * sd;
        if (!Number.isInteger(c * 10)) continue;
        const right = round(normalCdf(z), 3);
        // Standard deviations added, the sign of z turned, or the variance used as a spread.
        const wrong = three(opt(right, 3), [
          opt(normalCdf((c - m1 - m2) / (Math.sqrt(v1) + Math.sqrt(v2))), 3),
          opt(normalCdf(-z), 3),
          opt(normalCdf((c - m1 - m2) / (v1 + v2)), 3),
        ]);
        if (!wrong) continue;
        return {
          ...number(
            `$X \\sim N(${m1}, ${v1})$ and $Y \\sim N(${m2}, ${v2})$ are independent. What is $P(X + Y \\le ${num(c)})$, to 3 decimal places?`,
            right,
            {
              // Over X, the chance that Y ≤ c − X.
              check: probpyr(
                `mass(lambda x: ${normal(m1, v1)}(x) * Phi((${c} - x - (${m2})) / math.sqrt(${v2})), ${m1} - 14 * math.sqrt(${v1}), ${m1} + 14 * math.sqrt(${v1}))`,
                3,
              ),
              explanation: `X + Y is normal with mean ${m1 + m2} and variance ${v1} + ${v2} = ${v1 + v2}, so standard deviation ${opt(sd)}, and the chance is Φ((${num(c)} − ${m1 + m2})/${opt(sd)}) = Φ(${num(z)}) ≈ ${opt(right, 3)}.`,
              hints: ["Independent normals add: add the means and the variances.", "Standardise."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.sums.coin-and-die",
    concept: "prob.sums",
    slot: "pt-sums",
    seconds: 120,
    make(rng) {
      for (;;) {
        const n = rng.int(1, 4);
        const k = pick(rng, [4, 6, 8] as const);
        const s = rng.int(2, n + k - 1);
        // Heads j from 0 to n, and the die must show s − j, from 1 to k.
        const js = Array.from({ length: n + 1 }, (_, j) => j).filter((j) => s - j >= 1 && s - j <= k);
        if (js.length < 2) continue;
        const top = js.reduce((a, j) => a + choose(n, j), 0);
        const bottom = 2 ** n * k;
        return expression(
          `A fair coin is tossed ${counted(n, "time")}, and $H$ counts the heads. A fair ${k}-sided die, numbered 1 to ${k}, independent of the coin, shows $D$. What is $P(H + D = ${s})$? Give an exact fraction.`,
          frac(top, bottom),
          {
            check: probpyq(`conv(binom(${n}, F(1, 2)), law(lambda v: v, list(range(1, ${k} + 1))))[${s}]`),
            explanation: `Run over the heads j: the die must show ${s} − j, from 1 to ${k}, so j is ${js.join(", ")}. Their binomial chances C(${n}, j)/${2 ** n} add up to ${top}/${2 ** n}, and each is multiplied by 1/${k}, so the chance is ${top}/${bottom}${fracText(top, bottom) === `${top}/${bottom}` ? "" : ` = ${fracText(top, bottom)}`}.`,
            hints: ["P(H + D = s) = Σ P(H = j) P(D = s − j).", "Which j leave the die a face it has?"],
          },
        );
      }
    },
  }),

  // Moment generating functions.
  quick({
    id: "prob.mgf.read",
    concept: "prob.mgf",
    slot: "pt-mgf",
    seconds: 50,
    make(rng) {
      for (;;) {
        const kind = rng.int(0, 3);
        const which = rng.int(0, 1);
        let tex: string;
        let ask: string;
        let right: number;
        let mistakes: number[];
        let check: string;
        let why: string;
        let cond = "";
        if (kind === 0) {
          const n = rng.int(2, 20);
          const p10 = rng.int(1, 9);
          const p = p10 / 10;
          tex = `(${num(1 - p)} + ${num(p)}e^t)^{${n}}`;
          ask = which ? "\\operatorname{Var} X" : "E[X]";
          right = which ? n * p * (1 - p) : n * p;
          mistakes = which ? [n * p, n * p * p, p * (1 - p)] : [n * (1 - p), p, n * p * (1 - p)];
          check = which ? `Var(binom(${n}, F(${p10}, 10)))` : `E(binom(${n}, F(${p10}, 10)))`;
          why = `This is the MGF of Binomial(${n}, ${num(p)}), whose ${which ? `variance is np(1 − p) = ${n} × ${num(p)} × ${num(1 - p)}` : `mean is np = ${n} × ${num(p)}`} = ${opt(right)}.`;
        } else if (kind === 1) {
          const lam = rng.int(1, 12);
          tex = `e^{${lam}(e^t - 1)}`;
          ask = which ? "E[X^2]" : "\\operatorname{Var} X";
          right = which ? lam + lam * lam : lam;
          mistakes = which ? [lam * lam, lam, 2 * lam] : [lam * lam, Math.sqrt(lam), 2 * lam];
          check = which
            ? `sum(k * k * pois(${lam}, k) for k in range(200))`
            : `sum(k * k * pois(${lam}, k) for k in range(200)) - sum(k * pois(${lam}, k) for k in range(200)) ** 2`;
          why = which
            ? `This is the MGF of a Poisson with mean ${lam}, whose variance is also ${lam}, so E[X²] = Var X + (E[X])² = ${lam} + ${lam * lam} = ${right}.`
            : `This is the MGF of a Poisson with mean ${lam}, and a Poisson's variance equals its mean: ${lam}.`;
        } else if (kind === 2) {
          const mu = rng.int(-5, 10);
          const s2 = rng.int(1, 10);
          tex = `e^{${linear(mu)}${num(s2 / 2)}t^2}`;
          ask = which ? "\\operatorname{Var} X" : "E[X]";
          right = which ? s2 : mu;
          mistakes = which
            ? [s2 / 2, 2 * s2, s2 * s2]
            : [mu + s2 / 2, 2 * mu, mu - s2 / 2].filter((m) => m >= 0 || mu < 0);
          const f = normal(mu, s2);
          const [lo, hi] = [`${mu} - 14 * math.sqrt(${s2})`, `${mu} + 14 * math.sqrt(${s2})`];
          check = which
            ? `mass(lambda x: x * x * ${f}(x), ${lo}, ${hi}) - mass(lambda x: x * ${f}(x), ${lo}, ${hi}) ** 2`
            : `mass(lambda x: x * ${f}(x), ${lo}, ${hi})`;
          why = `A normal's MGF is e^(μt + σ²t²/2). Here ${which ? `σ²/2 = ${num(s2 / 2)}, so σ² = ${s2}` : `the coefficient of t is μ = ${txt(mu)}`}.`;
        } else {
          const lam = pick(rng, [0.5, 1, 2, 4, 5, 10] as const);
          tex = `\\frac{${num(lam)}}{${num(lam)} - t}`;
          cond = ` for $t < ${num(lam)}$`;
          ask = which ? "E[X^2]" : "E[X]";
          right = which ? 2 / (lam * lam) : 1 / lam;
          mistakes = which ? [1 / (lam * lam), 2 / lam, lam * lam] : [lam, 1 / (lam * lam), 2 / lam];
          check = which
            ? `mean_of(lambda x: x * ${lam} * math.exp(-${lam} * x), 0, ${60 / lam})`
            : `mean_of(lambda x: ${lam} * math.exp(-${lam} * x), 0, ${60 / lam})`;
          why = which
            ? `M″(t) = 2 × ${num(lam)}/(${num(lam)} − t)³, so E[X²] = M″(0) = 2/${num(lam)}² = ${opt(right)}.`
            : `M′(t) = ${num(lam)}/(${num(lam)} − t)², so E[X] = M′(0) = 1/${num(lam)} = ${opt(right)}.`;
        }
        const wrong = three(
          opt(right),
          mistakes.map((m) => opt(m)),
        );
        if (!wrong) continue;
        return {
          ...number(`$X$ has moment generating function $M(t) = ${tex}$${cond}. What is $${ask}$?`, round(right, 6), {
            check: probpy(check),
            explanation: why,
            hints: ["Which family has an MGF of this form?", "Or differentiate M and put t = 0."],
          }),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.mgf.combine",
    concept: "prob.mgf",
    slot: "pt-mgf",
    seconds: 50,
    make(rng) {
      for (;;) {
        const sum = rng.int(0, 1) === 1;
        const askT2 = rng.int(0, 1) === 1;
        const [m1, s1] = [rng.int(-3, 6), rng.int(1, 8)];
        const mgf = (m: number, s2: number) => `e^{${linear(m)}${num(s2 / 2)}t^2}`;
        let prompt: string;
        let right: number;
        let mistakes: number[];
        let logM: (t: string) => string;
        let why: string;
        const M = (m: number, s2: number, t: string) =>
          `mass(lambda x: math.exp(${t} * x) * ${normal(m, s2)}(x), ${m} - 30 * math.sqrt(${s2}), ${m} + 30 * math.sqrt(${s2}))`;
        if (sum) {
          const [m2, s2] = [rng.int(-3, 6), rng.int(1, 8)];
          prompt = `$X$ and $Y$ are independent, with moment generating functions $${mgf(m1, s1)}$ and $${mgf(m2, s2)}$. The MGF of $X + Y$ is $e^{\\alpha t + \\beta t^2}$. What is $${askT2 ? "\\beta" : "\\alpha"}$?`;
          right = askT2 ? (s1 + s2) / 2 : m1 + m2;
          mistakes = askT2
            ? [(s1 / 2) * (s2 / 2), s1 + s2, (s1 + s2) / 4]
            : [m1 * m2, m1 + m2 + (s1 + s2) / 2, Math.abs(m1 - m2)];
          logM = (t) => `math.log(${M(m1, s1, t)} * ${M(m2, s2, t)})`;
          why = askT2
            ? `The MGF of a sum of independent variables is the product, so the exponents add: β = ${num(s1 / 2)} + ${num(s2 / 2)} = ${num(right)}.`
            : `The MGF of a sum of independent variables is the product, so the exponents add: α = ${txt(m1)} + ${par(m2)} = ${txt(right)}.`;
        } else {
          const a = pick(rng, [-3, -2, 2, 3, 4] as const);
          const b = rng.int(-4, 6);
          prompt = `$X$ has moment generating function $${mgf(m1, s1)}$, and $Y = ${a}X${shift(b)}$. Then $M_Y(t) = e^{\\alpha t + \\beta t^2}$. What is $${askT2 ? "\\beta" : "\\alpha"}$?`;
          right = askT2 ? (a * a * s1) / 2 : a * m1 + b;
          mistakes = askT2 ? [(a * s1) / 2, (Math.abs(a) * s1) / 2, a * a * s1] : [a * m1, m1 + b, a * (m1 + b)];
          logM = (t) => `(${b} * ${t} + math.log(${M(m1, s1, `${a} * ${t}`)}))`;
          why = askT2
            ? `M_Y(t) = ${b === 0 ? "" : `e^(${txt(b)}t) `}M_X(${txt(a)}t), and putting ${txt(a)}t for t multiplies the t² coefficient by ${a * a}: β = ${a * a} × ${num(s1 / 2)} = ${num(right)}.`
            : `M_Y(t) = ${b === 0 ? "" : `e^(${txt(b)}t) `}M_X(${txt(a)}t), so α = ${txt(a)} × ${par(m1)} + ${par(b)} = ${txt(right)}.`;
        }
        const wrong = three(
          opt(right),
          mistakes.map((m) => opt(m)),
        );
        if (!wrong) continue;
        return {
          ...number(prompt, round(right, 6), {
            // ln M at 1 and −1 from the MGFs integrated against the densities: their half-sum is β and half-difference α.
            check: probpy(
              `(lambda L1, L2: ${askT2 ? "(L1 + L2) / 2" : "(L1 - L2) / 2"})(${logM("1")}, ${logM("(-1)")})`,
            ),
            explanation: why,
            hints: sum
              ? ["For independent variables, M_{X+Y} = M_X M_Y.", "Multiplying exponentials adds the exponents."]
              : ["M_{aX + b}(t) = e^(bt) M_X(at).", "Put at in place of t."],
          }),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.mgf.copies",
    concept: "prob.mgf",
    slot: "pt-mgf",
    seconds: 150,
    make(rng) {
      for (;;) {
        const d = pick(rng, [4, 5, 6, 8, 10] as const);
        const a = rng.int(1, d - 2);
        const b = rng.int(1, d - a - 1);
        const c = d - a - b;
        if (gcd(gcd(a, b), gcd(c, d)) > 1) continue;
        const n = rng.int(2, 5);
        const askVar = rng.int(0, 1) === 1;
        // One draw is 0, 1 or 2 with chances a/d, b/d, c/d.
        const meanTop = b + 2 * c; // over d
        const secondTop = b + 4 * c; // over d
        const varTop = secondTop * d - meanTop * meanTop; // over d²
        const [top, bottom] = askVar ? [n * varTop, d * d] : [n * meanTop, d];
        const nested = Array.from({ length: n - 1 }).reduce<string>((s) => `conv(${s}, B)`, "B");
        const parts = `${a} + ${b === 1 ? "" : b}e^t + ${c === 1 ? "" : c}e^{2t}`;
        return expression(
          `$X$ has moment generating function $M(t) = \\left(\\frac{${parts}}{${d}}\\right)^{${n}}$. What is $${askVar ? "\\operatorname{Var} X" : "E[X]"}$? Give an exact fraction.`,
          frac(top, bottom),
          {
            check: probpyq(
              `(lambda B: ${askVar ? "Var" : "E"}(${nested}))({0: F(${a}, ${d}), 1: F(${b}, ${d}), 2: F(${c}, ${d})})`,
            ),
            explanation: `M is the ${n}th power of the MGF of one draw that is 0, 1 or 2 with chances ${fracText(a, d)}, ${fracText(b, d)} and ${fracText(c, d)}, so X is the sum of ${n} independent draws. One draw has mean ${fracText(meanTop, d)}${askVar ? ` and E[draw²] = ${fracText(secondTop, d)}, so variance ${fracText(varTop, d * d)}; the variances of independent draws add, so Var X = ${n} × ${fracText(varTop, d * d)}` : `, so E[X] = ${n} × ${fracText(meanTop, d)}`} = ${fracText(top, bottom)}.`,
            hints: [
              "A power of an MGF is the MGF of a sum of independent copies.",
              "Find the mean and variance of one copy.",
            ],
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);
