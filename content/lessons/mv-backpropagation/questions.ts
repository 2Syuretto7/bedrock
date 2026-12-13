import "server-only";
import { proof } from "@/content/make";
import { mvpy } from "@/content/multivariable";
import { written } from "@/engine/learn/items";

/** The questions written for computational graphs, backpropagation and a layer's gradients, each served as written. */
export const questions = [
  // Computational graphs.
  written({
    id: "cg-forward",
    concept: "mv.computational-graphs",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "bp-graphs",
    prompt:
      "A graph has $v_1 = x$, $v_2 = y$, $v_3 = v_1 v_2$, $v_4 = v_3 + v_1$ and $v_5 = v_4^2$. What is $v_5$ at $x = 1$, $y = 2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    wrong: ["6", "4", "3"],
    explanation: "Forward, in order: v₃ = 1 × 2 = 2, v₄ = 2 + 1 = 3, v₅ = 3² = 9.",
    hints: ["Work out the nodes in order.", "v₄ uses v₁ a second time."],
    check: "((1 * 2) + 1) ** 2",
  }),
  written({
    id: "cg-count",
    concept: "mv.computational-graphs",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "bp-graphs",
    prompt:
      "With one node for each input and one for each operation, how many nodes has the graph of $f(x, y, z) = (x + y)z + y$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["5", "4", "7"],
    explanation:
      "Three inputs, x, y and z, and three operations: x + y, its product with z, and the final sum with y. That is 6.",
    hints: ["Count the inputs first.", "Then count each +, × once."],
    check: "len(['x', 'y', 'z']) + len(['add', 'mul', 'add'])",
  }),
  written({
    id: "cg-local-mul",
    concept: "mv.computational-graphs",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "bp-graphs",
    prompt:
      "$v_4 = v_2 \\cdot v_3$, with $v_2 = 5$ and $v_3 = -2$. What is the local derivative $\\partial v_4 / \\partial v_2$?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    wrong: ["5", "-10", "1"],
    explanation: "The derivative of a product in one factor is the other factor: ∂v₄/∂v₂ = v₃ = −2.",
    hints: ["Hold v₃ still.", "The derivative of a product in one factor is the other."],
    check: mvpy("d(lambda a: a * -2, [5], 0)"),
  }),
  written({
    id: "cg-local-sigmoid",
    concept: "mv.computational-graphs",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "bp-graphs",
    prompt:
      "$v = \\sigma(u)$, with $\\sigma(u) = \\frac{1}{1 + e^{-u}}$. What is the local derivative $\\partial v / \\partial u$ at $u = 0$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    wrong: ["0.5", "1", "0"],
    explanation: "σ′(u) = σ(u)(1 − σ(u)), and σ(0) = 0.5, so σ′(0) = 0.5 × 0.5 = 0.25.",
    hints: ["σ′ = σ(1 − σ).", "σ(0) = 1/2."],
    check: mvpy("round(float(d(lambda u: 1 / (1 + math.exp(-u)), [0], 0)), 9)"),
  }),
  written({
    id: "cg-fan-out",
    concept: "mv.computational-graphs",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "bp-graphs",
    prompt:
      "In the graph of $f(x) = x\\sin x + x^2$, with $x^2$ worked out by a squaring node, how many edges leave the input node $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["1", "2", "4"],
    explanation:
      "x is used three times: by the product x sin x, by sin x and by the squaring node. One node, three edges out.",
    hints: ["Find every operation that takes x itself as an argument.", "sin x is one of them."],
    check: "len(['mul', 'sin', 'square'])",
  }),
  written({
    id: "cg-forward-exp",
    concept: "mv.computational-graphs",
    mode: "reasoning",
    difficulty: 0,
    seconds: 70,
    slot: "bp-graphs",
    prompt:
      "A graph has $v_1 = x$, $v_2 = y$, $v_3 = v_1v_2$, $v_4 = e^{v_3}$ and $v_5 = v_4 + v_2$. What is $v_5$ at $x = 0.5$, $y = 2$, to three decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 4.718 },
    explanation: "v₃ = 1, v₄ = e ≈ 2.718, and v₅ = e + 2 ≈ 4.718.",
    hints: ["Work through the nodes in order.", "v₃ = 0.5 × 2."],
    check: mvpy("round(math.exp(0.5 * 2) + 2, 3)"),
  }),
  written({
    id: "cg-path-product",
    concept: "mv.computational-graphs",
    mode: "reasoning",
    difficulty: 0,
    seconds: 90,
    slot: "bp-graphs",
    prompt:
      "A graph is a single chain: $u = x^2$, then $v = \\sin u$, then $L = 3v$. Multiplying the local derivatives along it, what is $dL/dx$ at $x = 1$, to three decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 3.242 },
    explanation: "The local derivatives are 2x = 2, cos u = cos 1 and 3. Their product is 6 cos 1 ≈ 3.242.",
    hints: ["Find each node's derivative with respect to the one before.", "u = 1 at x = 1."],
    check: mvpy("round(float(d(lambda x: 3 * math.sin(x ** 2), [1], 0)), 3)"),
  }),
  written({
    id: "cg-reuse",
    concept: "mv.computational-graphs",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "bp-graphs",
    prompt:
      "$f(x) = e^x + e^{2x}$ is computed as $v_1 = x$, $v_2 = e^{v_1}$, $v_3 = v_2 \\cdot v_2$, $v_4 = v_2 + v_3$. What is $v_4$ at $x = \\ln 2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation:
      "v₂ = e^(ln 2) = 2, v₃ = 2 × 2 = 4, since e^(2x) = (e^x)², and v₄ = 2 + 4 = 6. The graph works out e^x once and uses it three times.",
    hints: ["e^(ln 2) = 2.", "v₃ reuses v₂."],
    check: mvpy("round((lambda v2: v2 + v2 * v2)(math.exp(math.log(2))), 9)"),
  }),
  written({
    id: "cg-read",
    concept: "mv.computational-graphs",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "bp-graphs",
    prompt:
      "A graph has $v_1 = x$, $v_2 = y$, $v_3 = v_1v_2$, $v_4 = v_3v_1$ and $v_5 = v_4 + v_2$. Which function $f(x, y)$ is $v_5$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "x^{2}y+y" },
    explanation: "v₃ = xy, v₄ = xy · x = x²y, and v₅ = x²y + y.",
    hints: ["Substitute each node into the next.", "v₄ multiplies by x a second time."],
    check: "x ** 2 * y + y",
  }),
  written({
    id: "cg-forward-write",
    concept: "mv.computational-graphs",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "bp-graphs",
    prompt:
      "A graph is a list of nodes, each a tuple: `('input', k)` for input number `k`, `('add', i, j)`, `('mul', i, j)`, `('sin', i)` or `('exp', i)`, where `i` and `j` are the positions of earlier nodes. Define `forward(graph, inputs)` to return the list of every node's value, in order. Then print `forward([('input', 0), ('input', 1), ('add', 0, 1), ('mul', 2, 1)], [2, 3])`.",
    question: {
      kind: "code",
      fileName: "forward.py",
      starterCode: `import math


def forward(graph, inputs):
    return []
`,
      tests: `import math


def test_inputs_come_through():
    expect_equal(forward([('input', 1), ('input', 0)], [7, 9]), [9, 7])


def test_sin_and_exp():
    values = forward([('input', 0), ('sin', 0), ('exp', 1)], [0.5])
    expect_close(values[1], math.sin(0.5), tol=1e-12)
    expect_close(values[2], math.exp(math.sin(0.5)), tol=1e-12)


def test_a_value_used_twice():
    values = forward([('input', 0), ('mul', 0, 0), ('add', 1, 0)], [3])
    expect_equal(values, [3, 9, 12])


def test_program():
    expect_equal(output(), "[2, 3, 5, 15]\\n")
`,
    },
    solution: `import math


def forward(graph, inputs):
    values = []
    for node in graph:
        op = node[0]
        if op == 'input':
            values.append(inputs[node[1]])
        elif op == 'add':
            values.append(values[node[1]] + values[node[2]])
        elif op == 'mul':
            values.append(values[node[1]] * values[node[2]])
        elif op == 'sin':
            values.append(math.sin(values[node[1]]))
        elif op == 'exp':
            values.append(math.exp(values[node[1]]))
    return values


print(forward([('input', 0), ('input', 1), ('add', 0, 1), ('mul', 2, 1)], [2, 3]))
`,
    hints: [
      "Go through the nodes in order, appending each value to a list.",
      "A node's arguments are positions in that list, already filled in.",
    ],
  }),

  // Backpropagation.
  written({
    id: "bp-seed",
    concept: "mv.backpropagation",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "bp-backprop",
    prompt: "In backpropagation, what is the adjoint $\\bar L = \\partial L / \\partial L$ of the output node?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0", "2", "-1"],
    explanation: "The output changes at rate 1 with itself. The backward pass starts from this 1.",
    hints: ["How fast does L change as L changes?", "It is where the backward pass begins."],
    check: "1",
  }),
  written({
    id: "bp-add",
    concept: "mv.backpropagation",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "bp-backprop",
    prompt: "$v_3 = v_1 + v_2$, $\\bar v_3 = 4$, and $v_3$ is the only node that uses $v_1$. What is $\\bar v_1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["2", "8", "0"],
    explanation: "∂v₃/∂v₁ = 1, so v̄₁ = v̄₃ × 1 = 4: a sum passes its adjoint on unchanged.",
    hints: ["v̄₁ = v̄₃ ∂v₃/∂v₁.", "The local derivative of a sum is 1."],
    check: "4 * 1",
  }),
  written({
    id: "bp-mul",
    concept: "mv.backpropagation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "bp-backprop",
    prompt:
      "$v_3 = v_1 v_2$ with $v_1 = 2$ and $v_2 = 5$, $\\bar v_3 = 3$, and $v_3$ is the only node that uses $v_1$. What is $\\bar v_1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    wrong: ["6", "3", "30"],
    explanation: "∂v₃/∂v₁ = v₂ = 5, so v̄₁ = 3 × 5 = 15.",
    hints: ["v̄₁ = v̄₃ ∂v₃/∂v₁.", "The local derivative of a product in v₁ is v₂."],
    check: mvpy("3 * d(lambda a: a * 5, [2], 0)"),
  }),
  written({
    id: "bp-fan-out",
    concept: "mv.backpropagation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "bp-backprop",
    prompt:
      "$v_1$ is used by two nodes, $v_2$ and $v_3$, with $\\bar v_2 \\frac{\\partial v_2}{\\partial v_1} = 4$ and $\\bar v_3 \\frac{\\partial v_3}{\\partial v_1} = -1$. What is $\\bar v_1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["4", "-4", "5"],
    explanation: "The adjoint of a value that fans out is the sum of the shares from its children: 4 + (−1) = 3.",
    hints: ["Each child sends a share.", "Add the shares."],
    check: "4 + -1",
  }),
  written({
    id: "bp-sin",
    concept: "mv.backpropagation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "bp-backprop",
    prompt:
      "$v_2 = \\sin v_1$ at $v_1 = 0$, $\\bar v_2 = 5$, and $v_2$ is the only node that uses $v_1$. What is $\\bar v_1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["0", "-5", "1"],
    explanation: "∂v₂/∂v₁ = cos v₁ = cos 0 = 1, so v̄₁ = 5 × 1 = 5.",
    hints: ["The local derivative of sin is cos.", "cos 0 = 1."],
    check: mvpy("round(float(5 * d(lambda a: math.sin(a), [0], 0)), 9)"),
  }),
  written({
    id: "bp-product-sum",
    concept: "mv.backpropagation",
    mode: "reasoning",
    difficulty: 0,
    seconds: 70,
    slot: "bp-backprop",
    prompt:
      "By backpropagation through $v_3 = xy$ and $v_4 = v_3 + y$, what is $\\partial v_4 / \\partial y$ at $(x, y) = (2, 5)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "v̄₄ = 1. The sum sends 1 to v₃ and 1 to y. The product sends v̄₃ × x = 2 to y. y fans out, so ȳ = 2 + 1 = 3.",
    hints: ["y is used twice: collect both shares.", "The product's share for y is v̄₃ times x."],
    check: mvpy("d(lambda x, y: x * y + y, [2, 5], 1)"),
  }),
  written({
    id: "bp-square-chain",
    concept: "mv.backpropagation",
    mode: "reasoning",
    difficulty: 0,
    seconds: 90,
    slot: "bp-backprop",
    prompt: "$L = (xy - 1)^2$. By backpropagation, what is $\\partial L / \\partial y$ at $(x, y) = (2, 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "Forward: v₃ = xy = 2, v₄ = v₃ − 1 = 1, L = v₄² = 1. Backward: v̄₄ = 2v₄ = 2, v̄₃ = 2, and ȳ = v̄₃ × x = 4.",
    hints: ["Do the forward pass first: you need v₄ and x.", "Then 2v₄, passed through the − 1, times x."],
    check: mvpy("d(lambda x, y: (x * y - 1) ** 2, [2, 1], 1)"),
  }),
  written({
    id: "bp-exp",
    concept: "mv.backpropagation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "bp-backprop",
    prompt: "$f(x, y) = e^{xy} + x$. By backpropagation, what is $\\partial f / \\partial x$ at $(0, 3)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "The sum sends 1 to e^(xy) and 1 to x. The exponential sends 1 × e^(xy) = 1 to xy, and the product sends 1 × y = 3 to x. So x̄ = 3 + 1 = 4.",
    hints: ["x is used twice.", "At (0, 3), e^(xy) = 1."],
    check: mvpy("round(float(d(lambda x, y: math.exp(x * y) + x, [0, 3], 0)), 9)"),
  }),
  written({
    id: "bp-cost",
    concept: "mv.backpropagation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "bp-backprop",
    prompt:
      "$f$ has 1000 inputs and one output. How many evaluations of $f$ does the forward-difference estimate of the whole gradient, $\\frac{f(x + he_i) - f(x)}{h}$ for each $i$, take?",
    question: { kind: "number" },
    key: { kind: "number", value: 1001 },
    explanation:
      "One at x, shared, and one for each of the 1000 nudged inputs: 1001. Backpropagation finds the whole gradient for the cost of a few evaluations.",
    hints: ["f(x) can be shared by every entry.", "Each entry needs its own f(x + heᵢ)."],
    check: "1000 + 1",
  }),
  written({
    id: "bp-backward-write",
    concept: "mv.backpropagation",
    mode: "reasoning",
    difficulty: 1,
    slot: "bp-backprop",
    prompt:
      "A graph is a list of nodes, each `('input', k)`, `('add', i, j)`, `('mul', i, j)`, `('sin', i)` or `('exp', i)`, where `i` and `j` are positions of earlier nodes; the last node is the output. Define `backward(graph, values)`, which is given every node's value from the forward pass, to return the list of adjoints $\\partial L / \\partial v$, one for each node, by going through the nodes from the last to the first. Then print `backward([('input', 0), ('input', 1), ('add', 0, 1), ('mul', 2, 1)], [2, 3, 5, 15])`.",
    question: {
      kind: "code",
      fileName: "backward.py",
      starterCode: `import math


def backward(graph, values):
    return [0] * len(graph)
`,
      tests: `import math


def test_the_output_has_adjoint_one():
    expect_equal(backward([('input', 0), ('sin', 0)], [0.0, 0.0])[-1], 1)


def test_sin_and_exp():
    x = 0.5
    s = math.sin(x)
    got = backward([('input', 0), ('sin', 0), ('exp', 1)], [x, s, math.exp(s)])
    expect_close(got[0], math.exp(s) * math.cos(x), tol=1e-12)


def test_a_value_used_twice_collects_both_shares():
    got = backward([('input', 0), ('mul', 0, 0), ('add', 1, 0)], [3, 9, 12])
    expect_equal(got[0], 7)


def test_program():
    expect_equal(output(), "[3, 8, 3, 1]\\n")
`,
    },
    solution: `import math


def backward(graph, values):
    bar = [0] * len(graph)
    bar[-1] = 1
    for k in range(len(graph) - 1, -1, -1):
        node = graph[k]
        op = node[0]
        if op == 'add':
            bar[node[1]] += bar[k]
            bar[node[2]] += bar[k]
        elif op == 'mul':
            bar[node[1]] += bar[k] * values[node[2]]
            bar[node[2]] += bar[k] * values[node[1]]
        elif op == 'sin':
            bar[node[1]] += bar[k] * math.cos(values[node[1]])
        elif op == 'exp':
            bar[node[1]] += bar[k] * values[k]
    return bar


print(backward([('input', 0), ('input', 1), ('add', 0, 1), ('mul', 2, 1)], [2, 3, 5, 15]))
`,
    hints: [
      "Start every adjoint at 0 and the output's at 1, then go backwards through the nodes.",
      "Each node adds its adjoint times a local derivative to each argument's adjoint, with +=, so a value used twice collects both.",
    ],
  }),

  // A layer's gradients.
  written({
    id: "lg-shape",
    concept: "mv.layer-gradients",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "bp-layers",
    prompt:
      "In $z = Wx + b$, $W$ is 3 by 5. How many entries has $\\frac{\\partial L}{\\partial x} = W^{\\mathsf T}\\delta$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["3", "15", "8"],
    explanation:
      "x has 5 entries, as W has 5 columns, and its gradient has its shape: Wᵀ is 5 by 3 and δ has 3 entries.",
    hints: ["A gradient has the shape of its variable.", "How many entries has x?"],
    check: "len([0] * 5)",
  }),
  written({
    id: "lg-input",
    concept: "mv.layer-gradients",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "bp-layers",
    prompt:
      "$W = \\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}$ and $\\delta = (1, -1)$. What is the first entry of $\\frac{\\partial L}{\\partial x}$?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    wrong: ["-1", "2", "4"],
    explanation: "∂L/∂x = Wᵀδ. Its first entry is column 1 of W dotted with δ: 1 − 3 = −2. Wδ would give −1.",
    hints: ["∂L/∂x = Wᵀδ.", "Entry 1 of Wᵀδ uses column 1 of W."],
    check: mvpy("mv(T([[1, 2], [3, 4]]), [1, -1])[0]"),
  }),
  written({
    id: "lg-weight",
    concept: "mv.layer-gradients",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "bp-layers",
    prompt:
      "$\\delta = (2, -1)$ and $x = (3, 1, 4)$. What is the entry in row 2, column 3 of $\\frac{\\partial L}{\\partial W}$?",
    question: { kind: "number" },
    key: { kind: "number", value: -4 },
    wrong: ["4", "8", "-3"],
    explanation: "∂L/∂W = δxᵀ, whose entry in row 2, column 3 is δ₂x₃ = −1 × 4 = −4.",
    hints: ["∂L/∂W = δxᵀ.", "Row i comes from δ, column j from x."],
    check: "-1 * 4",
  }),
  written({
    id: "lg-bias",
    concept: "mv.layer-gradients",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "bp-layers",
    prompt:
      "In $z = Wx + b$, $\\delta = \\partial L / \\partial z = (0.5, -2)$. What is the second entry of $\\partial L / \\partial b$?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    wrong: ["0.5", "2", "-1.5"],
    explanation: "Each bᵢ reaches only zᵢ, at rate 1, so ∂L/∂b = δ, and its second entry is −2.",
    hints: ["How fast does zᵢ change with bᵢ?", "So ∂L/∂b = δ."],
    check: "-2 * 1",
  }),
  written({
    id: "lg-relu",
    concept: "mv.layer-gradients",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "bp-layers",
    prompt:
      "$a = \\operatorname{ReLU}(z)$ with $z = (2, -1, 3)$, and $\\partial L / \\partial a = (1, 5, -2)$. What is the second entry of $\\delta = \\partial L / \\partial z$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["5", "-5", "1"],
    explanation:
      "δ = ∂L/∂a ⊙ ReLU′(z). z₂ = −1 < 0, where ReLU is flat, so δ₂ = 5 × 0 = 0: the unit did not fire, and no gradient passes.",
    hints: ["ReLU′ is 1 where z > 0 and 0 where z < 0.", "Multiply entry by entry."],
    check: "5 * (1 if -1 > 0 else 0)",
  }),
  written({
    id: "lg-squared",
    concept: "mv.layer-gradients",
    mode: "reasoning",
    difficulty: 0,
    seconds: 100,
    slot: "bp-layers",
    prompt:
      "$L = \\tfrac{1}{2}\\|Wx - t\\|^2$ with $W = \\begin{pmatrix} 1 & 0 \\\\ 1 & 1 \\end{pmatrix}$, $x = (2, 1)$ and $t = (1, 1)$. What is the entry in row 2, column 1 of $\\frac{\\partial L}{\\partial W}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "z = Wx = (2, 3), so δ = z − t = (1, 2), and ∂L/∂W = δxᵀ. Its entry in row 2, column 1 is δ₂x₁ = 2 × 2 = 4.",
    hints: ["For ½‖z − t‖², δ = z − t.", "Then ∂L/∂W = δxᵀ."],
    check: mvpy("grad(lambda a, b, c, e: ((a * 2 + b * 1 - 1) ** 2 + (c * 2 + e * 1 - 1) ** 2) / 2, [1, 0, 1, 1])[2]"),
  }),
  written({
    id: "lg-two-layers",
    concept: "mv.layer-gradients",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 130,
    slot: "bp-layers",
    prompt:
      "$h = W_1x$ and $y = W_2h$, with $W_1 = \\begin{pmatrix} 1 & 1 \\\\ 0 & 2 \\end{pmatrix}$ and $W_2 = \\begin{pmatrix} 1 & -1 \\end{pmatrix}$, and $L = \\tfrac{1}{2}y^2$. What is the second entry of $\\frac{\\partial L}{\\partial x}$ at $x = (1, 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "Forward: h = (3, 4) and y = −1. Backward: ∂L/∂y = y = −1, ∂L/∂h = W₂ᵀ(−1) = (−1, 1), and ∂L/∂x = W₁ᵀ(−1, 1) = (−1, −1 + 2) = (−1, 1). Its second entry is 1.",
    hints: ["Do the forward pass, then go back one layer at a time.", "Each layer multiplies by its Wᵀ."],
    check: mvpy("grad(lambda x, y: ((x + y) - (2 * y)) ** 2 / 2, [1, 2])[1]"),
  }),
  written({
    id: "lg-sigmoid",
    concept: "mv.layer-gradients",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "bp-layers",
    prompt:
      "A neuron has $z = wx + b$, $a = \\sigma(z)$ and $L = (a - 1)^2$, with $w = 0.25$, $x = 4$ and $b = -1$. What is $\\partial L / \\partial w$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation:
      "z = 0, so a = 0.5. ∂L/∂a = 2(a − 1) = −1, and δ = −1 × σ′(0) = −1 × 0.25 = −0.25. Then ∂L/∂w = δx = −0.25 × 4 = −1.",
    hints: ["Find z and a first.", "δ = ∂L/∂a × σ(z)(1 − σ(z)), and ∂L/∂w = δx."],
    check: mvpy("round(float(d(lambda w: (1 / (1 + math.exp(-(w * 4 - 1))) - 1) ** 2, [F(1, 4)], 0)), 9)"),
  }),
  written({
    id: "lg-batch",
    concept: "mv.layer-gradients",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 110,
    slot: "bp-layers",
    prompt:
      "A batch of two inputs passes through the same $W$: $x^{(1)} = (2, 1)$ with $\\delta^{(1)} = (1, 0)$, and $x^{(2)} = (1, 3)$ with $\\delta^{(2)} = (-1, 1)$. The loss is the sum of the two. What is the entry in row 1, column 2 of $\\frac{\\partial L}{\\partial W}$?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    explanation: "The gradients add: ∂L/∂W = δ⁽¹⁾x⁽¹⁾ᵀ + δ⁽²⁾x⁽²⁾ᵀ. Row 1, column 2 is 1 × 1 + (−1) × 3 = −2.",
    hints: ["Each input gives δxᵀ; the batch's gradient is their sum.", "Row 1 uses δ₁, column 2 uses x₂."],
    check: mvpy(
      "grad(lambda a, b, c, e: 1 * (a * 2 + b * 1) + 0 * (c * 2 + e * 1) + -1 * (a * 1 + b * 3) + 1 * (c * 1 + e * 3), [0, 0, 0, 0])[1]",
    ),
  }),
  written({
    id: "lg-prove",
    concept: "mv.layer-gradients",
    mode: "reasoning",
    difficulty: 1,
    slot: "bp-prove",
    ...proof(
      "Let $z = Wx + b$, where $W$ is $m \\times n$, and let $L$ depend on $z$ alone, with $\\delta = \\partial L / \\partial z$. Prove that $\\frac{\\partial L}{\\partial W} = \\delta x^{\\mathsf T}$ and $\\frac{\\partial L}{\\partial x} = W^{\\mathsf T}\\delta$.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Writes zᵢ = Σⱼ Wᵢⱼxⱼ + bᵢ, and uses that ∂L/∂W and ∂L/∂x hold the partial derivatives in the shapes of W and x.",
            concepts: ["mv.vector-derivatives"],
          },
          {
            criterion: "justified",
            guide:
              "Uses the chain rule through z: ∂L/∂Wᵢⱼ = Σₖ δₖ ∂zₖ/∂Wᵢⱼ = δᵢxⱼ, since only zᵢ holds Wᵢⱼ; and ∂L/∂xⱼ = Σᵢ δᵢWᵢⱼ, since every zᵢ holds xⱼ.",
            concepts: ["mv.multivariable-chain-rule"],
          },
          {
            criterion: "conclusion",
            guide: "Recognises δᵢxⱼ as the entries of δxᵀ and Σᵢ Wᵢⱼδᵢ as entry j of Wᵀδ.",
            concepts: ["la.transpose"],
          },
        ],
        solution: [
          "Entry $i$ of $z$ is $z_i = \\sum_j W_{ij}x_j + b_i$, and $L$ depends on $W$ and $x$ only through $z$.",
          "By the chain rule, $\\frac{\\partial L}{\\partial W_{ij}} = \\sum_k \\delta_k \\frac{\\partial z_k}{\\partial W_{ij}}$. Only $z_i$ holds $W_{ij}$, with coefficient $x_j$, so this is $\\delta_i x_j$: the entry in row $i$, column $j$ of $\\delta x^{\\mathsf T}$.",
          "Likewise $\\frac{\\partial L}{\\partial x_j} = \\sum_i \\delta_i \\frac{\\partial z_i}{\\partial x_j} = \\sum_i \\delta_i W_{ij} = \\sum_i (W^{\\mathsf T})_{ji}\\delta_i = (W^{\\mathsf T}\\delta)_j$.",
          "So $\\frac{\\partial L}{\\partial W} = \\delta x^{\\mathsf T}$ and $\\frac{\\partial L}{\\partial x} = W^{\\mathsf T}\\delta$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "zᵢ = Σⱼ Wᵢⱼxⱼ + bᵢ.",
              "∂L/∂Wᵢⱼ = Σₖ δₖ ∂zₖ/∂Wᵢⱼ by the chain rule; only zᵢ contains Wᵢⱼ, with coefficient xⱼ, so it is δᵢxⱼ = (δxᵀ)ᵢⱼ.",
              "∂L/∂xⱼ = Σᵢ δᵢ ∂zᵢ/∂xⱼ = Σᵢ δᵢWᵢⱼ = (Wᵀδ)ⱼ.",
              "So ∂L/∂W = δxᵀ and ∂L/∂x = Wᵀδ.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "only one output counted",
            answer: [
              "zᵢ = Σⱼ Wᵢⱼxⱼ + bᵢ.",
              "∂L/∂Wᵢⱼ = δᵢxⱼ, since Wᵢⱼ appears only in zᵢ.",
              "Similarly xⱼ appears only in zⱼ, with coefficient Wⱼⱼ, so ∂L/∂xⱼ = δⱼWⱼⱼ.",
              "So ∂L/∂W = δxᵀ and ∂L/∂x = Wᵀδ.",
            ].join("\n"),
            scores: { definitions: 2, justified: 1, conclusion: 0 },
            failsAt: 3,
            failure: "unjustified-step",
          },
          {
            label: "shapes alone",
            answer: [
              "∂L/∂W must be m × n, like W.",
              "δ is m × 1 and x is n × 1, so δxᵀ is the only product of them that is m × n.",
              "So ∂L/∂W = δxᵀ, and in the same way ∂L/∂x = Wᵀδ.",
            ].join("\n"),
            scores: { definitions: 1, justified: 0, conclusion: 1 },
            failsAt: 3,
            failure: "non-sequitur",
          },
          {
            label: "by the differential",
            answer: [
              "dz = dW x + W dx, as b is fixed.",
              "dL = δ · dz = δᵀ dW x + δᵀW dx.",
              "δᵀ dW x is a number, so it equals tr(xδᵀ dW) = tr((δxᵀ)ᵀ dW), and the trace trick gives ∂L/∂W = δxᵀ.",
              "δᵀW dx = (Wᵀδ) · dx, so ∂L/∂x = Wᵀδ.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: ["Write zᵢ out as a sum.", "Which entries of z hold Wᵢⱼ? Which hold xⱼ?"],
      },
    ),
  }),
];
