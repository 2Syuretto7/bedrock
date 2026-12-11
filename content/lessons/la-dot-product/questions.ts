import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const M = "__import__('math')";

/** The questions written for the dot product, each served as written. */
export const questions = [
  // The dot product.
  written({
    id: "dot-compute",
    concept: "la.dot-product",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "dot-angle",
    prompt: "What is $(2, -1, 3) \\cdot (4, 5, 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["16", "-6", "10"],
    explanation:
      "Multiply matching entries and add: 2 × 4 + (−1) × 5 + 3 × 1 = 8 − 5 + 3 = 6. Dropping the minus sign gives 16.",
    hints: ["Pair the first entries, the second and the third.", "Add the three products, minding the sign."],
    check: "2 * 4 + (-1) * 5 + 3 * 1",
  }),
  written({
    id: "dot-self",
    concept: "la.dot-product",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "dot-angle",
    prompt: "$v \\cdot v = 81$. What is the length of $v$?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    wrong: ["81", "40.5", "6561"],
    explanation: "A vector dotted with itself is its length squared, so |v|² = 81 and |v| = 9.",
    hints: ["What is v · v in terms of the entries?", "Compare it with the formula for the length."],
    check: `${M}.sqrt(81)`,
  }),
  written({
    id: "dot-perpendicular",
    concept: "la.dot-product",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "dot-angle",
    prompt: "For which number $k$ are $(3, k)$ and $(4, -6)$ perpendicular?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["-2", "8", "0"],
    explanation: "Perpendicular means a dot product of 0: 3 × 4 + k × (−6) = 12 − 6k = 0, so k = 2.",
    hints: ["What is the dot product of perpendicular vectors?", "Write it out and solve for k."],
    check: "12 / 6",
  }),
  written({
    id: "dot-sign",
    concept: "la.dot-product",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "dot-angle",
    prompt:
      "Is the angle between $(1, 2, -1)$ and $(3, -1, 2)$ acute, a right angle or obtuse? Answer acute, right or obtuse.",
    question: { kind: "word" },
    key: { kind: "word", expected: "obtuse" },
    wrong: ["acute", "right", "straight"],
    explanation:
      "The dot product is 3 − 2 − 2 = −1. It has the sign of the cosine of the angle, and a negative cosine means the angle is more than a right angle.",
    hints: ["Work out the dot product.", "Its sign is the sign of cos θ."],
    check: "'obtuse' if 3 - 2 - 2 < 0 else 'acute or right'",
  }),
  written({
    id: "dot-rules",
    concept: "la.dot-product",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "dot-angle",
    prompt: "$u \\cdot v = 4$ and $u \\cdot w = -3$. What is $u \\cdot (2v - w)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 11 },
    wrong: ["5", "7", "-11"],
    explanation:
      "The dot product spreads over sums and lets scalars out: u · (2v − w) = 2(u · v) − (u · w) = 8 − (−3) = 11.",
    hints: ["Split the dot product over the difference.", "Mind the two minus signs."],
    check: "2 * 4 - (-3)",
  }),
  written({
    id: "dot-angle",
    concept: "la.dot-product",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "dot-angle",
    prompt: "What is the angle between $(1, 0, 1)$ and $(0, 1, 1)$, in degrees?",
    question: { kind: "number" },
    key: { kind: "number", value: 60 },
    explanation:
      "The dot product is 0 + 0 + 1 = 1 and each length is √2, so cos θ = 1/(√2 × √2) = 1/2, and θ = 60 degrees.",
    hints: ["Find the dot product and both lengths.", "Which angle has cosine 1/2?"],
    check: `round(${M}.degrees(${M}.acos(1 / 2)), 9)`,
  }),
  written({
    id: "dot-expand",
    concept: "la.dot-product",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "dot-angle",
    prompt: "$|u| = 3$, $|v| = 4$ and $u \\cdot v = 2$. What is $|u + v|^2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 29 },
    explanation:
      "Expand: |u + v|² = (u + v) · (u + v) = |u|² + 2u · v + |v|² = 9 + 4 + 16 = 29. Without the middle term it would be 25, which holds only when u and v are perpendicular.",
    hints: ["Write the length squared as a dot product.", "Expand it as you would (a + b)²."],
    check: "3 ** 2 + 2 * 2 + 4 ** 2",
  }),
  written({
    id: "dot-write-similar",
    concept: "la.dot-product",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "dot-angle",
    prompt:
      'Define `dot(u, v)`, which raises `ValueError` when the vectors differ in size, `cosine(u, v)`, the cosine of the angle between them, which raises `ValueError` when either is the zero vector, and `most_similar(query, items)`, which returns the key of the dictionary `items` whose vector has the greatest cosine with `query`, the earliest on a tie. Then print `most_similar([1, 0, 1], {"a": [1, 1, 0], "b": [2, 0, 3], "c": [0, 5, 0]})`.',
    question: {
      kind: "code",
      fileName: "similar.py",
      starterCode: `def dot(u, v):
    return 0


def cosine(u, v):
    return 0.0


def most_similar(query, items):
    return None
`,
      tests: `def test_dot():
    expect_equal(dot([1, 2, 3], [4, -5, 6]), 12)
    with expect_raises(ValueError):
        dot([1, 2], [1, 2, 3])


def test_cosine():
    expect_close(cosine([1, 0], [0, 3]), 0)
    expect_close(cosine([1, 1], [2, 2]), 1)
    expect_close(cosine([1, 0], [-4, 0]), -1)
    expect_close(cosine([1, 0, 1], [0, 1, 1]), 0.5)
    with expect_raises(ValueError):
        cosine([0, 0], [1, 2])


def test_most_similar():
    expect_equal(most_similar([1, 0], {"x": [0, 1], "y": [5, 1], "z": [1, 0]}), "z")
    expect_equal(most_similar([0, 1], {"p": [1, 1], "q": [2, 2]}), "p")


def test_program():
    expect_equal(output(), "b\\n")
`,
    },
    solution: `import math


def dot(u, v):
    if len(u) != len(v):
        raise ValueError("vectors of different sizes")
    return sum(x * y for x, y in zip(u, v))


def cosine(u, v):
    size = math.sqrt(dot(u, u) * dot(v, v))
    if size == 0:
        raise ValueError("a zero vector has no direction")
    return dot(u, v) / size


def most_similar(query, items):
    best = None
    for key, vector in items.items():
        if best is None or cosine(query, vector) > cosine(query, items[best]):
            best = key
    return best


print(most_similar([1, 0, 1], {"a": [1, 1, 0], "b": [2, 0, 3], "c": [0, 5, 0]}))
`,
    hints: [
      "The cosine is the dot product divided by the product of the lengths.",
      "Keep the best key so far, and replace it only when a cosine is strictly greater.",
    ],
  }),
  // Projection.
  written({
    id: "dot-project",
    concept: "la.projection",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "dot-project",
    prompt: "What is the first entry of the projection of $(4, 2)$ onto $(1, 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "The projection is ((u · v)/(u · u)) u with u = (1, 1) and v = (4, 2): u · v = 6 and u · u = 2, so it is 3(1, 1) = (3, 3). What is left, (1, −1), is perpendicular to (1, 1), as it should be.",
    hints: ["Which vector is projected onto which?", "Work out (u · v)/(u · u) and multiply u by it."],
    check: "(1 * 4 + 1 * 2) / (1 * 1 + 1 * 1) * 1",
  }),
  // Cauchy–Schwarz and the triangle inequality.
  written({
    id: "vec-triangle",
    concept: "la.cauchy-schwarz",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 50,
    slot: "cs-bound",
    prompt:
      "$|u| = 3$ and $|v| = 8$. What is the smallest length $u + v$ can have, whatever directions the two point in?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "The two arrows come closest to cancelling when they point opposite ways, and then u + v has length 8 − 3 = 5. By the triangle inequality |v| ≤ |u + v| + |−u|, so |u + v| ≥ 8 − 3 always.",
    hints: ["Which way should u point to undo as much of v as it can?", "Think of a walk of 8 and then 3."],
    check: "8 - 3",
  }),
  written({
    id: "dot-least",
    concept: "la.cauchy-schwarz",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "cs-bound",
    prompt: "$|u| = 2$ and $|v| = 5$. What is the least value $u \\cdot v$ can take?",
    question: { kind: "number" },
    key: { kind: "number", value: -10 },
    explanation:
      "u · v = |u||v| cos θ = 10 cos θ, and cos θ is least, −1, when the vectors point opposite ways. So the least value is −10, as Cauchy–Schwarz allows.",
    hints: ["Write the dot product with the angle.", "How small can a cosine be?"],
    check: "-2 * 5",
  }),
  written({
    id: "dot-prove",
    concept: "la.cauchy-schwarz",
    mode: "reasoning",
    difficulty: 1,
    slot: "dot-prove",
    ...proof(
      "Prove the Cauchy–Schwarz inequality: for any vectors $u$ and $v$ in $\\mathbb{R}^n$, $|u \\cdot v| \\le |u||v|$. Use only the rules of the dot product, not angles. (Hint: look at $|u - tv|^2$ as a function of a number $t$.)",
      {
        rubric: [
          {
            criterion: "cases",
            guide:
              "Deals with v = 0 on its own (both sides are 0), before dividing by |v|² or choosing t = (u · v)/|v|².",
            concepts: ["la.dot-product"],
          },
          {
            criterion: "strategy",
            guide:
              "Uses that f(t) = |u − tv|² ≥ 0 for every t, writes it as the quadratic |v|²t² − 2(u · v)t + |u|², and uses its least value, by completing the square or by putting t = (u · v)/|v|²; the discriminant argument earns full marks too.",
            concepts: ["la.dot-product", "fn.vertex"],
          },
          {
            criterion: "justified",
            guide:
              "Expands |u − tv|² correctly with the rules of the dot product, and works out the value at the chosen t: |u|² − (u · v)²/|v|² ≥ 0.",
            concepts: ["la.dot-product"],
          },
          {
            criterion: "conclusion",
            guide:
              "Gets (u · v)² ≤ |u|²|v|² and takes square roots, both sides being non-negative, to reach |u · v| ≤ |u||v|.",
          },
        ],
        solution: [
          "If $v = 0$, both sides are 0 and the inequality holds. Suppose $v \\ne 0$, so $|v|^2 > 0$.",
          "For every number $t$, $0 \\le |u - tv|^2 = (u - tv) \\cdot (u - tv) = |u|^2 - 2t(u \\cdot v) + t^2|v|^2$, by the rules of the dot product.",
          "Put $t = \\frac{u \\cdot v}{|v|^2}$: then $0 \\le |u|^2 - 2\\frac{(u \\cdot v)^2}{|v|^2} + \\frac{(u \\cdot v)^2}{|v|^2} = |u|^2 - \\frac{(u \\cdot v)^2}{|v|^2}$.",
          "Multiplying by $|v|^2 > 0$ gives $(u \\cdot v)^2 \\le |u|^2|v|^2$.",
          "Both sides are squares of non-negative numbers $|u \\cdot v|$ and $|u||v|$, so taking square roots, $|u \\cdot v| \\le |u||v|$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "If v = 0 both sides are 0. Otherwise |v|² > 0.",
              "For any t, 0 ≤ |u − tv|² = |u|² − 2t(u · v) + t²|v|².",
              "Take t = (u · v)/|v|²: 0 ≤ |u|² − (u · v)²/|v|².",
              "So (u · v)² ≤ |u|²|v|², and taking square roots of these non-negative numbers, |u · v| ≤ |u||v|.",
            ].join("\n"),
            scores: { cases: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "divides by zero",
            answer: [
              "For any t, 0 ≤ |u − tv|² = |u|² − 2t(u · v) + t²|v|².",
              "Take t = (u · v)/|v|², which gives 0 ≤ |u|² − (u · v)²/|v|².",
              "Multiply by |v|²: (u · v)² ≤ |u|²|v|², so |u · v| ≤ |u||v|.",
            ].join("\n"),
            scores: { cases: 0, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: 2,
            failure: "missing-case",
          },
          {
            label: "uses the angle",
            answer: [
              "We know u · v = |u||v| cos θ, where θ is the angle between u and v.",
              "Since −1 ≤ cos θ ≤ 1, |u · v| = |u||v||cos θ| ≤ |u||v|.",
            ].join("\n"),
            scores: { cases: 0, strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "circular-step",
          },
          {
            label: "expansion slip",
            answer: [
              "If v = 0 both sides are 0, so let v ≠ 0.",
              "0 ≤ |u − tv|² = |u|² − t(u · v) + t²|v|² for every t.",
              "With t = (u · v)/|v|² this is |u|² − (u · v)²/|v|² + (u · v)²/|v|² = |u|², which is at least 0.",
              "So (u · v)² ≤ |u|²|v|², and |u · v| ≤ |u||v|.",
            ].join("\n"),
            scores: { cases: 2, strategy: 1, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "A length squared is never negative, whatever t is.",
          "Expand |u − tv|² as a quadratic in t and look at its least value.",
        ],
      },
    ),
  }),
  // Projection, more.
  written({
    id: "pr-unit",
    concept: "la.projection",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "dot-project",
    prompt: "What is the length of the projection of $(3, 4)$ onto the unit vector $(0.6, 0.8)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["1", "25", "3.4"],
    explanation:
      "Onto a unit vector u, the projection of v is (v · u)u, of length |v · u|. Here v · u = 1.8 + 3.2 = 5. In fact (3, 4) points exactly along u, so the projection is (3, 4) itself.",
    hints: ["u has length 1, so u · u = 1.", "The projection is (v · u)u."],
    check: "abs(3 * 0.6 + 4 * 0.8)",
  }),
  written({
    id: "pr-perp",
    concept: "la.projection",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "dot-project",
    prompt: "What is the first entry of the projection of $(2, -1, 3)$ onto $(1, 2, 0)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["2", "1", "0.4"],
    explanation:
      "v · u = 2 − 2 + 0 = 0: the vectors are perpendicular, so the projection is 0 times u, the zero vector, and its first entry is 0.",
    hints: ["Start with v · u.", "What does v · u = 0 say?"],
    check: "(2 * 1 + (-1) * 2 + 3 * 0) / (1 + 4 + 0) * 1",
  }),
  written({
    id: "pr-axis",
    concept: "la.projection",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "dot-project",
    prompt: "What is the third entry of the projection of $(7, -3, 5)$ onto $(0, 0, 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["10", "2.5", "0"],
    explanation:
      "v · u = 10 and u · u = 4, so the projection is 2.5 × (0, 0, 2) = (0, 0, 5): the part of v along the third axis, whatever the length of u.",
    hints: ["Work out v · u and u · u.", "Projecting onto an axis keeps only that entry."],
    check: "(5 * 2) / 4 * 2",
  }),
  written({
    id: "pr-length",
    concept: "la.projection",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "dot-project",
    prompt:
      "$|v| = 10$ and the angle between $v$ and $u$ is $60^\\circ$. What is the length of the projection of $v$ onto $u$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["8.66", "10", "0.5"],
    explanation:
      "The projection has length |v| cos θ = 10 × ½ = 5: the side next to the angle in the right triangle v makes with u.",
    hints: ["Draw the right triangle: v is its hypotenuse.", "Which trig ratio gives the side along u?"],
    check: "10 * __import__('math').cos(__import__('math').radians(60))",
  }),
  written({
    id: "pr-distance",
    concept: "la.projection",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "dot-project",
    prompt: "What is the distance from the point $(5, 10)$ to the line through the origin in the direction $(3, 4)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "Project v = (5, 10) onto u = (3, 4): v · u = 55 and u · u = 25, so p = 2.2u = (6.6, 8.8). What is left, v − p = (−1.6, 1.2), is perpendicular to the line, and its length, √(2.56 + 1.44) = 2, is the distance.",
    hints: ["The nearest point of the line is the projection.", "The distance is the length of what is left."],
    check:
      "(lambda v, u: __import__('math').dist(v, [sum(a * b for a, b in zip(v, u)) / sum(a * a for a in u) * x for x in u]))([5, 10], [3, 4])",
  }),
  written({
    id: "pr-reflect",
    concept: "la.projection",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "dot-project",
    prompt:
      "The mirror image of $v$ in the line through the origin along $u$ is $2p - v$, where $p$ is the projection of $v$ onto $u$. What is the first entry of the mirror image of $v = (3, 1)$ in the line along $u = (1, 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation:
      "v · u = 5 and u · u = 5, so p = (1, 2). The mirror image is 2p − v = (2, 4) − (3, 1) = (−1, 3): it keeps the part along u and flips the part across it.",
    hints: ["Find the projection p first.", "Then 2p − v."],
    check: "(lambda v, u: 2 * sum(a * b for a, b in zip(v, u)) / sum(a * a for a in u) * u[0] - v[0])([3, 1], [1, 2])",
  }),
  written({
    id: "pr-closest",
    concept: "la.projection",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "dot-project",
    prompt: "For which number $t$ is $t(1, 2, 2)$ closest to $(3, 3, 0)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "The closest multiple of u is the projection: t = (v · u) / (u · u) = (3 + 6 + 0) / 9 = 1. Then v − u = (2, 1, −2) is perpendicular to u, as it must be.",
    hints: ["The closest point on a line is a projection.", "t = (v · u) / (u · u)."],
    check: "(3 * 1 + 3 * 2 + 0 * 2) / (1 + 4 + 4)",
  }),
  // Cauchy–Schwarz, more.
  written({
    id: "cs-equal",
    concept: "la.cauchy-schwarz",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cs-bound",
    prompt: "For which number $k$ is $|u \\cdot v| = |u||v|$, when $u = (2, k)$ and $v = (3, 6)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["-1", "1", "6"],
    explanation:
      "Cauchy–Schwarz is an equality exactly when one vector is a multiple of the other. (2, k) is ⅔ of (3, 6) when k = 4.",
    hints: ["When is Cauchy–Schwarz an equality?", "Make u a multiple of v."],
    check: "next(k for k in range(-9, 10) if abs(2 * 3 + k * 6) ** 2 == (4 + k * k) * 45)",
  }),
  written({
    id: "cs-gap",
    concept: "la.cauchy-schwarz",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "cs-bound",
    prompt: "$u = (1, 2, 2)$ and $v = (2, 1, 2)$. What is $|u||v| - u \\cdot v$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0", "9", "-1"],
    explanation:
      "|u| = |v| = 3, so |u||v| = 9, and u · v = 2 + 2 + 4 = 8. The gap is 1: positive, as Cauchy–Schwarz says, and not 0, as the vectors are not parallel.",
    hints: ["Both vectors have whole-number lengths.", "Cauchy–Schwarz says the answer is at least 0."],
    check: "__import__('math').sqrt(9) * __import__('math').sqrt(9) - (2 + 2 + 4)",
  }),
  written({
    id: "cs-triangle-largest",
    concept: "la.cauchy-schwarz",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "cs-bound",
    prompt: "$|u| = 3$ and $|v| = 4$. What is the largest length $u + v$ can have?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["5", "1", "12"],
    explanation:
      "By the triangle inequality, |u + v| ≤ |u| + |v| = 7, with equality when u and v point the same way. Five is the length when they are perpendicular.",
    hints: ["The triangle inequality bounds |u + v|.", "When is the bound reached?"],
    check: "3 + 4",
  }),
  written({
    id: "cs-sum-squares",
    concept: "la.cauchy-schwarz",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "cs-bound",
    prompt: "$x + y + z = 6$. What is the smallest value $x^2 + y^2 + z^2$ can take?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    explanation:
      "x + y + z = (1, 1, 1) · (x, y, z), so Cauchy–Schwarz gives 6 ≤ √3 √(x² + y² + z²), that is x² + y² + z² ≥ 36 / 3 = 12. Equality needs (x, y, z) parallel to (1, 1, 1): x = y = z = 2, which gives 12.",
    hints: ["Write x + y + z as a dot product.", "Square the Cauchy–Schwarz inequality."],
    check: "6 ** 2 / 3",
  }),
  written({
    id: "cs-max-linear",
    concept: "la.cauchy-schwarz",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "cs-bound",
    prompt: "$x^2 + y^2 = 25$. What is the largest value $3x + 4y$ can take?",
    question: { kind: "number" },
    key: { kind: "number", value: 25 },
    explanation:
      "3x + 4y = (3, 4) · (x, y) ≤ |(3, 4)||(x, y)| = 5 × 5 = 25, reached at (x, y) = (3, 4), which points the same way as (3, 4).",
    hints: ["Write 3x + 4y as a dot product.", "What are the two lengths?"],
    check: "5 * 5",
  }),
  written({
    id: "cs-dot-from-lengths",
    concept: "la.cauchy-schwarz",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "cs-bound",
    prompt: "$|u| = 5$, $|v| = 3$ and $|u - v| = 7$. What is $u \\cdot v$?",
    question: { kind: "number" },
    key: { kind: "number", value: -7.5 },
    explanation:
      "|u − v|² = |u|² − 2u · v + |v|², so 49 = 25 − 2u · v + 9 and u · v = −7.5. Cauchy–Schwarz allows it, since |−7.5| ≤ 15; the angle between them is 120°.",
    hints: ["Expand |u − v|² as a dot product.", "Then solve for u · v."],
    check: "(25 + 9 - 49) / 2",
  }),
];
