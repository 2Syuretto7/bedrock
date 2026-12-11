import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const M = "__import__('math')";

/** The questions written for Vectors and the dot product, each served as written. */
export const questions = [
  // Vectors.
  written({
    id: "vec-combine",
    concept: "la.vectors",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "vec-combine",
    prompt: "$u = (3, -1, 2)$ and $v = (1, 4, -2)$. What is the second entry of $2u - v$?",
    question: { kind: "number" },
    key: { kind: "number", value: -6 },
    wrong: ["2", "-5", "-10"],
    explanation:
      "Work entry by entry: the second entries are −1 and 4, so the second entry of 2u − v is 2 × (−1) − 4 = −6. Adding v instead of taking it away gives 2.",
    hints: ["Only the second entries matter.", "Double u's second entry, then take away v's."],
    check: "2 * (-1) - 4",
  }),
  written({
    id: "vec-length",
    concept: "la.vectors",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "vec-length",
    prompt: "What is the length of the vector $(2, -3, 6)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["11", "5", "49"],
    explanation:
      "Square each entry, add, and take the square root: 4 + 9 + 36 = 49, and √49 = 7. Adding the entries' sizes gives 11, and forgetting the root gives 49.",
    hints: ["Square each entry first; the minus sign goes.", "Then add the squares and take the square root."],
    check: `${M}.sqrt(2 ** 2 + 3 ** 2 + 6 ** 2)`,
  }),
  written({
    id: "vec-unit",
    concept: "la.vectors",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "vec-length",
    prompt: "The unit vector pointing the same way as $(6, -8)$ is $(a, b)$. What is $a$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.6 },
    wrong: ["6", "-0.75", "0.8"],
    explanation:
      "The length of (6, −8) is √(36 + 64) = 10, and dividing every entry by it gives (0.6, −0.8), which has length 1 and points the same way.",
    hints: ["Find the vector's length first.", "Divide each entry by the length."],
    check: "6 / (6 ** 2 + 8 ** 2) ** 0.5",
  }),
  written({
    id: "vec-distance",
    concept: "la.vectors",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "vec-length",
    prompt: "What is the distance between the points $(1, 5, -2)$ and $(3, 1, 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["10", "36", "4"],
    explanation:
      "The vector from one point to the other is (2, −4, 4), and its length is √(4 + 16 + 16) = √36 = 6. Adding the sizes of the differences gives 10.",
    hints: ["Subtract the points entry by entry.", "The distance is the length of the difference."],
    check: `${M}.dist((1, 5, -2), (3, 1, 2))`,
  }),
  written({
    id: "vec-scale",
    concept: "la.vectors",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "vec-length",
    prompt: "A vector $v$ has length 5. What is the length of $-3v$?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    wrong: ["-15", "5", "45"],
    explanation:
      "Scaling by a number multiplies the length by its size: |−3v| = 3 × 5 = 15. The minus sign turns the arrow round but a length is never negative.",
    hints: ["What does multiplying every entry by −3 do to each square?", "|av| = |a| |v|."],
    check: "abs(-3) * 5",
  }),
  written({
    id: "vec-solve",
    concept: "la.vectors",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "vec-combine",
    prompt: "The numbers $a$ and $b$ make $a(2, 1) + b(1, -1) = (7, 5)$. What is $b$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation:
      "Each entry gives an equation: 2a + b = 7 and a − b = 5. Adding them gives 3a = 12, so a = 4, and then b = a − 5 = −1. Check: 4(2, 1) − (1, −1) = (7, 5).",
    hints: ["Write one equation for each entry.", "Add the two equations to get rid of b."],
    check: "next(b for a in range(-10, 11) for b in range(-10, 11) if 2 * a + b == 7 and a - b == 5)",
  }),
  written({
    id: "vec-many",
    concept: "la.vectors",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "vec-length",
    prompt: "A vector in $\\mathbb{R}^{100}$ has every one of its 100 entries equal to 3. What is its length?",
    question: { kind: "number" },
    key: { kind: "number", value: 30 },
    explanation:
      "The squares add to 100 × 9 = 900, and √900 = 30. A vector of n equal entries c has length |c|√n, so length grows only with the square root of the number of dimensions.",
    hints: ["Every square is the same.", "How many of them are there?"],
    check: `${M}.sqrt(sum(3 ** 2 for _ in range(100)))`,
  }),
  written({
    id: "vec-parallel",
    concept: "la.vectors",
    mode: "reasoning",
    difficulty: 0,
    seconds: 50,
    slot: "vec-combine",
    prompt: "For which number $k$ is $(-2, k, 6)$ a multiple of $(1, 3, -3)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -6 },
    explanation: "The first entries say the multiple is −2, and the third agree: −2 × (−3) = 6. So k = −2 × 3 = −6.",
    hints: ["Which multiple turns 1 into −2?", "Check it against the third entries, then use it on the second."],
    check: "-2 * 3",
  }),
  written({
    id: "vec-triangle",
    concept: "la.vectors",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 50,
    slot: "vec-length",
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
    id: "vec-write-combine",
    concept: "la.vectors",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "vec-combine",
    prompt:
      "Vectors are lists of numbers. Define `combine(coefficients, vectors)` that returns the linear combination of the vectors with those coefficients, as a list, and `length(v)`. `combine` raises `ValueError` when there are no vectors, when the numbers of coefficients and vectors differ, or when the vectors are not all the same size. Then print `length(combine([2, -1], [[1, 2, 3], [0, 1, 0]]))`.",
    question: {
      kind: "code",
      fileName: "combine.py",
      starterCode: `def combine(coefficients, vectors):
    return []


def length(v):
    return 0.0
`,
      tests: `def test_combine():
    expect_equal(combine([2, -1], [[1, 0, 2], [3, 1, 1]]), [-1, -1, 3])
    expect_equal(combine([3], [[1, -2]]), [3, -6])
    expect_equal(combine([0, 0, 0], [[1], [2], [3]]), [0])


def test_length():
    expect_equal(length([3, 4]), 5)
    expect_equal(length([2, -3, 6]), 7)
    expect_equal(length([0, 0]), 0)


def test_bad_input():
    with expect_raises(ValueError):
        combine([], [])
    with expect_raises(ValueError):
        combine([1, 2], [[1, 2]])
    with expect_raises(ValueError):
        combine([1, 1], [[1, 2], [1, 2, 3]])


def test_program():
    expect_equal(output(), "7.0\\n")
`,
    },
    solution: `import math


def combine(coefficients, vectors):
    if not vectors or len(coefficients) != len(vectors):
        raise ValueError("one coefficient for each vector, and at least one vector")
    size = len(vectors[0])
    if any(len(v) != size for v in vectors):
        raise ValueError("the vectors are not all the same size")
    return [sum(c * v[i] for c, v in zip(coefficients, vectors)) for i in range(size)]


def length(v):
    return math.sqrt(sum(x * x for x in v))


print(length(combine([2, -1], [[1, 2, 3], [0, 1, 0]])))
`,
    hints: [
      "Entry i of the combination is the sum of each coefficient times entry i of its vector.",
      "Check the sizes first, and raise before working anything out.",
    ],
  }),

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
    id: "dot-project",
    concept: "la.dot-product",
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
  written({
    id: "dot-expand",
    concept: "la.dot-product",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "dot-project",
    prompt: "$|u| = 3$, $|v| = 4$ and $u \\cdot v = 2$. What is $|u + v|^2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 29 },
    explanation:
      "Expand: |u + v|² = (u + v) · (u + v) = |u|² + 2u · v + |v|² = 9 + 4 + 16 = 29. Without the middle term it would be 25, which holds only when u and v are perpendicular.",
    hints: ["Write the length squared as a dot product.", "Expand it as you would (a + b)²."],
    check: "3 ** 2 + 2 * 2 + 4 ** 2",
  }),
  written({
    id: "dot-least",
    concept: "la.dot-product",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "dot-project",
    prompt: "$|u| = 2$ and $|v| = 5$. What is the least value $u \\cdot v$ can take?",
    question: { kind: "number" },
    key: { kind: "number", value: -10 },
    explanation:
      "u · v = |u||v| cos θ = 10 cos θ, and cos θ is least, −1, when the vectors point opposite ways. So the least value is −10, as Cauchy–Schwarz allows.",
    hints: ["Write the dot product with the angle.", "How small can a cosine be?"],
    check: "-2 * 5",
  }),
  written({
    id: "dot-write-similar",
    concept: "la.dot-product",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "dot-project",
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
  written({
    id: "dot-prove",
    concept: "la.dot-product",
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
];
