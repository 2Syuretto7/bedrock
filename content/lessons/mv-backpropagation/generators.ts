import "server-only";
import { mistakes } from "@/content/algebra";
import { mTex, s, vText } from "@/content/linear";
import { number, quick, short } from "@/content/make";
import { mvpy } from "@/content/multivariable";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const nonzero = (rng: Rng, lo: number, hi: number) => {
  for (;;) {
    const v = rng.int(lo, hi);
    if (v !== 0) return v;
  }
};
const randomMat = (rng: Rng, rows: number, columns: number, lo = -3, hi = 3) =>
  Array.from({ length: rows }, () => Array.from({ length: columns }, () => rng.int(lo, hi)));
const ordinal = (k: number) => ["first", "second", "third"][k];
/** Three distinct wrong answers, or null when the mistakes coincide with each other or the answer. */
const three = (right: number, wrong: number[]) => {
  const w = mistakes(String(right), wrong.map(String));
  return w.length >= 3 ? w.slice(0, 3) : null;
};

type Op = "+" | "·";
const apply = (op: Op, a: number, b: number) => (op === "+" ? a + b : a * b);
const opTex = (op: Op) => (op === "+" ? "+" : "\\cdot");
const opPy = (op: Op) => (op === "+" ? "+" : "*");

/** The local derivatives a node can have, each with its adjoint rule. */
const LOCALS = [
  {
    tex: (u: number, w: number) => `v = u \\cdot w$, with $u = ${u}$ and $w = ${w}`,
    text: "v = u · w",
    local: (_u: number, w: number) => w,
    rule: (u: number, w: number) => `∂v/∂u = w = ${s(w)}`,
    // Taking the value of u, or of the node, for the local derivative.
    slips: (u: number, w: number) => [u, u * w],
  },
  {
    tex: (u: number) => `v = u^2$, with $u = ${u}`,
    text: "v = u²",
    local: (u: number) => 2 * u,
    rule: (u: number) => `∂v/∂u = 2u = ${s(2 * u)}`,
    slips: (u: number) => [u, u * u],
  },
  {
    tex: (u: number) => `v = u^3$, with $u = ${u}`,
    text: "v = u³",
    local: (u: number) => 3 * u * u,
    rule: (u: number) => `∂v/∂u = 3u² = ${s(3 * u * u)}`,
    slips: (u: number) => [u * u, u * u * u],
  },
  {
    tex: (u: number, w: number) => `v = w - u$, with $u = ${u}$ and $w = ${w}`,
    text: "v = w − u",
    local: () => -1,
    rule: () => "∂v/∂u = −1",
    slips: (u: number, w: number) => [1, w - u],
  },
] as const;

