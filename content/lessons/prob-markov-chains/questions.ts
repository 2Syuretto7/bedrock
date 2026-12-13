import "server-only";
import { proof } from "@/content/make";
import { durationPy, probpy, probpyr, ruinPy, stationaryPy } from "@/content/probability";
import { written } from "@/engine/learn/items";

/** The questions written for Markov chains and their stationary distributions. */
export const questions = [
  // Chains and their transition matrices.
  written({
    id: "ch-row",
    concept: "prob.markov-chains",
    mode: "fluency",
    difficulty: -1.5,
    seconds: 30,
    slot: "mc-chains",
    prompt:
      "A Markov chain on states 1, 2 and 3 moves from state 1 to state 1 with chance 0.2 and to state 2 with chance 0.5. What is $p_{13}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.3 },
    wrong: ["0.7", "0.5", "0.35"],
    explanation: "Each row of a transition matrix adds to 1, so p₁₃ = 1 − 0.2 − 0.5 = 0.3.",
    hints: ["From state 1 the chain must go somewhere.", "The chances in a row add to 1."],
    check: probpy('1 - F("0.2") - F("0.5")'),
  }),
  written({
    id: "ch-path",
    concept: "prob.markov-chains",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "mc-chains",
    prompt:
      "A chain on states A and B has $p_{AA} = 0.7$, $p_{AB} = 0.3$, $p_{BA} = 0.5$ and $p_{BB} = 0.5$. Starting from A, what is the chance that the next three states are B, B, A in that order?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.075 },
    wrong: ["0.15", "0.045", "0.25"],
    explanation: "A path's chance is the product of its steps: p_AB × p_BB × p_BA = 0.3 × 0.5 × 0.5 = 0.075.",
    hints: ["Multiply the chance of each step along the path.", "The steps are A to B, B to B and B to A."],
    check: probpy('(lambda P: P[0][1] * P[1][1] * P[1][0])(M([["7/10", "3/10"], ["1/2", "1/2"]]))'),
  }),
  written({
    id: "ch-two-step",
    concept: "prob.markov-chains",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "mc-chains",
    prompt:
      "A chain has $P = \\begin{pmatrix} 0.9 & 0.1 \\\\ 0.3 & 0.7 \\end{pmatrix}$. What is $P(X_2 = 2 \\mid X_0 = 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.16 },
    wrong: ["0.01", "0.1", "0.07"],
    explanation:
      "Add over the state at step 1: 0.9 × 0.1 + 0.1 × 0.7 = 0.09 + 0.07 = 0.16, the entry in row 1 and column 2 of P².",
    hints: ["Split on where the chain is after one step.", "It is an entry of P²."],
    check: probpy('(lambda P: mul(P, P)[0][1])(M([["9/10", "1/10"], ["3/10", "7/10"]]))'),
  }),
  written({
    id: "ch-law",
    concept: "prob.markov-chains",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "mc-chains",
    prompt:
      "A chain with $P = \\begin{pmatrix} 0.6 & 0.4 \\\\ 0.2 & 0.8 \\end{pmatrix}$ starts in each of its two states with chance 0.5. What is $P(X_1 = 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.4 },
    wrong: ["0.5", "0.6", "0.3"],
    explanation: "π₁ = π₀P, whose first entry is 0.5 × 0.6 + 0.5 × 0.2 = 0.4.",
    hints: ["The law after one step is π₀P.", "Its first entry uses the first column of P."],
    check: probpy(
      '(lambda P, d: sum(d[i] * P[i][0] for i in range(2)))(M([["3/5", "2/5"], ["1/5", "4/5"]]), [F(1, 2), F(1, 2)])',
    ),
  }),
  written({
    id: "ch-ruin-fair",
    concept: "prob.markov-chains",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mc-chains",
    prompt:
      "A player with 3 counters plays a fair game, winning or losing one counter each round, until they have 0 or 5. What is the chance they reach 5?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.6 },
    wrong: ["0.5", "0.4", "0.3"],
    explanation: "In a fair game each h_i is the average of its neighbours, so h_i = i/5, and h₃ = 3/5 = 0.6.",
    hints: ["h₀ = 0 and h₅ = 1, and each h_i between is the average of its neighbours.", "So the h_i lie on a line."],
    check: probpy(`${ruinPy("1/2", 5)}[2]`),
  }),
  written({
    id: "ch-hh",
    concept: "prob.markov-chains",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 150,
    slot: "mc-chains",
    prompt: "A fair coin is tossed until two heads come up in a row. What is the expected number of tosses?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation:
      "Let k₀ be the expected tosses still needed with no head just thrown, and k₁ with one. Then k₀ = 1 + ½k₁ + ½k₀ and k₁ = 1 + ½ × 0 + ½k₀. The first gives k₀ = 2 + k₁, the second k₁ = 1 + ½k₀, so k₀ = 6.",
    hints: ["Use states for how many heads in a row you have just seen.", "Write k_i = 1 + Σ p_ij k_j for each."],
    check: probpy("solve([[F(1, 2), -F(1, 2)], [-F(1, 2), 1]], [F(1), F(1)])[0]"),
  }),
  written({
    id: "ch-ruin-biased",
    concept: "prob.markov-chains",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 150,
    slot: "mc-chains",
    prompt:
      "A player with 1 counter wins a round with chance $\\tfrac23$, gaining a counter, and otherwise loses one, and stops at 0 or 3. What is the chance they reach 3, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.571, tolerance: 0.0005 },
    explanation:
      "First-step analysis gives h₁ = ⅔h₂ and h₂ = ⅔ + ⅓h₁. Substituting, h₁ = 4/9 + (2/9)h₁, so h₁ = 4/7 ≈ 0.571.",
    hints: ["Write h₁ and h₂ by conditioning on the first round.", "h₀ = 0 and h₃ = 1."],
    check: probpyr(`${ruinPy("2/3", 3)}[0]`, 3),
  }),
  written({
    id: "ch-duration",
    concept: "prob.markov-chains",
    mode: "reasoning",
    difficulty: 1,
    seconds: 180,
    slot: "mc-chains",
    prompt:
      "A player with 2 counters plays a fair game, winning or losing one counter each round, until they have 0 or 6. What is the expected number of rounds?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    explanation:
      "k_i = 1 + ½(k_{i−1} + k_{i+1}) with k₀ = k₆ = 0. The differences k_{i+1} − k_i fall by 2 each step, so k_i = i(6 − i): k₁ = 5, k₂ = 8, k₃ = 9. From 2 that is 8 rounds.",
    hints: [
      "Write k_i = 1 + ½(k_{i−1} + k_{i+1}) for i from 1 to 5.",
      "Look at the differences k_{i+1} − k_i, or use the symmetry k_i = k_{6−i}.",
    ],
    check: probpy(`${durationPy(6)}[1]`),
  }),
  written({
    id: "ch-three-step",
    concept: "prob.markov-chains",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 150,
    slot: "mc-chains",
    prompt:
      "A chain has $P = \\begin{pmatrix} 0.5 & 0.5 & 0 \\\\ 0 & 0.5 & 0.5 \\\\ 0.5 & 0 & 0.5 \\end{pmatrix}$. What is $P(X_3 = 3 \\mid X_0 = 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.375 },
    explanation:
      "Step the law forward from (1, 0, 0): after one step (0.5, 0.5, 0), after two (0.25, 0.5, 0.25), after three (0.25, 0.375, 0.375). The chance of state 3 is 0.375.",
    hints: ["Move the row vector (1, 0, 0) forward one step at a time.", "Each step multiplies by P on the right."],
    check: probpy('(lambda P: mul(mul(P, P), P)[0][2])(M([["1/2", "1/2", 0], [0, "1/2", "1/2"], ["1/2", 0, "1/2"]]))'),
  }),
  written({
    id: "ch-not-markov",
    concept: "prob.markov-chains",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "mc-chains",
    prompt:
      "Two red and two blue balls are drawn one at a time from a bag, without replacement, and $X_n$ is the colour of the $n$th. What is $P(X_3 = \\text{red} \\mid X_2 = \\text{red})$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.333, tolerance: 0.0005 },
    explanation:
      "By symmetry the 2nd and 3rd draws are like the 1st and 2nd: P(both red) = 2/4 × 1/3 = 1/6 and P(X₂ red) = 1/2, so the answer is 1/3. But given X₁ red as well, X₃ cannot be red: the chance depends on more than the present, so the colours are not a Markov chain.",
    hints: ["Any two draws behave like the first two.", "Divide P(X₂ and X₃ red) by P(X₂ red)."],
    check: probpyr(
      '(lambda w: prob(lambda a, b, c, d: b == "R" and c == "R", w) / prob(lambda a, b, c, d: b == "R", w))(list(itertools.permutations("RRBB")))',
      3,
    ),
  }),
  written({
    id: "ch-code",
    concept: "prob.markov-chains",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "mc-chains",
    prompt:
      "Define `law_after(pi0, P, n)`, the law of $X_n$ as a list for a chain with transition matrix `P` (a list of rows) and starting law `pi0`, and `steps_to(P, target)`, the list of expected numbers of steps to reach state `target` from each state, found by repeating first-step analysis until it settles.",
    question: {
      kind: "code",
      fileName: "chains.py",
      starterCode: `def law_after(pi0, P, n):
    return pi0


def steps_to(P, target):
    return [0] * len(P)
`,
      tests: `def test_law_after_one_step():
    law = law_after([0.5, 0.5], [[0.9, 0.1], [0.5, 0.5]], 1)
    expect_close(law[0], 0.7, 1e-12)
    expect_close(law[1], 0.3, 1e-12)


def test_law_after_no_steps():
    expect_equal(law_after([0.2, 0.8], [[0.9, 0.1], [0.5, 0.5]], 0), [0.2, 0.8])


def test_a_cycle():
    law = law_after([1, 0, 0], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], 4)
    expect_close(law[1], 1, 1e-12)


def test_steps_to():
    k = steps_to([[0.7, 0.3], [0, 1]], 1)
    expect_close(k[0], 1 / 0.3, 1e-6)
    expect_close(k[1], 0, 1e-12)
    k = steps_to([[0.5, 0.5, 0], [0.25, 0.25, 0.5], [0, 0, 1]], 2)
    expect_close(k[0], 5, 1e-6)
    expect_close(k[1], 3, 1e-6)
`,
    },
    solution: `def law_after(pi0, P, n):
    law = list(pi0)
    for _ in range(n):
        law = [sum(law[i] * P[i][j] for i in range(len(P))) for j in range(len(P))]
    return law


def steps_to(P, target):
    k = [0.0] * len(P)
    for _ in range(10000):
        k = [0.0 if i == target else 1 + sum(P[i][j] * k[j] for j in range(len(P))) for i in range(len(P))]
    return k
`,
    hints: [
      "Each step replaces the law by the sums Σᵢ law[i] P[i][j].",
      "Start every k at 0 and keep applying k_i = 1 + Σⱼ p_ij k_j away from the target.",
    ],
  }),

  // Stationary distributions.
  written({
    id: "st-two",
    concept: "prob.stationary",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "mc-stationary",
    prompt:
      "A chain has $P = \\begin{pmatrix} 0.7 & 0.3 \\\\ 0.1 & 0.9 \\end{pmatrix}$. What is $\\pi_1$ in its stationary distribution?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    wrong: ["0.75", "0.3", "0.1"],
    explanation: "The flows balance: 0.3π₁ = 0.1π₂, so π₂ = 3π₁, and π₁ + π₂ = 1 gives π₁ = 0.25.",
    hints: ["The flow out of state 1 equals the flow back.", "Then use π₁ + π₂ = 1."],
    check: probpy(`${stationaryPy('[["7/10", "3/10"], ["1/10", "9/10"]]')}[0]`),
  }),
  written({
    id: "st-return-two",
    concept: "prob.stationary",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "mc-stationary",
    prompt:
      "A chain has $P = \\begin{pmatrix} 0.5 & 0.5 \\\\ 0.25 & 0.75 \\end{pmatrix}$. Started in state 1, how many steps does it take on average to return to state 1?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["0.3333", "4", "1.5"],
    explanation: "π₁ = 0.25/(0.5 + 0.25) = 1/3, and the mean return time is 1/π₁ = 3.",
    hints: ["Find the stationary distribution first.", "The mean return time to i is 1/π_i."],
    check: probpy('(lambda P: 1 + P[0][1] * solve([[1 - P[1][1]]], [F(1)])[0])(M([["1/2", "1/2"], ["1/4", "3/4"]]))'),
  }),
  written({
    id: "st-share",
    concept: "prob.stationary",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "mc-stationary",
    prompt:
      "An irreducible chain has stationary distribution $(0.5, 0.3, 0.2)$. In the long run, about how many of every 1000 steps does it spend in the third state?",
    question: { kind: "number" },
    key: { kind: "number", value: 200 },
    wrong: ["333", "300", "500"],
    explanation: "The long-run share of time in a state is its stationary chance: 0.2 × 1000 = 200.",
    hints: ["What does π_j measure over a long run?", "Multiply the share by 1000."],
    check: probpy('1000 * F("0.2")'),
  }),
  written({
    id: "st-period",
    concept: "prob.stationary",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "mc-stationary",
    prompt:
      "A chain on three states always moves from 1 to 2, from 2 to 3 and from 3 to 1. What is the period of state 1?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["1", "2", "6"],
    explanation:
      "The chain can return to 1 only after 3, 6, 9, … steps, and the greatest common divisor of those is 3.",
    hints: ["When can the chain be back at state 1?", "Take the greatest common divisor of those times."],
    check: probpy(
      '(lambda P: math.gcd(*[n for n in range(1, 13) if __import__("functools").reduce(mul, [P] * n)[0][0] > 0]))(M([[0, 1, 0], [0, 0, 1], [1, 0, 0]]))',
    ),
  }),
  written({
    id: "st-eigen",
    concept: "prob.stationary",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "mc-stationary",
    prompt:
      "A two-state chain has $P = \\begin{pmatrix} 0.7 & 0.3 \\\\ 0.2 & 0.8 \\end{pmatrix}$. By what factor does $|P(X_n = 1) - \\pi_1|$ shrink at each step?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    wrong: ["0.7", "0.8", "0.06"],
    explanation:
      "With a = 0.3 and b = 0.2, the second eigenvalue is 1 − a − b = 0.5, and the gap is multiplied by it each step.",
    hints: ["For two states the factor is 1 − a − b.", "It is the eigenvalue of P other than 1."],
    check: probpy('min(eig2(M([["7/10", "3/10"], ["1/5", "4/5"]])))'),
  }),
  written({
    id: "st-three",
    concept: "prob.stationary",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 180,
    slot: "mc-stationary",
    prompt:
      "A chain has $P = \\begin{pmatrix} 1/2 & 1/4 & 1/4 \\\\ 1/2 & 0 & 1/2 \\\\ 1/4 & 1/4 & 1/2 \\end{pmatrix}$. What is $\\pi_2$ in its stationary distribution?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.2 },
    explanation:
      "The middle column of πP = π gives π₂ = ¼π₁ + ¼π₃. Swapping states 1 and 3 leaves P unchanged, so π₁ = π₃, and π₂ = ½π₁. Then π₁ + ½π₁ + π₁ = 1 gives π₁ = 0.4 and π₂ = 0.2.",
    hints: ["Write the equation for π₂ from the middle column.", "Look for a symmetry between states 1 and 3."],
    check: probpy(`${stationaryPy('[["1/2", "1/4", "1/4"], ["1/2", 0, "1/2"], ["1/4", "1/4", "1/2"]]')}[1]`),
  }),
  written({
    id: "st-solve-two",
    concept: "prob.stationary",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "mc-stationary",
    prompt:
      "A two-state chain moves from state 1 to state 2 with chance 0.3, and its stationary distribution is $(0.4, 0.6)$. With what chance does it move from state 2 to state 1?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.2 },
    explanation: "In a stationary two-state chain the flows balance: 0.4 × 0.3 = 0.6 × p₂₁, so p₂₁ = 0.12/0.6 = 0.2.",
    hints: [
      "The flow from 1 to 2 equals the flow from 2 to 1.",
      "A flow is a stationary chance times a step's chance.",
    ],
    check: probpy('next(F(k, 100) for k in range(101) if F("0.4") * F("0.3") == F("0.6") * F(k, 100))'),
  }),
  written({
    id: "st-return-three",
    concept: "prob.stationary",
    mode: "reasoning",
    difficulty: 1,
    seconds: 180,
    slot: "mc-stationary",
    prompt:
      "For the chain with $P = \\begin{pmatrix} 1/2 & 1/4 & 1/4 \\\\ 1/2 & 0 & 1/2 \\\\ 1/4 & 1/4 & 1/2 \\end{pmatrix}$, started in state 2, what is the expected number of steps until it is next in state 2?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "The chain is irreducible with π = (0.4, 0.2, 0.4), so the mean return time to state 2 is 1/π₂ = 5. First-step analysis agrees: from 1 or 3 the chain needs 4 steps on average to reach 2, and from 2 it first moves to one of them, so 1 + 4 = 5.",
    hints: ["Find π₂, or the expected times to reach 2 from 1 and from 3.", "The mean return time to i is 1/π_i."],
    check: probpy(
      '(lambda P: (lambda K: 1 + P[1][0] * K[0] + P[1][2] * K[1])(solve([[1 - P[0][0], -P[0][2]], [-P[2][0], 1 - P[2][2]]], [F(1), F(1)])))(M([["1/2", "1/4", "1/4"], ["1/2", 0, "1/2"], ["1/4", "1/4", "1/2"]]))',
    ),
  }),
  written({
    id: "st-long-run",
    concept: "prob.stationary",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "mc-stationary",
    prompt:
      "A machine that is working one day breaks down by the next with chance 0.05, and one that is broken is repaired by the next day with chance 0.5. In the long run, what share of days is it working, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.909, tolerance: 0.0005 },
    explanation:
      "With a = 0.05 and b = 0.5, π_working = b/(a + b) = 0.5/0.55 = 10/11 ≈ 0.909. By the convergence theorem this is the long-run share of working days.",
    hints: ["Model it as a two-state chain.", "The share of time is the stationary chance."],
    check: probpyr(`${stationaryPy('[["19/20", "1/20"], ["1/2", "1/2"]]')}[0]`, 3),
  }),
  written({
    id: "st-periodic",
    concept: "prob.stationary",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "mc-stationary",
    prompt:
      "A chain on two states always switches state, and starts in state 1. What is the average of $P(X_n = 1)$ over $n = 1, 2, \\dots, 100$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    explanation:
      "P(X_n = 1) is 0 for odd n and 1 for even n, so it never settles; but the average over 100 steps is 50/100 = 0.5, the stationary chance π₁, as the long-run share of time must be.",
    hints: ["Work out P(X_n = 1) for odd and even n.", "Average fifty of each."],
    check: probpy(
      '(lambda P: sum(__import__("functools").reduce(mul, [P] * n)[0][0] for n in range(1, 101)) / 100)(M([[0, 1], [1, 0]]))',
    ),
  }),
  written({
    id: "st-code",
    concept: "prob.stationary",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "mc-stationary",
    prompt:
      "Define `stationary(P)`, the stationary distribution of an irreducible, aperiodic chain with transition matrix `P` (a list of rows), as a list, and `mean_return(P, i)`, the expected number of steps to return to state `i` starting there.",
    question: {
      kind: "code",
      fileName: "stationary.py",
      starterCode: `def stationary(P):
    return [1 / len(P)] * len(P)


def mean_return(P, i):
    return 1
`,
      tests: `def test_weather():
    pi = stationary([[0.8, 0.2], [0.4, 0.6]])
    expect_close(pi[0], 2 / 3, 1e-9)
    expect_close(pi[1], 1 / 3, 1e-9)


def test_three_moods():
    pi = stationary([[0.6, 0.3, 0.1], [0.2, 0.6, 0.2], [0.1, 0.4, 0.5]])
    expect_close(pi[0], 12 / 41, 1e-9)
    expect_close(pi[1], 19 / 41, 1e-9)
    expect_close(pi[2], 10 / 41, 1e-9)


def test_a_lazy_walk_is_uniform():
    P = [[0.75, 0.25, 0, 0], [0.25, 0.5, 0.25, 0], [0, 0.25, 0.5, 0.25], [0, 0, 0.25, 0.75]]
    for p in stationary(P):
        expect_close(p, 0.25, 1e-9)


def test_mean_return():
    expect_close(mean_return([[0.8, 0.2], [0.4, 0.6]], 1), 3, 1e-9)
`,
    },
    solution: `def stationary(P):
    n = len(P)
    law = [1 / n] * n
    for _ in range(10000):
        law = [sum(law[i] * P[i][j] for i in range(n)) for j in range(n)]
    return law


def mean_return(P, i):
    return 1 / stationary(P)[i]
`,
    hints: [
      "For an aperiodic chain, stepping any law forward many times reaches π.",
      "The mean return time to i is 1/π_i.",
    ],
  }),
  written({
    id: "ch-two-state-prove",
    concept: "prob.stationary",
    mode: "reasoning",
    difficulty: 1,
    slot: "mc-prove",
    ...proof(
      "A chain on states 1 and 2 has $P = \\begin{pmatrix} 1 - a & a \\\\ b & 1 - b \\end{pmatrix}$ with $0 < a + b < 2$, and $\\pi = \\big(\\tfrac{b}{a + b}, \\tfrac{a}{a + b}\\big)$. Prove that $\\pi P = \\pi$, and that $u_n = P(X_n = 1)$ satisfies $u_n - \\pi_1 = (1 - a - b)^n (u_0 - \\pi_1)$ for every $n$, so that $u_n \\to \\pi_1$ whatever the start.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Finds a one-step recurrence for u_n, notes that π₁ satisfies the same recurrence, subtracts to get a geometric sequence, and lets n grow; or writes π₀ − π along the left eigenvector (1, −1) with eigenvalue 1 − a − b.",
            concepts: ["prob.stationary", "prob.markov-chains"],
          },
          {
            criterion: "justified",
            guide:
              "Derives u_{n+1} = (1 − a)u_n + b(1 − u_n) by conditioning on X_n, proves the formula for every n by induction or by repeating the step, and uses 0 < a + b < 2 to get |1 − a − b| < 1, so the power tends to 0.",
            concepts: ["prob.markov-chains", "prob.total-probability"],
          },
          {
            criterion: "definitions",
            guide:
              "Checks πP = π entry by entry: (b(1 − a) + ab)/(a + b) = b/(a + b) and (ab + a(1 − b))/(a + b) = a/(a + b), and uses that P(X_n = 2) = 1 − u_n.",
            concepts: ["prob.stationary"],
          },
          {
            criterion: "conclusion",
            guide: "States the formula for every n and concludes u_n → π₁ from any u₀.",
            concepts: ["prob.stationary"],
          },
        ],
        solution: [
          "First entry of $\\pi P$: $\\frac{b(1 - a) + ab}{a + b} = \\frac{b}{a + b}$; second: $\\frac{ab + a(1 - b)}{a + b} = \\frac{a}{a + b}$. So $\\pi P = \\pi$.",
          "Conditioning on $X_n$, with $P(X_n = 2) = 1 - u_n$: $u_{n+1} = (1 - a)u_n + b(1 - u_n) = b + (1 - a - b)u_n$.",
          "Since $\\pi P = \\pi$, $\\pi_1 = b + (1 - a - b)\\pi_1$ too. Subtracting, $u_{n+1} - \\pi_1 = (1 - a - b)(u_n - \\pi_1)$.",
          "By induction on $n$, $u_n - \\pi_1 = (1 - a - b)^n (u_0 - \\pi_1)$: true at $n = 0$, and each step multiplies both sides by $1 - a - b$.",
          "From $0 < a + b < 2$, $-1 < 1 - a - b < 1$, so $(1 - a - b)^n \\to 0$ and $u_n \\to \\pi_1$ for every $u_0$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "πP: first entry (b(1 − a) + ab)/(a + b) = b/(a + b), second (ab + a(1 − b))/(a + b) = a/(a + b). So πP = π.",
              "Splitting on X_n: u_{n+1} = (1 − a)u_n + b(1 − u_n) = b + (1 − a − b)u_n.",
              "π₁ satisfies π₁ = b + (1 − a − b)π₁, so u_{n+1} − π₁ = (1 − a − b)(u_n − π₁).",
              "Repeating n times, u_n − π₁ = (1 − a − b)^n (u₀ − π₁).",
              "As 0 < a + b < 2, |1 − a − b| < 1, so the power tends to 0 and u_n → π₁.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "by eigenvectors",
            answer: [
              "πP = π: (b(1 − a) + ab)/(a + b) = b/(a + b), and the second entry is 1 minus the first.",
              "(1, −1)P = (1 − a − b, −(1 − a − b)), so (1, −1) is a left eigenvector with eigenvalue 1 − a − b.",
              "π₀ − π has entries adding to 0, so π₀ = π + c(1, −1) with c = u₀ − π₁.",
              "Then π_n = π₀Pⁿ = π + c(1 − a − b)ⁿ(1, −1), whose first entry gives u_n − π₁ = (1 − a − b)ⁿ(u₀ − π₁).",
              "Since |1 − a − b| < 1 when 0 < a + b < 2, u_n → π₁.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "convergence assumed",
            answer: [
              "πP = π, since b(1 − a) + ab = b and ab + a(1 − b) = a.",
              "So π is the stationary distribution, and a chain always converges to its stationary distribution.",
              "Hence u_n → π₁, and the gap shrinks by 1 − a − b each step.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, definitions: 2, conclusion: 1 },
            failsAt: 2,
            failure: "non-sequitur",
          },
          {
            label: "the wrong row",
            answer: [
              "πP = π by multiplying out.",
              "Conditioning on X_n: u_{n+1} = (1 − a)u_n + a(1 − u_n) = a + (1 − 2a)u_n.",
              "So u_n − π₁ shrinks by 1 − 2a at each step, and u_n → π₁.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, definitions: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: ["Write u_{n+1} in terms of u_n.", "π₁ solves the same equation; subtract the two."],
      },
    ),
  }),
];
