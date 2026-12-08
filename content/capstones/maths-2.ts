import type { CapstoneSpec } from "./types";

/**
 * Mini-capstone for Fractions, ratios and percentages: four proofs
 * that gather the module's ideas, written unaided and graded against a
 * rubric.
 */
export const maths2: CapstoneSpec = {
  id: "maths-2",
  kind: "mini",
  title: "Parts of a whole, proved",
  module: "maths-2",
  closes: [
    "num.fractions",
    "num.equivalent-fractions",
    "num.lcm",
    "num.fraction-add",
    "num.fraction-multiply",
    "num.fraction-divide",
    "num.fraction-decimal",
    "num.recurring-decimals",
    "num.recurring-to-fraction",
    "num.ratios",
    "num.sharing",
    "num.proportion",
    "num.percentages",
    "num.percentage-change",
    "num.compound",
  ],
  minutes: 90,
  dek: "Simplest form, a fraction between two others, a recurring decimal and a fair rise, each proved in your own hand from start to finish.",
  brief: [
    "This mini-capstone closes the Fractions, ratios and percentages module. It asks you to do at length, and unaided, what the module's lessons taught one piece at a time: put a fraction in simplest form and prove it is, find a fraction between two others, turn a recurring decimal into a fraction, and follow a ratio through a percentage change.",
    "There are four parts:",
    [
      "1. **Simplest form.** Why dividing by the greatest common divisor leaves nothing more to cancel.",
      "2. **A fraction between.** Why there is always a fraction between two different fractions.",
      "3. **A recurring decimal.** $0.\\overline{142857}$ as a fraction, and why the decimal of $\\frac{1}{7}$ never stops.",
      "4. **A fair rise.** A ratio and a total through the same percentage increase.",
    ].join("\n"),
    "Set aside about an hour and a half. It need not be one sitting: your answers save as you write, so you can leave and come back.",
    "**How it is graded.** When you submit, each part is graded against the rubric shown with it. Every criterion scores 0, 1 or 2. To pass, every criterion must score at least 1, no line of reasoning may fail, and the total must reach 75 per cent. Grading takes a few minutes and runs on its own, so you can leave the page while it happens.",
    "**If it does not pass yet.** You see what fell short, part by part, and you can revise and submit again, up to two times. Criteria that scored low send their ideas back into review either way, so Learn helps you make them solid.",
    "**Help.** The tutor gives hints only. It can point you to the idea that matters or suggest an approach, and it never writes any part for you.",
  ].join("\n\n"),
  parts: [
    {
      id: "simplest",
      title: "Simplest form",
      prompt:
        "Let $\\frac{a}{b}$ be a fraction of whole numbers with $b > 0$, and let $g = \\gcd(a, b)$. Prove that $\\frac{a}{b} = \\frac{a/g}{b/g}$, and that this new fraction is in simplest form: the only common divisor of $a/g$ and $b/g$ is $1$.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses the gcd as the greatest of all common divisors, and simplest form as having no common divisor but $1$. Treating simplest form as 'cannot be cancelled any more', with no divisor named, scores 1.",
            concepts: ["num.equivalent-fractions", "num.gcd"],
          },
          {
            criterion: "justified",
            guide:
              "Shows the fractions are equal, since dividing top and bottom by the same non-zero number keeps the value. Then the key step: a common divisor $d$ of $a/g$ and $b/g$ makes $gd$ a common divisor of $a$ and $b$, so $gd \\le g$ and $d = 1$. Saying 'because $g$ was the greatest' without this step scores 1.",
            concepts: ["num.equivalent-fractions", "num.fractions"],
          },
          {
            criterion: "conclusion",
            guide: "States both results: $\\frac{a}{b} = \\frac{a/g}{b/g}$, and the new fraction is in simplest form.",
          },
        ],
      },
      solution: [
        "Since $g$ divides both, write $a = gx$ and $b = gy$, where $x = a/g$ and $y = b/g$ are whole numbers and $y > 0$.",
        "$\\frac{a}{b} = \\frac{gx}{gy} = \\frac{x}{y}$, since dividing the top and bottom of a fraction by the same non-zero number gives an equal fraction.",
        "Suppose $d$ is a common divisor of $x$ and $y$, with $x = dm$ and $y = dn$.",
        "Then $a = gdm$ and $b = gdn$, so $gd$ is a common divisor of $a$ and $b$.",
        "Since $g$ is the greatest common divisor, $gd \\le g$, so $d \\le 1$, and $d = 1$.",
        "So $\\frac{a}{b} = \\frac{a/g}{b/g}$, and the only common divisor of $a/g$ and $b/g$ is $1$: it is in simplest form.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "Let $x = a/g$ and $y = b/g$, whole numbers since $g$ divides $a$ and $b$.",
            "Dividing top and bottom by $g$ keeps the value, so $\\frac{a}{b} = \\frac{x}{y}$.",
            "If $d$ divides $x$ and $y$, then $gd$ divides $gx = a$ and $gy = b$.",
            "But no common divisor of $a$ and $b$ is bigger than $g$, so $gd \\le g$ and $d = 1$.",
            "So $\\frac{x}{y}$ is equal to $\\frac{a}{b}$ and in simplest form.",
          ].join("\n"),
          scores: { definitions: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "divides, then stops",
          answer: "Divide the top and bottom by $g$.\nThe fraction keeps its value.\nSo it is in simplest form.",
          scores: { definitions: 0, justified: 0, conclusion: 1 },
          failsAt: 3,
          failure: "unjustified-step",
        },
        {
          label: "the key step asserted",
          answer:
            "$\\frac{a}{b} = \\frac{a/g}{b/g}$, dividing top and bottom by $g$.\n$a/g$ and $b/g$ have no common divisor but $1$, because $g$ was the greatest.\nSo it is in simplest form.",
          scores: { definitions: 1, justified: 1, conclusion: 2 },
          failsAt: 2,
          failure: "unjustified-step",
        },
      ],
    },
    {
      id: "between",
      title: "A fraction between",
      prompt:
        "Let $\\frac{a}{b} < \\frac{c}{d}$, where $a$, $b$, $c$ and $d$ are positive whole numbers. Prove that $\\frac{a}{b} < \\frac{a + c}{b + d} < \\frac{c}{d}$, so that between two different fractions there is always another.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Compares fractions by cross-multiplying over positive denominators, so each inequality comes down to $ad < bc$. Any other valid route earns full marks.",
            concepts: ["num.lcm", "num.fractions"],
          },
          {
            criterion: "justified",
            guide:
              "Says why each multiplication keeps the direction of the inequality: the number multiplied by is positive. Each expansion is right.",
            concepts: ["num.fractions"],
          },
          {
            criterion: "cases",
            guide:
              "Proves both inequalities, the left and the right. Proving one and claiming the other 'is the same' scores 1; leaving one out scores 0.",
          },
          {
            criterion: "conclusion",
            guide:
              "Ends with $\\frac{a}{b} < \\frac{a + c}{b + d} < \\frac{c}{d}$, so there is a fraction between any two different ones.",
          },
        ],
      },
      solution: [
        "Since $b$ and $d$ are positive, $\\frac{a}{b} < \\frac{c}{d}$ means $ad < bc$: multiply both sides by $bd > 0$.",
        "The left inequality, $\\frac{a}{b} < \\frac{a + c}{b + d}$, means $a(b + d) < b(a + c)$, multiplying both sides by the positive number $b(b + d)$.",
        "That is $ab + ad < ab + bc$, which is $ad < bc$: true, by the first line.",
        "The right inequality, $\\frac{a + c}{b + d} < \\frac{c}{d}$, means $(a + c)d < c(b + d)$, multiplying both sides by the positive number $d(b + d)$.",
        "That is $ad + cd < bc + cd$, which is $ad < bc$: true, by the first line.",
        "So $\\frac{a}{b} < \\frac{a + c}{b + d} < \\frac{c}{d}$: between any two different fractions there is another.",
      ].join("\n"),
      alternatives: [
        "Subtract: $\\frac{a + c}{b + d} - \\frac{a}{b} = \\frac{bc - ad}{b(b + d)}$ and $\\frac{c}{d} - \\frac{a + c}{b + d} = \\frac{bc - ad}{d(b + d)}$, both positive since $bc > ad$.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "All denominators are positive, so I can compare by cross-multiplying. $\\frac{a}{b} < \\frac{c}{d}$ gives $ad < bc$.",
            "Left: $a(b + d) < b(a + c)$ means $ab + ad < ab + bc$, that is $ad < bc$, which holds.",
            "Right: $(a + c)d < c(b + d)$ means $ad + cd < bc + cd$, that is $ad < bc$, which holds.",
            "So $\\frac{a}{b} < \\frac{a + c}{b + d} < \\frac{c}{d}$.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "one example",
          answer:
            "Take $\\frac{1}{2}$ and $\\frac{1}{1}$: $\\frac{1 + 1}{2 + 1} = \\frac{2}{3}$, which is between them.\nSo $\\frac{a + c}{b + d}$ is always between.",
          scores: { strategy: 0, justified: 0, cases: 0, conclusion: 1 },
          failsAt: 2,
          failure: "quantifier-slip",
        },
        {
          label: "the left half only",
          answer: [
            "$\\frac{a}{b} < \\frac{c}{d}$ means $ad < bc$, as $bd > 0$.",
            "$\\frac{a}{b} < \\frac{a + c}{b + d}$ means $ab + ad < ab + bc$, multiplying by $b(b + d) > 0$, which is $ad < bc$.",
            "So $\\frac{a}{b} < \\frac{a + c}{b + d} < \\frac{c}{d}$.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, cases: 0, conclusion: 1 },
          failsAt: 3,
          failure: "missing-case",
        },
      ],
    },
    {
      id: "recurring",
      title: "A recurring decimal",
      prompt:
        "Prove that $0.\\overline{142857} = \\frac{1}{7}$, where the bar means that $142857$ repeats for ever. Then prove, from the remainders in the long division of $1$ by $7$, that the decimal of $\\frac{1}{7}$ never stops, and that its repeating block is at most six digits long.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Shifts by the length of the repeating block, six places, and subtracts so the repeating tails cancel; then reasons about the possible remainders on division by $7$.",
            concepts: ["num.recurring-to-fraction"],
          },
          {
            criterion: "justified",
            guide:
              "Says why the tails cancel, and checks $7 \\times 142857 = 999999$. For the second claim: a remainder of $0$ would need $7$ to divide a power of $10$, which has only the prime factors $2$ and $5$; so the remainders lie among $1$ to $6$, one repeats within seven steps, and from then on the digits repeat.",
            concepts: ["num.recurring-decimals", "num.prime-factorisation"],
          },
          {
            criterion: "conclusion",
            guide:
              "States both results: $0.\\overline{142857} = \\frac{1}{7}$, and the decimal never stops and repeats in a block of at most six digits.",
            concepts: ["num.fraction-decimal"],
          },
        ],
      },
      solution: [
        "Let $x = 0.\\overline{142857}$.",
        "Then $1000000x = 142857.\\overline{142857}$, shifting every digit six places to the left.",
        "Subtracting, $1000000x - x = 142857$, since the two repeating tails are the same and cancel.",
        "So $999999x = 142857$ and $x = \\frac{142857}{999999} = \\frac{1}{7}$, since $7 \\times 142857 = 999999$.",
        "In the long division of $1$ by $7$, each remainder is one of $0$ to $6$, and the next digit and remainder depend only on the current remainder.",
        "A remainder of $0$ after $k$ steps would mean $7$ divides $10^k$; but $10^k = 2^k \\times 5^k$ has no factor $7$, by unique prime factorisation, so the division never stops.",
        "So every remainder is one of the six numbers $1$ to $6$. Among the first seven remainders two are equal, and from the first repeat the digits repeat, so the repeating block is at most six digits long.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "Let $x = 0.\\overline{142857}$, so $10^6 x = 142857.\\overline{142857}$.",
            "The tails after the point are the same, so subtracting gives $999999x = 142857$.",
            "$142857 \\times 7 = 999999$, so $x = \\frac{1}{7}$.",
            "Dividing $1$ by $7$, a remainder $0$ would mean $7$ divides some $10^k = 2^k 5^k$, impossible, so it never stops.",
            "The remainders are among $1$ to $6$, so one repeats within seven steps, and the digits repeat with a block of at most six.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "a calculator's word for it",
          answer:
            "$1 \\div 7 = 0.142857142857\\ldots$ on a calculator.\nSo $0.\\overline{142857} = \\frac{1}{7}$, and it recurs.",
          scores: { strategy: 0, justified: 0, conclusion: 1 },
          failsAt: 2,
          failure: "unjustified-step",
        },
        {
          label: "shifts by one place",
          answer:
            "Let $x = 0.\\overline{142857}$.\nThen $10x = 1.\\overline{428571}$.\n$10x - x = 1$, so $x = \\frac{1}{9}$.",
          scores: { strategy: 0, justified: 0, conclusion: 0 },
          failsAt: 3,
          failure: "non-sequitur",
        },
      ],
    },
    {
      id: "rise",
      title: "A fair rise",
      prompt:
        "An amount is shared in the ratio $a : b$, giving parts $A$ and $B$. Both parts are then increased by $p\\%$. Prove that the new parts are still in the ratio $a : b$, and that the total has also increased by exactly $p\\%$.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses sharing in the ratio $a : b$ exactly, as $A = ka$ and $B = kb$ for some $k > 0$, and an increase of $p\\%$ as multiplying by $1 + \\frac{p}{100}$. Adding $p$, or $p\\%$ of something else, scores 0.",
            concepts: ["num.ratios", "num.sharing", "num.percentage-change"],
          },
          {
            criterion: "justified",
            guide:
              "Shows the new parts are $(mk)a$ and $(mk)b$, so the ratio is $a : b$, and the new total is $mA + mB = m(A + B)$ by the distributive law.",
            concepts: ["num.proportion", "num.laws"],
          },
          {
            criterion: "conclusion",
            guide: "States both results: the ratio is still $a : b$, and the total rose by exactly $p\\%$.",
          },
        ],
      },
      solution: [
        "Sharing in the ratio $a : b$ means $A = ka$ and $B = kb$ for some number $k > 0$.",
        "Increasing by $p\\%$ multiplies by $m = 1 + \\frac{p}{100}$, so the new parts are $mA = mka$ and $mB = mkb$.",
        "These are $(mk)a$ and $(mk)b$, so they are in the ratio $a : b$, with $mk$ in place of $k$.",
        "The new total is $mA + mB = m(A + B)$, by the distributive law.",
        "So the total is multiplied by $m = 1 + \\frac{p}{100}$: it has increased by exactly $p\\%$, and the parts are still in the ratio $a : b$.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "In the ratio $a : b$, $A = ka$ and $B = kb$ for some $k$.",
            "A rise of $p\\%$ multiplies each part by $m = 1 + p/100$, giving $mka$ and $mkb$.",
            "Both are $mk$ times $a$ and $b$, so the ratio is still $a : b$.",
            "The new total is $m(A + B)$ by the distributive law, so the total also rose by $p\\%$.",
          ].join("\n"),
          scores: { definitions: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "adds p to each part",
          answer: "Each part goes up by $p$.\nSo the ratio stays $a : b$, and the total goes up by $p\\%$.",
          scores: { definitions: 0, justified: 0, conclusion: 1 },
          failsAt: 1,
          failure: "equivocation",
        },
        {
          label: "one example",
          answer:
            "Share $100$ in the ratio $3 : 2$: $60$ and $40$.\nUp $10\\%$: $66$ and $44$, still $3 : 2$, and the total is $110$.\nSo it always works.",
          scores: { definitions: 1, justified: 0, conclusion: 1 },
          failsAt: 3,
          failure: "quantifier-slip",
        },
      ],
    },
  ],
};
