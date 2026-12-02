import "server-only";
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
        hints: ["Does the order change, the grouping change, or does a product spread over a sum?", "Commutative swaps; associative regroups; distributive spreads."],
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
        { tex: `${a} + \\square = ${a}`, value: 0, why: "Adding 0 leaves a number unchanged." },
        { tex: `${a} \\times \\square = ${a}`, value: 1, why: "Multiplying by 1 leaves a number unchanged." },
        { tex: `${a} + \\square = 0`, value: -a, why: `A number plus its opposite is 0, and the opposite of ${signed(a)} is ${signed(-a)}.` },
        { tex: `${a} \\times \\square = 0`, value: 0, why: "Only multiplying by 0 makes 0 from a number that is not 0." },
        { tex: `\\square - ${a < 0 ? `(${a})` : a} = 0`, value: a, why: `Subtracting a number from itself gives 0, so the box is ${signed(a)}.` },
      ];
      const form = rng.pick(forms);
      return {
        prompt: `What number goes in the box? $${form.tex}$`,
        question: { kind: "number" },
        key: { kind: "number", value: form.value },
        explanation: form.why,
        hints: ["Which number leaves things unchanged when you add it, and which when you multiply by it?", "Every number has an opposite that adds to it to make 0."],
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
        { tex: `(${a} - ${b}) \\times ${c} - ${d}^2`, py: `(${a} - ${b}) * ${c} - ${d} ** 2`, value: (a - b) * c - d * d },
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
        { tex: `(-${a}) \\times 0 = (-${a}) \\times \\big(${b} + (-${b})\\big)`, reason: "A number plus its opposite is zero" },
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
        hints: ["What changed between the two sides of the step?", "Was a 0 rewritten, or was a product spread over a sum?"],
      };
    },
  },
];

export const generators = generated(templates);
