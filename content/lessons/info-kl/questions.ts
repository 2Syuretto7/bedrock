import "server-only";
import { infopy, infopyr } from "@/content/information";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for KL divergence and cross-entropy. */
export const questions = [
  // KL divergence.
  written({
    id: "kld-half",
    concept: "info.kl",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 55,
    slot: "kl-divergence",
    prompt:
      "On three values, $p = (\\frac12, \\frac12, 0)$ and $q = (\\frac14, \\frac14, \\frac12)$. What is $D(p \\| q)$, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0", "2", "0.5"],
    explanation:
      "Each of the first two values gives ½ × log₂ 2 = ½. The third has p = 0 and adds nothing. The sum is 1.",
    hints: ["What is p(x)/q(x) for each of the first two values?", "A value with p(x) = 0 adds nothing."],
    check: infopy('kl(["1/2", "1/2", 0], ["1/4", "1/4", "1/2"])'),
  }),
  written({
    id: "kld-zero",
    concept: "info.kl",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "kl-divergence",
    prompt: "$D(p \\| q) = 0$. What follows?",
    question: {
      kind: "choice",
      options: [
        "$p$ and $q$ are independent",
        "$p$ and $q$ are the same distribution",
        "$p$ and $q$ have the same entropy, but may differ",
        "$p$ has entropy 0",
      ],
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "Gibbs' inequality has equality only at p = q. Two different distributions with the same entropy, such as (¼, ¾) and (¾, ¼), have a divergence above 0.",
    hints: ["When does Gibbs' inequality become an equality?", "Try (¼, ¾) and (¾, ¼)."],
  }),
  written({
    id: "kld-missing",
    concept: "info.kl",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "kl-divergence",
    prompt:
      "On three values, $p = (\\frac12, \\frac14, \\frac14)$ and $q = (\\frac12, \\frac12, 0)$. What is $D(p \\| q)$?",
    question: {
      kind: "choice",
      options: ["0.25 bits", "0 bits", "It is infinite", "$-0.25$ bits"],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "The third value happens a quarter of the time and q gives it chance 0, so the surprise there is infinite, and so is the average. A divergence is never negative.",
    hints: ["Look at the third value.", "How surprised is q when it turns up?"],
  }),
  written({
    id: "kld-uniform",
    concept: "info.kl",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "kl-divergence",
    prompt:
      "$X$ has 8 possible values and entropy 2.2 bits. What is the KL divergence of the uniform distribution on those values from that of $X$, $D(p \\| u)$, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.8 },
    wrong: ["5.8", "2.2", "5.2"],
    explanation: "D(p‖u) = log₂ 8 − H(X) = 3 − 2.2 = 0.8.",
    hints: ["Under u every value has the same surprise.", "The divergence is the surprise under u less the entropy."],
    check: infopy("math.log2(8) - num('2.2') + 0"),
  }),
  written({
    id: "kld-evidence",
    concept: "info.kl",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "kl-divergence",
    prompt:
      "Independent draws come from $p$, and $D(p \\| q) = 0.05$ bits. After how many draws is the evidence for $p$ against $q$, the log of the likelihood ratio, 10 bits on average?",
    question: { kind: "number" },
    key: { kind: "number", value: 200 },
    wrong: ["20", "500", "50"],
    explanation: "Each draw adds 0.05 bits on average, so it takes 10 ÷ 0.05 = 200.",
    hints: ["How much does one draw add, on average?", "Divide."],
    check: infopy('10 / num("0.05")'),
  }),
  written({
    id: "kld-loaded",
    concept: "info.kl",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "kl-divergence",
    prompt:
      "$p = (\\frac12, \\frac12)$ and $q = (\\frac18, \\frac78)$. Take $\\log 7 \\approx 2.807$. What is $D(p \\| q)$ in bits, to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.6 },
    explanation: "½ log₂ 4 + ½ log₂ (4/7) = 1 + ½ (2 − 2.807) = 0.5965, which rounds to 0.60.",
    hints: ["The two ratios p/q are 4 and 4/7.", "log₂ (4/7) = 2 − log₂ 7."],
    check: infopyr('kl(["1/2", "1/2"], ["1/8", "7/8"])', 2),
  }),
  written({
    id: "kld-four",
    concept: "info.kl",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "kl-divergence",
    prompt:
      "$p = (\\frac12, \\frac14, \\frac18, \\frac18)$ and $q = (\\frac18, \\frac18, \\frac14, \\frac12)$. What is $D(p \\| q)$, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.875 },
    explanation:
      "The logs of p/q are 2, 1, −1 and −2. So D = ½ × 2 + ¼ × 1 − ⅛ × 1 − ⅛ × 2 = 1 + 0.25 − 0.125 − 0.25 = 0.875.",
    hints: ["Write down log₂ of p/q for each value; some are negative.", "Weight each by p, not q."],
    check: infopy('kl(["1/2", "1/4", "1/8", "1/8"], ["1/8", "1/8", "1/4", "1/2"])'),
  }),
  written({
    id: "kld-inside",
    concept: "info.kl",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "kl-divergence",
    prompt: "$q$ is uniform on 48 values, and $p$ is uniform on 6 of those same values. What is $D(p \\| q)$, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation: "Wherever p is above 0, p/q = (1/6) ÷ (1/48) = 8. The average of log₂ 8 is 3.",
    hints: ["Find p(x)/q(x) for a value that p allows.", "It is the same for all six."],
    check: infopy("kl([F(1, 6)] * 6 + [0] * 42, [F(1, 48)] * 48)"),
  }),
  written({
    id: "kld-code",
    concept: "info.kl",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "kl-divergence",
    prompt:
      "Define `kl(p, q)` for two lists of chances over the same values: the KL divergence $D(p \\| q)$ in bits. Return `math.inf` when `q` rules out something that `p` can do.",
    question: {
      kind: "code",
      fileName: "kl.py",
      starterCode: `import math


def kl(p, q):
    return sum(a * math.log2(a / b) for a, b in zip(p, q))
`,
      tests: `import math


def test_a_fair_coin_thought_loaded():
    expect_close(kl([0.5, 0.5], [0.25, 0.75]), 0.2075187496, 1e-9)


def test_the_other_way_round():
    expect_close(kl([0.25, 0.75], [0.5, 0.5]), 0.1887218755, 1e-9)


def test_no_difference():
    expect_close(kl([0.2, 0.3, 0.5], [0.2, 0.3, 0.5]), 0.0, 1e-12)


def test_a_value_that_p_never_takes():
    expect_close(kl([1.0, 0.0], [0.5, 0.5]), 1.0, 1e-9)


def test_a_value_that_q_rules_out():
    expect_equal(kl([0.5, 0.5], [1.0, 0.0]), math.inf)


def test_a_value_that_neither_takes():
    expect_close(kl([0.5, 0.5, 0.0], [0.25, 0.75, 0.0]), 0.2075187496, 1e-9)
`,
    },
    solution: `import math


def kl(p, q):
    total = 0.0
    for a, b in zip(p, q):
        if a == 0:
            continue
        if b == 0:
            return math.inf
        total += a * math.log2(a / b)
    return total
`,
    hints: ["Which values should be skipped?", "Deal with a chance of 0 in p before one in q."],
  }),

  // Cross-entropy.
  written({
    id: "xen-sum",
    concept: "info.cross-entropy",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "kl-cross",
    prompt: "$H(p) = 1.5$ and $D(p \\| q) = 0.4$ bits. What is the cross-entropy $H(p, q)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.9 },
    wrong: ["1.1", "0.6", "3.75"],
    explanation: "H(p, q) = H(p) + D(p‖q) = 1.9.",
    hints: ["Is the cross-entropy more or less than the entropy?", "What does the divergence add?"],
    check: infopy('num("1.5") + num("0.4")'),
  }),
  written({
    id: "xen-floor",
    concept: "info.cross-entropy",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "kl-cross",
    prompt:
      "The next character in a text has an entropy of 1.2 bits given everything before it. What is the lowest average loss, in bits a character, that any model can have on new text of this kind?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.2 },
    wrong: ["0", "0.6", "2.4"],
    explanation: "The loss is the entropy plus a divergence that is at least 0, so its floor is 1.2.",
    hints: ["Split the loss into two parts.", "Which part can training remove?"],
    check: infopy('num("1.2") + kl(["1/2", "1/2"], ["1/2", "1/2"])'),
  }),
  written({
    id: "xen-label",
    concept: "info.cross-entropy",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "kl-cross",
    prompt:
      "A photograph's label is certain: a cat. A classifier gives cat the chance $\\frac1{16}$. What is its cross-entropy loss on this example, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["0.0625", "16", "0.25"],
    explanation: "With all of p on one label, the sum has one term: log₂ 16 = 4.",
    hints: ["Which terms of the sum are not 0?", "It is the surprise at the right label."],
    check: infopy('ce([1, 0], ["1/16", "15/16"])'),
  }),
  written({
    id: "xen-three",
    concept: "info.cross-entropy",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "kl-cross",
    prompt:
      "The truth is $p = (\\frac12, \\frac12, 0)$ and a model says $q = (\\frac18, \\frac12, \\frac38)$. What is $H(p, q)$, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "4", "1.406"],
    explanation: "½ × log₂ 8 + ½ × log₂ 2 = 1.5 + 0.5 = 2. The third value never happens.",
    hints: ["Use the surprises under q and the weights of p.", "The third value has weight 0."],
    check: infopy('ce(["1/2", "1/2", 0], ["1/8", "1/2", "3/8"])'),
  }),
  written({
    id: "xen-falls",
    concept: "info.cross-entropy",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "kl-cross",
    prompt:
      "The data follow $p$ and stay the same, while training changes the model $q$. The cross-entropy $H(p, q)$ falls by 0.3 bits. What else must have fallen by exactly 0.3 bits?",
    question: { kind: "choice", options: ["$H(p)$", "$D(q \\| p)$", "$H(q)$", "$D(p \\| q)$"] },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation: "H(p, q) = H(p) + D(p‖q), and H(p) does not depend on the model. So D(p‖q) takes the whole change.",
    hints: ["Split the cross-entropy into two parts.", "Which part does not depend on q?"],
  }),
  written({
    id: "xen-batch",
    concept: "info.cross-entropy",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "kl-cross",
    prompt:
      "On four examples a classifier gives the right labels chances $\\frac12$, $\\frac18$, $\\frac14$ and $\\frac1{32}$. What is its average cross-entropy loss, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.75 },
    explanation: "The four losses are 1, 3, 2 and 5 bits, and their mean is 11/4 = 2.75.",
    hints: ["Find the surprise at each right label.", "Take the mean of the surprises, not of the chances."],
    check: infopy('sum(bits(p) for p in ("1/2", "1/8", "1/4", "1/32")) / 4'),
  }),
  written({
    id: "xen-gap",
    concept: "info.cross-entropy",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "kl-cross",
    prompt:
      "A model's loss is 2.5 nats a token, and the text's entropy is 2 nats a token. One nat is about 1.443 bits. What is the KL divergence of the model from the truth in bits a token, to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.72 },
    explanation: "The divergence is 2.5 − 2 = 0.5 nats, and 0.5 × 1.443 ≈ 0.72 bits.",
    hints: ["Take away the part no model can remove.", "Then change the unit."],
    check: infopyr('float(num("2.5") - 2) / math.log(2)', 2),
  }),
  written({
    id: "xen-even",
    concept: "info.cross-entropy",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 65,
    slot: "kl-cross",
    prompt:
      "A model gives each of 32 symbols the same chance. The data hold only three of them, 70, 20 and 10 per cent of the time. What is the model's cross-entropy on the data, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation: "Every symbol has surprise log₂ 32 = 5 under this model, so the average is 5 whatever the data are.",
    hints: ["What is the surprise of each symbol under the model?", "Does the average depend on the weights here?"],
    check: infopy('ce(["0.7", "0.2", "0.1"] + [0] * 29, [F(1, 32)] * 32)'),
  }),
  written({
    id: "xen-prove",
    concept: "info.cross-entropy",
    mode: "reasoning",
    difficulty: 1,
    slot: "kl-prove",
    ...proof(
      "Each of $N$ data points is one of finitely many symbols, and symbol $x$ appears $n_x$ times. A model gives symbol $x$ the chance $q(x)$ and treats the points as independent, so the likelihood of the data is $L(q) = \\prod_x q(x)^{n_x}$. Prove that among all distributions $q$, the likelihood is greatest at $\\hat p(x) = \\frac{n_x}{N}$ and nowhere else. You may use Gibbs' inequality.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide: "Takes the logarithm of L and recognises −(1/N) log L(q) as the cross-entropy H(p̂, q).",
            concepts: ["info.cross-entropy", "stats.mle"],
          },
          {
            criterion: "justified",
            guide:
              "Splits the cross-entropy into H(p̂) + D(p̂‖q), where H(p̂) does not depend on q, and uses D ≥ 0 with equality only at q = p̂.",
            concepts: ["info.cross-entropy", "info.kl"],
          },
          {
            criterion: "cases",
            guide:
              "Deals with a q that gives chance 0 to a symbol in the data, where L(q) = 0 and the logarithm is not defined, or says that the divergence is then infinite.",
            concepts: ["info.kl"],
          },
          {
            criterion: "conclusion",
            guide:
              "Goes back from log L to L because the logarithm is increasing, and says that the maximum is unique.",
            concepts: ["stats.mle"],
          },
        ],
        solution: [
          "If $q(x) = 0$ for some symbol with $n_x > 0$, then $L(q) = 0$, while $L(\\hat p) > 0$. So take $q(x) > 0$ wherever $n_x > 0$.",
          "Then $-\\frac1N\\log L(q) = \\sum_x \\frac{n_x}{N}\\log\\frac{1}{q(x)} = H(\\hat p, q)$, the cross-entropy of $q$ when the truth is $\\hat p$.",
          "It splits as $H(\\hat p, q) = H(\\hat p) + D(\\hat p \\| q)$, and $H(\\hat p)$ does not depend on $q$.",
          "By Gibbs' inequality $D(\\hat p \\| q) \\ge 0$, with equality only at $q = \\hat p$. So $-\\frac1N\\log L(q)$ is least at $q = \\hat p$ and nowhere else.",
          "The logarithm is increasing, so $L(q)$ is greatest exactly there. $\\blacksquare$",
        ].join("\n"),
        alternatives: ["Maximise Σ n_x log q(x) subject to Σ q(x) = 1 with a Lagrange multiplier, using concavity."],
        anchors: [
          {
            label: "complete",
            answer: [
              "If q gives 0 to a symbol that appears, L(q) = 0 < L(p̂), so ignore such q.",
              "−(1/N) log L(q) = Σ (n_x/N) log(1/q(x)) = H(p̂, q) = H(p̂) + D(p̂‖q).",
              "H(p̂) is fixed by the data. By Gibbs D(p̂‖q) ≥ 0, and it is 0 only when q = p̂.",
              "So −(1/N) log L is smallest only at p̂, and since log is increasing, L is largest only there.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the zero case left out",
            answer: [
              "Take logs: log L(q) = Σ n_x log q(x) = −N H(p̂, q).",
              "H(p̂, q) = H(p̂) + D(p̂‖q), so maximising L means minimising D(p̂‖q).",
              "D is at least 0 and is 0 only for q = p̂, so that is the only maximum, as log is increasing.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 0, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "tries one example",
            answer: [
              "Take two symbols with n = (3, 1). Then L(q) = q³(1 − q).",
              "At q = ¾ this is 0.105, and at q = ½ it is 0.0625, which is smaller.",
              "So the likelihood is greatest at n_x/N.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, cases: 0, conclusion: 0 },
            failsAt: 3,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Take the logarithm of the likelihood and divide by −N. What is it?",
          "Which part of the cross-entropy depends on q?",
        ],
      },
    ),
  }),

  // Forward and reverse.
  written({
    id: "dir-finite",
    concept: "info.kl-direction",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 55,
    slot: "kl-ways",
    prompt:
      "$p$ is uniform on 8 values, and $q$ is uniform on 2 of them. One of $D(p \\| q)$ and $D(q \\| p)$ is finite. What is it, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["4", "3", "0.5"],
    explanation:
      "D(p‖q) is infinite, as q rules out six values that p allows. D(q‖p) averages over q alone, where q/p = ½ ÷ ⅛ = 4, so it is log₂ 4 = 2.",
    hints: ["Which order averages only over the two values?", "Find the ratio of the chances there."],
    check: infopy("kl([F(1, 2)] * 2 + [0] * 6, [F(1, 8)] * 8)"),
  }),
  written({
    id: "dir-cover",
    concept: "info.kl-direction",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "kl-ways",
    prompt:
      "The truth $p$ has two equal peaks, far apart. You fit a single bell $q$ by making $D(p \\| q)$ as small as possible. Where does it end up?",
    question: {
      kind: "choice",
      options: [
        "A narrow bell on one of the peaks",
        "A wide bell over both peaks and the gap between them",
        "A narrow bell in the middle of the gap",
        "Nowhere: the divergence has no smallest value",
      ],
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "D(p‖q) averages over p, so a peak that q nearly rules out costs a great deal. The best bell has the mean and variance of p, and so covers both.",
    hints: ["Over which distribution is the average taken?", "What does it cost to miss a peak?"],
  }),
  written({
    id: "dir-one-peak",
    concept: "info.kl-direction",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "kl-ways",
    prompt:
      "$p$ splits its chance equally between two peaks that do not overlap, and $q$ is exactly one of those peaks. What is $D(q \\| p)$, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0", "2", "0.5"],
    explanation:
      "On its peak q is twice p, since p keeps only half its chance there. The average over q of log₂ 2 is 1. Leaving out half the truth costs just 1 bit this way round.",
    hints: ["Compare q(x) with p(x) on the peak that q sits on.", "The average is over q."],
    check: infopy('kl(["1/4", "3/4", 0, 0], ["1/8", "3/8", "3/8", "1/8"])'),
  }),
  written({
    id: "dir-training",
    concept: "info.kl-direction",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "kl-ways",
    prompt: "A language model $q$ is trained by maximum likelihood on text from $p$. What does this make small?",
    question: {
      kind: "choice",
      options: [
        "$D(p \\| q)$, averaged over the text",
        "$D(q \\| p)$, averaged over the model's own samples",
        "Both, as the two are equal",
        "$H(q)$, the entropy of the model",
      ],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "The loss averages the model's surprise over real text, which is H(p) + D(p‖q). It is the forward divergence, so the model is pushed to give some chance to everything people write.",
    hints: ["Where do the samples in the loss come from?", "The first letter in D is the one averaged over."],
  }),
  written({
    id: "dir-penalty",
    concept: "info.kl-direction",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "kl-ways",
    prompt:
      "A model $q$ is tuned by reinforcement learning, with a penalty $D(q \\| p)$ on straying from the model $p$ it started as. What does the penalty punish hardest?",
    question: {
      kind: "choice",
      options: [
        "Dropping an answer that $p$ often gave",
        "Giving the same chances as $p$",
        "Often giving an answer that $p$ finds nearly impossible",
        "Giving short answers",
      ],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "The average is over q, and log₂ (q/p) is large where q is not small and p is nearly 0. Dropping an answer costs little, so a tuned model often gives a narrower range of answers.",
    hints: ["Over which model's answers is the average taken?", "Where is q(x)/p(x) very large?"],
  }),
  written({
    id: "dir-saddle",
    concept: "info.kl-direction",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "kl-ways",
    prompt:
      "In a plane, $p$ has two equal round peaks, and a narrow round bell $q$ stands exactly halfway between them. Its centre moves by descent on $D(q \\| p)$, with nothing else changing. What happens?",
    question: {
      kind: "choice",
      options: [
        "It stays for good: the point is a local minimum",
        "It moves to one peak at once",
        "It widens to cover both peaks",
        "It stays only if nothing nudges it: the point is a saddle",
      ],
    },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation:
      "By symmetry the gradient is 0 halfway. Along the line through the peaks the point is a hilltop, and across it a valley. Any nudge towards one peak is made larger, and the bell ends on that peak.",
    hints: ["What is the gradient at the halfway point, by symmetry?", "Which directions go down from there?"],
  }),
  written({
    id: "dir-reverse",
    concept: "info.kl-direction",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 110,
    slot: "kl-ways",
    prompt:
      "On five values, $p = (\\frac12, \\frac14, \\frac18, \\frac1{16}, \\frac1{16})$ and $q = (\\frac18, \\frac12, \\frac18, \\frac18, \\frac18)$. What is the reverse divergence $D(q \\| p)$, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    explanation:
      "The logs of q/p are −2, 1, 0, 1 and 1. Weighted by q: ⅛ × (−2) + ½ × 1 + 0 + ⅛ × 1 + ⅛ × 1 = 0.5. The forward divergence is 0.625.",
    hints: ["The first letter gives the weights and goes on top.", "Find log₂ of q/p for each value."],
    check: infopy('kl(["1/8", "1/2", "1/8", "1/8", "1/8"], ["1/2", "1/4", "1/8", "1/16", "1/16"])'),
  }),
  written({
    id: "dir-smaller-peak",
    concept: "info.kl-direction",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "kl-ways",
    prompt:
      "$p$ has two peaks that do not overlap, with chances $\\frac78$ and $\\frac18$. A fit by $D(q \\| p)$ started on the wrong side, and $q$ is now exactly the smaller peak. What is $D(q \\| p)$, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "On the smaller peak q is 8 times p, so the divergence is log₂ 8 = 3. On the larger one it would have been log₂ (8/7) ≈ 0.19, but descent cannot see that far.",
    hints: ["How many times p is q, on the peak it sits on?", "The average over q of a constant is that constant."],
    check: infopy('kl([0, 0, "1/2", "1/2"], ["7/16", "7/16", "1/16", "1/16"])'),
  }),
  written({
    id: "dir-moments",
    concept: "info.kl-direction",
    mode: "reasoning",
    difficulty: 1,
    seconds: 110,
    slot: "kl-ways",
    prompt:
      "Half the time $X$ comes from a normal with mean $-2$ and variance 1, and half the time from one with mean 4 and variance 1. A single normal $q$ is fitted to the law $p$ of $X$ by making $D(p \\| q)$ least. What is the variance of $q$?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation:
      "The best normal has the mean and variance of p. The mean is 1, and by the law of total variance the variance is 1 within a peak plus 3² = 9 between them: 10.",
    hints: [
      "Which two numbers of p does the best normal copy?",
      "Add the variance within the peaks to that between them.",
    ],
    check: infopy(
      "(lambda f: round(romberg(lambda x: (x - 1) ** 2 * f(x), -20.0, 22.0, 11), 6))(lambda x: (npdf(-2, 1)(x) + npdf(4, 1)(x)) / 2)",
    ),
  }),
  written({
    id: "dir-code",
    concept: "info.kl-direction",
    mode: "reasoning",
    difficulty: 1,
    slot: "kl-ways",
    prompt:
      "Define `best_each_way(p, models)`, where `p` is a list of chances and `models` a list of such lists. Return a pair: the position of the model `q` with the least $D(p \\| q)$, and of the one with the least $D(q \\| p)$. Of equals, take the first. A divergence is `math.inf` where the second distribution rules out something the first can do.",
    question: {
      kind: "code",
      fileName: "best_each_way.py",
      starterCode: `import math


def best_each_way(p, models):
    return (0, 0)
`,
      tests: `PEAKS = [0.45, 0.05, 0.0, 0.05, 0.45]
WIDE = [0.2, 0.2, 0.2, 0.2, 0.2]
LEFT = [0.9, 0.1, 0.0, 0.0, 0.0]


def test_forward_covers_and_reverse_settles():
    expect_equal(best_each_way(PEAKS, [LEFT, WIDE]), (1, 0))


def test_the_order_of_the_models_does_not_matter():
    expect_equal(best_each_way(PEAKS, [WIDE, LEFT]), (0, 1))


def test_the_truth_wins_both_ways():
    expect_equal(best_each_way([0.5, 0.25, 0.25], [[0.25, 0.25, 0.5], [0.4, 0.3, 0.3], [0.5, 0.25, 0.25]]), (2, 2))


def test_finite_both_ways():
    p = [0.45, 0.05, 0.05, 0.45]
    expect_equal(best_each_way(p, [[0.25, 0.25, 0.25, 0.25], [0.8, 0.05, 0.05, 0.1]]), (0, 1))


def test_the_first_of_equals():
    expect_equal(best_each_way([0.5, 0.5], [[0.25, 0.75], [0.75, 0.25]]), (0, 0))


def test_one_model():
    expect_equal(best_each_way([1.0, 0.0], [[0.0, 1.0]]), (0, 0))
`,
    },
    solution: `import math


def kl(p, q):
    total = 0.0
    for a, b in zip(p, q):
        if a > 0:
            if b == 0:
                return math.inf
            total += a * math.log2(a / b)
    return total


def best_each_way(p, models):
    places = range(len(models))
    forward = min(places, key=lambda i: kl(p, models[i]))
    reverse = min(places, key=lambda i: kl(models[i], p))
    return (forward, reverse)
`,
    hints: [
      "Write one function for the divergence, and call it with its arguments either way round.",
      "min with a key returns the first of equals.",
    ],
  }),
];