const templates: Generator[] = [
  // Computational graphs.
  quick({
    id: "mv.computational-graphs.forward",
    concept: "mv.computational-graphs",
    slot: "bp-graphs",
    seconds: 45,
    make(rng) {
      for (;;) {
        const [x, y] = [nonzero(rng, -3, 3), nonzero(rng, -3, 3)];
        const ops: Op[] = [0, 1, 2].map(() => (rng.int(0, 1) === 1 ? "+" : "·"));
        const v3 = apply(ops[0], x, y);
        const v4 = apply(ops[1], v3, y);
        const v5 = apply(ops[2], v4, x);
        // Stopping a node early, using v₃ where v₄ belongs, or swapping the inputs.
        const swapped = apply(ops[2], apply(ops[1], apply(ops[0], y, x), x), y);
        const wrong = three(v5, [v4, apply(ops[2], v3, x), swapped, v5 + x, -v5]);
        if (!wrong) continue;
        const item = number(
          `A graph has inputs $v_1 = x$ and $v_2 = y$, then $v_3 = v_1 ${opTex(ops[0])} v_2$, $v_4 = v_3 ${opTex(ops[1])} v_2$ and $v_5 = v_4 ${opTex(ops[2])} v_1$. In the forward pass at $(x, y) = (${x}, ${y})$, what is $v_5$?`,
          v5,
          {
            check: `(lambda v1, v2: (lambda v3: (lambda v4: v4 ${opPy(ops[2])} v1)(v3 ${opPy(ops[1])} v2))(v1 ${opPy(ops[0])} v2))(${x}, ${y})`,
            explanation: `In order: v₃ = ${s(v3)}, then v₄ = ${s(v4)}, then v₅ = ${s(v5)}. Each node uses only values already worked out.`,
            hints: ["Work the nodes out in order, v₃ first.", "v₄ uses v₃ and y; v₅ uses v₄ and x."],
          },
        );
        return { ...item, wrong };
      }
    },
  }),
  quick({
    id: "mv.computational-graphs.local",
    concept: "mv.computational-graphs",
    slot: "bp-graphs",
    seconds: 40,
    make(rng) {
      for (;;) {
        const node = LOCALS[rng.int(0, LOCALS.length - 1)];
        const [u, w] = [nonzero(rng, -7, 7), nonzero(rng, -7, 7)];
        const value = node.local(u, w);
        const wrong = three(value, [...node.slips(u, w), -value]);
        if (!wrong) continue;
        const item = number(
          `In a computational graph, $${node.tex(u, w)}$. What is the local derivative $\\partial v / \\partial u$?`,
          value,
          {
            check: mvpy(`d(lambda u, w: ${pyOf(node.text)}, [${u}, ${w}], 0)`),
            explanation: `For ${node.text}, ${node.rule(u, w)}, at the values the forward pass stored.`,
            hints: [
              "A local derivative is the derivative of one node in one of its own arguments.",
              "Hold the other argument still.",
            ],
          },
        );
        return { ...item, wrong };
      }
    },
  }),
  short({
    id: "mv.computational-graphs.paths",
    concept: "mv.computational-graphs",
    slot: "bp-graphs",
    seconds: 150,
    make(rng) {
      for (;;) {
        const [x, y] = [nonzero(rng, -3, 3), nonzero(rng, -3, 3)];
        const c = nonzero(rng, -3, 3);
        const v3 = x * y;
        const v4 = v3 + c * x;
        // ∂v₅/∂x over the three paths x → v₃ → v₅, x → v₃ → v₄ → v₅ and x → v₄ → v₅.
        const paths = [y * v4, y * v3, c * v3];
        const value = paths[0] + paths[1] + paths[2];
        if (value === 0 || paths.includes(0) || value === paths[0] + paths[2]) continue;
        return number(
          `A graph has $v_3 = xy$, $v_4 = v_3 + ${c}x$ and $v_5 = v_4 \\cdot v_3$. Summing over the paths from $x$ to $v_5$ the product of the local derivatives along each, what is $\\partial v_5 / \\partial x$ at $(x, y) = (${x}, ${y})$?`,
          value,
          {
            check: mvpy(`d(lambda x, y: (x * y + ${c} * x) * (x * y), [${x}, ${y}], 0)`),
            explanation: `Forward: v₃ = ${s(v3)} and v₄ = ${s(v4)}. Three paths lead from x to v₅: through v₃ straight to v₅, y · v₄ = ${s(paths[0])}; through v₃ then v₄, y · 1 · v₃ = ${s(paths[1])}; through v₄, ${s(c)} · v₃ = ${s(paths[2])}. Their sum is ${s(value)}.`,
            hints: [
              "x feeds v₃ and v₄, and v₃ feeds both v₄ and v₅: list every path from x to v₅.",
              "Along each path multiply the local derivatives, then add the paths.",
            ],
          },
        );
      }
    },
  }),

  // Backpropagation.
  quick({
    id: "mv.backpropagation.local",
    concept: "mv.backpropagation",
    slot: "bp-backprop",
    seconds: 45,
    make(rng) {
      for (;;) {
        const node = LOCALS[rng.int(0, LOCALS.length - 1)];
        const [u, w] = [nonzero(rng, -3, 3), nonzero(rng, -3, 3)];
        const a = nonzero(rng, -4, 4);
        if (a === 1) continue;
        const local = node.local(u, w);
        const value = a * local;
        const wrong = three(value, [local, ...node.slips(u, w).map((v) => a * v), a + local]);
        if (!wrong) continue;
        const item = number(
          `$${node.tex(u, w)}$. Its adjoint is $\\bar v = ${a}$, and $v$ is the only node that uses $u$. What is $\\bar u$?`,
          value,
          {
            check: mvpy(`${a} * d(lambda u, w: ${pyOf(node.text)}, [${u}, ${w}], 0)`),
            explanation: `ū = v̄ · ∂v/∂u. Here ${node.rule(u, w)}, so ū = ${s(a)} · ${s(local)} = ${s(value)}.`,
            hints: [
              "An adjoint passes back multiplied by the local derivative.",
              "What is ∂v/∂u at the stored values?",
            ],
          },
        );
        return { ...item, wrong };
      }
    },
  }),
  quick({
    id: "mv.backpropagation.fan-out",
    concept: "mv.backpropagation",
    slot: "bp-backprop",
    seconds: 50,
    make(rng) {
      for (;;) {
        const [u, w, c] = [nonzero(rng, -3, 3), nonzero(rng, -3, 3), nonzero(rng, -3, 3)];
        const [a, b] = [nonzero(rng, -4, 4), nonzero(rng, -4, 4)];
        const value = a * w + b * c;
        // Keeping one child only, or multiplying the two contributions.
        const wrong = three(value, [a * w, b * c, a * w * b * c, a + b]);
        if (!wrong || value === 0) continue;
        const item = number(
          `The node $u = ${u}$ is used by two others: $p = u \\cdot w$ with $w = ${w}$, and $q = ${c}u$. Their adjoints are $\\bar p = ${a}$ and $\\bar q = ${b}$. What is $\\bar u$?`,
          value,
          {
            check: `${a} * ${w} + ${b} * ${c}`,
            explanation: `u fans out, so its adjoint is the sum over its children: ū = p̄ · w + q̄ · ${s(c)} = ${s(a * w)} + ${s(b * c)} = ${s(value)}.`,
            hints: ["u has two children. What does each send back?", "Add what the children send back."],
          },
        );
        return { ...item, wrong };
      }
    },
  }),
  short({
    id: "mv.backpropagation.gradient",
    concept: "mv.backpropagation",
    slot: "bp-backprop",
    seconds: 150,
    make(rng) {
      for (;;) {
        const [x, y] = [nonzero(rng, -3, 3), nonzero(rng, -3, 3)];
        const c = nonzero(rng, -3, 3);
        const k = rng.int(0, 1);
        const inner = x * y + c * y;
        const outer = 2 * inner;
        const grad = [outer * y, outer * (x + c)];
        const value = grad[k];
        if (inner === 0 || value === 0 || grad[0] === grad[1]) continue;
        const name = ["x", "y"][k];
        return number(
          `$L = (xy + ${c}y)^2$. Through the graph $v_3 = xy$, $v_4 = v_3 + ${c}y$, $L = v_4^2$, find $\\partial L / \\partial ${name}$ at $(x, y) = (${x}, ${y})$ by backpropagation.`,
          value,
          {
            check: mvpy(`d(lambda x, y: (x * y + ${c} * y) ** 2, [${x}, ${y}], ${k})`),
            explanation:
              k === 0
                ? `Forward: v₃ = ${s(x * y)} and v₄ = ${s(inner)}. Backward: L̄ = 1, v̄₄ = 2v₄ = ${s(outer)}, v̄₃ = v̄₄ = ${s(outer)}, and x̄ = v̄₃ · y = ${s(value)}.`
                : `Forward: v₃ = ${s(x * y)} and v₄ = ${s(inner)}. Backward: L̄ = 1, v̄₄ = 2v₄ = ${s(outer)}, v̄₃ = ${s(outer)}. y fans out to v₃ and v₄, so ȳ = v̄₃ · x + v̄₄ · ${s(c)} = ${s(outer * x)} + ${s(outer * c)} = ${s(value)}.`,
            hints: [
              "Run the forward pass first and keep v₃ and v₄.",
              k === 0 ? "x is used only by v₃." : "y is used by both v₃ and v₄: add both contributions.",
            ],
          },
        );
      }
    },
  }),

  // A layer's gradients.
  quick({
    id: "mv.layer-gradients.input",
    concept: "mv.layer-gradients",
    slot: "bp-layers",
    seconds: 50,
    make(rng) {
      for (;;) {
        const w = randomMat(rng, 2, 2);
        const delta = [nonzero(rng, -3, 3), nonzero(rng, -3, 3)];
        const k = rng.int(0, 1);
        const value = w[0][k] * delta[0] + w[1][k] * delta[1];
        const untransposed = w[k][0] * delta[0] + w[k][1] * delta[1];
        const wrong = three(value, [untransposed, -value, delta[k], w[k][k] * delta[k]]);
        if (!wrong || w[0][1] === w[1][0]) continue;
        const item = number(
          `In $z = Wx + b$, $W = ${mTex(w)}$ and $\\delta = \\partial L / \\partial z = (${delta.join(", ")})$. What is the ${ordinal(k)} entry of $\\partial L / \\partial x$?`,
          value,
          {
            check: mvpy(
              `mul(T(M([[${w.map((r) => r.join(", ")).join("], [")}]])), M([[${delta[0]}], [${delta[1]}]]))[${k}][0]`,
            ),
            explanation: `∂L/∂x = Wᵀδ. Its ${ordinal(k)} entry is column ${k + 1} of W, ${vText([w[0][k], w[1][k]])}, dotted with δ: ${s(value)}. Wδ would use row ${k + 1} and give ${s(untransposed)}.`,
            hints: ["∂L/∂x = Wᵀδ.", `Entry ${k + 1} of Wᵀδ uses column ${k + 1} of W.`],
          },
        );
        return { ...item, wrong };
      }
    },
  }),
  quick({
    id: "mv.layer-gradients.weight",
    concept: "mv.layer-gradients",
    slot: "bp-layers",
    seconds: 45,
    make(rng) {
      for (;;) {
        const delta = [nonzero(rng, -4, 4), nonzero(rng, -4, 4)];
        const x = [nonzero(rng, -4, 4), nonzero(rng, -4, 4)];
        const [i, j] = [rng.int(0, 1), rng.int(0, 1)];
        const value = delta[i] * x[j];
        const wrong = three(value, [delta[j] * x[i], x[j], delta[i], delta[i] + x[j]]);
        if (!wrong) continue;
        const item = number(
          `In $z = Wx + b$, $x = (${x.join(", ")})$ and $\\delta = \\partial L / \\partial z = (${delta.join(", ")})$. What is the entry in row ${i + 1}, column ${j + 1} of $\\partial L / \\partial W$?`,
          value,
          {
            check: `[${delta.join(", ")}][${i}] * [${x.join(", ")}][${j}]`,
            explanation: `∂L/∂W = δxᵀ, so its entry in row ${i + 1}, column ${j + 1} is δ${["₁", "₂"][i]}x${["₁", "₂"][j]} = ${s(delta[i])} · ${s(x[j])} = ${s(value)}.`,
            hints: ["∂L/∂W = δxᵀ, the shape of W.", "Row i comes from δ, column j from x."],
          },
        );
        return { ...item, wrong };
      }
    },
  }),
  short({
    id: "mv.layer-gradients.relu",
    concept: "mv.layer-gradients",
    slot: "bp-layers",
    seconds: 150,
    make(rng) {
      for (;;) {
        const w = randomMat(rng, 2, 2);
        const b = [rng.int(-2, 2), rng.int(-2, 2)];
        const x = [nonzero(rng, -2, 2), nonzero(rng, -2, 2)];
        const g = [nonzero(rng, -3, 3), nonzero(rng, -3, 3)];
        const z = [0, 1].map((i) => w[i][0] * x[0] + w[i][1] * x[1] + b[i]);
        if (z.some((v) => v === 0) || z.every((v) => v > 0) || z.every((v) => v < 0)) continue;
        const delta = z.map((v, i) => (v > 0 ? g[i] : 0));
        const k = rng.int(0, 1);
        const value = w[0][k] * delta[0] + w[1][k] * delta[1];
        const forgot = w[0][k] * g[0] + w[1][k] * g[1];
        if (value === 0 || value === forgot) continue;
        const relu = (i: number) => `max(0, ${w[i][0]} * a0 + ${w[i][1]} * a1 + ${b[i]})`;
        return number(
          `A layer has $z = Wx + b$ and $a = \\operatorname{ReLU}(z)$, with $W = ${mTex(w)}$, $b = (${b.join(", ")})$ and $x = (${x.join(", ")})$. The loss is $L = ${g[0]}a_1 + ${g[1]}a_2$. What is the ${ordinal(k)} entry of $\\partial L / \\partial x$?`,
          value,
          {
            check: mvpy(`d(lambda a0, a1: ${g[0]} * ${relu(0)} + ${g[1]} * ${relu(1)}, [${x.join(", ")}], ${k})`),
            explanation: `z = ${vText(z)}. ∂L/∂a = ${vText(g)}, and ReLU passes it only where z is positive, so δ = ${vText(delta)}. Then ∂L/∂x = Wᵀδ, whose ${ordinal(k)} entry is ${s(value)}. Forgetting the ReLU would give ${s(forgot)}.`,
            hints: [
              "Run the layer forward: which entries of z are positive?",
              "δ = ∂L/∂a ⊙ ReLU′(z), then ∂L/∂x = Wᵀδ.",
            ],
          },
        );
      }
    },
  }),
];

/** The Python body of a local node, in u and w. */
function pyOf(text: string): string {
  switch (text) {
    case "v = u · w":
      return "u * w";
    case "v = u²":
      return "u ** 2";
    case "v = u³":
      return "u ** 3";
    default:
      return "w - u";
  }
}

export const generators = generated(templates);
