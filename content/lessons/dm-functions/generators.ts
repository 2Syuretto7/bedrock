import "server-only";
import { mistakes } from "@/content/algebra";
import { counted, number, quick, short, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const PRODUCT = "__import__('itertools').product";

const falling = (n: number, m: number) => Array.from({ length: m }, (_, i) => n - i).reduce((p, x) => p * x, 1);
const binom = (n: number, k: number): number => (k < 0 || k > n ? 0 : k === 0 ? 1 : (binom(n - 1, k - 1) * n) / k);

/** A set of consecutive whole numbers in TeX: listed in full when short, with dots when long. */
const upto = (lo: number, hi: number) =>
  hi - lo >= 4
    ? `\\{${lo}, ${lo + 1}, \\dots, ${hi}\\}`
    : `\\{${Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).join(", ")}\\}`;

/** Rules on Z for composing, as TeX, Python and a value. */
const MAPS = [
  { tex: "x + 3", python: "x + 3", of: (x: number) => x + 3 },
  { tex: "x - 2", python: "x - 2", of: (x: number) => x - 2 },
  { tex: "2x", python: "2 * x", of: (x: number) => 2 * x },
  { tex: "3x - 1", python: "3 * x - 1", of: (x: number) => 3 * x - 1 },
  { tex: "x^2", python: "x * x", of: (x: number) => x * x },
  { tex: "-x", python: "-x", of: (x: number) => -x },
  { tex: "x^2 - x", python: "x * x - x", of: (x: number) => x * x - x },
] as const;

const templates: Generator[] = [
  // Functions.
  quick({
    id: "dm.functions.image",
    concept: "dm.functions",
    slot: "fn-define",
    seconds: 50,
    make(rng) {
      const k = rng.int(3, 7);
      const a = rng.int(1, k - 1);
      const b = rng.int(0, k - 1);
      const top = rng.int(5, 9);
      const images = Array.from({ length: top }, (_, i) => (a * (i + 1) + b) % k);
      const size = new Set(images).size;
      const kind = rng.pick(["image", "missed"] as const);
      const value = kind === "image" ? size : k - size;
      const item = number(
        `$f : ${upto(1, top)} \\to ${upto(0, k - 1)}$ is $f(x) = (${a === 1 ? "" : a}x${b === 0 ? "" : ` + ${b}`}) \\bmod ${k}$. How many elements of the codomain are ${kind === "image" ? "in the image" : "not in the image"}?`,
        value,
        {
          check: `${kind === "image" ? "" : `${k} - `}len({(${a} * x + ${b}) % ${k} for x in range(1, ${top + 1})})`,
          explanation: `The outputs for x = 1 to ${top} are ${images.join(", ")}, so the image is {${[...new Set(images)].sort((p, q) => p - q).join(", ")}}, ${size} of the ${k} elements of the codomain.`,
          hints: ["Work out the outputs one at a time.", "The image is the set of outputs."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(kind === "image" ? k - size : size),
          String(top),
          String(k),
          String(value + 1),
        ]),
      };
    },
  }),
  quick({
    id: "dm.functions.compose",
    concept: "dm.functions",
    slot: "fn-compose",
    seconds: 40,
    make(rng) {
      const [f, g] = rng.shuffle([...MAPS]).slice(0, 2);
      const x = rng.int(-4, 5);
      const order = rng.pick(["gf", "fg", "ff"] as const);
      const value = order === "gf" ? g.of(f.of(x)) : order === "fg" ? f.of(g.of(x)) : f.of(f.of(x));
      const other = order === "gf" ? f.of(g.of(x)) : order === "fg" ? g.of(f.of(x)) : g.of(g.of(x));
      const tex = order === "gf" ? "g \\circ f" : order === "fg" ? "f \\circ g" : "f \\circ f";
      const item = number(
        `$f(x) = ${f.tex}$ and $g(x) = ${g.tex}$ on $\\mathbb{Z}$. What is $(${tex})(${x})$?`,
        value,
        {
          check: `(lambda f, g: ${order === "gf" ? "g(f" : order === "fg" ? "f(g" : "f(f"}(${x})))(lambda x: ${f.python}, lambda x: ${g.python})`,
          explanation:
            order === "gf"
              ? `First f, then g: f(${x}) = ${f.of(x)}, and g(${f.of(x)}) = ${value}.`
              : order === "fg"
                ? `First g, then f: g(${x}) = ${g.of(x)}, and f(${g.of(x)}) = ${value}.`
                : `f twice: f(${x}) = ${f.of(x)}, and f(${f.of(x)}) = ${value}.`,
          hints: ["Which function acts first?", "Work from the right."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(other),
          String(order === "ff" ? f.of(x) : f.of(x) + g.of(x)),
          String(order === "gf" ? g.of(x) : f.of(x)),
          String(f.of(x) * g.of(x)),
          String(value + 1),
        ]),
      };
    },
  }),
  short({
    id: "dm.functions.preimage",
    concept: "dm.functions",
    slot: "fn-define",
    seconds: 75,
    make(rng) {
      const k = rng.int(4, 9);
      const power = rng.pick([1, 2, 3] as const);
      const top = rng.int(12, 30);
      const of = (x: number) => (power === 1 ? (2 * x + 1) % k : x ** power % k);
      const outputs = Array.from({ length: top }, (_, i) => of(i + 1));
      const target = rng.pick(outputs);
      const value = outputs.filter((v) => v === target).length;
      const rule = power === 1 ? `(2x + 1) \\bmod ${k}` : `x^${power} \\bmod ${k}`;
      return number(
        `$f : ${upto(1, top)} \\to ${upto(0, k - 1)}$ is $f(x) = ${rule}$. How many elements has the preimage $f^{-1}(\\{${target}\\})$?`,
        value,
        {
          check: `sum(1 for x in range(1, ${top + 1}) if ${power === 1 ? `(2 * x + 1) % ${k}` : `x ** ${power} % ${k}`} == ${target})`,
          explanation: `The preimage is every x with f(x) = ${target}: ${Array.from({ length: top }, (_, i) => i + 1)
            .filter((x) => of(x) === target)
            .join(", ")}. That is ${counted(value, "element")}.`,
          hints: [
            "f(x) depends only on x modulo the modulus: find which remainders work.",
            "Then count those x up to the top.",
          ],
        },
      );
    },
  }),

  // Injective, surjective and bijective.
  quick({
    id: "dm.functions.count",
    concept: "dm.injective-surjective",
    slot: "fn-count",
    seconds: 45,
    make(rng) {
      const m = rng.int(2, 5);
      const n = rng.int(m, 7);
      const injective = rng.int(0, 1) === 1;
      const value = injective ? falling(n, m) : n ** m;
      const item = number(
        `How many ${injective ? "injective functions" : "functions"} are there from a set of ${m} elements to a set of ${n} elements?`,
        value,
        {
          check: injective
            ? `sum(1 for f in ${PRODUCT}(range(${n}), repeat=${m}) if len(set(f)) == ${m})`
            : `len(list(${PRODUCT}(range(${n}), repeat=${m})))`,
          explanation: injective
            ? `The images must all differ: ${Array.from({ length: m }, (_, i) => n - i).join(" × ")} = ${value}.`
            : `Each of the ${m} elements has ${n} possible images, so there are ${n}^${m} = ${value}.`,
          hints: [
            "Choose an image for each element in turn.",
            injective ? "Each image must differ from those before." : "The images may repeat.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(m ** n),
          String(injective ? n ** m : falling(n, m)),
          String(binom(n, m)),
          String(m * n),
        ]),
      };
    },
  }),
  quick({
    id: "dm.injective-surjective.which",
    concept: "dm.injective-surjective",
    slot: "fn-kinds",
    seconds: 50,
    make(rng) {
      const k = rng.int(4, 9);
      const m = rng.pick([k, k, rng.int(2, k - 1), rng.int(k + 1, 2 * k)]);
      const a = rng.int(1, k - 1);
      const b = rng.int(0, k - 1);
      const outputs = Array.from({ length: m }, (_, x) => (a * x + b) % k);
      const injective = new Set(outputs).size === m;
      const surjective = new Set(outputs).size === k;
      const answer =
        injective && surjective ? "bijective" : injective ? "injective" : surjective ? "surjective" : "neither";
      const item = word(
        `$f : ${upto(0, m - 1)} \\to ${upto(0, k - 1)}$ is $f(x) = (${a === 1 ? "" : a}x${b === 0 ? "" : ` + ${b}`}) \\bmod ${k}$. Is $f$ injective only, surjective only, bijective, or neither?`,
        answer,
        {
          accept: answer === "injective" ? ["injective only"] : answer === "surjective" ? ["surjective only"] : [],
          check: `(lambda out, m, k: 'bijective' if len(out) == m == k else 'injective' if len(out) == m else 'surjective' if len(out) == k else 'neither')({(${a} * x + ${b}) % ${k} for x in range(${m})}, ${m}, ${k})`,
          explanation: `The outputs for x = 0 to ${m - 1} are ${outputs.join(", ")}: ${new Set(outputs).size} different values from ${m} inputs, in a codomain of ${k}. ${injective ? "No two inputs share an output" : "Some two inputs share an output"}, and ${surjective ? "every element of the codomain is reached" : "some element of the codomain is missed"}, so f is ${answer === "neither" ? "neither" : answer}.`,
          hints: ["Work out every output.", "Do two inputs share an output? Is some value never reached?"],
        },
      );
      return { ...item, wrong: ["injective", "surjective", "bijective", "neither"].filter((w) => w !== answer) };
    },
  }),
  quick({
    id: "dm.injective-surjective.inverse",
    concept: "dm.injective-surjective",
    slot: "fn-kinds",
    seconds: 45,
    make(rng) {
      const a = rng.pick([2, 3, 4, 5, -2, -3]);
      const b = rng.int(-9, 9);
      const x0 = rng.int(-6, 9);
      const y = a * x0 + b;
      const rule = `${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)}`;
      const item = number(
        `$f : \\mathbb{R} \\to \\mathbb{R}$, $f(x) = ${rule}$, is a bijection. What is $f^{-1}(${y})$?`,
        x0,
        {
          check: `(${y} - (${b})) / (${a})`,
          explanation: `f⁻¹(${y}) is the x with ${rule} = ${y}, so ${a}x = ${y} ${b < 0 ? "+" : "−"} ${Math.abs(b)} = ${y - b} and x = ${x0}.`,
          hints: ["f⁻¹(y) is the input that f sends to y.", "Solve for x."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(x0), [String(a * y + b), String(y - b), String(-x0), String(x0 + 1)]),
      };
    },
  }),
  short({
    id: "dm.functions.kinds",
    concept: "dm.injective-surjective",
    slot: "fn-count",
    seconds: 120,
    make(rng) {
      const kind = rng.pick(["onto", "not-injective", "fixed", "increasing"] as const);
      const m = rng.int(2, 5);
      const n = kind === "onto" ? rng.int(2, 3) : rng.int(Math.max(2, m), 6);
      const mm = kind === "onto" ? rng.int(n, 5) : m;
      let value: number;
      let words: string;
      let test: string;
      let why: string;
      if (kind === "onto") {
        value = n === 2 ? 2 ** mm - 2 : 3 ** mm - 3 * 2 ** mm + 3;
        words = `surjective functions from a set of ${mm} elements onto a set of ${n}`;
        test = `len(set(f)) == ${n}`;
        why =
          n === 2
            ? `All 2^${mm} = ${2 ** mm} functions, less the 2 that send everything to one element: ${value}.`
            : `By inclusion–exclusion on the elements missed: 3^${mm} − 3 × 2^${mm} + 3 × 1 = ${value}.`;
      } else if (kind === "not-injective") {
        value = n ** mm - falling(n, mm);
        words = `functions from a set of ${mm} elements to a set of ${n} that are not injective`;
        test = `len(set(f)) < ${mm}`;
        why = `All ${n}^${mm} = ${n ** mm} functions, less the ${falling(n, mm)} injective ones: ${value}.`;
      } else if (kind === "fixed") {
        value = n ** (mm - 1);
        words = `functions $f$ from $${upto(1, mm)}$ to $${upto(1, n)}$ with $f(1) = 1$`;
        test = "f[0] == 0";
        why = `f(1) is fixed, and ${mm === 2 ? "the other element" : `each of the other ${mm - 1} elements`} has ${n} choices: ${n}^${mm - 1} = ${value}.`;
      } else {
        value = binom(n, mm);
        words = `strictly increasing functions from $${upto(1, mm)}$ to $${upto(1, n)}$`;
        test = `all(f[i] < f[i + 1] for i in range(${mm - 1}))`;
        why = `A strictly increasing function is fixed by its set of ${mm} different values, which it takes in order: C(${n}, ${mm}) = ${value}.`;
      }
      return number(`How many ${words} are there?`, value, {
        check: `sum(1 for f in ${PRODUCT}(range(${n}), repeat=${mm}) if ${test})`,
        explanation: why,
        hints: [
          "Count all the functions first, or think what fixes one.",
          "Then take away, or choose, what the question asks.",
        ],
      });
    },
  }),

  // The pigeonhole principle.
  quick({
    id: "dm.pigeonhole.certain",
    concept: "dm.pigeonhole",
    slot: "ph-boxes",
    seconds: 45,
    make(rng) {
      const k = rng.int(3, 12);
      const kind = rng.pick([
        { boxes: 12, many: "people", share: "were born in the same month" },
        { boxes: 7, many: "people", share: "were born on the same day of the week" },
        { boxes: 10, many: "phone numbers", share: "end in the same digit" },
        { boxes: 24, many: "people", share: "were born in the same hour of the day" },
        { boxes: k, many: "integers", share: `leave the same remainder on division by ${k}` },
        { boxes: k, many: "integers", share: `leave the same remainder on division by ${k}` },
      ]);
      const r = rng.int(2, 4);
      const value = (r - 1) * kind.boxes + 1;
      const item = number(
        `What is the smallest number of ${kind.many} that makes it certain ${r === 2 ? "two" : r === 3 ? "three" : "four"} of them ${kind.share}?`,
        value,
        {
          check: `min(n for n in range(1, 400) if -(-n // ${kind.boxes}) >= ${r})`,
          explanation: `There are ${kind.boxes} boxes. ${(r - 1) * kind.boxes} could be ${r - 1} in each box, with no ${r} together, but ${value} put ${r} in some box.`,
          hints: ["What are the boxes, and how many are there?", "What is the most that could avoid it?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String((r - 1) * kind.boxes),
          String(r * kind.boxes),
          String(r * kind.boxes + 1),
          String(kind.boxes + r),
        ]),
      };
    },
  }),
  quick({
    id: "dm.pigeonhole.at-least",
    concept: "dm.pigeonhole",
    slot: "ph-boxes",
    seconds: 40,
    make(rng) {
      const k = rng.int(3, 11);
      const n = rng.int(k + 2, 9 * k);
      const value = Math.ceil(n / k);
      const item = number(
        `Among any ${n} integers, at least how many must leave the same remainder on division by ${k}?`,
        value,
        {
          check: `-(-${n} // ${k})`,
          explanation: `${n} integers go into ${k} boxes, one for each remainder, so some box holds at least ⌈${n}/${k}⌉ = ${value}.`,
          hints: ["How many remainders are there?", "Divide and round up."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [String(Math.floor(n / k)), String(value + 1), String(n - k), String(k)]),
      };
    },
  }),
  short({
    id: "dm.functions.pigeonhole",
    concept: "dm.pigeonhole",
    slot: "ph-boxes",
    seconds: 75,
    make(rng) {
      const kind = rng.pick(["guarantee", "fullest"] as const);
      if (kind === "guarantee") {
        const boxes = rng.int(3, 12);
        const r = rng.int(2, 5);
        const thing = rng.pick([
          { many: "socks", box: "colours" },
          { many: "beads", box: "colours" },
          { many: "integers", box: "remainders" },
          { many: "marbles", box: "colours" },
        ]);
        const value = boxes * (r - 1) + 1;
        const boxWords =
          thing.box === "remainders"
            ? `the ${boxes} possible remainders on division by ${boxes}`
            : `${boxes} ${thing.box}, and plenty of each,`;
        return number(
          `With ${boxWords}, how many ${thing.many} must be taken to be certain that ${r} of them share ${thing.box === "remainders" ? "a remainder" : `one of the ${thing.box}`}?`,
          value,
          {
            check: `max(n for n in range(200) if -(-n // ${boxes}) < ${r}) + 1`,
            explanation: `${boxes * (r - 1)} could be ${r - 1} of each of the ${boxes}, with no ${r} alike. One more forces ${r} in some box: ${value}.`,
            hints: ["What is the most you could take with no box getting enough?", "Then add one."],
          },
        );
      }
      const items = rng.int(20, 90);
      const boxes = rng.int(3, 9);
      const value = Math.ceil(items / boxes);
      return number(
        `${items} letters go into ${boxes} pigeonholes, however they are shared out. What is the largest m such that some pigeonhole must hold at least m letters?`,
        value,
        {
          check: `-(-${items} // ${boxes})`,
          explanation: `If every pigeonhole held ${value - 1} or fewer, they would hold at most ${boxes * (value - 1)} < ${items}. So some holds at least ⌈${items}/${boxes}⌉ = ${value}, and sharing them out evenly shows no more is certain.`,
          hints: ["Share the letters out as evenly as possible.", "The answer is a division rounded up."],
        },
      );
    },
  }),
];

export const generators = generated(templates);
