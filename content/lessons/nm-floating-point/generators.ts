import "server-only";
import {
  biasOf,
  decodeFloat,
  FP16,
  FP32,
  nmpy,
  offered,
  opt,
  pick,
  roundDigits,
  say,
  sup,
  typed,
} from "@/content/numerical";
import { choice, quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const FP64 = { eb: 11, fb: 52 };
const FORMATS = [
  { name: "fp16", ...FP16 },
  { name: "fp32", ...FP32 },
  { name: "fp64", ...FP64 },
] as const;
const TINY = { eb: 4, fb: 3 };

/** x to 3 significant digits, or null when a tie decides it, so that no question hangs on how a machine breaks ties. */
function three(x: number): number | null {
  const [a, b] = [roundDigits(x, 3), roundDigits(x * (1 + 1e-9), 3)];
  const c = roundDigits(x * (1 - 1e-9), 3);
  return a === b && b === c ? a : null;
}

/** Questions on Floating point, each made afresh from a seed. */
const templates: Generator[] = [
  // The three fields.
  quick({
    id: "nm.ieee754.value",
    concept: "nm.ieee754",
    slot: "fp-fields",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const f = pick(rng, FORMATS);
        const bias = biasOf(f);
        const lead = rng.int(1, 7);
        const power = rng.int(-2, 5);
        const negative = rng.next() < 0.4;
        const significand = 1 + lead / 8;
        const value = (negative ? -1 : 1) * significand * 2 ** power;
        const bits = lead.toString(2).padStart(3, "0");
        return offered(
          `An ${f.name} number, with bias ${bias}, has sign ${negative ? 1 : 0}, exponent field ${bias + power} and a fraction that starts ${bits} and goes on with 0s. What is it?`,
          value,
          [
            (negative ? -1 : 1) * (lead / 8) * 2 ** power,
            value * 2,
            value / 2,
            -value,
            (negative ? -1 : 1) * (1 + lead / 10) * 2 ** power,
          ],
          {
            explanation: `The significand is 1.${bits} in binary, which is ${significand}, and the power is ${bias + power} − ${bias} = ${say(power)}. So it is ${say((negative ? -1 : 1) * significand)} × 2${sup(power)} = ${say(value, 6)}.`,
            hints: ["Take the bias from the exponent field.", "The significand is 1 and the fraction, read in binary."],
            check: nmpy(
              `val((${negative ? 1 : 0} << ${f.eb + f.fb}) | (${bias + power} << ${f.fb}) | (${lead} << ${f.fb - 3}), ${f.eb}, ${f.fb})`,
            ),
          },
          6,
        );
      }),
  }),
  quick({
    id: "nm.ieee754.exponent",
    concept: "nm.ieee754",
    slot: "fp-fields",
    seconds: 50,
    make: (rng) =>
      retry(() => {
        const f = pick(rng, FORMATS);
        const bias = biasOf(f);
        const power = rng.int(-4, 9);
        const x = pick(rng, [1, 1.25, 1.5, 1.75]) * 2 ** power;
        const field = bias + power;
        return offered(
          `What does the exponent field of ${opt(x, 8)} hold in ${f.name}, where the bias is ${bias}?`,
          field,
          [bias - power, field + 1, field - 1, Math.abs(power), Math.floor(x) + bias, bias],
          {
            explanation: `${opt(x, 8)} = ${opt(x / 2 ** power)} × 2${sup(power)}, so the field holds ${say(power)} + ${bias} = ${field}.`,
            hints: ["Write it as a number from 1 up to 2, times a power of 2.", "Add the bias to the power."],
            check: nmpy(`expo("${opt(x, 8)}") + ${2 ** (f.eb - 1) - 1}`),
          },
        );
      }),
  }),
  short({
    id: "nm.ieee754.pattern",
    concept: "nm.ieee754",
    slot: "fp-fields",
    seconds: 95,
    make: (rng) =>
      retry(() => {
        const [E, lead] = [rng.int(12, 21), rng.int(1, 15)];
        const negative = rng.next() < 0.5;
        const pattern = ((negative ? 1 : 0) << 15) | (E << 10) | (lead << 6);
        const { value } = decodeFloat(pattern, FP16);
        const text = pattern.toString(2).padStart(16, "0");
        const significand = 1 + lead / 16;
        return typed(
          `fp16 has 1 sign bit, 5 bits of exponent with bias 15, and 10 bits of fraction. What number is stored as \`${text[0]} ${text.slice(1, 6)} ${text.slice(6)}\`?`,
          value,
          {
            explanation: `${text.slice(1, 6)} is ${E}, so the power is ${say(E - 15)}. The significand is 1.${lead.toString(2).padStart(4, "0")}, which is ${significand}. So it is ${say((negative ? -1 : 1) * significand)} × 2${sup(E - 15)} = ${say(value, 8)}.`,
            hints: [
              "Read the exponent field as a whole number, and take 15 away.",
              "Then read the significand as 1 and the fraction.",
            ],
            check: nmpy(`val(0b${text}, 5, 10)`),
          },
          8,
        );
      }),
  }),

  // The special values.
  quick({
    id: "nm.special-values.kind",
    concept: "nm.special-values",
    slot: "fp-special",
    seconds: 40,
    make: (rng) => {
      const E = pick(rng, [0, 0, 15, 15, rng.int(1, 14)]);
      const fraction = rng.int(0, 7);
      const sign = rng.int(0, 1);
      const pattern = (sign << 7) | (E << 3) | fraction;
      const { kind } = decodeFloat(pattern, TINY);
      const text = pattern.toString(2).padStart(8, "0");
      const NAMES = {
        zero: "Zero",
        subnormal: "A subnormal",
        normal: "A normal number",
        infinity: "Infinity",
        NaN: "NaN",
      };
      const why = {
        zero: "The exponent and the fraction are all 0s: zero, whatever the sign.",
        subnormal: "The exponent is all 0s and the fraction is not: a subnormal, with a 0 in front of its fraction.",
        normal: "The exponent is neither all 0s nor all 1s, so this is a normal number.",
        infinity: "The exponent is all 1s and the fraction is 0: infinity, with the sign in front.",
        NaN: "The exponent is all 1s and the fraction is not 0: not a number.",
      }[kind];
      const others = rng.shuffle(Object.values(NAMES).filter((n) => n !== NAMES[kind]));
      return choice(
        rng,
        `An eight-bit float has 1 sign bit, 4 bits of exponent and 3 bits of fraction, laid out as in the lesson. What is \`${text[0]} ${text.slice(1, 5)} ${text.slice(5)}\`?`,
        NAMES[kind],
        others,
        {
          explanation: why,
          hints: ["Look at the exponent first: all 0s, all 1s or neither?", "Then ask whether the fraction is 0."],
          check: nmpy(
            `(lambda v: "NaN" if math.isnan(v) else "Infinity" if math.isinf(v) else "Zero" if v == 0 else "A subnormal" if abs(v) < F(1, 64) else "A normal number")(val(${pattern}, 4, 3))`,
          ),
        },
      );
    },
  }),
  quick({
    id: "nm.special-values.arithmetic",
    concept: "nm.special-values",
    slot: "fp-special",
    seconds: 40,
    make: (rng) => {
      const n = rng.int(2, 99);
      const inf = "\\infty";
      const [asked, right, why] = pick(rng, [
        [`${inf} - ${n}`, "Infinity", "Taking a finite number from infinity leaves infinity."],
        [`${n} - ${inf}`, "−Infinity", "Infinity is taken away, so the result is minus infinity."],
        [
          `${inf} \\times 0 + ${n}`,
          "NaN",
          "Infinity times 0 has no answer, so it is `NaN`, and adding to a `NaN` leaves it a `NaN`.",
        ],
        [
          `${inf} - ${inf} + ${n}`,
          "NaN",
          "Infinity less infinity has no answer, so it is `NaN`, and it stays a `NaN`.",
        ],
        [`\\frac{${n}}{${inf}}`, "0", "A finite number divided by infinity is 0."],
        [
          `\\frac{-${n}}{${inf}} + ${inf}`,
          "Infinity",
          "The first part is 0, with a minus sign, and adding infinity gives infinity.",
        ],
        [`-${n} \\times ${inf}`, "−Infinity", "The size is infinite and the signs differ, so it is minus infinity."],
        [
          `\\frac{${inf}}{${inf}} - ${n}`,
          "NaN",
          "Infinity over infinity has no answer, so it is `NaN`, and it stays a `NaN`.",
        ],
      ] as const);
      // The same sum in Python, whose infinities follow the hardware here.
      const python = asked
        .replace(/\\frac\{(.*?)\}\{(.*?)\}/, "$1 / $2")
        .replaceAll("\\infty", "I")
        .replaceAll("\\times", "*");
      return choice(
        rng,
        `What does floating-point hardware give for $${asked}$?`,
        right,
        ["Infinity", "−Infinity", "NaN", "0"].filter((o) => o !== right),
        {
          explanation: why,
          hints: ["Is the answer too large, or is there no answer?", "Once a `NaN` appears, it stays."],
          check: nmpy(
            `(lambda I: (lambda v: "NaN" if math.isnan(v) else "0" if v == 0 else "Infinity" if v > 0 else "−Infinity")(${python}))(math.inf)`,
          ),
        },
      );
    },
  }),
  short({
    id: "nm.special-values.count",
    concept: "nm.special-values",
    slot: "fp-special",
    seconds: 80,
    make: (rng) => {
      const [eb, fb] = [rng.int(3, 6), rng.int(2, 7)];
      const which = pick(rng, ["NaN", "subnormal", "finite"] as const);
      const count = which === "finite" ? 2 * (2 ** eb - 1) * 2 ** fb : 2 * (2 ** fb - 1);
      return typed(
        `A format has 1 sign bit, ${eb} bits of exponent and ${fb} bits of fraction, and follows the rules of the lesson. How many of its patterns are ${which === "NaN" ? "`NaN`" : which === "finite" ? "finite, counting both zeros" : "subnormal, counting neither zero"}?`,
        count,
        {
          explanation:
            which === "finite"
              ? `Only the exponent of all 1s is not finite, which leaves ${2 ** eb - 1} exponents, each with ${2 ** fb} fractions and 2 signs: ${count}.`
              : `The exponent is all ${which === "NaN" ? 1 : 0}s, the fraction is any of the ${2 ** fb - 1} that are not 0, and the sign is either: 2 × ${2 ** fb - 1} = ${count}.`,
          hints: ["Which exponent fields count?", "How many fractions go with each, and how many signs?"],
          check: nmpy(
            which === "NaN"
              ? `sum(1 for b in range(2 ** ${1 + eb + fb}) if math.isnan(val(b, ${eb}, ${fb})))`
              : which === "finite"
                ? `sum(1 for b in range(2 ** ${1 + eb + fb}) if math.isfinite(val(b, ${eb}, ${fb})))`
                : `sum(1 for b in range(2 ** ${1 + eb + fb}) if 0 < abs(val(b, ${eb}, ${fb})) < val(${2 ** fb}, ${eb}, ${fb}))`,
          ),
        },
      )!;
    },
  }),

  // Rounding.
  quick({
    id: "nm.rounding.gap",
    concept: "nm.rounding",
    slot: "fp-rounding",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const f = pick(rng, FORMATS);
        const e = rng.int(1, f.name === "fp16" ? 9 : 18);
        const x = 2 ** e + rng.int(1, 2 ** Math.min(e, 10) - 1);
        const k = f.fb - e;
        if (k <= 0 || (x & (x - 1)) === 0) return null;
        return offered(
          `${f.name} has ${f.fb} bits of fraction. Near ${x.toLocaleString("en-US")}, neighbouring ${f.name} numbers are $2^{-k}$ apart. What is $k$?`,
          k,
          [f.fb, f.fb + e, k - 1, k + 1, e],
          {
            explanation: `${x.toLocaleString("en-US")} lies between 2${sup(e)} and 2${sup(e + 1)}, so the gap is 2${sup(e)} × 2${sup(-f.fb)} = 2${sup(-k)}.`,
            hints: ["Which two powers of 2 is it between?", "The gap is the lower power times the gap just above 1."],
            check: nmpy(
              `-expo(min(d for d in [rnd(${x} + F(1, 2 ** j), ${f.fb + 1}) - ${x} for j in range(60)] if d > 0))`,
            ),
          },
        );
      }),
  }),
  quick({
    id: "nm.rounding.bits",
    concept: "nm.rounding",
    slot: "fp-rounding",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const places = rng.int(3, 4);
        const tail = pick(rng, ["1", "01", "011", "101", "11", "001"]);
        const kept = rng.int(1, 2 ** places - 2);
        const up = tail === "1" ? kept % 2 === 1 : tail[0] === "1";
        const write = (n: number) => Number(`1.${n.toString(2).padStart(places, "0")}`);
        const answer = kept + (up ? 1 : 0);
        const text = kept.toString(2).padStart(places, "0");
        return offered(
          `Numbers here are in binary. Round $1.${text}${tail}$ to ${places} places after the point, to nearest, with a tie going to the one whose last bit is 0.`,
          write(answer),
          [
            write(kept + (up ? 0 : 1)),
            write(Math.max(0, kept - 1)),
            write(kept + 2 <= 2 ** places - 1 ? kept + 2 : 0),
            write(kept ^ 1),
          ],
          {
            explanation: `What is cut off is ${tail === "1" ? "exactly half a unit, a tie, so it goes to the one whose last bit is 0" : tail[0] === "1" ? "more than half a unit, so it rounds up" : "less than half a unit, so it rounds down"}: 1.${answer.toString(2).padStart(places, "0")}.`,
            hints: [
              "Is the part cut off more than half a unit, less, or exactly half?",
              "Only an exact half is a tie.",
            ],
            check: nmpy(
              `float("1." + format(int(round(F(int("1${text}${tail}", 2), 2 ** ${tail.length}))) - 2 ** ${places}, "0${places}b"))`,
            ),
          },
        );
      }),
  }),
  short({
    id: "nm.rounding.toy",
    concept: "nm.rounding",
    slot: "fp-rounding",
    seconds: 100,
    make: (rng) =>
      retry(() => {
        const big = rng.int(100, 989);
        const less = rng.int(1, 9);
        const small = rng.int(1, 9) / 10;
        const first = rng.next() < 0.5;
        const inner = three(big + small);
        if (inner === null) return null;
        // (big + small) − less′ against big first losing the small part.
        const other = big - less;
        const value = first ? inner - other : less + small;
        const rounded = three(value);
        if (rounded === null || Math.abs(rounded - value) > 1e-9) return null;
        return typed(
          `A toy machine rounds every result to 3 significant decimal digits. What does it get for $${first ? `(${big} + ${small}) - ${other}` : `(${big} - ${other}) + ${small}`}$?`,
          Number(value.toFixed(6)),
          {
            explanation: first
              ? `${big} + ${small} = ${opt(big + small)} rounds to ${inner}, and ${inner} − ${other} = ${say(value)}. The exact answer is ${opt(less + small)}.`
              : `${big} − ${other} = ${less} exactly, and ${less} + ${small} = ${opt(value)}, which needs no rounding.`,
            hints: [
              "Work out the bracket first, and round it to 3 digits.",
              "Then do the second operation and round again.",
            ],
            check: nmpy(
              first
                ? `(lambda r: r(r(${big} + F("${small}")) - ${other}))(lambda v: dig(v, 3))`
                : `(lambda r: r(r(${big} - ${other}) + F("${small}")))(lambda v: dig(v, 3))`,
            ),
          },
        );
      }),
  }),
];

export const generators = generated(templates);
