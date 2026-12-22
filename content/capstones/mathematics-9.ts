import type { CapstoneSpec, WrittenPart } from "./types";

const ENTROPY: WrittenPart = {
  id: "surprise-entropy",
  title: "Surprise, and what a forecast is worth",
  prompt:
    "Logarithms are to base 2. $X$ is the weather, dry or wet, and $Y$ is a forecast, sun, cloud or rain. The joint chances are $p(\\text{dry}, \\text{sun}) = \\frac12$, $p(\\text{dry}, \\text{cloud}) = p(\\text{dry}, \\text{rain}) = \\frac18$, $p(\\text{wet}, \\text{sun}) = 0$ and $p(\\text{wet}, \\text{cloud}) = p(\\text{wet}, \\text{rain}) = \\frac18$. (i) Define the surprise of an event of chance $p$ and the entropy $H(X)$, and show that the surprise of two independent events that both happen is the sum of their surprises. (ii) Prove that a variable with $n$ values has $H(X) \\le \\log n$, and find all distributions that reach it. You may use Gibbs' inequality, $D(p \\| q) \\ge 0$ with equality only when $p = q$. (iii) Prove the chain rule $H(X, Y) = H(Y) + H(X \\mid Y)$ from the definitions. (iv) For the table find $H(X, Y)$, $H(Y)$ and $H(X \\mid Y)$ exactly, and $H(X)$ and $I(X; Y)$ to 3 decimal places. (v) Prove that $H(X \\mid Y) \\le H(X)$ for any two variables, and find a forecast in the table after which the weather is less certain than before it. Explain why that does not contradict what you proved.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Surprise as log 1/p; entropy as its average, Σ p log 1/p, with 0 log 1/0 taken as 0; H(X | Y) as Σ p(y) H(X | Y = y), or the average of log 1/p(x | y); I(X; Y) as H(X) − H(X | Y), or an equal form.",
        concepts: ["info.surprise", "info.entropy", "info.joint-entropy", "info.mutual-information"],
      },
      {
        criterion: "justified",
        guide:
          "(i) log 1/(pq) = log 1/p + log 1/q, using P(A and B) = pq. (ii) With q(x) = 1/n, D(p ‖ q) = log n − H(X) ≥ 0. (iii) p(x, y) = p(y) p(x | y), logs, averages, and the sum over x of p(x, y) giving p(y). (iv) 2, 1.5, 0.5, then 0.811 and 0.311. (v) I(X; Y) is the divergence of the joint distribution from the product of its marginals, so it is at least 0. Score 1 for one step asserted without its reason or one slip in arithmetic.",
        concepts: ["info.surprise", "info.entropy", "info.chain-rule", "info.mutual-information"],
      },
      {
        criterion: "strategy",
        guide:
          "Compares p with the uniform distribution in (ii); takes the logarithm of the product rule in (iii); and turns H(X) − H(X | Y) into a divergence in (v), rather than arguing from the example.",
        concepts: ["info.entropy", "info.chain-rule"],
      },
      {
        criterion: "conclusion",
        guide:
          "Says that only the uniform distribution reaches log n; that after cloud or rain the weather is a fair coin, 1 bit against 0.811; and that the inequality is about the average over forecasts, 0.5, not about each one.",
        concepts: ["info.entropy", "info.joint-entropy", "info.mutual-information"],
      },
    ],
  },
  solution: [
    "(i) The surprise of an event of chance $p$ is $\\log\\frac1p$, and $H(X) = \\sum_x p(x)\\log\\frac{1}{p(x)}$ is the average surprise, where a value of chance 0 adds nothing. If $A$ and $B$ are independent with chances $p$ and $q$, both happen with chance $pq$, and $\\log\\frac{1}{pq} = \\log\\frac1p + \\log\\frac1q$.",
    "(ii) Let $q(x) = \\frac1n$ for each of the $n$ values. Then $D(p \\| q) = \\sum_x p(x)\\log\\frac{p(x)}{1/n} = \\log n - H(X)$. By Gibbs' inequality this is at least 0, so $H(X) \\le \\log n$, with equality only when $p = q$: only the uniform distribution reaches it.",
    "(iii) Whenever $p(x, y) > 0$, $p(x, y) = p(y)\\,p(x \\mid y)$, so $\\log\\frac{1}{p(x, y)} = \\log\\frac{1}{p(y)} + \\log\\frac{1}{p(x \\mid y)}$. Average over $p(x, y)$. The first term gives $\\sum_y\\sum_x p(x, y)\\log\\frac{1}{p(y)} = \\sum_y p(y)\\log\\frac{1}{p(y)} = H(Y)$. The second gives $\\sum_y p(y)\\sum_x p(x \\mid y)\\log\\frac{1}{p(x \\mid y)} = H(X \\mid Y)$.",
    "(iv) $H(X, Y) = \\frac12 \\cdot 1 + 4 \\cdot \\frac18 \\cdot 3 = 2$. The forecasts have chances $\\frac12, \\frac14, \\frac14$, so $H(Y) = 1.5$. After sun the weather is surely dry, and after cloud or rain it is dry or wet with chance $\\frac12$ each. So $H(X \\mid Y) = \\frac12 \\cdot 0 + \\frac14 \\cdot 1 + \\frac14 \\cdot 1 = 0.5$, as the chain rule asks.",
    "It is dry with chance $\\frac34$, so $H(X) = \\frac34\\log\\frac43 + \\frac14\\log4 \\approx 0.811$, and $I(X; Y) = H(X) - H(X \\mid Y) \\approx 0.311$.",
    "(v) $H(X) - H(X \\mid Y) = \\sum_{x,y}p(x, y)\\log\\frac{p(x \\mid y)}{p(x)} = \\sum_{x,y}p(x, y)\\log\\frac{p(x, y)}{p(x)p(y)}$. This is the divergence of the joint distribution from $p(x)p(y)$, which is a distribution too, so by Gibbs' inequality it is at least 0.",
    "After a forecast of cloud, or of rain, the weather has 1 bit of entropy, more than the 0.811 it had before. The inequality speaks of the average over the forecasts, which is 0.5. Sun, which leaves nothing open, more than makes up for the other two.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) Surprise is log 1/p. Entropy is the average surprise, H(X) = Σ p(x) log 1/p(x), with terms of chance 0 left out. Independent events both happen with chance pq, and log 1/(pq) = log 1/p + log 1/q.",
        "(ii) Take q uniform, q(x) = 1/n. D(p‖q) = Σ p log(n p) = log n − H(X). It is ≥ 0 by Gibbs, so H(X) ≤ log n, and it is 0 only when p = q, so only the uniform distribution has entropy log n.",
        "(iii) p(x, y) = p(y)p(x | y). Take log of 1 over each side and average over the pairs. Σₓ p(x, y) = p(y), so the first part averages to H(Y). The second is Σ_y p(y) Σₓ p(x | y) log 1/p(x | y) = Σ_y p(y) H(X | Y = y) = H(X | Y).",
        "(iv) H(X, Y) = ½·1 + 4·⅛·3 = 2. Y has chances ½, ¼, ¼, so H(Y) = 1.5. H(X | Y) = ½·0 + ¼·1 + ¼·1 = 0.5, which is 2 − 1.5.",
        "P(dry) = ¾, so H(X) = ¾·0.415 + ¼·2 = 0.811. I = 0.811 − 0.5 = 0.311.",
        "(v) H(X) − H(X | Y) = Σ p(x, y) log(p(x, y)/(p(x)p(y))) = D(joint ‖ product) ≥ 0 by Gibbs, since the product of the marginals is a distribution.",
        "After cloud the weather is fifty-fifty, 1 bit, more than 0.811. No contradiction: H(X | Y) is an average over forecasts, and the certainty after sun outweighs this.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the chain rule's averages passed over",
      answer: [
        "(i) Surprise s = log 1/p, and H is its average. For independent events s(pq) = log 1/p + log 1/q.",
        "(ii) D(p ‖ uniform) = log n − H(X) ≥ 0 by Gibbs, with equality only for the uniform distribution.",
        "(iii) log 1/p(x, y) = log 1/p(y) + log 1/p(x | y), and taking averages gives H(X, Y) = H(Y) + H(X | Y).",
        "(iv) H(X, Y) = 2, H(Y) = 1.5, H(X | Y) = 0.5, H(X) = h(¼) = 0.811, I = 0.311.",
        "(v) H(X) − H(X | Y) = I(X; Y), which is the divergence of p(x, y) from p(x)p(y), so it is not negative.",
        "After rain the weather is a fair coin, 1 bit, which is more than 0.811. The theorem is only about the average.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the inequality argued from the example",
      answer: [
        "(i) Surprise is 1/p, so for independent events the surprises multiply.",
        "(ii) A uniform variable is the most uncertain there is, so H(X) ≤ log n.",
        "(iii) H(X, Y) = 2, H(Y) = 1.5 and H(X | Y) = 0.5, and 2 = 1.5 + 0.5, which is the chain rule.",
        "(iv) H(X) = 0.811 and I = 0.311.",
        "(v) 0.5 ≤ 0.811, so H(X | Y) ≤ H(X).",
        "No forecast leaves the weather less certain, because knowing more cannot hurt.",
      ].join("\n"),
      scores: { definitions: 0, justified: 0, strategy: 0, conclusion: 0 },
      failsAt: 1,
      failure: "unjustified-step",
    },
    {
      label: "the inequality claimed for every forecast",
      answer: [
        "(i) Surprise is log 1/p, entropy its average. log 1/(pq) = log 1/p + log 1/q for independent events.",
        "(ii) With q uniform, D(p‖q) = log n − H(X) ≥ 0, and it is 0 only for p uniform.",
        "(iii) Averaging log 1/p(x, y) = log 1/p(y) + log 1/p(x | y) over p(x, y), with Σₓ p(x, y) = p(y), gives H(X, Y) = H(Y) + H(X | Y).",
        "(iv) H(X, Y) = 2, H(Y) = 1.5, H(X | Y) = 0.5, H(X) = 0.811, I = 0.311.",
        "(v) For each y, knowing Y = y can only narrow X down, so H(X | Y = y) ≤ H(X), and averaging over y gives H(X | Y) ≤ H(X).",
        "So no such forecast exists.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 1, conclusion: 0 },
      failsAt: 5,
      failure: "unjustified-step",
    },
  ],
};

