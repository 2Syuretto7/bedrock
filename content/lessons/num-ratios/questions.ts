import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Ratios and proportion, each served as written. */
export const questions = [
  written({
    id: "ra-simplify",
    concept: "num.ratios",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ra-simplify",
    prompt: "Which is $18 : 24$ in simplest form?",
    question: { kind: "choice", options: ["3 : 4", "9 : 12", "4 : 3", "6 : 8"] },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "gcd(18, 24) = 6, and dividing both parts by 6 gives 3 : 4. 9 : 12 and 6 : 8 are equal ratios but not the simplest, and 4 : 3 has the parts the wrong way round.",
    hints: ["Find gcd(18, 24).", "Divide both parts by it, keeping the order."],
  }),
  written({
    id: "ra-part-whole",
    concept: "num.ratios",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ra-part-whole",
    prompt: "A shelter has cats and dogs in the ratio $3 : 5$. What fraction of the animals are cats?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{3}{8}", form: "fraction" },
    wrong: ["\\frac{3}{5}", "\\frac{5}{8}", "\\frac{1}{3}"],
    explanation:
      "A ratio of 3 : 5 means 3 cats for every 5 dogs, so 3 of every 3 + 5 = 8 animals are cats. The fraction that are cats is 3/8, not 3/5.",
    hints: ["For every 3 cats there are 5 dogs: how many animals is that?", "What fraction of those are cats?"],
  }),
  written({
    id: "ra-share",
    concept: "num.sharing",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ra-share",
    prompt: "₹1,200 is shared in the ratio $2 : 3 : 5$. How many rupees is the largest share?",
    question: { kind: "number" },
    key: { kind: "number", value: 600 },
    wrong: ["400", "240", "120"],
    explanation:
      "2 + 3 + 5 = 10 parts, so one part is ₹1,200 ÷ 10 = ₹120. The largest share is 5 parts: 5 × 120 = ₹600.",
    hints: ["How many parts are there altogether?", "Find one part, then the largest share."],
  }),
  written({
    id: "ra-reverse",
    concept: "num.sharing",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0,
    slot: "ra-share",
    prompt:
      "A dataset is split into training, validation and test sets in the ratio $8 : 1 : 1$. The test set has 5,000 examples. How many examples are there in all?",
    question: { kind: "number" },
    key: { kind: "number", value: 50000 },
    explanation:
      "The ratio has 8 + 1 + 1 = 10 parts, and the test set is 1 part. If 1 part is 5,000 examples, the whole is 10 × 5,000 = 50,000.",
    hints: [
      "How many parts does the ratio have, and how many is the test set?",
      "If one part is 5,000, what is the whole?",
    ],
  }),
  written({
    id: "ra-unit-ratio",
    concept: "num.ratios",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ra-unit-ratio",
    prompt: "Write $4 : 10$ in the form $1 : n$. What is n?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.5 },
    wrong: ["0.4", "6", "2"],
    explanation: "Divide both parts by 4: 4 : 10 = 1 : 2.5.",
    hints: ["Divide both parts by 4."],
  }),
  written({
    id: "ra-rate",
    concept: "num.proportion",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ra-rate",
    prompt: "A GPU labels 1,800 images in 4 minutes. At the same rate, how many does it label in 15 minutes?",
    question: { kind: "number" },
    key: { kind: "number", value: 6750 },
    wrong: ["450", "7200", "27000"],
    explanation:
      "The unit rate is 1,800 ÷ 4 = 450 images a minute. In 15 minutes that is 450 × 15 = 6,750. Or scale directly: 15/4 of 1,800.",
    hints: ["How many images in one minute?", "Multiply by 15."],
  }),
  written({
    id: "ra-best-buy",
    concept: "num.proportion",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0,
    slot: "ra-rate",
    version: "2",
    prompt:
      "One pack of rice is 750 g for ₹180; another is 1.2 kg for ₹276. What does a kilogram of the cheaper rice cost, in rupees?",
    question: { kind: "number" },
    key: { kind: "number", value: 230 },
    check: "min(180 / 0.75, 276 / 1.2)",
    explanation:
      "Compare the price of one kilogram. 750 g for ₹180 is ₹180 ÷ 0.75 = ₹240 a kilogram. 1.2 kg for ₹276 is ₹276 ÷ 1.2 = ₹230 a kilogram, so the bigger pack is cheaper per gram.",
    hints: ["Work out the price of one kilogram of each.", "750 g is 0.75 kg."],
  }),
  written({
    id: "ra-proportional",
    concept: "num.proportion",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "ra-rate",
    version: "2",
    prompt:
      "When $x$ is 2, 5 and 8, $y$ is 7, 17.5 and 28, and $y$ is directly proportional to $x$. What is $y$ when $x$ is 12?",
    question: { kind: "number" },
    key: { kind: "number", value: 42 },
    check: "12 * 28 / 8",
    explanation:
      "In direct proportion, y ÷ x is the same every time: 7/2, 17.5/5 and 28/8 are all 3.5. So y = 3.5 × x, and when x is 12, y is 42. A table where y goes up by the same amount each time, such as 3, 5 and 7 for x = 1, 2 and 3, is not directly proportional: there y ÷ x changes (3, 2.5, 2.33...).",
    hints: ["Work out y ÷ x for each pair.", "In direct proportion, it is the same every time."],
  }),
  written({
    id: "ra-inverse",
    concept: "num.proportion",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "ra-inverse",
    prompt: "Six machines finish a job in 10 hours. How many hours would 15 machines take, working at the same rate?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "The job is 6 × 10 = 60 machine-hours of work, whatever the number of machines. Shared among 15 machines, it takes 60 ÷ 15 = 4 hours. More machines, less time: this is inverse proportion.",
    hints: ["How many machine-hours does the whole job take?", "Share that among 15 machines."],
  }),
  written({
    id: "ra-scale",
    concept: "num.ratios",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "ra-scale",
    prompt: "On a map with scale $1 : 50{,}000$, two villages are 3.2 cm apart. How many kilometres apart are they?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.6 },
    explanation:
      "Each centimetre on the map is 50,000 cm on the ground, so 3.2 cm is 3.2 × 50,000 = 160,000 cm. That is 1,600 m, or 1.6 km.",
    hints: ["Multiply the map length by 50,000.", "100 cm make a metre and 1,000 m make a kilometre."],
  }),
  written({
    id: "ra-proof-part-whole",
    concept: "num.ratios",
    mode: "reasoning",
    difficulty: 0.7,
    slot: "ra-part-whole",
    ...proof(
      "Cats and dogs are in the ratio $a : b$, with $a$ and $b$ positive. Prove that the cats make up $\\frac{a}{a + b}$ of the animals.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses what the ratio means: the numbers of cats and dogs are $ka$ and $kb$ for one positive number $k$, not $a$ and $b$ themselves.",
          },
          {
            criterion: "justified",
            guide:
              "Writes the cats' share as the part over the whole, $\\frac{ka}{ka + kb}$, and takes out $k$ with the distributive law.",
          },
          {
            criterion: "conclusion",
            guide: "Cancels $k$ by equivalent fractions, saying it is not 0, to reach $\\frac{a}{a + b}$.",
          },
        ],
        solution: [
          "A ratio keeps its meaning when both parts are multiplied by the same number, so if there are $C$ cats and $D$ dogs with $C : D = a : b$, then $C = ka$ and $D = kb$ for one positive number $k$.",
          "The cats make up $\\frac{C}{C + D}$ of the animals: the part over the whole.",
          "$\\frac{C}{C + D} = \\frac{ka}{ka + kb} = \\frac{ka}{k(a + b)}$, by the distributive law.",
          "Since $k$ is not 0, dividing top and bottom by $k$ gives an equivalent fraction: $\\frac{ka}{k(a + b)} = \\frac{a}{a + b}$.",
          "So the cats make up $\\frac{a}{a + b}$ of the animals.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "If cats : dogs $= a : b$, there are $ka$ cats and $kb$ dogs for some $k > 0$.",
              "The cats' share is $\\frac{ka}{ka + kb} = \\frac{ka}{k(a + b)}$.",
              "Cancel $k \\ne 0$: the share is $\\frac{a}{a + b}$.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "treats the ratio as the fraction",
            answer: "The ratio is $a : b$, so the cats are $\\frac{a}{b}$ of the animals.",
            scores: { definitions: 0, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "equivocation",
          },
          {
            label: "assumes exactly a cats and b dogs",
            answer:
              "Say there are $a$ cats and $b$ dogs.\nThen there are $a + b$ animals, so the cats are $\\frac{a}{a + b}$ of them.",
            scores: { definitions: 1, justified: 1, conclusion: 1 },
            failsAt: 1,
            failure: "missing-case",
          },
        ],
        hints: [
          "If the ratio is a : b, how can the actual numbers of cats and dogs be written?",
          "A fraction of the animals is a part over the whole.",
          "Look for a common factor on the top and the bottom.",
        ],
      },
    ),
  }),
  written({
    id: "ra-proof-proportion",
    concept: "num.proportion",
    mode: "reasoning",
    difficulty: 0.6,
    slot: "ra-rate",
    ...proof(
      "Suppose $y$ is directly proportional to $x$. Prove that multiplying $x$ by any number $m$ multiplies $y$ by $m$ too.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide: "Uses the definition: $y = kx$ for a fixed number $k$ that does not change when $x$ does.",
          },
          {
            criterion: "justified",
            guide:
              "Works out the new $y$ as $k(mx)$ and rearranges it to $m(kx)$, naming the associative and commutative laws.",
          },
          {
            criterion: "conclusion",
            guide: "Concludes that the new $y$ is $m$ times the old one, for every number $m$.",
          },
        ],
        solution: [
          "Since $y$ is directly proportional to $x$, $y = kx$ for a fixed number $k$.",
          "When $x$ becomes $mx$, $k$ stays the same, so the new $y$ is $k \\times (mx)$.",
          "$k \\times (mx) = (k \\times m) \\times x = (m \\times k) \\times x = m \\times (kx)$, by the associative and commutative laws.",
          "And $kx$ is the old $y$, so the new $y$ is $m$ times the old $y$.",
          "Nothing here depended on which number $m$ is, so it holds for every $m$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer:
              "$y = kx$ with $k$ fixed.\nThe new $y$ is $k(mx) = m(kx)$, by the associative and commutative laws.\nThat is $m$ times the old $y$, whatever $m$ is.",
            scores: { definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "doubling only",
            answer:
              "If $x$ doubles, $y = k \\times 2x = 2kx$, so $y$ doubles.\nSo multiplying $x$ by anything multiplies $y$ by it.",
            scores: { definitions: 2, justified: 1, conclusion: 0 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
          {
            label: "asserts it from the ratio",
            answer:
              "$y = kx$, so $\\frac{y}{x} = k$.\nIf $x$ is multiplied by $m$, so is $y$, because the ratio stays the same.",
            scores: { definitions: 1, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Write what directly proportional means as an equation.",
          "Put mx in place of x. What stays the same?",
          "Rearrange k × (mx) so that kx appears.",
        ],
      },
    ),
  }),
  written({
    id: "ra-proof-shares",
    concept: "num.sharing",
    mode: "reasoning",
    difficulty: 1,
    slot: "ra-share",
    ...proof(
      "An amount $T > 0$ is shared in the ratio $a : b$, where $a$ and $b$ are whole numbers greater than 0. Prove that the shares are $\\tfrac{a}{a + b} \\times T$ and $\\tfrac{b}{a + b} \\times T$, and check that they add up to $T$ and are in the ratio $a : b$.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses what sharing in the ratio $a : b$ means: $T$ is cut into $a + b$ equal parts, $a$ of them to the first share and $b$ to the second.",
          },
          {
            criterion: "justified",
            guide:
              "Finds one part, $\\tfrac{T}{a + b}$, and the shares as $a$ and $b$ times it: $\\tfrac{aT}{a + b}$ and $\\tfrac{bT}{a + b}$.",
          },
          {
            criterion: "conclusion",
            guide:
              "Checks both: the shares add to $\\tfrac{(a + b)T}{a + b} = T$, and dividing both by one part, which is not 0, gives $a : b$.",
          },
        ],
        solution: [
          "Sharing in the ratio $a : b$ means cutting $T$ into $a + b$ equal parts and giving $a$ of them to the first share and $b$ to the second.",
          "One part is $\\tfrac{T}{a + b}$, so the shares are $a \\times \\tfrac{T}{a + b} = \\tfrac{a}{a + b} \\times T$ and $b \\times \\tfrac{T}{a + b} = \\tfrac{b}{a + b} \\times T$.",
          "They add up to $\\tfrac{aT + bT}{a + b} = \\tfrac{(a + b)T}{a + b} = T$.",
          "One part is not 0, since $T > 0$. Dividing both shares by it gives $a$ and $b$, so the shares are in the ratio $a : b$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "The ratio $a : b$ splits $T$ into $a + b$ equal parts, each $\\tfrac{T}{a + b}$.",
              "So the shares are $\\tfrac{aT}{a + b}$ and $\\tfrac{bT}{a + b}$.",
              "They add to $\\tfrac{(a + b)T}{a + b} = T$, and divided by one part they are $a$ and $b$, so the ratio is $a : b$.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "shares as a fraction of each other",
            answer:
              "The first person gets $\\tfrac{a}{b}$ of $T$ and the second gets the rest.\nSo the shares are $\\tfrac{a}{b}T$ and $T - \\tfrac{a}{b}T$.",
            scores: { definitions: 0, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "non-sequitur",
          },
          {
            label: "finds the shares but checks nothing",
            answer:
              "There are $a + b$ equal parts, each $\\tfrac{T}{a + b}$.\nSo the shares are $\\tfrac{aT}{a + b}$ and $\\tfrac{bT}{a + b}$.",
            scores: { definitions: 2, justified: 2, conclusion: 0 },
            failsAt: 2,
            failure: "missing-case",
          },
        ],
        hints: [
          "How many equal parts does the ratio a : b cut the amount into?",
          "How big is one part? How many parts does each share get?",
          "Add the two shares, then divide each by one part.",
        ],
      },
    ),
  }),
];
