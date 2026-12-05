import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Transforming graphs, each served as written. */
export const questions = [
  // Translations.
  written({
    id: "tr-up",
    concept: "fn.translation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "tr-vertical",
    prompt:
      "The graph of $y = f(x)$ passes through $(2, 5)$. What is the y-coordinate of the graph of $y = f(x) + 3$ at $x = 2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["5", "2", "15"],
    explanation: "Adding 3 outside makes every output 3 more: at x = 2 the output is f(2) + 3 = 5 + 3 = 8.",
    hints: ["What is f(2)?", "The + 3 is added to the output."],
    check: "5 + 3",
  }),
  written({
    id: "tr-corner",
    concept: "fn.translation",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "tr-vertical",
    prompt: "At which x is the corner of the V-shaped graph $y = |x + 3| - 2$?",
    question: { kind: "number" },
    key: { kind: "number", value: -3 },
    wrong: ["3", "-2", "2"],
    explanation:
      "The corner of y = |x| is where the inside is 0. Here x + 3 = 0 at x = −3: the V has moved 3 to the left, and 2 down.",
    hints: ["Where is the corner of y = |x|?", "Which x makes the inside 0?"],
    check: "-3",
  }),
  written({
    id: "tr-moved",
    concept: "fn.translation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "tr-horizontal",
    prompt: "The graph of $y = x^2$ is moved 4 to the left and 3 down. What is the x-coordinate of its new vertex?",
    question: { kind: "number" },
    key: { kind: "number", value: -4 },
    wrong: ["4", "-3", "3"],
    explanation:
      "The vertex moves with the graph, from (0, 0) to (−4, −3). Its x-coordinate is −4. The new rule is y = (x + 4)² − 3.",
    hints: ["Where is the vertex of y = x²?", "Left is the negative direction."],
    check: "0 - 4",
  }),
  written({
    id: "tr-rule",
    concept: "fn.translation",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "tr-horizontal",
    prompt: "The graph of $y = x^2 + 1$ is moved 2 to the right, giving $y = f(x)$. Write $f(x)$, expanded.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "x^2-4x+5", form: "expanded" },
    wrong: ["x^2+4x+5", "x^2+3", "x^2-4x+3"],
    explanation: "Moving 2 to the right puts x − 2 in place of x: f(x) = (x − 2)² + 1 = x² − 4x + 4 + 1 = x² − 4x + 5.",
    hints: ["Moving right by 2 puts x − 2 in place of x.", "Expand the square, then add 1."],
    check: "(x - 2)**2 + 1",
  }),
  written({
    id: "tr-shift-point",
    concept: "fn.translation",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "tr-points",
    prompt:
      "The point $(1, 6)$ is on the graph of $y = f(x)$. The point $(k, 6)$ is on the graph of $y = f(x - 5)$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["-4", "1", "11"],
    explanation:
      "y = f(x − 5) is the graph moved 5 to the right, so (1, 6) moves to (6, 6). Check: f(6 − 5) = f(1) = 6.",
    hints: ["Which way does x − 5 move the graph?", "The point moves with the graph."],
    check: "1 + 5",
  }),
  written({
    id: "tr-roots",
    concept: "fn.translation",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "tr-points",
    prompt:
      "The graph of $y = f(x)$ crosses the x-axis only at $x = -1$ and $x = 4$. The graph of $y = f(x - 3)$ crosses it at two points. What is the larger x?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation:
      "y = f(x − 3) is the graph moved 3 to the right, so its crossings move from −1 and 4 to 2 and 7. Check: f(7 − 3) = f(4) = 0.",
    hints: ["Which way does x − 3 move the graph?", "Move both crossings."],
    check: "4 + 3",
  }),
  written({
    id: "tr-which",
    concept: "fn.translation",
    mode: "reasoning",
    seconds: 90,
    difficulty: 0.5,
    slot: "tr-horizontal",
    prompt:
      "The graph of $y = x^2 - 6x + 10$ is the graph of $y = x^2$ moved $h$ to the right and $k$ up. What is $h + k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "Complete the square: x² − 6x + 10 = (x − 3)² + 1. That is y = x² moved 3 to the right and 1 up, so h + k = 3 + 1 = 4.",
    hints: ["Complete the square.", "Read h and k from (x − h)² + k."],
    check: "3 + (10 - 9)",
  }),
  written({
    id: "tr-proof",
    concept: "fn.translation",
    mode: "reasoning",
    difficulty: 1,
    slot: "tr-points",
    ...proof(
      "Let $f$ be a function with $f(-t) = f(t)$ for every number $t$, so that its graph is symmetrical about the y-axis. Let $g(x) = f(x - 2)$. Prove that $g(2 + t) = g(2 - t)$ for every number $t$, so that the graph of $g$ is symmetrical about the line $x = 2$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Works out $g(2 + t)$ and $g(2 - t)$ from the rule for $g$, as $f(t)$ and $f(-t)$, and compares them.",
            concepts: ["fn.translation"],
          },
          {
            criterion: "definitions",
            guide: "Uses the given property $f(-t) = f(t)$ to show the two values are equal.",
            concepts: ["fn.function"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes $g(2 + t) = g(2 - t)$ for every number $t$, not for particular values.",
          },
        ],
        solution: [
          "Let $t$ be any number. By the rule for $g$, $g(2 + t) = f((2 + t) - 2) = f(t)$.",
          "Likewise $g(2 - t) = f((2 - t) - 2) = f(-t)$.",
          "We are given that $f(-t) = f(t)$, so $g(2 - t) = f(t) = g(2 + t)$.",
          "As $t$ was any number, $g(2 + t) = g(2 - t)$ for every $t$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "For any $t$: $g(2 + t) = f(t)$ and $g(2 - t) = f(-t)$.",
              "Since $f(-t) = f(t)$, these are equal.",
              "So $g(2 + t) = g(2 - t)$ for every $t$.",
            ].join("\n"),
            scores: { strategy: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "right, with the given property used silently",
            answer: [
              "$g(2 + t) = f(2 + t - 2) = f(t)$ and $g(2 - t) = f(2 - t - 2) = f(-t) = f(t)$.",
              "So they are always equal.",
            ].join("\n"),
            scores: { strategy: 2, definitions: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "moved the wrong way",
            answer: [
              "$g(2 + t) = f(4 + t)$ and $g(2 - t) = f(4 - t)$.",
              "These are equal because $f$ is symmetrical, so $g(2 + t) = g(2 - t)$.",
            ].join("\n"),
            scores: { strategy: 1, definitions: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "an example",
            answer: [
              "Take $f(x) = x^2$, so $g(x) = (x - 2)^2$.",
              "Then $g(2 + t) = t^2$ and $g(2 - t) = (-t)^2 = t^2$, which are equal.",
              "So the graph of $g$ is symmetrical about $x = 2$.",
            ].join("\n"),
            scores: { strategy: 1, definitions: 0, conclusion: 0 },
            failsAt: 3,
            failure: "quantifier-slip",
          },
        ],
        hints: [
          "Use the rule for g to write g(2 + t) in terms of f.",
          "Do the same for g(2 − t), then use what you know about f.",
        ],
      },
    ),
  }),

  // Reflections and stretches.
  written({
    id: "rf-xaxis",
    concept: "fn.reflection",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "rf-reflect",
    prompt:
      "The point $(3, 7)$ is on the graph of $y = f(x)$. The point $(3, k)$ is on the graph of $y = -f(x)$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: -7 },
    wrong: ["7", "-3", "3"],
    explanation:
      "y = −f(x) changes the sign of every output: at x = 3 it is −f(3) = −7. The graph is reflected in the x-axis.",
    hints: ["What is f(3)?", "The minus sign is outside f, on the output."],
    check: "-7",
  }),
  written({
    id: "rf-yaxis",
    concept: "fn.reflection",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "rf-reflect",
    prompt:
      "The graph of $y = f(x)$ crosses the x-axis only at $x = 5$. At which x does the graph of $y = f(-x)$ cross it?",
    question: { kind: "number" },
    key: { kind: "number", value: -5 },
    wrong: ["5", "0", "-0.2"],
    explanation:
      "y = f(−x) is the graph reflected in the y-axis, so the crossing moves from 5 to −5. Check: f(−(−5)) = f(5) = 0.",
    hints: ["Which reflection does −x make?", "Which input makes −x equal to 5?"],
    check: "-5",
  }),
  written({
    id: "rf-stretch",
    concept: "fn.reflection",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "rf-stretch",
    prompt:
      "The point $(2, 3)$ is on the graph of $y = f(x)$. The point $(2, k)$ is on the graph of $y = 4f(x)$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    wrong: ["7", "3", "0.75"],
    explanation:
      "y = 4f(x) multiplies every output by 4: at x = 2 it is 4 × 3 = 12. The graph is stretched vertically, away from the x-axis, by a factor of 4.",
    hints: ["What is f(2)?", "The 4 multiplies the output."],
    check: "4*3",
  }),
  written({
    id: "rf-vertex",
    concept: "fn.reflection",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "rf-reflect",
    prompt:
      "The graph of $y = (x - 1)^2 + 3$ is reflected in the x-axis. What is the y-coordinate of the vertex of the new graph?",
    question: { kind: "number" },
    key: { kind: "number", value: -3 },
    wrong: ["3", "-1", "1"],
    explanation:
      "Reflecting in the x-axis changes the sign of every output, so the vertex (1, 3) goes to (1, −3). The new rule is y = −(x − 1)² − 3.",
    hints: ["Where is the vertex now?", "Reflecting in the x-axis changes the sign of y."],
    check: "-3",
  }),
  written({
    id: "rf-root-stays",
    concept: "fn.reflection",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "rf-stretch",
    prompt:
      "The graph of $y = f(x)$ crosses the x-axis only at $x = 4$. At which x does the graph of $y = 3f(x)$ cross it?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["12", "7", "0"],
    explanation:
      "3f(x) is 0 exactly when f(x) is 0, so the crossing stays at x = 4. A vertical stretch never moves a root.",
    hints: ["When is 3 × f(x) equal to 0?", "Which points does a stretch from the x-axis leave alone?"],
    check: "4",
  }),
  written({
    id: "rf-greatest",
    concept: "fn.reflection",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "rf-stretch",
    prompt:
      "The graph of $y = x^2 - 4$ is reflected in the x-axis and then moved 6 up. What is the greatest value of y on the new graph?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation:
      "Reflecting gives y = −(x² − 4) = 4 − x², and moving 6 up gives y = 10 − x². As x² is never negative, the greatest value is 10, at x = 0.",
    hints: ["Write the new rule a step at a time.", "Where was the vertex, and where has it gone?"],
    check: "-(0**2 - 4) + 6",
  }),
  written({
    id: "rf-mirror-roots",
    concept: "fn.reflection",
    mode: "reasoning",
    seconds: 90,
    difficulty: 0.5,
    slot: "rf-reflect",
    prompt:
      "The graph of $y = x^2 - 6x + 5$ is reflected in the y-axis. Where does the new graph cross the x-axis? Give the smaller x.",
    question: { kind: "number" },
    key: { kind: "number", value: -5 },
    explanation:
      "x² − 6x + 5 = (x − 1)(x − 5), with roots 1 and 5. Reflecting in the y-axis mirrors them to −1 and −5, and the smaller is −5.",
    hints: ["Find where the original crosses first.", "A reflection in the y-axis changes the sign of every x."],
    check: "-max(r for r in range(-20, 20) if r*r - 6*r + 5 == 0)",
  }),
  written({
    id: "rf-stretch-proof",
    concept: "fn.reflection",
    mode: "reasoning",
    difficulty: 1,
    slot: "rf-stretch",
    ...proof(
      "Let $f$ be any function and $a$ a number that is not 0. Prove that the graphs of $y = f(x)$ and $y = af(x)$ cross the x-axis at exactly the same points.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide: "Shows that $f(p) = 0$ exactly when $af(p) = 0$, for any input $p$.",
            concepts: ["fn.reflection", "fn.roots"],
          },
          {
            criterion: "justified",
            guide:
              "Gives the reason for each step: $a \\times 0 = 0$ one way, and dividing by $a$, allowed as $a \\neq 0$, the other way.",
            concepts: ["num.identities"],
          },
          {
            criterion: "cases",
            guide:
              "Shows both directions: every crossing of the first graph is a crossing of the second, and every crossing of the second one of the first.",
          },
          {
            criterion: "conclusion",
            guide: "Concludes the two graphs cross the x-axis at exactly the same points.",
          },
        ],
        solution: [
          "A graph $y = h(x)$ crosses the x-axis at $x = p$ exactly when $h(p) = 0$.",
          "If $f(p) = 0$, then $af(p) = a \\times 0 = 0$, so every crossing of the first graph is one of the second.",
          "If $af(p) = 0$, then dividing by $a$, which is not 0, gives $f(p) = 0$, so every crossing of the second is one of the first.",
          "So the two graphs cross the x-axis at exactly the same points.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "If $f(p) = 0$ then $af(p) = 0$.",
              "If $af(p) = 0$, divide by $a \\neq 0$: $f(p) = 0$.",
              "So $f(p) = 0$ exactly when $af(p) = 0$, and the crossings are the same.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the second direction without the reason",
            answer: [
              "A root of $f$ gives $af(p) = a \\times 0 = 0$.",
              "And $af(p) = 0$ gives $f(p) = 0$.",
              "So the crossings are the same.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one direction only",
            answer: [
              "If $f(p) = 0$ then $af(p) = a \\times 0 = 0$.",
              "So the graphs cross the x-axis at the same points.",
            ].join("\n"),
            scores: { strategy: 1, justified: 2, cases: 0, conclusion: 1 },
            failsAt: 2,
            failure: "missing-case",
          },
          {
            label: "ignores a being 0",
            answer: [
              "$af(p) = 0$ means $f(p) = \\frac{0}{a} = 0$, and $f(p) = 0$ means $af(p) = 0$.",
              "This works for any $a$, so even $y = 0 \\times f(x)$ has the same crossings as $y = f(x)$.",
            ].join("\n"),
            scores: { strategy: 2, justified: 0, cases: 2, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "A graph crosses the x-axis where its output is 0.",
          "Show both ways: a root of f is a root of af, and the other way round.",
        ],
      },
    ),
  }),
];