const DIVERGENCE: WrittenPart = {
  id: "divergence-loss",
  title: "What a wrong model costs, and which way round",
  prompt:
    "Logarithms are to base 2, except where $\\ln$ is written. $p$ and $q$ are distributions on the same finite set. (i) Prove Gibbs' inequality: $D(p \\| q) \\ge 0$, with equality only when $p = q$. You may use $\\ln t \\le t - 1$ for $t > 0$, with equality only at $t = 1$. Say what happens where $q(x) = 0$. (ii) A classifier sees examples whose labels follow $p$, and gives them chances $q$. Show that its average loss in the long run, the average of $\\log\\frac{1}{q(\\text{label})}$, is $H(p) + D(p \\| q)$. For $p = (\\frac12, \\frac14, \\frac14)$ and $q = (\\frac14, \\frac14, \\frac12)$ find the loss, its floor, and the part that better training could remove. Then show that for data with one certain label the loss is the surprise of that label. (iii) The truth is $p = (0.49, 0.02, 0.49)$, two peaks with a gap between them. A model must be either $A = (\\frac13, \\frac13, \\frac13)$ or $B = (0.96, 0.02, 0.02)$. Work out $D(p \\| q)$ and $D(q \\| p)$ for each model, to 2 decimal places, and say which model each divergence picks. (iv) Explain from the two formulas why they disagree. Which divergence does training on cross-entropy make small, and what does that mean for a model that cannot match the truth?",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "D(p ‖ q) = Σ p(x) log p(x)/q(x), summed where p(x) > 0, and infinite if q(x) = 0 at such an x; cross-entropy H(p, q) = Σ p(x) log 1/q(x); and the forward divergence averaging over the truth, the reverse over the model.",
        concepts: ["info.kl", "info.cross-entropy", "info.kl-direction"],
      },
      {
        criterion: "justified",
        guide:
          "(i) −D ln 2 = Σ p ln(q/p) ≤ Σ p (q/p − 1) = Σ q − 1 ≤ 0 over the x with p(x) > 0, and for equality q = p at each of these, which leaves no chance for the rest. (ii) log 1/q = log 1/p + log p/q, averaged; loss 1.75, floor 1.5, removable 0.25; with p(c) = 1 the entropy is 0 and the loss is log 1/q(c). (iii) A: 0.46 and 0.98. B: 1.79 and 0.84. Score 1 for one step asserted without its reason or one slip in arithmetic.",
        concepts: ["info.kl", "info.cross-entropy"],
      },
      {
        criterion: "strategy",
        guide:
          "Applies the bound on ln to q/p and sums; splits the loss into a part that belongs to the data and a part that belongs to the model; compares the models under each divergence in turn.",
        concepts: ["info.kl", "info.cross-entropy"],
      },
      {
        criterion: "conclusion",
        guide:
          "The forward divergence picks A and the reverse B. The forward one punishes a small q where p is large, so the model covers every peak and the gap too; the reverse one punishes chance put where p is small, so it settles on one peak. Cross-entropy training is the forward one, as H(p) is fixed, so a limited model spreads over all that happens and also gives chance to what does not.",
        concepts: ["info.kl-direction", "info.cross-entropy"],
      },
    ],
  },
  solution: [
    "(i) $D(p \\| q) = \\sum p(x)\\log\\frac{p(x)}{q(x)}$ over the $x$ with $p(x) > 0$. If $q(x) = 0$ at one of them, that term is infinite, and so is $D$. Otherwise $\\ln 2 \\cdot (-D(p \\| q)) = \\sum p(x)\\ln\\frac{q(x)}{p(x)} \\le \\sum p(x)\\left(\\frac{q(x)}{p(x)} - 1\\right) = \\sum q(x) - 1 \\le 0$, where both sums run over the $x$ with $p(x) > 0$. So $D(p \\| q) \\ge 0$.",
    "If $D = 0$, both inequalities are equalities. The first then gives $\\frac{q(x)}{p(x)} = 1$ wherever $p(x) > 0$. So $q$ has already used up its total of 1 there, and is 0 elsewhere, as $p$ is. Hence $p = q$. And $D(p \\| p) = 0$.",
    "(ii) In the long run label $x$ comes up a share $p(x)$ of the time, so the average loss is $\\sum p(x)\\log\\frac{1}{q(x)} = \\sum p(x)\\log\\frac{1}{p(x)} + \\sum p(x)\\log\\frac{p(x)}{q(x)} = H(p) + D(p \\| q)$.",
    "Here it is $\\frac12 \\cdot 2 + \\frac14 \\cdot 2 + \\frac14 \\cdot 1 = 1.75$ bits. The floor is $H(p) = 1.5$, and the other 0.25, the divergence, is all that training could remove.",
    "If one label $c$ is certain, $p(c) = 1$ and $H(p) = 0$, and the loss is $\\log\\frac{1}{q(c)}$, the surprise of that label.",
    "(iii) $D(p \\| A) = \\log3 - H(p) = 1.585 - 1.121 \\approx 0.46$. $D(p \\| B) = 0.49\\log\\frac{0.49}{0.96} + 0 + 0.49\\log\\frac{0.49}{0.02} = -0.475 + 2.261 \\approx 1.79$. The forward divergence picks $A$.",
    "$D(A \\| p) = \\frac13\\left(2\\log\\frac{1/3}{0.49} + \\log\\frac{1/3}{0.02}\\right) = \\frac13(-1.112 + 4.059) \\approx 0.98$. $D(B \\| p) = 0.96\\log\\frac{0.96}{0.49} + 0 + 0.02\\log\\frac{0.02}{0.49} = 0.931 - 0.092 \\approx 0.84$. The reverse divergence picks $B$.",
    "(iv) $D(p \\| q)$ averages $\\log\\frac pq$ over what really happens. $B$ gives a chance of 0.02 to something that happens half the time, which costs dearly, while the third that $A$ wastes on the gap costs little. $D(q \\| p)$ averages over what the model says. $A$ puts a third where the truth has 0.02, which costs dearly, while the peak that $B$ leaves out is hardly looked at.",
    "Cross-entropy is $H(p) + D(p \\| q)$, and $H(p)$ does not depend on the model, so training on it makes the forward divergence small. A model that cannot match the truth then covers everything that happens, and pays for that by giving some chance to things that do not.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) Sum over x with p(x) > 0. If some q(x) = 0 there, D is infinite, so fine. Otherwise −D·ln 2 = Σ p ln(q/p) ≤ Σ p(q/p − 1) = Σ q − 1 ≤ 0, so D ≥ 0.",
        "For D = 0 we need ln t = t − 1 at every t = q/p, so q = p wherever p > 0. These add to 1, so q is 0 where p is 0. So p = q.",
        "(ii) Label x comes with frequency p(x), so the loss is Σ p log 1/q = Σ p log 1/p + Σ p log p/q = H(p) + D(p‖q).",
        "The numbers: ½·2 + ¼·2 + ¼·1 = 1.75. Floor H(p) = 1.5. Removable 0.25. With a certain label c, H = 0 and the loss is log 1/q(c).",
        "(iii) D(p‖A) = log 3 − H(p) = 1.585 − 1.121 = 0.46; D(p‖B) = 0.49 log(0.49/0.96) + 0.49 log(0.49/0.02) = 1.79. D(A‖p) = 0.98; D(B‖p) = 0.96 log(0.96/0.49) + 0.02 log(0.02/0.49) = 0.84. Forward picks A, reverse picks B.",
        "(iv) Forward weighs by p: B is nearly 0 at a peak that has half the chance, and log p/q is large there. Reverse weighs by q: A puts ⅓ in the gap where p is 0.02, and B's missed peak has weight only 0.02.",
        "The loss is H(p) + D(p‖q) and H(p) is fixed, so training makes the forward one small. A limited model will cover all the peaks, and so also put chance in the gaps, where nothing true lies.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the case of equality left half done",
      answer: [
        "(i) ln t ≤ t − 1 with t = q/p gives Σ p ln(q/p) ≤ Σ q − Σ p ≤ 0, so D(p‖q) ≥ 0. Equality needs q/p = 1. If q = 0 where p is not, D is infinite.",
        "(ii) The loss is Σ p log 1/q = H(p) + D(p‖q), by writing log 1/q = log 1/p + log p/q. Here 1.75 = 1.5 + 0.25, and 0.25 can be removed. If a label is certain, H(p) = 0 and only log 1/q(c) is left.",
        "(iii) Forward: A 0.46, B 1.79, so A. Reverse: A 0.98, B 0.84, so B.",
        "(iv) Forward averages over the truth, so missing a peak is very costly. Reverse averages over the model, so putting chance in the gap is costly.",
        "Cross-entropy training is the forward one, as the entropy of the data does not change, so the model spreads out to cover everything.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "each term taken to be positive",
      answer: [
        "(i) D(p‖q) = Σ p log(p/q). Each term is at least 0, because p log(p/q) is a chance times a logarithm. So the sum is at least 0.",
        "(ii) Loss 1.75, entropy 1.5, difference 0.25.",
        "(iii) D(p‖A) = 0.46 and D(p‖B) = 1.79, so A is better.",
        "(iv) D is a distance, so the order makes no difference, and A is the better model in both senses.",
      ].join("\n"),
      scores: { definitions: 1, justified: 0, strategy: 0, conclusion: 0 },
      failsAt: 1,
      failure: "unjustified-step",
    },
    {
      label: "the two directions swapped",
      answer: [
        "(i) By ln t ≤ t − 1 at t = q/p, Σ p ln(q/p) ≤ Σ q − 1 ≤ 0 over the x with p > 0, so D ≥ 0. Equality forces q = p at each of these x, and then q has nothing left for the others. If q(x) = 0 < p(x), D = ∞.",
        "(ii) Σ p log 1/q = H(p) + D(p‖q): 1.75 = 1.5 + 0.25. For a certain label it is log 1/q(c).",
        "(iii) A: 0.46 forward and 0.98 reverse. B: 1.79 forward and 0.84 reverse. So forward picks A and reverse picks B.",
        "(iv) Training on cross-entropy averages over the model's own guesses, so it makes the reverse divergence small, and the model picks one peak and drops the others.",
      ].join("\n"),
      scores: { definitions: 1, justified: 2, strategy: 2, conclusion: 0 },
      failsAt: 4,
      failure: "non-sequitur",
    },
  ],
};

