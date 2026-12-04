import "server-only";
import { choice, expression, linear, number, quick, short } from "@/content/make";
import { signed } from "@/content/shared";
import { shuffled } from "@/engine/review/types";
import { generated, type Generator } from "@/engine/learn/items";

const LAWS = ["The commutative law", "The associative law", "The distributive law"] as const;

/** Questions on The laws of arithmetic, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "num.laws.which",
    concept: "num.laws",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "laws-associative",
    version: "1",
    make(rng) {
      const [a, b, c] = [rng.int(2, 19), rng.int(2, 19), rng.int(2, 19)];
      const times = rng.next() < 0.5;
      const op = times ? "\\times" : "+";
      const law = rng.int(0, 2);
      const statement = [
        `${a} ${op} ${b} = ${b} ${op} ${a}`,
        `(${a} ${op} ${b}) ${op} ${c} = ${a} ${op} (${b} ${op} ${c})`,
        rng.next() < 0.5
          ? `${a} \\times (${b} + ${c}) = ${a} \\times ${b} + ${a} \\times ${c}`
          : `${a} \\times ${b} + ${a} \\times ${c} = ${a} \\times (${b} + ${c})`,
      ][law];
      const { options, correct } = shuffled(
        rng,
        LAWS[law],
        LAWS.filter((_, i) => i !== law),
      );
      return {
        prompt: `Which law says that $${statement}$?`,
        question: { kind: "choice", options },
        key: { kind: "choice", correct, options: options.length },
        explanation: [
          "Swapping the order of two numbers is the commutative law.",
          "Regrouping three numbers, with the order kept, is the associative law.",
          "Multiplying a sum term by term is the distributive law; read backwards, it takes out a common factor.",
        ][law],
        hints: [
          "Does the order change, the grouping change, or does a product spread over a sum?",
          "Commutative swaps; associative regroups; distributive spreads.",
        ],
      };
    },
  },
  {
    id: "num.identities.box",
    concept: "num.identities",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "laws-associative",
    version: "1",
    make(rng) {
      const a = rng.int(5, 99) * (rng.next() < 0.5 ? -1 : 1);
      const forms = [
        { tex: `${a} + \\square = ${a}`, value: 0, check: `${a} - (${a})`, why: "Adding 0 leaves a number unchanged." },
        {
          tex: `${a} \\times \\square = ${a}`,
          value: 1,
          check: `(${a}) // (${a})`,
          why: "Multiplying by 1 leaves a number unchanged.",
        },
        {
          tex: `${a} + \\square = 0`,
          value: -a,
          check: `0 - (${a})`,
          why: `A number plus its opposite is 0, and the opposite of ${signed(a)} is ${signed(-a)}.`,
        },
        {
          tex: `${a} \\times \\square = 0`,
          value: 0,
          check: `0 // (${a})`,
          why: "Only multiplying by 0 makes 0 from a number that is not 0.",
        },
        {
          tex: `\\square - ${a < 0 ? `(${a})` : a} = 0`,
          value: a,
          check: `0 + (${a})`,
          why: `Subtracting a number from itself gives 0, so the box is ${signed(a)}.`,
        },
      ];
      const form = rng.pick(forms);
      return {
        prompt: `What number goes in the box? $${form.tex}$`,
        question: { kind: "number" },
        key: { kind: "number", value: form.value },
        explanation: form.why,
        hints: [
          "Which number leaves things unchanged when you add it, and which when you multiply by it?",
          "Every number has an opposite that adds to it to make 0.",
        ],
        check: form.check,
      };
    },
  },
  {
    id: "num.order-of-operations.work-out",
    concept: "num.order-of-operations",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "laws-associative",
    version: "1",
    make(rng) {
      const [a, b, c, d] = [rng.int(10, 40), rng.int(2, 9), rng.int(2, 9), rng.int(2, 6)];
      const q = rng.int(2, 6);
      const forms = [
        { tex: `${a} - ${b} \\times ${c} + ${d}^2`, py: `${a} - ${b} * ${c} + ${d} ** 2`, value: a - b * c + d * d },
        {
          tex: `(${a} - ${b}) \\times ${c} - ${d}^2`,
          py: `(${a} - ${b}) * ${c} - ${d} ** 2`,
          value: (a - b) * c - d * d,
        },
        { tex: `${b * q * c} \\div ${b} \\times ${c}`, py: `${b * q * c} // ${b} * ${c}`, value: q * c * c },
        { tex: `-${d}^2 + ${a}`, py: `-${d} ** 2 + ${a}`, value: a - d * d },
        { tex: `(-${d})^2 - ${b} \\times ${c}`, py: `(-${d}) ** 2 - ${b} * ${c}`, value: d * d - b * c },
        { tex: `${a} - 2 \\times (${b} - ${c})^2`, py: `${a} - 2 * (${b} - ${c}) ** 2`, value: a - 2 * (b - c) ** 2 },
      ];
      const form = rng.pick(forms);
      return {
        prompt: `Work out $${form.tex}$.`,
        question: { kind: "number" },
        key: { kind: "number", value: form.value },
        explanation:
          "Brackets first, then powers, then multiplication and division from left to right, then addition and subtraction from left to right. A power binds tighter than a minus sign in front, so −3² is −9 but (−3)² is 9.",
        hints: ["Brackets, then powers, then × and ÷, then + and −.", "In −d², the power is done before the minus."],
        check: form.py,
      };
    },
  },
  {
    id: "num.sign-proof.step",
    concept: "num.sign-proof",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "laws-which-law",
    version: "1",
    make(rng) {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      const steps = [
        { tex: `0 = (-${a}) \\times 0`, reason: "Zero times anything is zero" },
        {
          tex: `(-${a}) \\times 0 = (-${a}) \\times \\big(${b} + (-${b})\\big)`,
          reason: "A number plus its opposite is zero",
        },
        {
          tex: `(-${a}) \\times \\big(${b} + (-${b})\\big) = (-${a}) \\times ${b} + (-${a}) \\times (-${b})`,
          reason: "The distributive law",
        },
      ];
      const step = rng.pick(steps);
      const { options, correct } = shuffled(rng, step.reason, [
        ...steps.filter((s) => s !== step).map((s) => s.reason),
        "The commutative law",
      ]);
      return {
        prompt: `A proof that $(-${a}) \\times (-${b}) = ${a * b}$ uses the step $${step.tex}$. What justifies this step?`,
        question: { kind: "choice", options },
        key: { kind: "choice", correct, options: options.length },
        explanation: `The proof writes 0 as (−${a}) × 0, writes that 0 as ${b} + (−${b}), and expands with the distributive law to get 0 = −${a * b} + (−${a}) × (−${b}). The only number that adds to −${a * b} to make 0 is ${a * b}. This step is justified by: ${step.reason.toLowerCase()}.`,
        hints: [
          "What changed between the two sides of the step?",
          "Was a 0 rewritten, or was a product spread over a sum?",
        ],
      };
    },
  },
];

/** A number for LaTeX, bracketed when negative. */
const br = (n: number) => (n < 0 ? `(${n})` : String(n));
const UNKNOWNS = ["x", "a", "n", "y"] as const;

