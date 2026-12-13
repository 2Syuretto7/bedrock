/**
 * The refactoring visual of Software design and code review: one pricing
 * function taken through three small refactorings, with five checks run
 * after each step. Taken carefully, every step keeps all five; with a slip
 * in the second step, one check fails at once, and the step to undo is the
 * one just taken. Every printed line is checked against real Python in
 * tests/unit/viz-design.test.ts.
 */

export const STEP_TITLES = [
  "The original, with five checks of what it does now",
  "Replace the if chain with a lookup",
  "Name the numbers",
  "Extract the discounts",
];

export const TAKEN = ["with care", "with a slip in step 3"] as const;
export type Taken = (typeof TAKEN)[number];

const RATES = 'RATES = {"dorm": 20, "single": 45, "double": 70}';
const NAMED = ["MEMBER_RATE = 0.9", "WEEK = 7", "WEEK_OFF = 15"];

/** The function, as each step leaves it. */
export function stepLines(step: number, taken: Taken): string[] {
  const week = taken === TAKEN[1] ? "nights > WEEK" : "nights >= WEEK";
  switch (step) {
    case 0:
      return [
        "def price(kind, nights, member):",
        '    if kind == "dorm":',
        "        total = nights * 20",
        '    elif kind == "single":',
        "        total = nights * 45",
        '    elif kind == "double":',
        "        total = nights * 70",
        "    else:",
        "        raise ValueError(kind)",
        "    if member:",
        "        total = total * 0.9",
        "    if nights >= 7:",
        "        total = total - 15",
        "    return round(total, 2)",
      ];
    case 1:
      return [
        RATES,
        "",
        "",
        "def price(kind, nights, member):",
        "    if kind not in RATES:",
        "        raise ValueError(kind)",
        "    total = nights * RATES[kind]",
        "    if member:",
        "        total = total * 0.9",
        "    if nights >= 7:",
        "        total = total - 15",
        "    return round(total, 2)",
      ];
    case 2:
      return [
        RATES,
        ...NAMED,
        "",
        "",
        "def price(kind, nights, member):",
        "    if kind not in RATES:",
        "        raise ValueError(kind)",
        "    total = nights * RATES[kind]",
        "    if member:",
        "        total = total * MEMBER_RATE",
        `    if ${week}:`,
        "        total = total - WEEK_OFF",
        "    return round(total, 2)",
      ];
    default:
      return [
        RATES,
        ...NAMED,
        "",
        "",
        "def discounted(total, nights, member):",
        "    if member:",
        "        total = total * MEMBER_RATE",
        `    if ${week}:`,
        "        total = total - WEEK_OFF",
        "    return total",
        "",
        "",
        "def price(kind, nights, member):",
        "    if kind not in RATES:",
        "        raise ValueError(kind)",
        "    return round(discounted(nights * RATES[kind], nights, member), 2)",
      ];
  }
}

/** Lines the step changed or added: those not in the step before, word for word. */
export function changedLines(step: number, taken: Taken): Set<number> {
  if (step === 0) return new Set();
  const before = new Set(stepLines(step - 1, taken));
  return new Set(
    stepLines(step, taken)
      .map((line, i) => (line.trim() !== "" && !before.has(line) ? i : -1))
      .filter((i) => i >= 0),
  );
}

/** The five checks, as calls of price. */
export const CHECKS: [string, number, boolean][] = [
  ["dorm", 3, false],
  ["single", 7, true],
  ["double", 2, true],
  ["double", 10, false],
  ["suite", 1, false],
];

/** The program that runs the checks after the function, printing each result. */
export const CHECK_PRINTER = [
  "",
  "",
  `for kind, nights, member in [${CHECKS.map(([k, n, m]) => `("${k}", ${n}, ${m ? "True" : "False"})`).join(", ")}]:`,
  "    try:",
  "        print(price(kind, nights, member))",
  "    except ValueError as err:",
  '        print("ValueError:", err)',
];

const RATE: Record<string, number> = { dorm: 20, single: 45, double: 70 };

/** What a number prints as in Python, for the values this function gives. */
function py(x: number, float: boolean) {
  return float && Number.isInteger(x) ? x.toFixed(1) : String(x);
}

/** What each check prints, as the step leaves the function. */
export function checkResults(step: number, taken: Taken): string[] {
  const slip = taken === TAKEN[1] && step >= 2;
  return CHECKS.map(([kind, nights, member]) => {
    if (!(kind in RATE)) return `ValueError: ${kind}`;
    let total = nights * RATE[kind];
    let float = false;
    if (member) {
      total = total * 0.9;
      float = true;
    }
    if (slip ? nights > 7 : nights >= 7) total -= 15;
    return py(Math.round(total * 100) / 100, float);
  });
}

/** How many checks print what they printed before the first step. */
export function matching(step: number, taken: Taken): number {
  const first = checkResults(0, taken);
  return checkResults(step, taken).filter((r, i) => r === first[i]).length;
}

/** What the checks say about the step just taken. */
export function verdict(step: number, taken: Taken): string {
  const kept = matching(step, taken);
  if (step === 0)
    return taken === TAKEN[0]
      ? "These results are what the function does now. Every step must keep all five."
      : "These results are what the function does now. Every step must keep all five, and this time one step has a slip in it: step on, and watch the checks.";
  if (kept === CHECKS.length)
    return "All five checks still print what they did: the step changed shape, not behaviour.";
  if (step === 2)
    return "A check now prints something else, and only one step has been taken since all five agreed, so the slip is in it. Undo the step and take it again.";
  return "Still failing. Carrying on past a failing check buries the slip under the next change, and the next.";
}