const NORMALS: WrittenPart = {
  id: "normal-entropy",
  title: "Entropy with densities, and between two normals",
  prompt:
    "Use natural logarithms here, so that entropies are in nats. (i) Define the differential entropy $h(X)$ of a density $f$. Find it for the uniform density on $[0, a]$, and say for which $a$ it is negative. Then show that $h(cX) = h(X) + \\ln c$ for a constant $c > 0$, and use this to explain why $h$ cannot be a number of bits or nats that some file needs. (ii) Show that $N(\\mu, \\sigma^2)$ has $h = \\frac12\\ln(2\\pi e\\sigma^2)$. (iii) Prove that every density $f$ with variance $\\sigma^2$ has $h \\le \\frac12\\ln(2\\pi e\\sigma^2)$. You may use $D(f \\| g) \\ge 0$ for densities. (iv) Show that $D\\big(N(\\mu_1, \\sigma_1^2) \\,\\|\\, N(\\mu_2, \\sigma_2^2)\\big) = \\ln\\frac{\\sigma_2}{\\sigma_1} + \\frac{\\sigma_1^2 + (\\mu_1 - \\mu_2)^2}{2\\sigma_2^2} - \\frac12$. (v) Let $P = N(1, \\frac14)$ and $Q = N(0, 1)$. Find $D(P \\| Q)$ and $D(Q \\| P)$ to 3 decimal places, and say in words why one is so much larger. For what $\\mu$ and $\\sigma$ is $D\\big(N(\\mu, \\sigma^2) \\,\\|\\, N(0, 1)\\big)$ zero?",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "h = ∫ f ln(1/f) dx, an average of ln 1/f under f; the normal density with its factor 1/√(2πσ²); variance as E[(X − μ)²]; and D(f ‖ g) = ∫ f ln(f/g) dx.",
        concepts: ["info.differential-entropy", "info.normal-entropy", "info.normal-kl"],
      },
      {
        criterion: "justified",
        guide:
          "(i) ln a, negative for a < 1; the density of cX is f(y/c)/c, so ln 1/density gains ln c. (ii) ln 1/φ = ½ ln(2πσ²) + (x − μ)²/(2σ²), averaged with E[(X − μ)²] = σ². (iii) 0 ≤ D(f ‖ φ) = −h(f) + ∫ f ln 1/φ, with φ the normal of the same mean and variance, and ∫ f ln 1/φ = ½ ln(2πeσ²) as it depends only on that variance. (iv) E₁[(X − μ₂)²] = σ₁² + (μ₁ − μ₂)². (v) 0.818 and 2.807. Score 1 for one step asserted without its reason or one slip in arithmetic.",
        concepts: ["info.differential-entropy", "info.normal-entropy", "info.normal-kl"],
      },
      {
        criterion: "strategy",
        guide:
          "Averages the logarithm of the density rather than integrating by force; compares f with the normal of the same variance in (iii); and in (iv) averages the second normal's exponent under the first.",
        concepts: ["info.normal-entropy", "info.normal-kl"],
      },
      {
        criterion: "conclusion",
        guide:
          "h changes with the unit of measurement and can be negative, so it is not a file size, and only differences such as a divergence are free of the unit; the normal has the most entropy for its variance; D(Q ‖ P) is larger because the wide Q often lands where the narrow P has almost no density; and the divergence is 0 exactly at μ = 0, σ = 1.",
        concepts: ["info.differential-entropy", "info.normal-kl"],
      },
    ],
  },
  solution: [
    "(i) $h(X) = \\int f(x)\\ln\\frac{1}{f(x)}\\,dx$, the average of $\\ln\\frac{1}{f(X)}$. For the uniform density $f = \\frac1a$ on $[0, a]$ this is $\\ln a$, which is negative for $a < 1$.",
    "The density of $Y = cX$ is $\\frac1cf\\left(\\frac yc\\right)$, so at $y = cx$ it is $\\frac{f(x)}{c}$. Hence $h(cX) = E\\left[\\ln\\frac{c}{f(X)}\\right] = \\ln c + h(X)$. Measuring a length in millimetres instead of metres adds $\\ln1000$ to $h$, though nothing about the length has changed, and in a large enough unit $h$ is below 0. The size of a file does neither.",
    "(ii) The density is $\\varphi(x) = \\frac{1}{\\sqrt{2\\pi\\sigma^2}}e^{-(x - \\mu)^2/(2\\sigma^2)}$, so $\\ln\\frac{1}{\\varphi(x)} = \\frac12\\ln(2\\pi\\sigma^2) + \\frac{(x - \\mu)^2}{2\\sigma^2}$. Its average is $\\frac12\\ln(2\\pi\\sigma^2) + \\frac{\\sigma^2}{2\\sigma^2} = \\frac12\\ln(2\\pi e\\sigma^2)$.",
    "(iii) Let $f$ have mean $\\mu$ and variance $\\sigma^2$, and let $\\varphi$ be the density of $N(\\mu, \\sigma^2)$. Then $0 \\le D(f \\| \\varphi) = \\int f\\ln\\frac{f}{\\varphi} = -h(f) + \\int f\\ln\\frac1\\varphi$. By the formula in (ii) the last integral is $\\frac12\\ln(2\\pi\\sigma^2) + \\frac{E_f[(X - \\mu)^2]}{2\\sigma^2}$, which is $\\frac12\\ln(2\\pi e\\sigma^2)$, because $f$ has variance $\\sigma^2$. So $h(f) \\le \\frac12\\ln(2\\pi e\\sigma^2)$.",
    "(iv) Let $X \\sim N(\\mu_1, \\sigma_1^2)$. The divergence is $E\\left[\\ln\\frac{\\varphi_1(X)}{\\varphi_2(X)}\\right] = E\\left[\\ln\\frac{\\sigma_2}{\\sigma_1} - \\frac{(X - \\mu_1)^2}{2\\sigma_1^2} + \\frac{(X - \\mu_2)^2}{2\\sigma_2^2}\\right]$. The middle term averages to $-\\frac12$. And $E[(X - \\mu_2)^2] = \\sigma_1^2 + (\\mu_1 - \\mu_2)^2$, since $X - \\mu_2$ has variance $\\sigma_1^2$ and mean $\\mu_1 - \\mu_2$. This is the formula.",
    "(v) $D(P \\| Q) = \\ln2 + \\frac{0.25 + 1}{2} - \\frac12 \\approx 0.818$. $D(Q \\| P) = \\ln\\frac12 + \\frac{1 + 1}{2 \\cdot 0.25} - \\frac12 = -0.693 + 4 - 0.5 \\approx 2.807$.",
    "$P$ is narrow and lies where $Q$ has plenty of density, so draws from $P$ hardly surprise $Q$. $Q$ is wide, and many of its draws fall two or more of $P$'s standard deviations from 1, where $P$ has almost no density. Those draws make $D(Q \\| P)$ large.",
    "A divergence is 0 only when the two densities are the same, so only for $\\mu = 0$ and $\\sigma = 1$.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) h(X) = ∫ f ln(1/f). Uniform on [0, a]: f = 1/a, so h = ln a, negative when a < 1.",
        "Y = cX has density f(y/c)/c, so ln 1/density at Y = cX is ln c + ln 1/f(X), and h(cX) = h(X) + ln c. So h depends on the unit used and can be negative, which the size of a file cannot.",
        "(ii) ln 1/φ(x) = ½ ln(2πσ²) + (x − μ)²/(2σ²). Taking the mean, E(X − μ)² = σ² gives ½ ln(2πσ²) + ½ = ½ ln(2πeσ²).",
        "(iii) With φ the normal of f's mean and variance, 0 ≤ D(f‖φ) = −h(f) + ∫ f ln 1/φ. The integral only needs E_f(X − μ)² = σ², so it is ½ ln(2πeσ²), the same as in (ii). So h(f) ≤ ½ ln(2πeσ²).",
        "(iv) ln φ₁/φ₂ = ln σ₂/σ₁ − (x − μ₁)²/(2σ₁²) + (x − μ₂)²/(2σ₂²). Under the first normal the middle term has mean −½, and E(X − μ₂)² = Var X + (μ₁ − μ₂)² = σ₁² + (μ₁ − μ₂)². That is the formula.",
        "(v) D(P‖Q) = ln 2 + 1.25/2 − ½ = 0.818. D(Q‖P) = −ln 2 + 2/0.5 − ½ = 2.807.",
        "Q is wide, so its draws often land where the narrow P has next to no density, at a great cost. P's draws lie well inside Q.",
        "The divergence is 0 only when the two are equal: μ = 0 and σ = 1.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the variance's part in the bound not pointed out",
      answer: [
        "(i) h = ∫ f ln 1/f. For the uniform it is ln a, below 0 for a < 1. cX has density f(y/c)/c, so h grows by ln c. A change of units changes h, so it is not a count of bits.",
        "(ii) ln 1/φ = ½ ln(2πσ²) + (x − μ)²/(2σ²), with mean ½ ln(2πσ²) + ½.",
        "(iii) 0 ≤ D(f‖φ) = −h(f) + ∫ f ln 1/φ = −h(f) + ½ ln(2πeσ²), so h(f) ≤ ½ ln(2πeσ²).",
        "(iv) E ln φ₁/φ₂ = ln(σ₂/σ₁) − ½ + E(X − μ₂)²/(2σ₂²), and E(X − μ₂)² = σ₁² + (μ₁ − μ₂)².",
        "(v) 0.818 and 2.807. The second is larger because Q spreads over places where P is almost 0. It is zero for μ = 0, σ = 1.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the normal assumed to be the best",
      answer: [
        "(i) h = ∫ f ln 1/f, which is ln a for the uniform. It is negative for a < 1. h(cX) = c h(X).",
        "(ii) The mean of ln 1/φ is ½ ln(2πσ²) + ½ = ½ ln(2πeσ²).",
        "(iii) The normal is the most spread-out shape by the central limit theorem, so no density has more entropy.",
        "(iv) ln φ₁/φ₂ averages to ln(σ₂/σ₁) + σ₁²/(2σ₂²) − ½, plus the squared distance of the means.",
        "(v) D(P‖Q) = 0.818, and the other is the same by symmetry.",
      ].join("\n"),
      scores: { definitions: 1, justified: 0, strategy: 0, conclusion: 0 },
      failsAt: 1,
      failure: "unjustified-step",
    },
  ],
};