const more: Generator[] = [
  // The three laws.
  quick({
    id: "num.laws.near-round",
    concept: "num.laws",
    slot: "laws-99",
    make(rng) {
      const a = rng.int(12, 89);
      const round = rng.pick([100, 1000]);
      const off = rng.pick([-2, -1, 1, 2]);
      const b = round + off;
      return number(`Work out $${a} \\times ${b}$ in your head.`, a * b, {
        explanation: `${b} = ${round} ${off < 0 ? "−" : "+"} ${Math.abs(off)}, so by the distributive law ${a} × ${b} = ${a * round} ${off < 0 ? "−" : "+"} ${a * Math.abs(off)} = ${a * b}.`,
        hints: [
          `Write ${b} as ${round} ${off < 0 ? "−" : "+"} ${Math.abs(off)}.`,
          "Multiply each part, then add or subtract.",
        ],
        check: `${a} * ${b}`,
      });
    },
  }),
  quick({
    id: "num.laws.make-round",
    concept: "num.laws",
    slot: "laws-99",
    make(rng) {
      const [p, q] = rng.pick([
        [25, 4],
        [50, 2],
        [125, 8],
        [20, 5],
      ]);
      const k = rng.int(3, 19);
      const b = q * k;
      return number(`Work out $${p} \\times ${b}$ in your head.`, p * b, {
        explanation: `${b} = ${q} × ${k}, so ${p} × ${b} = (${p} × ${q}) × ${k} = ${p * q} × ${k} = ${p * b}, by the associative law.`,
        hints: [`Which number makes a round number with ${p}?`, `Split ${b} into a product that contains it.`],
        check: `${p} * ${b}`,
      });
    },
  }),
  quick({
    id: "num.laws.expand",
    concept: "num.laws",
    slot: "laws-expand",
    make(rng) {
      const v = rng.pick(UNKNOWNS);
      const k = rng.int(2, 9) * (rng.next() < 0.2 ? -1 : 1);
      const m = rng.int(1, 4);
      const c = rng.int(-12, 12) || 7;
      const inside = linear(m, v, c);
      return expression(`Expand $${k}(${inside})$. Leave no brackets in your answer.`, linear(k * m, v, k * c), {
        form: "expanded",
        explanation: `The distributive law multiplies each term in the bracket by ${signed(k)}: ${signed(k)} × ${m === 1 ? v : `${m}${v}`} and ${signed(k)} × ${signed(c)}, giving ${linear(k * m, v, k * c).replace(/-/g, "−")}.`,
        hints: [`Multiply each term inside the bracket by ${signed(k)}.`, "Keep each term's sign with it."],
        check: `${k} * (${m} * ${v} + ${br(c)})`,
      });
    },
  }),
  short({
    id: "num.laws.factor-out",
    seconds: 75,
    concept: "num.laws",
    slot: "laws-99",
    make(rng) {
      const a = rng.int(12, 99);
      const round = rng.pick([10, 100, 1000]);
      const b = rng.int(1, round - 1);
      const c = round - b;
      return number(
        `Work out $${a} \\times ${b} + ${a} \\times ${c}$ without multiplying either product out.`,
        a * round,
        {
          explanation: `Read the distributive law backwards: ${a} × ${b} + ${a} × ${c} = ${a} × (${b} + ${c}) = ${a} × ${round} = ${a * round}.`,
          hints: ["Both products share a factor.", "What do the other two numbers add up to?"],
          check: `${a} * ${b} + ${a} * ${c}`,
        },
      );
    },
  }),
  short({
    id: "num.laws.expand-two",
    seconds: 105,
    concept: "num.laws",
    slot: "laws-expand",
    difficulty: 1,
    make(rng) {
      const v = rng.pick(UNKNOWNS);
      const [a, c] = [rng.int(2, 7), rng.int(2, 7)];
      const b = rng.int(1, 9);
      const d = rng.int(1, 9);
      const minus = rng.next() < 0.5;
      const coefficient = minus ? a - c : a + c;
      const constant = minus ? a * b + c * d : a * b - c * d;
      const shown = minus ? `${a}(${v} + ${b}) - ${c}(${v} - ${d})` : `${a}(${v} + ${b}) + ${c}(${v} - ${d})`;
      return expression(`Expand and simplify $${shown}$.`, linear(coefficient, v, constant), {
        form: "expanded",
        explanation: minus
          ? `Expand each bracket, keeping the minus sign with the second: ${a}${v} + ${a * b} − ${c}${v} + ${c * d}. Then collect the ${v} terms and the numbers.`
          : `Expand each bracket: ${a}${v} + ${a * b} + ${c}${v} − ${c * d}. Then collect the ${v} terms and the numbers.`,
        hints: [
          "Expand each bracket on its own first.",
          minus
            ? `The minus in front of ${c} multiplies both terms in its bracket.`
            : `Then add the ${v} terms together, and the numbers together.`,
        ],
        check: minus ? `${a} * (${v} + ${b}) - ${c} * (${v} - ${d})` : `${a} * (${v} + ${b}) + ${c} * (${v} - ${d})`,
      });
    },
  }),
  short({
    id: "num.laws.regroup-fails",
    seconds: 75,
    concept: "num.laws",
    slot: "laws-associative",
    make(rng) {
      const a = rng.int(20, 60);
      const b = rng.int(5, 19);
      const c = rng.int(2, 9);
      return number(
        `Work out $${a} - (${b} - ${c})$ and $(${a} - ${b}) - ${c}$. How much bigger is the first than the second?`,
        2 * c,
        {
          explanation: `${a} − (${b} − ${c}) = ${a} − ${b - c} = ${a - b + c}, while (${a} − ${b}) − ${c} = ${a - b - c}. The difference is ${2 * c}: subtraction is not associative, so the grouping changes the answer.`,
          hints: ["Work out each one, brackets first.", "Then subtract the second answer from the first."],
          check: `(${a} - (${b} - ${c})) - ((${a} - ${b}) - ${c})`,
        },
      );
    },
  }),
  short({
    id: "num.laws.box",
    seconds: 75,
    concept: "num.laws",
    slot: "laws-expand",
    make(rng) {
      const a = rng.int(3, 12);
      const b = rng.int(2, 15);
      const c = rng.int(2, 15);
      return number(`What number goes in the box? $${a} \\times (${b} + \\square) = ${a * b} + ${a * c}$`, c, {
        explanation: `By the distributive law, ${a} × (${b} + □) = ${a * b} + ${a} × □. So ${a} × □ = ${a * c}, and □ = ${c}.`,
        hints: ["Expand the left side with the distributive law.", `Which number times ${a} gives ${a * c}?`],
        check: `${a * c} // ${a}`,
      });
    },
  }),

  // Zero, one and opposites.
  quick({
    id: "num.identities.tidy",
    concept: "num.identities",
    slot: "laws-which-law",
    difficulty: -0.5,
    seconds: 30,
    make(rng) {
      const [a, b, c] = [nz(rng, -40, 40), nz(rng, -40, 40), nz(rng, 2, 40)];
      return number(`Work out $${br(a)} \\times 1 + (${b} + 0) + (${c} + (-${c}))$.`, a + b, {
        explanation: `Multiplying by 1 and adding 0 change nothing, and ${c} + (−${c}) is 0. What is left is ${signed(a)} + ${b < 0 ? `(${signed(b)})` : b} = ${signed(a + b)}.`,
        hints: ["Which parts change nothing?", "A number plus its opposite is 0."],
        check: `${a} * 1 + (${b} + 0) + (${c} + (-${c}))`,
      });
    },
  }),
  quick({
    id: "num.identities.opposite-of",
    concept: "num.identities",
    slot: "laws-which-law",
    make(rng) {
      const a = rng.int(2, 30);
      let b = rng.int(2, 30);
      if (b === a) b += 3;
      return number(`What is the opposite of $${a} - ${b}$?`, b - a, {
        explanation: `${a} − ${b} = ${signed(a - b)}. Its opposite is the number that adds to it to make 0: ${signed(b - a)}, which is ${b} − ${a}.`,
        hints: ["Work out the subtraction first.", "The opposite is on the other side of 0, the same distance away."],
        check: `-(${a} - ${b})`,
      });
    },
  }),
  quick({
    id: "num.identities.times-zero",
    concept: "num.identities",
    slot: "laws-which-law",
    difficulty: -0.5,
    seconds: 30,
    make(rng) {
      const [a, b, c, d] = [rng.int(11, 99), rng.int(11, 99), rng.int(2, 9), nz(rng, -50, 50)];
      return number(`Work out $${a} \\times ${b} \\times 0 \\times ${c} + ${br(d)}$.`, d, {
        explanation: `A product with 0 in it is 0, whatever the other factors are, so the product vanishes and only ${signed(d)} is left.`,
        hints: ["Do you need to multiply the big numbers at all?", "Anything times 0 is 0."],
        check: `${a} * ${b} * 0 * ${c} + ${br(d)}`,
      });
    },
  }),
  quick({
    id: "num.identities.solve",
    concept: "num.identities",
    slot: "laws-which-law",
    make(rng) {
      const a = nz(rng, -30, 30);
      const b = nz(rng, -30, 30);
      return number(`Find the number $x$ that makes $x + ${br(a)} + ${br(b)} = ${b}$ true.`, -a, {
        explanation: `x + ${signed(a)} + ${signed(b)} = ${signed(b)} means x + ${signed(a)} adds nothing, so x + ${signed(a)} = 0. The only number that adds to ${signed(a)} to make 0 is its opposite, ${signed(-a)}.`,
        hints: [
          "What must x + the first number be, for the total to stay at the last number?",
          "Every number has exactly one opposite.",
        ],
        check: `-(${a})`,
      });
    },
  }),
  quick({
    id: "num.identities.cancel",
    concept: "num.identities",
    slot: "laws-which-law",
    make(rng) {
      const a = rng.int(12, 99);
      const c = rng.int(12, 99);
      const d = nz(rng, -20, 20);
      return number(`Work out $${a} \\times ${c} + (-${a}) \\times ${c} + ${br(d)}$.`, d, {
        explanation: `By the distributive law, ${a} × ${c} + (−${a}) × ${c} = (${a} + (−${a})) × ${c} = 0 × ${c} = 0. So the answer is ${signed(d)}.`,
        hints: ["Do the first two products share a factor?", `What is ${a} + (−${a})?`],
        check: `${a} * ${c} + (-${a}) * ${c} + ${br(d)}`,
      });
    },
  }),
  quick({
    id: "num.identities.box-sign",
    concept: "num.identities",
    slot: "laws-which-law",
    seconds: 30,
    make(rng) {
      const a = rng.int(2, 99);
      const b = rng.int(2, 99);
      const forms = [
        {
          tex: `\\square \\times ${a} = -${a}`,
          value: -1,
          check: `-${a} // ${a}`,
          why: `Multiplying by −1 gives the opposite, so the box is −1.`,
        },
        {
          tex: `${a} \\times \\square \\times ${b} = ${a} \\times ${b}`,
          value: 1,
          check: `(${a} * ${b}) // (${a} * ${b})`,
          why: "Multiplying by 1 changes nothing, so the box is 1.",
        },
        {
          tex: `(${a} - ${b}) \\times \\square = 0`,
          value: 0,
          check: `0 // (${a} - ${b})`,
          why: `${a} − ${b} is not 0, so only multiplying by 0 makes 0.`,
        },
        {
          tex: `${a} + \\square - ${a} = ${b}`,
          value: b,
          check: `${b} - ${a} + ${a}`,
          why: `${a} and −${a} cancel, so the box must be ${b}.`,
        },
        {
          tex: `-(-${a}) + \\square = 0`,
          value: -a,
          check: `-(-(-${a}))`,
          why: `−(−${a}) is ${a}, and its opposite is −${a}.`,
        },
      ];
      if (a === b) forms.splice(2, 1);
      const form = rng.pick(forms);
      return number(`What number goes in the box? $${form.tex}$`, form.value, {
        explanation: form.why,
        hints: [
          "Which numbers change nothing when you add them or multiply by them?",
          "Every number has an opposite that adds to it to make 0.",
        ],
        check: form.check,
      });
    },
  }),
  short({
    id: "num.identities.zero-proof",
    seconds: 90,
    concept: "num.identities",
    slot: "laws-which-law",
    version: "2",
    make(rng) {
      const a = rng.int(2, 99);
      const proofLines = [
        "0 = 0 + 0",
        `${a} \\times 0 = ${a} \\times (0 + 0)`,
        `${a} \\times (0 + 0) = ${a} \\times 0 + ${a} \\times 0`,
        `0 = ${a} \\times 0`,
      ];
      const asked = rng.pick([
        {
          law: "the fact that adding 0 changes nothing",
          line: 1,
          why: "Line 1 says 0 = 0 + 0, which holds because adding 0 to a number changes nothing. Line 2 then uses line 1 to rewrite the 0.",
        },
        {
          law: "the distributive law",
          line: 3,
          why: `Line 3 multiplies ${a} by the sum 0 + 0 and splits it into two products, ${a} × 0 + ${a} × 0: that is the distributive law, a(b + c) = ab + ac.`,
        },
        {
          law: "the fact that every number has an opposite",
          line: 4,
          why: `Line 4 adds the opposite of ${a} × 0 to both sides of line 3. A number plus its opposite is 0, so one side becomes 0 and the other ${a} × 0.`,
        },
      ]);
      const listed = proofLines.map((tex, i) => `${i + 1}. $${tex}$`).join("\n");
      return number(
        `Here is a proof that $${a} \\times 0 = 0$, one step to a line:\n\n${listed}\n\nLine 4 adds the opposite of $${a} \\times 0$ to both sides of line 3. Which line is the first to use ${asked.law}? Type its number.`,
        asked.line,
        {
          check: String(asked.line),
          explanation: asked.why,
          hints: [
            "Compare each line with the one before it: what changed?",
            "Was a 0 rewritten, a product split over a sum, or something cancelled?",
          ],
        },
      );
    },
  }),
  short({
    id: "num.identities.chain",
    seconds: 75,
    concept: "num.identities",
    slot: "laws-which-law",
    make(rng) {
      const [a, b, c] = [rng.int(11, 99), nz(rng, -30, 30), rng.int(2, 60)];
      return number(`Work out $(${a} + (-${a})) \\times ${br(b)} + 1 \\times ${c} - 0$.`, c, {
        explanation: `${a} + (−${a}) = 0, and 0 times anything is 0. Then 1 × ${c} is ${c}, and taking away 0 changes nothing. The answer is ${c}.`,
        hints: ["Start inside the brackets.", "Which parts leave things unchanged?"],
        check: `(${a} + (-${a})) * ${br(b)} + 1 * ${c} - 0`,
      });
    },
  }),
  short({
    id: "num.identities.opposites-sum",
    seconds: 75,
    concept: "num.identities",
    slot: "laws-which-law",
    make(rng) {
      const [a, b, c] = [nz(rng, -40, 40), nz(rng, -40, 40), nz(rng, -40, 40)];
      return number(`Add together: $${a}$, its opposite, $${b}$, and the opposite of $${c}$.`, b - c, {
        explanation: `${signed(a)} and its opposite add to 0. The opposite of ${signed(c)} is ${signed(-c)}. So the total is ${signed(b)} + ${-c < 0 ? `(${signed(-c)})` : -c} = ${signed(b - c)}.`,
        hints: [
          "What do a number and its opposite add to?",
          "Write down the opposite of the last number before adding.",
        ],
        check: `${a} + (-(${a})) + ${br(b)} + (-(${c}))`,
      });
    },
  }),
  short({
    id: "num.identities.simplify",
    seconds: 105,
    concept: "num.identities",
    slot: "laws-which-law",
    make(rng) {
      const v = rng.pick(UNKNOWNS);
      const a = rng.int(2, 9);
      const b = rng.int(2, 30);
      const c = nz(rng, -9, 9);
      return expression(`Simplify $${a}(${v} + 0) + ${b} \\times 1 + (-${b}) + 0 \\times ${br(c)}$.`, `${a}${v}`, {
        explanation: `Adding 0 and multiplying by 1 change nothing, ${b} + (−${b}) is 0, and 0 × ${signed(c)} is 0. All that is left is ${a}${v}.`,
        hints: ["Cross out every part that changes nothing.", "A number plus its opposite is 0."],
        check: `${a} * (${v} + 0) + ${b} * 1 + (-${b}) + 0 * ${br(c)}`,
      });
    },
  }),

  // The order of operations.
  quick({
    id: "num.order-of-operations.divide-first",
    concept: "num.order-of-operations",
    slot: "laws-order",
    make(rng) {
      const b = rng.int(2, 9);
      const c = rng.int(2, 9);
      const a = b * rng.int(2, 12);
      return number(`Work out $${a} \\div ${b} \\times ${c}$.`, (a / b) * c, {
        explanation: `Division and multiplication come together, from left to right: ${a} ÷ ${b} = ${a / b}, then ${a / b} × ${c} = ${(a / b) * c}.`,
        hints: ["× and ÷ are at the same level.", "At the same level, work from the left."],
        check: `${a} // ${b} * ${c}`,
      });
    },
  }),
  quick({
    id: "num.order-of-operations.power-first",
    concept: "num.order-of-operations",
    slot: "laws-order",
    make(rng) {
      const [a, b, c] = [rng.int(2, 30), rng.int(2, 9), rng.int(2, 6)];
      return number(`Work out $${a} + ${b}^2 \\times ${c}$.`, a + b * b * c, {
        explanation: `Powers first: ${b}² = ${b * b}. Then multiply, ${b * b} × ${c} = ${b * b * c}, and last add: ${a} + ${b * b * c} = ${a + b * b * c}.`,
        hints: ["Which comes first: the power, the × or the +?", "Orders, then multiplication, then addition."],
        check: `${a} + ${b} ** 2 * ${c}`,
      });
    },
  }),
  quick({
    id: "num.order-of-operations.minus-square",
    concept: "num.order-of-operations",
    slot: "laws-order",
    make(rng) {
      const a = rng.int(2, 12);
      const b = rng.int(1, 150);
      const bracketed = rng.next() < 0.5;
      const value = bracketed ? a * a - b : b - a * a;
      return number(bracketed ? `Work out $(-${a})^2 - ${b}$.` : `Work out $-${a}^2 + ${b}$.`, value, {
        explanation: bracketed
          ? `The brackets make −${a} the number being squared: (−${a})² = ${a * a}. Then ${a * a} − ${b} = ${signed(value)}.`
          : `A power comes before the minus sign in front, so −${a}² = −(${a}²) = −${a * a}. Then −${a * a} + ${b} = ${signed(value)}.`,
        hints: ["Is the minus sign inside the power or outside it?", "−x² means the opposite of x²."],
        check: bracketed ? `(-${a}) ** 2 - ${b}` : `-${a} ** 2 + ${b}`,
      });
    },
  }),
  quick({
    id: "num.order-of-operations.bracket-power",
    concept: "num.order-of-operations",
    slot: "laws-order",
    make(rng) {
      const [a, b, c, d] = [rng.int(2, 5), rng.int(1, 6), rng.int(1, 6), rng.int(1, 30)];
      const value = a * (b + c) ** 2 - d;
      return number(`Work out $${a} \\times (${b} + ${c})^2 - ${d}$.`, value, {
        explanation: `Brackets first: ${b} + ${c} = ${b + c}. Then the power, ${(b + c) ** 2}, then multiply, ${a * (b + c) ** 2}, then subtract: ${signed(value)}.`,
        hints: ["Brackets, then the power, then ×, then −.", "Square the bracket before multiplying."],
        check: `${a} * (${b} + ${c}) ** 2 - ${d}`,
      });
    },
  }),
  short({
    id: "num.order-of-operations.best-brackets",
    seconds: 90,
    concept: "num.order-of-operations",
    slot: "laws-order",
    difficulty: 1,
    make(rng) {
      const [a, b, c, d] = [rng.int(2, 9), rng.int(2, 9), rng.int(3, 12), rng.int(1, 9)];
      const options = [a + b * c - d, (a + b) * c - d, a + b * (c - d)];
      const best = Math.max(...options);
      return number(
        `Add one pair of brackets to $${a} + ${b} \\times ${c} - ${d}$ to make its value as large as possible. What is that value?`,
        best,
        {
          explanation: `Without brackets it is ${options[0]}. Brackets round ${a} + ${b} give ${options[1]}, and round ${c} − ${d} give ${options[2]}. Any other place changes nothing, so the largest is ${best}.`,
          hints: [
            "Where can brackets change the order things are done in?",
            "Work out each possible placing and compare.",
          ],
          check: `max(${a} + ${b} * ${c} - ${d}, (${a} + ${b}) * ${c} - ${d}, ${a} + ${b} * (${c} - ${d}))`,
        },
      );
    },
  }),
  short({
    id: "num.order-of-operations.polynomial",
    seconds: 75,
    concept: "num.order-of-operations",
    slot: "laws-order",
    make(rng) {
      const [p, q, r] = [rng.int(1, 5), rng.int(-6, 6), rng.int(-9, 9)];
      const x = nz(rng, -5, 5);
      const value = p * x * x + q * x + r;
      const shown = `${p === 1 ? "" : p}x^2 ${q < 0 ? "-" : "+"} ${Math.abs(q) === 1 ? "" : Math.abs(q)}x ${r < 0 ? "-" : "+"} ${Math.abs(r)}`;
      return number(`Work out $${shown}$ when $x = ${x}$.`, value, {
        explanation: `Put ${signed(x)} in for x, with brackets: ${p}(${signed(x)})² ${q < 0 ? "−" : "+"} ${Math.abs(q)}(${signed(x)}) ${r < 0 ? "−" : "+"} ${Math.abs(r)}. The power comes first, (${signed(x)})² = ${x * x}, then the products, then the sum: ${signed(value)}.`,
        hints: ["Put the number in with brackets round it.", "A negative number squared is positive."],
        check: `${p} * (${x}) ** 2 + ${br(q)} * (${x}) + ${br(r)}`,
      });
    },
  }),
  short({
    id: "num.order-of-operations.nested",
    seconds: 75,
    concept: "num.order-of-operations",
    slot: "laws-associative",
    make(rng) {
      const [a, b, c, d] = [rng.int(20, 60), rng.int(5, 30), rng.int(2, 20), rng.int(1, 15)];
      const value = a - (b - (c - d));
      return number(`Work out $${a} - [${b} - (${c} - ${d})]$.`, value, {
        explanation: `Innermost brackets first: ${c} − ${d} = ${signed(c - d)}. Then ${b} − ${c - d < 0 ? `(${signed(c - d)})` : c - d} = ${b - (c - d)}. Last, ${a} − ${b - (c - d)} = ${signed(value)}.`,
        hints: ["Start with the innermost brackets.", "Subtracting a negative adds."],
        check: `${a} - (${b} - (${c} - ${d}))`,
      });
    },
  }),
  short({
    id: "num.order-of-operations.long",
    seconds: 75,
    concept: "num.order-of-operations",
    slot: "laws-order",
    make(rng) {
      const [a, b, c, e] = [rng.int(2, 30), rng.int(2, 9), rng.int(2, 6), rng.int(1, 20)];
      const divisors = [2, 3, 4, 6].filter((x) => (b * c * c) % x === 0);
      const d = rng.pick(divisors.length > 0 ? divisors : [b]);
      const value = a + (b * c * c) / d - e;
      return number(`Work out $${a} + ${b} \\times ${c}^2 \\div ${d} - ${e}$.`, value, {
        explanation: `The power first: ${c}² = ${c * c}. Then × and ÷ from the left: ${b} × ${c * c} = ${b * c * c}, and ${b * c * c} ÷ ${d} = ${(b * c * c) / d}. Then + and − from the left: ${signed(value)}.`,
        hints: ["Powers first.", "Then × and ÷ from left to right, and last + and −."],
        check: `${a} + ${b} * ${c} ** 2 // ${d} - ${e}`,
      });
    },
  }),

  // Why a minus times a minus is a plus.
  quick({
    id: "num.sign-proof.last-step",
    concept: "num.sign-proof",
    slot: "laws-which-law",
    make(rng) {
      const [a, b] = [rng.int(2, 12), rng.int(2, 12)];
      return number(
        `A proof reaches $0 = -${a * b} + (-${a}) \\times (-${b})$. So $(-${a}) \\times (-${b})$ is the number that adds to $-${a * b}$ to make 0. What number is it?`,
        a * b,
        {
          explanation: `The only number that adds to −${a * b} to make 0 is its opposite, ${a * b}. So (−${a}) × (−${b}) = ${a * b}.`,
          hints: ["Which number adds to a number to make 0?", `What is the opposite of −${a * b}?`],
          check: `(-${a}) * (-${b})`,
        },
      );
    },
  }),
  quick({
    id: "num.sign-proof.spread",
    concept: "num.sign-proof",
    slot: "laws-which-law",
    make(rng) {
      const [a, b, c] = [rng.int(2, 9), rng.int(2, 12), rng.int(2, 12)];
      const value = -a * (b - c);
      return number(`Work out $(-${a}) \\times ${b} + (-${a}) \\times (-${c})$.`, value, {
        explanation: `(−${a}) × ${b} = −${a * b}, and (−${a}) × (−${c}) = ${a * c}, as the proof shows. So the total is −${a * b} + ${a * c} = ${signed(value)}.`,
        hints: ["Work out each product with the sign rule.", "Then add, moving along the number line."],
        check: `(-${a}) * ${b} + (-${a}) * (-${c})`,
      });
    },
  }),
  quick({
    id: "num.sign-proof.minus-ones",
    concept: "num.sign-proof",
    slot: "laws-which-law",
    seconds: 30,
    make(rng) {
      const n = rng.int(2, 9);
      const k = rng.int(2, 9);
      const value = (-1) ** n * k;
      return number(`Work out $${Array.from({ length: n }, () => "(-1)").join(" \\times ")} \\times ${k}$.`, value, {
        explanation: `Each pair of (−1)s multiplies to 1, as the proof shows. With ${n} of them there ${n % 2 ? "is one left over, so the result is −" + k : "are none left over, so the result is " + k}.`,
        hints: ["(−1) × (−1) = 1.", "Pair them up: is one left over?"],
        check: `(-1) ** ${n} * ${k}`,
      });
    },
  }),
  quick({
    id: "num.sign-proof.three",
    concept: "num.sign-proof",
    slot: "laws-which-law",
    make(rng) {
      const [a, b, c] = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 6)];
      return number(`Work out $(-${a}) \\times (-${b}) \\times (-${c})$.`, -a * b * c, {
        explanation: `(−${a}) × (−${b}) = ${a * b}, a minus times a minus. Then ${a * b} × (−${c}) = −${a * b * c}.`,
        hints: ["Multiply two at a time.", "The first two negatives make a positive."],
        check: `(-${a}) * (-${b}) * (-${c})`,
      });
    },
  }),
  quick({
    id: "num.sign-proof.double-opposite",
    concept: "num.sign-proof",
    slot: "laws-which-law",
    seconds: 30,
    make(rng) {
      const a = rng.int(2, 60);
      const b = nz(rng, -30, 30);
      const n = rng.int(2, 4);
      const value = (-1) ** n * a + b;
      return number(`Work out $${"-(".repeat(n)}${a}${")".repeat(n)} + ${br(b)}$.`, value, {
        explanation: `Each minus sign takes the opposite, and the opposite of an opposite is the number itself. ${n} minus signs ${n % 2 ? "leave one over, giving −" + a : "cancel in pairs, giving " + a}, and then adding ${signed(b)} gives ${signed(value)}.`,
        hints: ["The opposite of the opposite of a number is the number.", "Count the minus signs: odd or even?"],
        check: `${"-(".repeat(n)}${a}${")".repeat(n)} + ${br(b)}`,
      });
    },
  }),
  quick({
    id: "num.sign-proof.which-step",
    concept: "num.sign-proof",
    slot: "laws-which-law",
    make(rng) {
      const a = rng.int(2, 40);
      const lines = [
        `0 = (-${a}) \\times 0`,
        `0 = (-${a}) \\times \\big(1 + (-1)\\big)`,
        `0 = (-${a}) \\times 1 + (-${a}) \\times (-1)`,
        `0 = -${a} + (-${a}) \\times (-1)`,
      ];
      const at = rng.int(0, 2);
      return choice(
        rng,
        `A proof that $(-${a}) \\times (-1) = ${a}$ has just written $${lines[at]}$. Which line comes next?`,
        `$${lines[at + 1]}$`,
        lines
          .filter((_, i) => i !== at + 1 && i !== at)
          .map((l) => `$${l}$`)
          .concat([`$0 = ${a} + (-${a}) \\times (-1)$`]),
        {
          explanation: [
            "Next, 0 is written as 1 + (−1), a number plus its opposite.",
            "Next, the distributive law splits the product over the sum.",
            `Next, multiplying by 1 changes nothing, so (−${a}) × 1 is −${a}.`,
          ][at],
          hints: [
            "Each line makes one small change to the line before.",
            "The order is: write 0 as a sum, spread the product, then tidy up.",
          ],
        },
      );
    },
  }),
  short({
    id: "num.identities.undo",
    seconds: 75,
    concept: "num.identities",
    slot: "laws-which-law",
    make(rng) {
      const [x, a, b] = [nz(rng, -40, 40), rng.int(2, 60), rng.pick([2, 3, 4, 5, -2, -3])];
      return number(
        `Start with a number. Add ${a}, multiply by 1, add $-${a}$, multiply by $${b}$, then add 0. The result is $${x * b}$. What was the number you started with?`,
        x,
        {
          explanation: `Adding ${a} and then −${a} adds 0 overall, and multiplying by 1 or adding 0 changes nothing. So the only real step is multiplying by ${b}, and ${x * b} ÷ ${b} = ${x}.`,
          hints: ["Cross out every step that changes nothing.", "Which step is left, and how do you undo it?"],
          check: `${x * b} / ${br(b)}`,
        },
      );
    },
  }),
  short({
    id: "num.sign-proof.bracket-value",
    seconds: 75,
    concept: "num.sign-proof",
    slot: "laws-which-law",
    make(rng) {
      const [a, b, c] = [rng.int(2, 9), rng.int(1, 20), rng.int(1, 20)];
      return number(
        `The distributive law turns $(-${a}) \\times (${b} - ${c})$ into $(-${a}) \\times ${b} + (-${a}) \\times (-${c})$. Work out the value.`,
        -a * (b - c),
        {
          explanation: `(−${a}) × ${b} = −${a * b}, and (−${a}) × (−${c}) = ${a * c}, since a minus times a minus is a plus. So the value is −${a * b} + ${a * c} = ${signed(-a * (b - c))}, the same as (−${a}) × ${signed(b - c)}.`,
          hints: ["Work out each product separately.", "What sign does a minus times a minus give?"],
          check: `(-${a}) * ${b} + (-${a}) * (-${c})`,
        },
      );
    },
  }),
  short({
    id: "num.sign-proof.what-if",
    seconds: 90,
    concept: "num.sign-proof",
    slot: "laws-which-law",
    difficulty: 1,
    make(rng) {
      const [a, b] = [rng.int(2, 9), rng.int(2, 9)];
      return number(
        `Suppose, against the rule, that $(-${a}) \\times (-${b})$ were $-${a * b}$. Then the distributive law would make $(-${a}) \\times \\big(${b} + (-${b})\\big) = (-${a}) \\times ${b} + (-${a}) \\times (-${b})$ equal what? (The left side is really 0.)`,
        -2 * a * b,
        {
          explanation: `With that supposed rule, (−${a}) × ${b} + (−${a}) × (−${b}) would be −${a * b} + (−${a * b}) = −${2 * a * b}. But the left side is (−${a}) × 0 = 0, and 0 is not −${2 * a * b}. So the supposed rule breaks the distributive law, and (−${a}) × (−${b}) must be ${a * b}.`,
          hints: ["Use the supposed value for the second product.", "Add the two products."],
          check: `(-${a}) * ${b} + (-${a * b})`,
        },
      );
    },
  }),
  short({
    id: "num.sign-proof.expand",
    seconds: 105,
    concept: "num.sign-proof",
    slot: "laws-which-law",
    make(rng) {
      const v = rng.pick(UNKNOWNS);
      const a = rng.int(2, 9);
      const b = rng.int(1, 12);
      return expression(`Expand $-${a}(${v} - ${b})$.`, linear(-a, v, a * b), {
        form: "expanded",
        explanation: `Multiply each term by −${a}: −${a} × ${v} = −${a}${v}, and −${a} × (−${b}) = ${a * b}, a minus times a minus. So the answer is −${a}${v} + ${a * b}.`,
        hints: [`Multiply both terms in the bracket by −${a}.`, `What is −${a} × (−${b})?`],
        check: `-${a} * (${v} - ${b})`,
      });
    },
  }),
  short({
    id: "num.sign-proof.take-away-bracket",
    seconds: 105,
    concept: "num.sign-proof",
    slot: "laws-which-law",
    make(rng) {
      const v = rng.pick(UNKNOWNS);
      const c = rng.int(2, 20);
      const a = rng.int(1, 15);
      return expression(`Simplify $${c} - (${v} - ${a})$, leaving no brackets.`, linear(-1, v, c + a), {
        form: "expanded",
        explanation: `Taking away the bracket multiplies each term in it by −1: −${v} and −1 × (−${a}) = +${a}. So ${c} − ${v} + ${a} = ${c + a} − ${v}.`,
        hints: ["A minus sign in front of a bracket is a −1 multiplying it.", `What is −1 × (−${a})?`],
        check: `${c} - (${v} - ${a})`,
      });
    },
  }),
];

/** A whole number from lo to hi that is not 0. */
function nz(rng: { int(lo: number, hi: number): number }, lo: number, hi: number) {
  const n = rng.int(lo, hi);
  return n === 0 ? hi : n;
}

export const generators = generated([...templates, ...more]);
