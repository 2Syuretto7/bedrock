import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const F = "__import__('fractions').Fraction";
const PERMS = "__import__('itertools').permutations";
const AS_FRACTION = "Give it as a fraction.";

/** The questions written for Reversing a condition: Bayes' theorem, each served as written. */
export const questions = [
  // The law of total probability.
  written({
    id: "tp-two-machines",
    concept: "prob.total-probability",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "tp-cases",
    prompt:
      "Two machines each make half of a factory's parts. 4% of the parts from the first are faulty, and 2% of those from the second. A part is picked at random. What is the probability that it is faulty?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.03 },
    wrong: ["0.06", "0.04", "0.008"],
    explanation:
      "The two machines split the parts, so add over them, each weighted by its share: 0.04 × 0.5 + 0.02 × 0.5 = 0.02 + 0.01 = 0.03.",
    hints: ["Weight each machine's fault rate by its share of the parts."],
    check: "round(0.04 * 0.5 + 0.02 * 0.5, 10)",
  }),
  written({
    id: "tp-two-bags",
    concept: "prob.total-probability",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "tp-cases",
    prompt: `A coin is tossed to choose a bag: heads, the bag with 3 red and 2 blue balls; tails, the bag with 1 red and 3 blue. A ball is taken at random from the chosen bag. What is the probability that it is red? ${AS_FRACTION}`,
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{17}{40}", form: "number" },
    wrong: ["\\frac{4}{9}", "\\frac{17}{20}", "\\frac{3}{5}"],
    explanation:
      "Add over the two bags: 3/5 × 1/2 + 1/4 × 1/2 = 3/10 + 1/8 = 12/40 + 5/40 = 17/40. Pouring the balls together, 4 red of 9, ignores that each bag is chosen half the time whatever its size.",
    hints: ["What is the chance of red from each bag?", "Each bag is chosen with chance 1/2."],
    check: `${F}(1, 2) * ${F}(3, 5) + ${F}(1, 2) * ${F}(1, 4)`,
  }),
  written({
    id: "tp-late-bus",
    concept: "prob.total-probability",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "tp-cases",
    prompt:
      "It rains on a given day with probability 0.3. On a rainy day a bus is late with probability 0.5, and on a dry day with probability 0.1. What is the probability that the bus is late on a given day?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.22 },
    wrong: ["0.6", "0.15", "0.3"],
    explanation: "Rain and no rain split the days: 0.5 × 0.3 + 0.1 × 0.7 = 0.15 + 0.07 = 0.22.",
    hints: ["What is the chance of a dry day?"],
    check: "round(0.5 * 0.3 + 0.1 * 0.7, 10)",
  }),
  written({
    id: "tp-second-ace",
    concept: "prob.total-probability",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "tp-cases",
    prompt: `Two cards are dealt from a pack of 52, the first not put back. What is the probability that the second card is an ace? ${AS_FRACTION}`,
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{13}", form: "number" },
    wrong: ["\\frac{3}{51}", "\\frac{4}{51}", "\\frac{1}{221}"],
    explanation:
      "Split on the first card. It is an ace with chance 4/52, leaving 3 aces in 51; or not, with chance 48/52, leaving 4 aces in 51. So 3/51 × 4/52 + 4/51 × 48/52 = (12 + 192)/2652 = 204/2652 = 1/13, the same as for the first card.",
    hints: ["Split on whether the first card is an ace."],
    check: `${F}(len([p for p in ${PERMS}(range(52), 2) if p[1] < 4]), 52 * 51)`,
  }),
  written({
    id: "tp-three-suppliers",
    concept: "prob.total-probability",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "tp-cases",
    prompt:
      "A shop buys 50% of its eggs from farm A, 30% from farm B and 20% from farm C. 1% of A's eggs are cracked, 2% of B's and 3% of C's. What is the probability that an egg picked at random is cracked?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.017 },
    wrong: ["0.06", "0.02", "0.006"],
    explanation:
      "The three farms split the eggs: 0.01 × 0.5 + 0.02 × 0.3 + 0.03 × 0.2 = 0.005 + 0.006 + 0.006 = 0.017.",
    hints: ["Weight each farm's rate by its share of the eggs, then add."],
    check: "round(0.01 * 0.5 + 0.02 * 0.3 + 0.03 * 0.2, 10)",
  }),
  written({
    id: "tp-second-red",
    concept: "prob.total-probability",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "tp-cases",
    prompt: `A bag holds 3 red and 5 blue balls. Two are taken out, one after the other, without the first being put back. What is the probability that the second is red? ${AS_FRACTION}`,
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{3}{8}", form: "number" },
    explanation:
      "Split on the first ball: red with 3/8, leaving 2 red in 7; blue with 5/8, leaving 3 red in 7. So 2/7 × 3/8 + 3/7 × 5/8 = 6/56 + 15/56 = 21/56 = 3/8, the same as for the first ball.",
    hints: ["Split on the colour of the first ball.", "How many red balls are left in each case?"],
    check: `${F}(len([p for p in ${PERMS}(range(8), 2) if p[1] < 3]), 8 * 7)`,
  }),
  written({
    id: "tp-find-prior",
    concept: "prob.total-probability",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "tp-cases",
    prompt: "$P(A \\mid B) = 0.6$, $P(A \\mid \\text{not } B) = 0.2$ and $P(A) = 0.3$. What is $P(B)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    explanation:
      "By the law of total probability, 0.3 = 0.6b + 0.2(1 − b), where b = P(B). So 0.3 = 0.2 + 0.4b, and b = 0.1 ÷ 0.4 = 0.25.",
    hints: ["Call P(B) = b, so P(not B) = 1 − b.", "Write P(A) by adding over B and not B, and solve for b."],
    check: "round((0.3 - 0.2) / (0.6 - 0.2), 10)",
  }),
  written({
    id: "tp-exam",
    concept: "prob.total-probability",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "tp-cases",
    prompt:
      "Each question on a 20-question test is easy with probability 0.7 and hard otherwise. A student answers an easy question right with probability 0.9 and a hard one with probability 0.4. What is the expected number of questions the student answers right?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    explanation:
      "One question is answered right with probability 0.9 × 0.7 + 0.4 × 0.3 = 0.63 + 0.12 = 0.75, by adding over easy and hard. Expected values add over the 20 questions: 20 × 0.75 = 15.",
    hints: ["First find the chance that one question is answered right.", "Then how many of 20 are expected right?"],
    check: "round(20 * (0.9 * 0.7 + 0.4 * 0.3), 10)",
  }),
  written({
    id: "tp-same-chance-proof",
    concept: "prob.total-probability",
    mode: "reasoning",
    difficulty: 1,
    slot: "by-prove",
    ...proof(
      "Let $A$ and $B$ be events with $0 < P(B) < 1$. Prove that if $P(A \\mid B) = P(A \\mid \\text{not } B)$, then $A$ and $B$ are independent.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Aims to show P(A) = P(A | B), or P(A and B) = P(A)P(B), by writing P(A) with the law of total probability over B and not B.",
            concepts: ["prob.total-probability"],
          },
          {
            criterion: "justified",
            guide:
              "Writes P(A) = P(A | B)P(B) + P(A | not B)P(not B), replaces P(A | not B) by P(A | B), and uses P(B) + P(not B) = 1 to reach P(A) = P(A | B).",
            concepts: ["prob.equally-likely", "prob.conditional"],
          },
          {
            criterion: "conclusion",
            guide:
              "Turns P(A | B) = P(A) into P(A and B) = P(A)P(B) by the multiplication rule, the definition of independence.",
            concepts: ["prob.independence"],
          },
        ],
        solution: [
          "B and not B split the outcomes, and both have positive chance, so by the law of total probability $P(A) = P(A \\mid B)P(B) + P(A \\mid \\text{not } B)P(\\text{not } B)$.",
          "As $P(A \\mid \\text{not } B) = P(A \\mid B)$, this is $P(A \\mid B)\\,(P(B) + P(\\text{not } B)) = P(A \\mid B)$, since $P(B) + P(\\text{not } B) = 1$.",
          "By the multiplication rule, $P(A \\text{ and } B) = P(A \\mid B)\\,P(B) = P(A)\\,P(B)$.",
          "So $A$ and $B$ are independent.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "By the law of total probability over B and not B, P(A) = P(A | B)P(B) + P(A | not B)P(not B).",
              "P(A | not B) = P(A | B), so P(A) = P(A | B)(P(B) + P(not B)) = P(A | B), as P(B) + P(not B) = 1.",
              "Then P(A and B) = P(A | B)P(B) = P(A)P(B), so A and B are independent.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "right, stopping at P(A) = P(A | B)",
            answer: [
              "P(A) = P(A | B)P(B) + P(A | not B)P(not B) = P(A | B)(P(B) + P(not B)) = P(A | B).",
              "Knowing B leaves the chance of A as it was, so they are independent.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 1 },
            failsAt: null,
          },
          {
            label: "assumes independence to begin with",
            answer: [
              "A and B are independent, so P(A | B) = P(A) and P(A | not B) = P(A).",
              "So the two are equal, as given, which proves it.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "circular-step",
          },
          {
            label: "adds the two conditionals unweighted",
            answer: [
              "P(A) = P(A | B) + P(A | not B) = 2P(A | B).",
              "So P(A | B) = P(A)/2, and A and B are independent.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: ["Write P(A) by adding over the two cases B and not B.", "What do P(B) and P(not B) add up to?"],
      },
    ),
  }),

  // Bayes' theorem.
  written({
    id: "by-formula",
    concept: "prob.bayes",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "by-reverse",
    prompt: "$P(A \\mid B) = 0.8$, $P(B) = 0.25$ and $P(A) = 0.5$. What is $P(B \\mid A)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.4 },
    wrong: ["0.8", "0.1", "0.2"],
    explanation: "By Bayes' theorem, P(B | A) = P(A | B) × P(B) ÷ P(A) = 0.8 × 0.25 ÷ 0.5 = 0.2 ÷ 0.5 = 0.4.",
    hints: ["Multiply the likelihood by the prior, then divide by the chance of the evidence."],
    check: "round(0.8 * 0.25 / 0.5, 10)",
  }),
  written({
    id: "by-faulty-machine",
    concept: "prob.bayes",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "by-reverse",
    prompt: `Machine X makes 75% of a factory's bolts and machine Y the rest. 1% of X's bolts are faulty, and 3% of Y's. A bolt picked at random is faulty. What is the probability that it came from Y? ${AS_FRACTION}`,
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{2}", form: "number" },
    wrong: ["\\frac{3}{4}", "\\frac{1}{4}", "\\frac{3}{100}"],
    explanation:
      "P(Y and faulty) = 0.03 × 0.25 = 0.0075, and P(X and faulty) = 0.01 × 0.75 = 0.0075, so P(faulty) = 0.015 and P(Y given faulty) = 0.0075 ÷ 0.015 = 1/2. Y's higher fault rate makes up exactly for its smaller share.",
    hints: ["Work out the chance of a faulty bolt from each machine.", "Y's share of the faulty bolts is the answer."],
    check: `${F}(3, 100) * ${F}(1, 4) / (${F}(3, 100) * ${F}(1, 4) + ${F}(1, 100) * ${F}(3, 4))`,
  }),
  written({
    id: "by-two-coins",
    concept: "prob.bayes",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "by-reverse",
    prompt: `Of two coins, one is fair and the other has a head on both sides. One is picked at random and tossed, and lands heads. What is the probability that it is the two-headed coin? ${AS_FRACTION}`,
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{2}{3}", form: "number" },
    wrong: ["\\frac{1}{2}", "1", "\\frac{3}{4}"],
    explanation:
      "P(heads) = 1 × 1/2 + 1/2 × 1/2 = 3/4, and P(two-headed and heads) = 1/2. So P(two-headed given heads) = (1/2) ÷ (3/4) = 2/3.",
    hints: ["How likely is heads with each coin?"],
    check: `${F}(1, 2) / (${F}(1, 2) + ${F}(1, 2) * ${F}(1, 2))`,
  }),
  written({
    id: "by-two-bags",
    concept: "prob.bayes",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "by-reverse",
    prompt: `One bag holds 3 red balls and 1 blue, and another holds 1 red and 3 blue. A bag is picked at random and a ball taken from it is red. What is the probability that it came from the first bag? ${AS_FRACTION}`,
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{3}{4}", form: "number" },
    wrong: ["\\frac{1}{2}", "\\frac{3}{8}", "\\frac{1}{4}"],
    explanation:
      "P(red) = 3/4 × 1/2 + 1/4 × 1/2 = 1/2, and P(first bag and red) = 3/8. So P(first bag given red) = (3/8) ÷ (1/2) = 3/4.",
    hints: ["What share of the ways to draw a red ball go through the first bag?"],
    check: `${F}(3, 8) / (${F}(3, 8) + ${F}(1, 8))`,
  }),
  written({
    id: "by-no-news",
    concept: "prob.bayes",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "by-reverse",
    prompt: "$P(B) = 0.3$, and $P(A \\mid B) = P(A \\mid \\text{not } B) = 0.5$. What is $P(B \\mid A)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.3 },
    wrong: ["0.5", "0.15", "0.6"],
    explanation:
      "P(A) = 0.5 × 0.3 + 0.5 × 0.7 = 0.5, so P(B given A) = 0.5 × 0.3 ÷ 0.5 = 0.3. Evidence that is as likely whether or not B happened changes nothing: the posterior is the prior.",
    hints: ["Find P(A) first, adding over B and not B."],
    check: "round(0.5 * 0.3 / (0.5 * 0.3 + 0.5 * 0.7), 10)",
  }),
  written({
    id: "by-screening",
    concept: "prob.bayes",
    mode: "reasoning",
    difficulty: 1.5,
    seconds: 120,
    slot: "by-base",
    prompt: `1 person in 100 has a condition. A test for it is positive for 90% of those who have it, and for 5% of those who do not. A person picked at random tests positive. What is the probability that they have the condition? ${AS_FRACTION}`,
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{2}{13}", form: "number" },
    explanation:
      "P(has it and positive) = 0.01 × 0.9 = 0.009, and P(does not and positive) = 0.99 × 0.05 = 0.0495, so P(positive) = 0.0585. Given positive, 0.009 ÷ 0.0585 = 90/585 = 2/13, a little over 15 per cent.",
    hints: [
      "Work out the chance of a positive test along each branch: has it, and does not.",
      "Then divide the branch you want by the total chance of a positive test.",
    ],
    check: `${F}(9, 1000) / (${F}(9, 1000) + ${F}(99, 100) * ${F}(5, 100))`,
  }),
  written({
    id: "by-two-positives",
    concept: "prob.bayes",
    mode: "reasoning",
    difficulty: 1.5,
    seconds: 150,
    slot: "by-base",
    prompt:
      "1 person in 100 has a condition. A test is positive for 90% of those who have it and 10% of those who do not, and a second test of the same kind, taken afterwards, has the same chances whatever the first one said. A person picked at random tests positive twice. What is the probability that they have the condition?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.45 },
    explanation:
      "Two positives have chance 0.9² = 0.81 with the condition and 0.1² = 0.01 without. So P(both positive) = 0.01 × 0.81 + 0.99 × 0.01 = 0.0081 + 0.0099 = 0.018, and P(condition given both) = 0.0081 ÷ 0.018 = 0.45. One positive alone gives 0.009 ÷ 0.108 ≈ 0.083.",
    hints: [
      "What is the chance of two positives for someone with the condition, and for someone without?",
      "Then use Bayes' theorem with two positives as the evidence.",
    ],
    check: "round(0.01 * 0.81 / (0.01 * 0.81 + 0.99 * 0.01), 10)",
  }),
  written({
    id: "by-witness",
    concept: "prob.bayes",
    mode: "reasoning",
    difficulty: 1.5,
    seconds: 150,
    slot: "by-base",
    prompt: `85% of a town's autorickshaws are green and 15% yellow. One was in an accident at night, and a witness says it was yellow. Tested at night, the witness names each colour rightly 80% of the time. What is the probability that the autorickshaw was yellow? ${AS_FRACTION}`,
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{12}{29}", form: "number" },
    explanation:
      "The witness says yellow for a yellow one with chance 0.8 × 0.15 = 0.12, and for a green one with chance 0.2 × 0.85 = 0.17. So P(yellow given says yellow) = 0.12 ÷ (0.12 + 0.17) = 12/29, less than a half, because green ones are so many more.",
    hints: [
      "In how many ways can the witness say yellow?",
      "Weight the witness's accuracy by how common each colour is.",
    ],
    check: `${F}(8, 10) * ${F}(15, 100) / (${F}(8, 10) * ${F}(15, 100) + ${F}(2, 10) * ${F}(85, 100))`,
  }),
  written({
    id: "by-three-heads",
    concept: "prob.bayes",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "by-base",
    prompt: `Of two coins, one is fair and the other has a head on both sides. One is picked at random and tossed 3 times, and lands heads every time. What is the probability that it is the two-headed coin? ${AS_FRACTION}`,
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{8}{9}", form: "number" },
    explanation:
      "Three heads have chance 1 with the two-headed coin and (1/2)³ = 1/8 with the fair one. So P(three heads) = 1 × 1/2 + 1/8 × 1/2 = 9/16, and P(two-headed given three heads) = (1/2) ÷ (9/16) = 8/9.",
    hints: ["How likely are three heads in a row with each coin?", "Then weigh the two by Bayes' theorem."],
    check: `${F}(1, 2) / (${F}(1, 2) + ${F}(1, 2) * ${F}(1, 8))`,
  }),
  written({
    id: "by-support-proof",
    concept: "prob.bayes",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "by-prove",
    ...proof(
      "Let $A$ and $B$ be events with $P(A) > 0$ and $P(B) > 0$. Prove that $P(B \\mid A) > P(B)$ exactly when $P(A \\mid B) > P(A)$: evidence that makes a cause likelier is evidence the cause makes likelier.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Relates the two comparisons through Bayes' theorem, for example by showing P(B | A)/P(B) = P(A | B)/P(A), both being P(A and B)/(P(A)P(B)).",
            concepts: ["prob.bayes"],
          },
          {
            criterion: "justified",
            guide:
              "Derives the equal ratios from Bayes' theorem or the multiplication rule both ways, dividing only by P(A) and P(B), which are positive.",
            concepts: ["prob.conditional", "alg.inequalities"],
          },
          {
            criterion: "cases",
            guide:
              "Shows both directions: each comparison implies the other, as a ratio of positive numbers is more than 1 exactly when the other, equal to it, is.",
          },
          {
            criterion: "conclusion",
            guide: "States that P(B | A) > P(B) if and only if P(A | B) > P(A).",
          },
        ],
        solution: [
          "By Bayes' theorem, $P(B \\mid A) = \\dfrac{P(A \\mid B)\\,P(B)}{P(A)}$, and dividing by $P(B) > 0$ gives $\\dfrac{P(B \\mid A)}{P(B)} = \\dfrac{P(A \\mid B)}{P(A)}$.",
          "$P(B \\mid A) > P(B)$ exactly when the left side is more than 1, as $P(B) > 0$.",
          "$P(A \\mid B) > P(A)$ exactly when the right side is more than 1, as $P(A) > 0$.",
          "The two sides are equal, so each is more than 1 exactly when the other is: $P(B \\mid A) > P(B)$ if and only if $P(A \\mid B) > P(A)$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "By Bayes, P(B | A) = P(A | B)P(B)/P(A), so P(B | A)/P(B) = P(A | B)/P(A), dividing by P(B) > 0.",
              "As P(B) > 0, P(B | A) > P(B) exactly when the left ratio is above 1.",
              "As P(A) > 0, P(A | B) > P(A) exactly when the right ratio is above 1.",
              "The ratios are equal, so one is above 1 if and only if the other is, which is the claim.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one direction, then the other by symmetry",
            answer: [
              "Suppose P(A | B) > P(A). Bayes gives P(B | A) = P(A | B)P(B)/P(A) > P(A)P(B)/P(A) = P(B).",
              "The same argument with A and B swapped gives the other direction.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one direction only",
            answer: [
              "If P(A | B) > P(A), then P(B | A) = P(A | B)P(B)/P(A) > P(B).",
              "So the two always go together.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, cases: 0, conclusion: 1 },
            failsAt: 2,
            failure: "missing-case",
          },
          {
            label: "treats the two conditionals as equal",
            answer: [
              "P(B | A) and P(A | B) are the same, as both are about A and B together.",
              "So P(B | A) > P(B) means P(A | B) > P(B), and so P(A | B) > P(A).",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, cases: 0, conclusion: 0 },
            failsAt: 1,
            failure: "equivocation",
          },
        ],
        hints: [
          "Write P(B | A) with Bayes' theorem and divide both sides by P(B).",
          "When is a ratio of positive numbers more than 1? Remember both directions.",
        ],
      },
    ),
  }),
];