const CHANNEL: WrittenPart = {
  id: "noisy-line",
  title: "A noisy line, and how much passes through it",
  prompt:
    "Logarithms are to base 2, and $h(f) = f\\log\\frac1f + (1 - f)\\log\\frac{1}{1 - f}$. (i) Let $X \\to Y \\to Z$ be a Markov chain. Prove the data processing inequality $I(X; Z) \\le I(X; Y)$. You may use the chain rule $I(X; Y, Z) = I(X; Y) + I(X; Z \\mid Y)$ and that no mutual information is negative. (ii) A line flips each bit with chance $f$, independently. Define its capacity, and prove that it is $1 - h(f)$, saying which input reaches it. (iii) Take $f = 0.11$, so that $h(f) \\approx 0.500$. The output of this line is fed straight into a second line just like it. With what chance does a bit come out of the pair wrong? Given $h(0.1958) \\approx 0.713$, find the capacity of the pair, and check it against (i). (iv) On one line, each bit is sent three times and the majority taken. Find the rate of this code and the chance that a bit is read wrongly. Then say what the channel coding theorem promises for 10,000 uses of the line, and what it asks for in return. (v) Give the argument in outline that no code for this line can have a rate above $1 - h(f)$ with few mistakes, by counting the words near each codeword. (vi) Someone now puts a relay between the two lines of (iii). It decodes long blocks and sends the message afresh. At what rates can messages cross both lines reliably? Why does this not break the inequality in (i)?",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "X → Y → Z as Z depending on X only through Y, so I(X; Z | Y) = 0; capacity as the largest I(X; Y) over the distributions of the input, in bits a use; the rate of a code as message bits a use.",
        concepts: ["info.mutual-information", "info.data-processing", "info.channels", "info.channel-coding"],
      },
      {
        criterion: "justified",
        guide:
          "(i) Expands I(X; Y, Z) both ways and uses I(X; Z | Y) = 0 and I(X; Y | Z) ≥ 0. (ii) H(Y | X) = h(f) for every input, H(Y) ≤ 1, with equality for a fair input. (iii) 2(0.11)(0.89) = 0.1958 and capacity 0.287, below 0.500. (iv) Rate ⅓; 3f²(1 − f) + f³ = 0.0336; about 5000 message bits with as few mistakes as wanted, for long blocks. (v) About 2^(n h(f)) likely words around each codeword and 2ⁿ in all, so at most about 2^(n(1 − h(f))) codewords. Score 1 for one step asserted without its reason or one slip in arithmetic.",
        concepts: ["info.data-processing", "info.channels", "info.channel-coding"],
      },
      {
        criterion: "strategy",
        guide:
          "Uses the chain rule in two orders; splits I(X; Y) into H(Y) − H(Y | X); treats two lines in a row as one line with its own flip chance; and counts clouds against words.",
        concepts: ["info.mutual-information", "info.channels"],
      },
      {
        criterion: "conclusion",
        guide:
          "The pair alone carries 0.287 and with a relay any rate below 0.500 can cross. The relay adds no information: it uses whole blocks, in which the message is still all there, and loses nothing, where passing on single bits would. For the message, the inequality still holds at every stage.",
        concepts: ["info.data-processing", "info.channel-coding"],
      },
    ],
  },
  solution: [
    "(i) Expand $I(X; Y, Z)$ in two orders: $I(X; Y) + I(X; Z \\mid Y) = I(X; Z) + I(X; Y \\mid Z)$. Given $Y$, $Z$ does not depend on $X$, so $I(X; Z \\mid Y) = 0$. And $I(X; Y \\mid Z) \\ge 0$. So $I(X; Y) = I(X; Z) + I(X; Y \\mid Z) \\ge I(X; Z)$.",
    "(ii) The capacity is the largest $I(X; Y)$ over all distributions of the input. Write $I(X; Y) = H(Y) - H(Y \\mid X)$. Whichever bit is sent, the output is that bit with chance $1 - f$ and the other with chance $f$, so $H(Y \\mid X) = h(f)$ for every input distribution. $Y$ is a bit, so $H(Y) \\le 1$, and $I(X; Y) \\le 1 - h(f)$. If the input is a fair bit, the output is fair too, by symmetry, and the bound is reached. So $C = 1 - h(f)$.",
    "(iii) A bit comes out wrong when exactly one line flips it: $2 \\cdot 0.11 \\cdot 0.89 = 0.1958$. So the pair is a line with $f = 0.1958$, and its capacity is $1 - 0.713 = 0.287$. That is below the 0.500 of one line, as (i) demands: the second line processes the output of the first.",
    "(iv) Three uses carry one message bit, so the rate is $\\frac13$. The majority is wrong when two or three copies flip: $3f^2(1 - f) + f^3 = 0.0323 + 0.0013 = 0.0336$. The theorem promises codes with any rate below $0.500$ and as few mistakes as one likes. So 10,000 uses can carry nearly 5000 message bits, where repetition carries 3333 and gets about 112 of them wrong. In return the blocks must be long, which costs delay and work.",
    "(v) In a block of $n$ bits the flips have a total surprise close to $n\\,h(f)$, by the law of large numbers. So a likely pattern has a chance of about $2^{-n\\,h(f)}$, and there are about $2^{n\\,h(f)}$ of them. Each codeword arrives as one of about that many words. To be told apart, the clouds of different codewords must hardly overlap, and there are only $2^n$ words. So there are at most about $2^n / 2^{n\\,h(f)} = 2^{n(1 - h(f))}$ codewords, and the rate is at most about $1 - h(f)$.",
    "(vi) Any rate below $0.500$. The relay decodes the message with hardly a mistake, since the rate is below the first line's capacity, and the second line then carries it in the same way.",
    "This does not break (i). The relay adds nothing about the message to what the block that reached it holds. That block still tells the whole message, and the relay's decoding keeps all of it. Passing each bit straight on instead lets the second line's flips fall on top of the first line's, and information is lost that way. The inequality holds along the chain from message to first block, relay and second block in both cases.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) I(X; Y, Z) = I(X; Y) + I(X; Z | Y) = I(X; Z) + I(X; Y | Z). Since Z depends on X only through Y, I(X; Z | Y) = 0. The last term is ≥ 0. So I(X; Z) ≤ I(X; Y).",
        "(ii) Capacity is the maximum of I(X; Y) over input distributions. I = H(Y) − H(Y | X). For either input the output has chances f and 1 − f, so H(Y | X) = h(f) always. H(Y) ≤ 1, as Y is a bit, with equality when Y is fair, which a fair input gives. So C = 1 − h(f).",
        "(iii) Wrong if just one of the two flips: 2 × 0.11 × 0.89 = 0.1958. Capacity 1 − 0.713 = 0.287 < 0.5, as data processing says it must be.",
        "(iv) Rate ⅓, error 3f²(1 − f) + f³ = 0.0336. The theorem: any rate below 0.5 with as small an error as you like, so close to 5000 bits in 10,000 uses, but only with long blocks.",
        "(v) A block of n bits gets about n·h(f) bits of surprise from the flips, so about 2^(n h(f)) patterns are likely. Each codeword has a cloud of that many words, the clouds must not overlap much, and there are 2ⁿ words. So at most about 2^(n(1 − h(f))) codewords: rate at most 1 − h(f).",
        "(vi) Any rate below 0.5: the relay can decode nearly without mistakes, and so can the receiver after it.",
        "No contradiction: the relay adds nothing. The block it receives still determines the message, so the message is all there at that point, and by decoding whole blocks it is kept. Forwarding bit by bit lets the noise of the two lines pile up.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "why the flips' entropy does not depend on the input left out",
      answer: [
        "(i) I(X; Y) + I(X; Z | Y) = I(X; Z) + I(X; Y | Z), and I(X; Z | Y) = 0 as X → Y → Z. So I(X; Y) ≥ I(X; Z).",
        "(ii) C = max I(X; Y) = max H(Y) − h(f) = 1 − h(f), reached with a fair input.",
        "(iii) 0.1958, and 0.287, which is less than 0.5.",
        "(iv) Rate ⅓ with an error of 0.034. By the theorem about 5000 message bits can pass in 10,000 uses, with as few errors as we like if the blocks are long.",
        "(v) 2ⁿ words, clouds of about 2^(n h(f)) words around each codeword, no overlaps: at most 2^(n(1 − h(f))) codewords.",
        "(vi) Up to 0.5, as each line is then used below its capacity. The relay only recovers what is still in the block, so no information is made.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the errors of the two lines added, and the theorem read as a limit on errors",
      answer: [
        "(i) Processing can only lose information, so I(X; Z) ≤ I(X; Y).",
        "(ii) The capacity is 1 − h(f), because h(f) of each bit is lost.",
        "(iii) The bit is wrong with chance 0.22, so the capacity is 0.78.",
        "(iv) Rate ⅓, error 0.0336. To get fewer errors one must repeat more, so the rate goes to 0.",
        "(v) Noise can never be removed, so no code is free of errors.",
        "(vi) The relay creates information, so (i) needs perfect lines.",
      ].join("\n"),
      scores: { definitions: 0, justified: 0, strategy: 0, conclusion: 0 },
      failsAt: 1,
      failure: "circular-step",
    },
    {
      label: "the relay said to be useless",
      answer: [
        "(i) Two expansions of I(X; Y, Z), with I(X; Z | Y) = 0 for a Markov chain and I(X; Y | Z) ≥ 0, give I(X; Z) ≤ I(X; Y).",
        "(ii) C = max over p(x) of H(Y) − H(Y | X). H(Y | X) = h(f) whichever bit is sent, and H(Y) ≤ 1 with equality for a fair input. So C = 1 − h(f).",
        "(iii) 2 × 0.11 × 0.89 = 0.1958, capacity 0.287, less than 0.5.",
        "(iv) Rate ⅓, error 0.0336; the theorem allows about 5000 bits in 10,000 uses for long blocks.",
        "(v) Clouds of 2^(n h(f)) words among 2ⁿ, so at most 2^(n(1 − h(f))) codewords.",
        "(vi) The relay is processing, and by (i) processing cannot help. So the best rate is still 0.287, with or without it.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 0 },
      failsAt: 6,
      failure: "non-sequitur",
    },
  ],
};

