import "server-only";
import { mistakes } from "@/content/algebra";
import {
  dotOf,
  fracTex,
  fracText,
  matVec,
  mPy,
  mTex,
  nz,
  py,
  pyq,
  randomVec,
  s,
  transpose,
  vPy,
  vTex,
  vText,
} from "@/content/linear";
import { expression, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const cross = (u: readonly number[], v: readonly number[]) => [
  u[1] * v[2] - u[2] * v[1] + 0,
  u[2] * v[0] - u[0] * v[2] + 0,
  u[0] * v[1] - u[1] * v[0] + 0,
];
const xhat = (a: string, b: string) => `solve(mul(T(${a}), ${a}), mv(T(${a}), ${b}))`;

const templates: Generator[] = [
  // Projection matrices.
  quick({
    id: "la2.projection-matrices.line",
    concept: "la2.projection-matrices",
    slot: "ls-projection",
    seconds: 50,
    make(rng) {
      for (;;) {
        const a = [nz(rng, 1, 3), nz(rng, -3, 3)];
        if (gcd(a[0], a[1]) !== 1) continue;
        const [i, j] = [rng.int(0, 1), rng.int(0, 1)];
        const top = a[i] * a[j];
        const bottom = dotOf(a, a);
        const value = fracTex(top, bottom);
        const item = expression(
          `$P$ projects onto the line through $${vTex(a)}$ in $\\mathbb{R}^2$. What is its entry in row ${i + 1}, column ${j + 1}?`,
          value,
          {
            check: pyq(`F(${a[i]} * ${a[j]}, ${bottom})`),
            explanation: `P = aaᵀ / aᵀa with a = ${vText(a)}, so aᵀa = ${bottom} and the entry is ${s(a[i])} × ${s(a[j])} / ${bottom} = ${fracText(top, bottom)}.`,
            hints: ["For a single column, P = aaᵀ / aᵀa.", "Work out aᵀa first."],
          },
        );
        const slips = [String(top), fracTex(1, bottom), fracTex(top, bottom + 1), fracTex(-top, bottom)];
        return { ...item, wrong: mistakes(value, slips) };
      }
    },
  }),
  quick({
    id: "la2.projection-matrices.dimension",
    concept: "la2.projection-matrices",
    slot: "ls-projection",
    seconds: 40,
    make(rng) {
      const n = rng.int(3, 8);
      const r = rng.int(1, n - 1);
      const which = rng.pick(["trace of P", "rank of P", "trace of I − P", "rank of I − P"] as const);
      const value = which.endsWith("I − P") ? n - r : r;
      const name = which.replace("I − P", "$I - P$").replace("of P", "of $P$");
      const item = number(
        `$P$ projects $\\mathbb{R}^${n}$ onto a subspace of dimension ${r}. What is the ${name}?`,
        value,
        {
          check: which.endsWith("I − P") ? `${n} - ${r}` : String(r),
          explanation: which.endsWith("I − P")
            ? `I − P projects onto the orthogonal complement, of dimension ${n} − ${r} = ${value}, and a projection's trace and rank are both the dimension it projects onto.`
            : `A projection's rank is the dimension of the space it projects onto, and so is its trace, since tr(A(AᵀA)⁻¹Aᵀ) = tr((AᵀA)⁻¹AᵀA) = ${r}.`,
          hints: [
            "What space does it project onto?",
            "For a projection, the trace and the rank both equal that dimension.",
          ],
        },
      );
      return { ...item, wrong: mistakes(String(value), [n, n - value, value + 1, n * value].map(String)) };
    },
  }),
  short({
    id: "la2.projection-matrices.plane",
    concept: "la2.projection-matrices",
    slot: "ls-projection",
    seconds: 110,
    make(rng) {
      for (;;) {
        const c1 = randomVec(rng, 3, -2, 3);
        const c2 = randomVec(rng, 3, -2, 3);
        const n = cross(c1, c2);
        if (n.every((x) => x === 0)) continue;
        const a = transpose([c1, c2]);
        const x = [rng.int(-2, 2), rng.int(-2, 2)];
        const p = matVec(a, x);
        const t = nz(rng, -1, 1);
        const b = p.map((v, i) => v + t * n[i] + 0);
        if (b.some((v) => Math.abs(v) > 12)) continue;
        const k = rng.int(0, 2);
        return number(
          `Project $b = ${vTex(b)}$ onto the column space of $A = ${mTex(a)}$. What is entry ${k + 1} of the projection $p$?`,
          p[k],
          {
            check: py(`mv(${mPy(a)}, ${xhat(mPy(a), vPy(b))})[${k}]`),
            explanation: `The normal equations AᵀAx̂ = Aᵀb give x̂ = ${vText(x)}, so p = Ax̂ = ${vText(p)}. The error b − p = ${vText(b.map((v, i) => v - p[i]))} has dot product 0 with both columns.`,
            hints: ["Solve the normal equations AᵀAx̂ = Aᵀb.", "Then p = Ax̂."],
          },
        );
      }
    },
  }),
  // Least squares.
  quick({
    id: "la2.least-squares.mean",
    concept: "la2.least-squares",
    slot: "ls-fit",
    seconds: 35,
    make(rng) {
      for (;;) {
        const m = rng.int(3, 5);
        const heights = Array.from({ length: m }, () => rng.int(-3, 9));
        const total = heights.reduce((t, h) => t + h, 0);
        if (total % m !== 0 || new Set(heights).size < 2) continue;
        const c = total / m + 0;
        const sorted = [...heights].sort((x, y) => x - y);
        const item = number(
          `A horizontal line $b = C$ is fitted by least squares to points at heights ${heights.join(", ").replace(/, ([^,]*)$/, " and $1")}. What is $C$?`,
          c,
          {
            check: `sum(${vPy(heights)}) / ${m}`,
            explanation: `The matrix is a column of ${m} ones, so the normal equation is ${m}C = ${s(total)}, and C = ${s(c)}: the mean of the heights.`,
            hints: ["The matrix is a single column of 1s.", `AᵀA = ${m}; what is Aᵀb?`],
          },
        );
        return {
          ...item,
          wrong: mistakes(String(c), [total, sorted[Math.floor(m / 2)], c + 1, sorted[m - 1]].map(String)),
        };
      }
    },
  }),
  quick({
    id: "la2.least-squares.normal-entry",
    concept: "la2.least-squares",
    slot: "ls-fit",
    seconds: 45,
    make(rng) {
      const m = rng.int(3, 4);
      const ts = [...new Set(Array.from({ length: m + 2 }, () => rng.int(-2, 4)))].slice(0, m).sort((x, y) => x - y);
      if (ts.length < 3) ts.push(ts[ts.length - 1] + 1);
      const bs = ts.map(() => rng.int(-3, 6));
      const which = rng.pick(["ata12", "ata22", "atb1", "atb2"] as const);
      const values = {
        ata12: ts.reduce((t, x) => t + x, 0),
        ata22: ts.reduce((t, x) => t + x * x, 0),
        atb1: bs.reduce((t, x) => t + x, 0),
        atb2: ts.reduce((t, x, i) => t + x * bs[i], 0),
      };
      const value = values[which];
      const names = {
        ata12: "the entry in row 1, column 2 of $A^\\mathsf{T}A$",
        ata22: "the entry in row 2, column 2 of $A^\\mathsf{T}A$",
        atb1: "the first entry of $A^\\mathsf{T}b$",
        atb2: "the second entry of $A^\\mathsf{T}b$",
      };
      const points = ts
        .map((t, i) => `$(${t}, ${bs[i]})$`)
        .join(", ")
        .replace(/, ([^,]*)$/, " and $1");
      const a = ts.map((t) => [1, t]);
      const index = { ata12: "[0][1]", ata22: "[1][1]", atb1: "[0]", atb2: "[1]" }[which];
      const item = number(`A line $C + Dt$ is fitted by least squares to ${points}. What is ${names[which]}?`, value, {
        check: py(
          which.startsWith("ata") ? `mul(T(${mPy(a)}), ${mPy(a)})${index}` : `mv(T(${mPy(a)}), ${vPy(bs)})${index}`,
        ),
        explanation: `A has a column of 1s and a column of the t values, so AᵀA = (m, Σt; Σt, Σt²) and Aᵀb = (Σb, Σtb). Here that entry is ${s(value)}.`,
        hints: [
          "A has a column of 1s and a column of the t values.",
          "Each entry of AᵀA or Aᵀb is a dot product of two columns.",
        ],
      });
      const others = Object.values(values).filter((v) => v !== value);
      return { ...item, wrong: mistakes(String(value), [...others, value + 1, ts.length].map(String)) };
    },
  }),
  short({
    id: "la2.least-squares.symmetric",
    concept: "la2.least-squares",
    slot: "ls-fit",
    seconds: 100,
    make(rng) {
      for (;;) {
        const ts = rng.pick([[-1, 0, 1], [-2, -1, 1, 2], [-1, 0, 1, 2].map((t) => 2 * t - 1), [-2, -1, 0, 1, 2]]);
        const bs = ts.map(() => rng.int(-2, 7));
        const sb = bs.reduce((t, x) => t + x, 0);
        const stb = ts.reduce((t, x, i) => t + x * bs[i], 0);
        const stt = ts.reduce((t, x) => t + x * x, 0);
        if (stb === 0) continue;
        const which = rng.pick(["slope", "intercept"] as const);
        const [top, bottom] = which === "slope" ? [stb, stt] : [sb, ts.length];
        const points = ts
          .map((t, i) => `$(${t}, ${bs[i]})$`)
          .join(", ")
          .replace(/, ([^,]*)$/, " and $1");
        const a = ts.map((t) => [1, t]);
        return expression(
          `A line $C + Dt$ is fitted by least squares to ${points}. What is the ${which} ${which === "slope" ? "$D$" : "$C$"}? Give an exact number.`,
          fracTex(top, bottom),
          {
            check: pyq(`${xhat(mPy(a), vPy(bs))}[${which === "slope" ? 1 : 0}]`),
            explanation: `The t values add to 0, so AᵀA = (${ts.length}, 0; 0, ${stt}) is diagonal and the normal equations split: ${ts.length}C = ${s(sb)} and ${stt}D = ${s(stb)}. So C = ${fracText(sb, ts.length)} and D = ${fracText(stb, stt)}.`,
            hints: ["Write AᵀA and Aᵀb: the sum of the t values is 0.", "Each normal equation has one unknown."],
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);
