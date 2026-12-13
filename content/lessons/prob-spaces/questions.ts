import "server-only";
import { proof } from "@/content/make";
import { probpy, probpyq } from "@/content/probability";
import { written } from "@/engine/learn/items";

/** The questions written for the axioms of probability and what follows from them, each served as written. */
export const questions = [
  // The axioms.
  written({
    id: "ax-weights-constant",
    concept: "prob.axioms",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "ps-axioms",
    prompt: "On $\\Omega = \\{1, 2, 3, 4\\}$, $P(\\{k\\}) = ck$ for each outcome $k$. What must $c$ be?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{10}" },
    wrong: ["\\frac{1}{4}", "\\frac{1}{24}", "10"],
    explanation: "The chances must add up to 1: c(1 + 2 + 3 + 4) = 10c = 1, so c = 1/10.",
    hints: ["Which axiom fixes the total?", "Add up c × k over the four outcomes."],
    check: probpyq("F(1, sum(range(1, 5)))"),
  }),
  written({
    id: "ax-third-toss",
    concept: "prob.axioms",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ps-axioms",
    prompt:
      "A fair coin is tossed until it lands heads, so $P(\\{k\\}) = 2^{-k}$ for $k = 1, 2, \\dots$ tosses. What is the probability that it takes 3 tosses or more?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{4}" },
    wrong: ["\\frac{1}{8}", "\\frac{7}{8}", "\\frac{3}{4}"],
    explanation:
      "Three or more tosses is the complement of 1 or 2 tosses: 1 − 1/2 − 1/4 = 1/4. It means the first two tosses are tails.",
    hints: ["Which outcomes are left out?", "P({1}) + P({2}) = 3/4."],
    check: probpyq("1 - F(1, 2) - F(1, 4)"),
  }),
  written({
    id: "ax-interval-union",
    concept: "prob.axioms",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ps-axioms",
    prompt:
      "A point is picked uniformly from $[0, 1]$, so $P([a, b]) = b - a$. What is the probability that it lies in $[0.2, 0.5] \\cup [0.4, 0.9]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.7 },
    wrong: ["0.8", "0.1", "0.3"],
    explanation:
      "The two intervals overlap, so their union is [0.2, 0.9], of length 0.7. Adding 0.3 and 0.5 counts [0.4, 0.5] twice.",
    hints: ["Do the intervals overlap?", "Write the union as one interval."],
    check: probpy("F(9, 10) - F(2, 10)"),
  }),
  written({
    id: "ax-single-point",
    concept: "prob.axioms",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ps-axioms",
    prompt: "A point is picked uniformly from $[0, 2]$. What is the probability that it is exactly 1?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["0.5", "1", "0.25"],
    explanation:
      "{1} lies inside [1 − ε, 1 + ε] for every ε > 0, which has probability ε, so P({1}) is at most every positive number: it is 0.",
    hints: ["The chance of an interval is its length divided by 2.", "How short an interval can hold the point 1?"],
  }),
  written({
    id: "ax-geometric-constant",
    concept: "prob.axioms",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ps-axioms",
    prompt: "On $\\Omega = \\{1, 2, 3, \\dots\\}$, $P(\\{k\\}) = c \\cdot 3^{-k}$. What must $c$ be?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["3", "0.5", "1"],
    explanation:
      "By countable additivity the chances add up to 1: c(1/3 + 1/9 + ⋯) = c × (1/3)/(1 − 1/3) = c/2 = 1, so c = 2.",
    hints: ["The total over all k must be 1.", "1/3 + 1/9 + 1/27 + ⋯ is a geometric series."],
    check: probpy("1 / (F(1, 3) / (1 - F(1, 3)))"),
  }),
  written({
    id: "ax-odd-throws",
    concept: "prob.axioms",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "ps-axioms",
    prompt:
      "A fair die is thrown until it shows a six. What is the probability that this takes an odd number of throws? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{6}{11}" },
    explanation:
      "It takes k throws with chance (5/6)^(k − 1) × 1/6. Over k = 1, 3, 5, … that is (1/6)(1 + 25/36 + (25/36)² + ⋯) = (1/6) ÷ (11/36) = 6/11.",
    hints: ["Write the chance that it takes exactly k throws.", "Add over odd k: a geometric series with ratio 25/36."],
    check: probpyq("F(sum(F(5, 6) ** (k - 1) / 6 for k in range(1, 400, 2))).limit_denominator(1000)"),
  }),
  written({
    id: "ax-loaded-squares",
    concept: "prob.axioms",
    mode: "reasoning",
    difficulty: 0,
    seconds: 90,
    slot: "ps-axioms",
    prompt:
      "A die is loaded so that the chance of face $k$ is proportional to $k^2$. What is the probability that it shows 5 or 6? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{61}{91}" },
    explanation:
      "The weights 1, 4, 9, 16, 25, 36 add up to 91, so P({k}) = k²/91, and P({5, 6}) = (25 + 36)/91 = 61/91.",
    hints: ["The chances are c k², and they add up to 1.", "1 + 4 + 9 + 16 + 25 + 36 = 91."],
    check: probpyq("F(25 + 36, sum(k * k for k in range(1, 7)))"),
  }),
  written({
    id: "ax-telescope",
    concept: "prob.axioms",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "ps-axioms",
    prompt:
      "On $\\Omega = \\{1, 2, 3, \\dots\\}$, $P(\\{k\\}) = \\frac{1}{k(k + 1)}$. What is the probability of the event $\\{k : k \\ge 10\\}$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{10}" },
    explanation:
      "1/(k(k + 1)) = 1/k − 1/(k + 1), so the sum from k = 10 telescopes to 1/10. (The sum from k = 1 is 1, so this is a probability.)",
    hints: ["Split 1/(k(k + 1)) into two fractions.", "The partial sums from k = 10 to N are 1/10 − 1/(N + 1)."],
    check: probpyq("1 - sum(F(1, k * (k + 1)) for k in range(1, 10))"),
  }),
  written({
    id: "ax-square-corner",
    concept: "prob.axioms",
    mode: "reasoning",
    difficulty: 0,
    seconds: 90,
    slot: "ps-axioms",
    prompt:
      "A point $(x, y)$ is picked uniformly from the unit square, so the probability of a region is its area. What is $P(x + y \\le \\tfrac12)$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{8}" },
    explanation: "x + y ≤ 1/2 is the triangle with corners (0, 0), (1/2, 0) and (0, 1/2), of area ½ × ½ × ½ = 1/8.",
    hints: ["Draw the line x + y = 1/2 across the square.", "The region below it is a right triangle."],
    check: probpyq("iint(lambda x, y: 1, 0, F(1, 2), lambda x: 0, lambda x: F(1, 2) - x)"),
  }),
  written({
    id: "ax-rational-point",
    concept: "prob.axioms",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "ps-axioms",
    prompt: "A point is picked uniformly from $[0, 1]$. What is the probability that it is a rational number?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    explanation:
      "The rationals in [0, 1] can be listed in a sequence, each point has probability 0, and by countable additivity their union has probability 0 + 0 + ⋯ = 0.",
    hints: ["What is the chance of one point?", "The rationals can be listed q₁, q₂, q₃, …"],
  }),
  written({
    id: "ax-probability-code",
    concept: "prob.axioms",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ps-axioms",
    prompt:
      "A probability on a finite sample space is a dictionary from outcomes to weights. Define `is_probability(p)`, true when every weight is at least 0 and they add up to exactly 1, and `prob(p, event)`, the total weight of the outcomes for which `event(outcome)` is true. Use `Fraction` weights, so that sums are exact.",
    question: {
      kind: "code",
      fileName: "space.py",
      starterCode: `from fractions import Fraction


def is_probability(p):
    return True


def prob(p, event):
    return 0
`,
      tests: `from fractions import Fraction as F


def test_a_fair_die_is_a_probability():
    die = {k: F(1, 6) for k in range(1, 7)}
    expect_equal(is_probability(die), True)


def test_negative_or_short_weights_are_not():
    expect_equal(is_probability({"a": F(3, 2), "b": F(-1, 2)}), False)
    expect_equal(is_probability({"a": F(1, 3), "b": F(1, 3)}), False)


def test_the_chance_of_an_event_adds_its_outcomes():
    die = {k: F(k, 21) for k in range(1, 7)}
    expect_equal(prob(die, lambda k: k % 2 == 0), F(4, 7))
    expect_equal(prob(die, lambda k: k > 6), 0)
    expect_equal(prob(die, lambda k: True), 1)
`,
    },
    solution: `from fractions import Fraction


def is_probability(p):
    return all(w >= 0 for w in p.values()) and sum(p.values()) == 1


def prob(p, event):
    return sum((w for outcome, w in p.items() if event(outcome)), Fraction(0))
`,
    hints: [
      "Axioms (1) and (2): check every weight, then the total.",
      "The chance of an event is the sum of the weights of the outcomes in it.",
    ],
  }),

  // What follows from the axioms.
  written({
    id: "cons-four-throws",
    concept: "prob.consequences",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ps-consequences",
    prompt: "A fair die is thrown four times. What is the probability of at least one six?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{671}{1296}" },
    wrong: ["\\frac{2}{3}", "\\frac{625}{1296}", "\\frac{1}{1296}"],
    explanation:
      "The complement, no six at all, has chance (5/6)⁴ = 625/1296, so the answer is 1 − 625/1296 = 671/1296. Adding 1/6 four times counts throws with two sixes twice.",
    hints: ["Work out the chance of the complement first.", "No six in four throws: (5/6)⁴."],
    check: probpyq("prob(lambda a, b, c, d: 6 in (a, b, c, d), dice(4))"),
  }),
  written({
    id: "cons-union-two",
    concept: "prob.consequences",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ps-consequences",
    prompt: "$P(A) = 0.5$, $P(B) = 0.4$ and $P(A \\cap B) = 0.2$. What is $P(A \\cup B)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.7 },
    wrong: ["0.9", "0.5", "1.1"],
    explanation: "P(A ∪ B) = P(A) + P(B) − P(A ∩ B) = 0.5 + 0.4 − 0.2 = 0.7.",
    hints: ["Adding P(A) and P(B) counts the overlap twice.", "Take away P(A ∩ B) once."],
    check: probpy("F(5, 10) + F(4, 10) - F(2, 10)"),
  }),
  written({
    id: "cons-difference",
    concept: "prob.consequences",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ps-consequences",
    prompt: "$P(A) = 0.6$ and $P(A \\cap B) = 0.25$. What is $P(A \\cap B^c)$, the chance of $A$ without $B$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.35 },
    wrong: ["0.85", "0.15", "0.4"],
    explanation: "A is the disjoint union of A ∩ B and A ∩ Bᶜ, so P(A ∩ Bᶜ) = 0.6 − 0.25 = 0.35.",
    hints: ["Split A into the part in B and the part outside it.", "The two parts are disjoint."],
    check: probpy("F(6, 10) - F(25, 100)"),
  }),
  written({
    id: "cons-three-events",
    concept: "prob.consequences",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ps-consequences",
    prompt:
      "Events $A$, $B$ and $C$ each have probability 0.3, each pair overlaps with probability 0.1, and all three happen together with probability 0.05. What is $P(A \\cup B \\cup C)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.65 },
    wrong: ["0.9", "0.6", "0.55"],
    explanation: "Inclusion–exclusion: 3 × 0.3 − 3 × 0.1 + 0.05 = 0.9 − 0.3 + 0.05 = 0.65.",
    hints: ["Add the singles, take away the pairs, put back the triple.", "There are three pairs."],
    check: probpy("3 * F(3, 10) - 3 * F(1, 10) + F(5, 100)"),
  }),
  written({
    id: "cons-ten-events",
    concept: "prob.consequences",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ps-consequences",
    prompt:
      "Ten events each have probability 0.03, and nothing is known about how they overlap. What is the largest that the probability that at least one of them happens can be?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.3 },
    wrong: ["0.03", "0.263", "1"],
    explanation:
      "The union bound gives at most 10 × 0.03 = 0.3, and it is reached when no two events overlap. 0.263 = 1 − 0.97¹⁰ assumes the events are independent, which nothing says.",
    hints: ["Which bound needs nothing about the overlaps?", "Can the bound be reached?"],
    check: probpy("10 * F(3, 100)"),
  }),
  written({
    id: "cons-matching-four",
    concept: "prob.consequences",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "ps-consequences",
    prompt:
      "Four letters are put at random into their four envelopes, one to each. What is the probability that no letter is in its own envelope? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{3}{8}" },
    explanation:
      "By inclusion–exclusion, some letter is home with chance 1 − 1/2! + 1/3! − 1/4! = 5/8, so none is with chance 3/8: 9 of the 24 orders.",
    hints: ["Let Aᵢ be the event that letter i is in its own envelope.", "The terms of size k add up to 1/k!."],
    check: probpyq("prob(lambda *s: all(s[i] != i for i in range(4)), list(itertools.permutations(range(4))))"),
  }),
  written({
    id: "cons-divisible",
    concept: "prob.consequences",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "ps-consequences",
    prompt:
      "A whole number is picked uniformly from 1 to 100. What is the probability that it is divisible by 2, 3 or 5? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{37}{50}" },
    explanation:
      "Counts: 50 + 33 + 20 for the singles, 16 + 10 + 6 for the pairs (by 6, 10 and 15) and 3 for all three (by 30). So 103 − 32 + 3 = 74, and 74/100 = 37/50.",
    hints: ["Count the multiples of 2, of 3 and of 5, then of 6, 10 and 15, then of 30.", "Add, take away, add."],
    check: probpyq("prob(lambda n: n % 2 == 0 or n % 3 == 0 or n % 5 == 0, list(range(1, 101)))"),
  }),
  written({
    id: "cons-least-all-three",
    concept: "prob.consequences",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "ps-consequences",
    prompt: "$P(A) = 0.8$, $P(B) = 0.7$ and $P(C) = 0.9$. What is the smallest that $P(A \\cap B \\cap C)$ can be?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.4 },
    explanation:
      "The complement of A ∩ B ∩ C is Aᶜ ∪ Bᶜ ∪ Cᶜ, of probability at most 0.2 + 0.3 + 0.1 = 0.6 by the union bound. So P(A ∩ B ∩ C) ≥ 0.4, reached when the three complements are disjoint.",
    hints: ["Take complements: not all three means some complement happens.", "Bound the union of the complements."],
    check: probpy("1 - (F(2, 10) + F(3, 10) + F(1, 10))"),
  }),
  written({
    id: "cons-exactly-one",
    concept: "prob.consequences",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ps-consequences",
    prompt:
      "$P(A) = 0.5$, $P(B) = 0.3$ and $P(A \\cap B) = 0.1$. What is the probability that exactly one of $A$ and $B$ happens?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.6 },
    explanation: "Exactly one is A ∪ B without A ∩ B: (0.5 + 0.3 − 0.1) − 0.1 = 0.6, or P(A) + P(B) − 2P(A ∩ B).",
    hints: ["Exactly one is the union with the overlap taken out.", "P(A ∪ B) = 0.7."],
    check: probpy("F(5, 10) + F(3, 10) - 2 * F(1, 10)"),
  }),
  written({
    id: "cons-ace-in-hand",
    concept: "prob.consequences",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "ps-consequences",
    prompt:
      "Five cards are dealt from a well-shuffled pack of 52, which holds 4 aces. What is the probability that the hand holds at least one ace, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.341, tolerance: 0.0005 },
    explanation:
      "The complement, no ace, has chance C(48, 5)/C(52, 5) = 1712304/2598960 ≈ 0.659, so at least one ace has chance about 0.341.",
    hints: ["Count the hands with no ace.", "Then take the complement."],
    check: probpy("round(1 - math.comb(48, 5) / math.comb(52, 5), 3)"),
  }),
  written({
    id: "cons-union-code",
    concept: "prob.consequences",
    mode: "reasoning",
    difficulty: 1,
    slot: "ps-consequences",
    prompt:
      "Define `union_probability(p, events)`: the probability that at least one of the events happens, worked out by inclusion–exclusion over every non-empty set of the events, with `prob(p, event)` given. Each event is a function from an outcome to `True` or `False`.",
    question: {
      kind: "code",
      fileName: "inclusion.py",
      starterCode: `from fractions import Fraction
from itertools import combinations


def prob(p, event):
    return sum((w for outcome, w in p.items() if event(outcome)), Fraction(0))


def union_probability(p, events):
    return sum(prob(p, e) for e in events)
`,
      tests: `from fractions import Fraction as F
from itertools import product


def direct(p, events):
    return prob(p, lambda w: any(e(w) for e in events))


def test_two_dice_and_three_events():
    p = {w: F(1, 36) for w in product(range(1, 7), repeat=2)}
    events = [lambda w: w[0] == 6, lambda w: w[0] == w[1], lambda w: sum(w) >= 9]
    expect_equal(union_probability(p, events), direct(p, events))


def test_four_overlapping_events_on_a_loaded_space():
    p = {k: F(k, 55) for k in range(1, 11)}
    events = [lambda k, m=m: k % m == 0 for m in (2, 3, 4, 5)]
    expect_equal(union_probability(p, events), direct(p, events))


def test_one_event_is_its_own_probability():
    p = {k: F(1, 4) for k in range(4)}
    expect_equal(union_probability(p, [lambda k: k < 3]), F(3, 4))
`,
    },
    solution: `from fractions import Fraction
from itertools import combinations


def prob(p, event):
    return sum((w for outcome, w in p.items() if event(outcome)), Fraction(0))


def union_probability(p, events):
    total = Fraction(0)
    for size in range(1, len(events) + 1):
        for group in combinations(events, size):
            both = prob(p, lambda w, g=group: all(e(w) for e in g))
            total += (-1) ** (size + 1) * both
    return total
`,
    hints: [
      "itertools.combinations(events, k) gives every set of k events.",
      "A set of k events adds (−1)^(k + 1) times the chance that all of them happen.",
    ],
  }),
  written({
    id: "ps-bonferroni-prove",
    concept: "prob.consequences",
    mode: "reasoning",
    difficulty: 1,
    slot: "ps-prove",
    ...proof(
      "Prove from the axioms that for any events $A_1, \\dots, A_n$, $P(A_1 \\cap \\dots \\cap A_n) \\ge 1 - \\sum_{i=1}^{n} P(A_i^c)$. Deduce that if each of $n$ checks passes with probability at least $1 - \\delta / n$, then all $n$ pass together with probability at least $1 - \\delta$, however the checks depend on each other.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Passes to complements: the event that not every Aᵢ happens is the union of the complements Aᵢᶜ, by De Morgan's law, and bounds that union.",
            concepts: ["prob.consequences"],
          },
          {
            criterion: "justified",
            guide:
              "Uses P(Bᶜ) = 1 − P(B) for B = A₁ ∩ ⋯ ∩ Aₙ, and the union bound P(∪ Aᵢᶜ) ≤ Σ P(Aᵢᶜ), each named; or proves the bound by induction from P(A ∪ B) ≤ P(A) + P(B). Never assumes the events independent.",
            concepts: ["prob.consequences", "prob.axioms"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes P(A₁ ∩ ⋯ ∩ Aₙ) ≥ 1 − Σ P(Aᵢᶜ), and then, with P(Aᵢᶜ) ≤ δ/n for each i, that all pass with probability at least 1 − n(δ/n) = 1 − δ.",
            concepts: ["prob.consequences"],
          },
        ],
        solution: [
          "Let $B = A_1 \\cap \\dots \\cap A_n$. By De Morgan's law, $B^c = A_1^c \\cup \\dots \\cup A_n^c$: an outcome misses $B$ exactly when it misses some $A_i$.",
          "By the complement rule, $P(B) = 1 - P(B^c)$.",
          "By the union bound, $P(A_1^c \\cup \\dots \\cup A_n^c) \\le \\sum_{i=1}^n P(A_i^c)$.",
          "So $P(B) = 1 - P(B^c) \\ge 1 - \\sum_{i=1}^n P(A_i^c)$.",
          "If each check passes with probability at least $1 - \\delta/n$, then $P(A_i^c) \\le \\delta/n$ for each $i$, so all pass with probability at least $1 - n \\cdot \\delta/n = 1 - \\delta$. The union bound needs nothing about how the events depend on each other, so neither does this. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Let B be the event that all the Aᵢ happen. Then Bᶜ is the event that some Aᵢ fails, the union of the Aᵢᶜ, by De Morgan.",
              "P(B) = 1 − P(Bᶜ), and by the union bound P(Bᶜ) ≤ P(A₁ᶜ) + ⋯ + P(Aₙᶜ).",
              "So P(B) ≥ 1 − Σ P(Aᵢᶜ).",
              "With P(Aᵢᶜ) ≤ δ/n for each check, the sum is at most δ, so all pass with probability at least 1 − δ.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "assumes independence",
            answer: [
              "All the checks pass with probability P(A₁)P(A₂)⋯P(Aₙ).",
              "Each factor is at least 1 − δ/n, so the product is at least (1 − δ/n)ⁿ ≥ 1 − δ by Bernoulli's inequality.",
              "So all pass with probability at least 1 − δ.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "by induction on n",
            answer: [
              "For n = 1 it says P(A₁) ≥ 1 − P(A₁ᶜ), which holds with equality.",
              "Suppose it holds for n − 1 events, and let C = A₁ ∩ ⋯ ∩ Aₙ₋₁. Then P(C ∩ Aₙ) = P(C) + P(Aₙ) − P(C ∪ Aₙ) ≥ P(C) + P(Aₙ) − 1 = P(C) − P(Aₙᶜ).",
              "By the hypothesis P(C) ≥ 1 − Σ_{i<n} P(Aᵢᶜ), so P(A₁ ∩ ⋯ ∩ Aₙ) ≥ 1 − Σ_{i≤n} P(Aᵢᶜ).",
              "With each P(Aᵢᶜ) ≤ δ/n, all pass with probability at least 1 − δ, whatever the dependence.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the union bound used the wrong way",
            answer: [
              "By the union bound, P(A₁ ∩ ⋯ ∩ Aₙ) ≤ P(A₁) + ⋯ + P(Aₙ).",
              "Each P(Aᵢ) = 1 − P(Aᵢᶜ), so the sum is n − Σ P(Aᵢᶜ).",
              "So P(A₁ ∩ ⋯ ∩ Aₙ) ≥ 1 − Σ P(Aᵢᶜ), and all checks pass with probability at least 1 − δ.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "What is the complement of “every Aᵢ happens”?",
          "Bound the probability of a union of complements without knowing how they overlap.",
        ],
      },
    ),
  }),
];