const CODES: WrittenPart = {
  id: "shortest-codes",
  title: "The shortest code, bounded and then built",
  prompt:
    "Logarithms are to base 2. (i) Define a prefix code, and prove that the lengths $l_1, \\dots, l_n$ of its codewords satisfy $\\sum_i 2^{-l_i} \\le 1$. Give a prefix code with lengths 1, 3, 3, 3 and 4, and say how many more codewords of length 4 would fit. (ii) Prove that the average length of any prefix code satisfies $L \\ge H(X)$, and that some prefix code has $L < H(X) + 1$. You may use $D(p \\| q) \\ge 0$ and the converse of the inequality in (i): lengths that satisfy it belong to some prefix code. (iii) Five symbols have chances 0.4, 0.25, 0.15, 0.12 and 0.08. Build Huffman's code, showing each join. Find its average length, and compare it with the entropy, 2.098, and with the code whose lengths are the surprises rounded up. (iv) Prove that some best prefix code has the two least likely symbols as neighbours, two leaves with the same parent, at the greatest depth. (v) Independent symbols come from a source with entropy 0.2 bits, two of them possible. How near can codes for blocks of $n$ symbols come to 0.2 bits a symbol, and why can no code for single symbols do it?",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "No codeword is the beginning of another; the average length as Σ p(x) l(x); a tree whose leaves are the symbols, with length as depth; and a best code as one of least average length.",
        concepts: ["info.prefix-codes", "info.source-coding"],
      },
      {
        criterion: "justified",
        guide:
          "(i) Fair tosses spell codeword i first with chance 2^(−lᵢ), and no two codewords can both begin the tosses, or an equal argument by counting leaves; such as 0, 100, 101, 110, 1110, with room for 1 more. (ii) L − H(X) = D(p ‖ r) + log 1/K; then l = ⌈log 1/p⌉ satisfies Kraft and is below log 1/p + 1. (iii) Joins 0.2, 0.35, 0.6 and 1, so L = 2.15; rounded up, lengths 2, 2, 3, 4, 4 give 2.55. (iv) The deepest leaf has a neighbour; swapping a less likely symbol down and a likelier one up does not raise L. (v) Below 0.2 + 1/n; a codeword has at least 1 bit. Score 1 for one step asserted without its reason or one slip in arithmetic.",
        concepts: ["info.prefix-codes", "info.source-coding", "info.huffman"],
      },
      {
        criterion: "strategy",
        guide:
          "Turns the lengths into a distribution to compare with p in (ii); joins the two lightest each time in (iii); and uses an exchange argument on a best tree in (iv), not on Huffman's own.",
        concepts: ["info.source-coding", "info.huffman"],
      },
      {
        criterion: "conclusion",
        guide:
          "H(X) ≤ L < H(X) + 1 for the best code; Huffman's 2.15 is above the entropy by 0.05 and beats the rounded code's 2.55; the swap leaves a code that is still a best one; and blocks bring the cost for each symbol as near to 0.2 as wanted, though never below.",
        concepts: ["info.source-coding", "info.huffman"],
      },
    ],
  },
  solution: [
    "(i) In a prefix code no codeword is the beginning of another. Toss a fair coin again and again, and write the tosses as bits. They begin with codeword $i$ with chance $2^{-l_i}$. They cannot begin with two different codewords, for then the shorter would begin the longer. So these events exclude each other, and their chances add to at most 1.",
    "The codewords 0, 100, 101, 110 and 1110 will do. Their sum is $\\frac12 + \\frac38 + \\frac{1}{16} = \\frac{15}{16}$, so just one more codeword of length 4 fits, 1111.",
    "(ii) Let $K = \\sum_x 2^{-l(x)} \\le 1$ and $r(x) = \\frac{2^{-l(x)}}{K}$, a distribution. Then $L - H(X) = \\sum_x p(x)\\left(l(x) - \\log\\frac{1}{p(x)}\\right) = \\sum_x p(x)\\log\\frac{p(x)}{2^{-l(x)}} = D(p \\| r) + \\log\\frac1K \\ge 0$, as neither term is negative.",
    "Now take $l(x) = \\left\\lceil\\log\\frac{1}{p(x)}\\right\\rceil$. Then $2^{-l(x)} \\le p(x)$, so $\\sum_x 2^{-l(x)} \\le 1$ and some prefix code has these lengths. As $l(x) < \\log\\frac{1}{p(x)} + 1$, averaging gives $L < H(X) + 1$.",
    "(iii) Join 0.08 and 0.12 into 0.2, then 0.15 and 0.2 into 0.35, then 0.25 and 0.35 into 0.6, then 0.4 and 0.6 into 1. The lengths are 1, 2, 3, 4 and 4, such as 0, 10, 110, 1110 and 1111.",
    "The average length is the sum of the joins, $0.2 + 0.35 + 0.6 + 1 = 2.15$, which is $0.4 + 0.5 + 0.45 + 0.48 + 0.32$. That is 0.05 above the entropy. The surprises rounded up are 2, 2, 3, 4 and 4, which average $0.8 + 0.5 + 0.45 + 0.48 + 0.32 = 2.55$.",
    "(iv) Take the tree of a best code. If its deepest leaf had no neighbour under the same parent, that leaf's last bit could be dropped, and the code would still be a prefix code but shorter. So there are two leaves $u$ and $v$ with the same parent at the greatest depth.",
    "Let $a$ and $b$ be the two least likely symbols, and swap $a$ with the symbol $s$ at $u$. The average length changes by $(p(a) - p(s))(d_u - d_a)$, where $d_u \\ge d_a$ are the depths of the two places and $p(a) \\le p(s)$. So it does not grow, and the code is still a best one. Swap $b$ with the symbol at $v$ in the same way. Now $a$ and $b$ are neighbours at the greatest depth.",
    "(v) A block of $n$ independent symbols has entropy $0.2n$, so by (ii) some code for blocks takes fewer than $0.2n + 1$ bits on average, which is below $0.2 + \\frac1n$ for each symbol, and none takes fewer than 0.2. So the cost comes as near to 0.2 as we like. A code for single symbols gives each of the two a codeword of at least 1 bit, so it costs at least 1 bit a symbol.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) Prefix code: no codeword begins another. Toss a fair coin. The chance that the tosses start with codeword i is 2^(−lᵢ), and they cannot start with two of them, as one would begin the other. So the chances add to at most 1.",
        "Example: 0, 100, 101, 110, 1110. The sum is 15/16, so one more of length 4 fits: 1111.",
        "(ii) With K = Σ 2^(−l) ≤ 1 and r = 2^(−l)/K, L − H = Σ p log(p/2^(−l)) = D(p‖r) + log 1/K ≥ 0.",
        "For l = ⌈log 1/p⌉ we have 2^(−l) ≤ p, so Σ 2^(−l) ≤ 1 and there is a prefix code with these lengths. l < log 1/p + 1, so L < H + 1.",
        "(iii) 0.08 + 0.12 = 0.2; 0.15 + 0.2 = 0.35; 0.25 + 0.35 = 0.6; 0.4 + 0.6 = 1. Lengths 1, 2, 3, 4, 4. L = 0.2 + 0.35 + 0.6 + 1 = 2.15, 0.05 above the entropy. Rounded up: 2, 2, 3, 4, 4, which gives 2.55.",
        "(iv) In a best tree the deepest leaf has a neighbour with the same parent, or we could drop its last bit. If the two least likely symbols a, b are not at those two leaves, swap them with what is there. The less likely symbol moves down and the likelier one up, by the same number of steps, so L does not rise. The result is a best code with a and b as deepest neighbours.",
        "(v) Blocks: entropy 0.2n, so there is a code with less than 0.2n + 1 bits, under 0.2 + 1/n a symbol, and never below 0.2. For single symbols each codeword has at least 1 bit, so 1 is the least.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the deepest leaf's neighbour assumed",
      answer: [
        "(i) No codeword begins another. Each codeword of length l takes 2^(−l) of the binary tree, and different codewords take parts that do not overlap, so the sum is at most 1. Example 0, 100, 101, 110, 1110, with room for 1111 only.",
        "(ii) L − H = D(p‖r) + log 1/K with r = 2^(−l)/K, and both terms are ≥ 0. Rounding log 1/p up gives lengths that satisfy Kraft, and less than one bit more than the surprise each, so L < H + 1.",
        "(iii) Joins 0.2, 0.35, 0.6, 1: L = 2.15 against 2.098 and 2.55.",
        "(iv) Take a best code and two neighbouring leaves at the greatest depth. Swap the two least likely symbols into them. A less likely symbol gets longer and a likelier one shorter, so the average does not grow, and the code is still best.",
        "(v) With blocks of n the cost is under 0.2 + 1/n. Single symbols need 1 bit each.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the ideal lengths taken for granted",
      answer: [
        "(i) A prefix code can be read from left to right. The shorter the codewords the fewer there are, so the sum is at most 1.",
        "(ii) The best length for a symbol is log 1/p, so L = H for the best code, and any other is longer.",
        "(iii) Joins 0.2, 0.35, 0.6 and 1, so the lengths are 1, 2, 3, 4, 4 and L = 2.15.",
        "(iv) Huffman joins the two least likely symbols first, so they are neighbours at the bottom of its tree, and Huffman's code is the best.",
        "(v) With large blocks the cost goes to 0.",
      ].join("\n"),
      scores: { definitions: 1, justified: 0, strategy: 0, conclusion: 0 },
      failsAt: 1,
      failure: "non-sequitur",
    },
    {
      label: "the exchange argued from Huffman's own tree",
      answer: [
        "(i) No codeword is the beginning of another. Fair tosses begin with codeword i with chance 2^(−lᵢ), and with at most one codeword, so the sum is at most 1. For example 0, 100, 101, 110, 1110; one more fits.",
        "(ii) L − H = D(p‖r) + log 1/K ≥ 0, where r = 2^(−l)/K. With l = ⌈log 1/p⌉, Σ 2^(−l) ≤ Σ p = 1, so such a code exists and L < H + 1.",
        "(iii) 0.2, 0.35, 0.6, 1, so L = 2.15; rounded up it is 2.55.",
        "(iv) Huffman's algorithm is optimal, and its first join puts the two least likely symbols under one parent at the bottom. So some best code has them there.",
        "(v) Under 0.2 + 1/n with blocks of n, against at least 1 for single symbols.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 0, conclusion: 1 },
      failsAt: 4,
      failure: "circular-step",
    },
  ],
};

const COMPRESSION: WrittenPart = {
  id: "model-compressor",
  title: "A model with memory as a compressor",
  prompt:
    "Logarithms are to base 2. A stationary source writes $a$s and $b$s as a Markov chain. After $a$ comes $a$ with chance $\\frac34$ and $b$ with $\\frac14$. After $b$ either comes with chance $\\frac12$. (i) Define the entropy rate, and prove that for any stationary source $H(X_n \\mid X_1, \\dots, X_{n-1})$ never grows with $n$. (ii) Find the long-run shares of $a$ and $b$, the entropy rate of this chain, the entropy of a single letter, and the mutual information between neighbouring letters. Use $h(\\frac14) \\approx 0.8113$ and $h(\\frac13) \\approx 0.9183$, and give 3 decimal places. (iii) Code the message $aab$ by arithmetic coding, with the model's exact chances and the first letter drawn from the long-run shares. Give $a$ the lower part each time. Find the interval after each letter and the shortest string of bits that names the last one, and compare its length with the surprise of the message. (iv) Prove that arithmetic coding can name a message of chance $w$ with at most $\\left\\lceil\\log\\frac1w\\right\\rceil + 1$ bits. Why does this beat Huffman's code for single letters here, where that code needs 1 bit a letter? (v) Define perplexity. Find the perplexity of the true model for each letter, and of a model that knows only the long-run shares. About how many bytes does each need for 1,000,000 letters? (vi) A third model reads the same text two letters at a time, and has a perplexity of 3.36 for each pair. Is it better than the true model of single letters? Say how you compare them.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "The entropy rate as the limit of H(X₁, …, Xₙ)/n, or of the entropy of a letter given all before it; perplexity as 2 to the power of the average surprise for each token; and a string of bits naming an interval when all numbers that begin with it lie inside.",
        concepts: ["info.entropy-rate", "info.arithmetic-coding", "info.perplexity"],
      },
      {
        criterion: "justified",
        guide:
          "(i) Forgetting X₁ cannot lower the entropy, and stationarity moves the rest back by one place. (ii) Shares ⅔ and ⅓ from the balance of flows; rate ⅔(0.8113) + ⅓(1) = 0.874; 0.918; 0.044. (iii) [0, ⅔), [0, ½), [⅜, ½); 011, 3 bits, and the surprise is 3. (iv) With k = ⌈log 1/w⌉ + 1, 2^(−k) ≤ w/2, and the first multiple of 2^(−k) from the low end starts a stretch that ends inside. (v) 1.83 and 1.89; about 109,300 and 114,800 bytes. (vi) log 3.36 = 1.748 a pair, 0.874 a letter. Score 1 for one step asserted without its reason or one slip in arithmetic.",
        concepts: ["info.entropy-rate", "info.arithmetic-coding", "info.perplexity"],
      },
      {
        criterion: "strategy",
        guide:
          "Weighs each row's entropy by its long-run share; multiplies widths by conditional chances; chooses enough bits for a whole stretch to fit in the interval; and brings the models to the same unit, the letter or the byte, before comparing them.",
        concepts: ["info.entropy-rate", "info.arithmetic-coding", "info.perplexity"],
      },
      {
        criterion: "conclusion",
        guide:
          "Memory saves 0.044 bits a letter here; arithmetic coding rounds once for the message and not once a letter; the true model gives the smaller file; and the third model is as good as the true one, and no better, though its perplexity is larger.",
        concepts: ["info.arithmetic-coding", "info.perplexity"],
      },
    ],
  },
  solution: [
    "(i) The entropy rate is $\\lim_{n\\to\\infty}\\frac1nH(X_1, \\dots, X_n)$. Knowing less cannot lower an entropy, so $H(X_{n+1} \\mid X_1, \\dots, X_n) \\le H(X_{n+1} \\mid X_2, \\dots, X_n)$. The source is stationary, so $X_2, \\dots, X_{n+1}$ have the same chances as $X_1, \\dots, X_n$, and the right side is $H(X_n \\mid X_1, \\dots, X_{n-1})$.",
    "(ii) In the long run as many steps go from $a$ to $b$ as back: $\\frac14\\pi_a = \\frac12\\pi_b$, so $\\pi_a = \\frac23$ and $\\pi_b = \\frac13$. The rate is $\\frac23h(\\frac14) + \\frac13 \\cdot 1 = 0.5409 + 0.3333 \\approx 0.874$ bits a letter.",
    "A single letter has $h(\\frac13) \\approx 0.918$ bits. The mutual information between neighbours is $H(X_2) - H(X_2 \\mid X_1) \\approx 0.918 - 0.874 = 0.044$.",
    "(iii) After $a$: $[0, \\frac23)$. After $aa$: $[0, \\frac23 \\cdot \\frac34) = [0, \\frac12)$. The $b$ takes the top quarter of that: $[\\frac38, \\frac12)$. The numbers that begin 011 run from $\\frac38$ to $\\frac12$, which is exactly this interval, so 011 names it. Two bits name stretches of width $\\frac14$, which cannot fit. The width is $\\frac18$, so the surprise is 3 bits, and the code uses exactly that.",
    "(iv) Let the interval be $[s, s + w)$ and $k = \\left\\lceil\\log\\frac1w\\right\\rceil + 1$, so $2^{-k} \\le \\frac w2$. The first multiple $m$ of $2^{-k}$ at or after $s$ satisfies $m < s + 2^{-k}$. The numbers that begin with the $k$ bits of $m$ fill $[m, m + 2^{-k})$, and $m + 2^{-k} < s + 2 \\cdot 2^{-k} \\le s + w$. So they all lie in the interval, and these $k$ bits name it.",
    "So a long message costs its surprise plus less than 2 bits, about 0.874 bits a letter here. Huffman's code for single letters has only the codewords 0 and 1 and spends a whole bit on each letter. It rounds up every time, where arithmetic coding rounds once.",
    "(v) Perplexity is 2 to the power of the average surprise for each token. For the true model it is $2^{0.874} \\approx 1.83$, and for the model without memory $2^{0.918} \\approx 1.89$. A million letters take about 874,200 bits, or 109,300 bytes, with the first, and 918,300 bits, or 114,800 bytes, with the second.",
    "(vi) Its perplexity is for a pair, so it cannot be compared with one for a letter. $\\log3.36 \\approx 1.748$ bits a pair, which is 0.874 a letter. So it is as good as the true model and would make a file of the same size. It could not be better, since no model has a loss below the entropy rate.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) The rate is the limit of H(X₁, …, Xₙ)/n. H(Xₙ₊₁ | X₁, …, Xₙ) ≤ H(Xₙ₊₁ | X₂, …, Xₙ), since dropping X₁ cannot lower the entropy, and by stationarity this equals H(Xₙ | X₁, …, Xₙ₋₁).",
        "(ii) Balance: πₐ/4 = π_b/2, so πₐ = ⅔, π_b = ⅓. Rate = ⅔ × 0.8113 + ⅓ × 1 = 0.874. One letter: 0.918. Mutual information 0.918 − 0.874 = 0.044.",
        "(iii) a: [0, ⅔). aa: ⅔ × ¾ = ½, so [0, ½). aab: b has the top ¼ of it, [⅜, ½). In bits 0.011 = ⅜, and 011… fills [⅜, ½) exactly. So 011, 3 bits. A shorter string covers at least ¼, too wide. The surprise is log 8 = 3, the same.",
        "(iv) Take k = ⌈log 1/w⌉ + 1, so 2^(−k) ≤ w/2. The first multiple m of 2^(−k) from the low end s on is < s + 2^(−k), so [m, m + 2^(−k)) ends before s + 2·2^(−k) ≤ s + w. So the k bits of m name the interval.",
        "Huffman must spend 1 bit on each letter, though the letters hold only 0.874 on average. Arithmetic coding rounds up once, for the whole message.",
        "(v) Perplexity = 2^(average surprise per token). 2^0.874 = 1.83 and 2^0.918 = 1.89. Bytes: 1,000,000 × 0.8742/8 ≈ 109,300 and 1,000,000 × 0.9183/8 ≈ 114,800.",
        "(vi) A pair at 3.36 costs log 3.36 = 1.748 bits, so 0.874 bits a letter, the same as the true model. Only by the letter, or by the byte, can they be compared. It cannot beat the entropy rate.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "stationarity used without being named",
      answer: [
        "(i) Entropy rate: the limit of H(X₁, …, Xₙ)/n. With more of the past known the entropy of the next letter can only fall, so H(Xₙ | X₁, …, Xₙ₋₁) does not grow with n.",
        "(ii) πₐ = ⅔, π_b = ⅓ as ¼πₐ = ½π_b. Rate 0.874, single letter 0.918, mutual information 0.044.",
        "(iii) [0, ⅔), [0, ½), [⅜, ½), named by 011. That is 3 bits, and the surprise log 8 is 3 as well.",
        "(iv) With k = ⌈log 1/w⌉ + 1 bits the steps are at most w/2 wide, so one whole step fits in the interval, wherever it starts. Huffman rounds each letter up to 1 bit, and this rounds once.",
        "(v) 2^0.874 = 1.83 and 2^0.918 = 1.89, about 109,300 and 114,800 bytes.",
        "(vi) log 3.36 is 1.748 bits for two letters, 0.874 each. So it equals the true model, no better.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the rows averaged evenly, and the pairs compared with letters",
      answer: [
        "(i) The entropy rate is the entropy of one letter. It cannot grow because a source has a fixed entropy.",
        "(ii) There are two states, so each has share ½, and the rate is (0.811 + 1)/2 = 0.906.",
        "(iii) The intervals are [0, ½), [0, ⅜) and [9/32, ⅜).",
        "(iv) The interval has width w, so log 1/w bits name it.",
        "(v) The perplexity is 2^0.906 = 1.87.",
        "(vi) 3.36 is larger than 1.87, so the third model is worse.",
      ].join("\n"),
      scores: { definitions: 0, justified: 0, strategy: 0, conclusion: 0 },
      failsAt: 1,
      failure: "unjustified-step",
    },
    {
      label: "the pairs' perplexity compared as it stands",
      answer: [
        "(i) Rate = lim H(X₁, …, Xₙ)/n. Forgetting X₁ cannot lower the entropy of Xₙ₊₁, and by stationarity what is left is H(Xₙ | X₁, …, Xₙ₋₁).",
        "(ii) Shares ⅔ and ⅓. Rate ⅔ × 0.8113 + ⅓ = 0.874, one letter 0.918, mutual information 0.044.",
        "(iii) [0, ⅔), [0, ½), [⅜, ½), so 011: 3 bits for a surprise of 3.",
        "(iv) k = ⌈log 1/w⌉ + 1 gives steps of at most w/2, and the first step that starts at or after the low end also ends inside. Huffman pays a full bit for each letter.",
        "(v) Perplexities 1.83 and 1.89, files of about 109,300 and 114,800 bytes.",
        "(vi) Perplexity says among how many choices the model is unsure. 3.36 is far more than 1.83, so the third model is much worse than the true one.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 1, conclusion: 0 },
      failsAt: 6,
      failure: "non-sequitur",
    },
  ],
};

export const mathematics9: CapstoneSpec = {
  id: "mathematics-9",
  kind: "mini",
  title: "Information, from surprise to compression",
  module: "mathematics-9",
  closes: [
    "info.surprise",
    "info.entropy",
    "info.joint-entropy",
    "info.chain-rule",
    "info.kl",
    "info.cross-entropy",
    "info.kl-direction",
    "info.differential-entropy",
    "info.normal-entropy",
    "info.normal-kl",
    "info.mutual-information",
    "info.data-processing",
    "info.channels",
    "info.channel-coding",
    "info.prefix-codes",
    "info.source-coding",
    "info.huffman",
    "info.entropy-rate",
    "info.arithmetic-coding",
    "info.perplexity",
  ],
  minutes: 180,
  dek: "What a weather forecast is worth in bits, why a model's loss has a floor and which way round a divergence should be read, the entropy of a normal and the distance between two, a noisy line and a relay that lets far more across, the shortest code proved and built, and a model with memory turned into a compressor.",
  brief: [
    "This mini-capstone closes the Information theory module. It asks you to do at length, and unaided, what the module's lessons taught one piece at a time: measure surprise and what one variable says about another, price a wrong model, carry entropy over to densities, find what a noisy line can carry, and squeeze a message down to its entropy, with codewords and then with a model.",
    "There are six parts:",
    [
      "1. **Surprise, and what a forecast is worth.** Entropy and its largest value, the chain rule, and mutual information in a small table.",
      "2. **What a wrong model costs, and which way round.** Gibbs' inequality, cross-entropy loss and its floor, and two models that the two divergences rank differently.",
      "3. **Entropy with densities, and between two normals.** Differential entropy and its units, why the normal has the most, and the divergence between two of them.",
      "4. **A noisy line, and how much passes through it.** The data processing inequality, the capacity of a line that flips bits, and what coding promises.",
      "5. **The shortest code, bounded and then built.** Kraft's inequality, the source coding theorem, Huffman's code and the exchange behind it.",
      "6. **A model with memory as a compressor.** The entropy rate of a chain, arithmetic coding by hand, and perplexity compared fairly.",
    ].join("\n"),
    "Set aside about three hours. Your answers save as you write, so you can leave and come back. Write each proof in full sentences, with a reason for every step that is not routine, and show the working of each computation.",
    "**How it is graded.** Each part is graded against the rubric shown with it, each criterion 0, 1 or 2. To pass, every criterion needs at least 1, no step may fail, and the total must reach 75 per cent. Grading takes a few minutes, and you can leave the page meanwhile.",
    "**If it does not pass yet.** You see what fell short, and can submit twice more. After three tries it opens again three days later. The ideas behind a low mark come back in your reviews.",
    "**Help.** The tutor gives hints only, never answers.",
  ].join("\n\n"),
  parts: [ENTROPY, DIVERGENCE, NORMALS, CHANNEL, CODES, COMPRESSION],
};
