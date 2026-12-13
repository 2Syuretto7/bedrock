/**
 * The strategy visual of Software design and code review: one training loop
 * and four learning-rate schedules, written either as an if/elif chain
 * inside the loop or as functions passed in from a registry. Both forms
 * print the same rates; what differs is what must change to add a fifth.
 * Every printed line is checked against real Python in
 * tests/unit/viz-design.test.ts.
 */

export const SCHEDULES = ["constant", "step decay", "warmup", "cosine"] as const;
export type Schedule = (typeof SCHEDULES)[number];

export const FORMS = ["an if/elif chain in train", "a strategy passed in"] as const;
export type Form = (typeof FORMS)[number];

/** The steps the loop asks for a rate at. */
export const STEPS = [0, 20, 40, 60, 80, 100];

/** Each schedule as a Python expression in step, and the function name it has as a strategy. */
const RULES: Record<Schedule, { name: string; expr: string; at: (step: number) => number }> = {
  constant: { name: "constant", expr: "0.1", at: () => 0.1 },
  "step decay": { name: "step_decay", expr: "0.1 * 0.5 ** (step // 30)", at: (s) => 0.1 * 0.5 ** Math.floor(s / 30) },
  warmup: { name: "warmup", expr: "0.1 * min(1, step / 40)", at: (s) => 0.1 * Math.min(1, s / 40) },
  cosine: {
    name: "cosine",
    expr: "0.05 * (1 + math.cos(math.pi * step / 100))",
    at: (s) => 0.05 * (1 + Math.cos((Math.PI * s) / 100)),
  },
};

/** A float as Python's repr writes it once rounded to four places. */
function pyRound4(x: number) {
  const rounded = Math.round(x * 1e4) / 1e4;
  return Number.isInteger(rounded) ? rounded.toFixed(1) : String(rounded);
}

/** The program in either form, asking for the chosen schedule. */
export function strategyLines(schedule: Schedule, form: Form): string[] {
  const call = `[${STEPS.join(", ")}]`;
  if (form === FORMS[0]) {
    return [
      "import math",
      "",
      "",
      "def train(steps, schedule_name):",
      "    lrs = []",
      "    for step in steps:",
      ...SCHEDULES.flatMap((s, i) => [
        `        ${i === 0 ? "if" : "elif"} schedule_name == "${s}":`,
        `            lr = ${RULES[s].expr}`,
      ]),
      "        lrs.append(round(lr, 4))",
      "    return lrs",
      "",
      "",
      `print(train(${call}, "${schedule}"))`,
    ];
  }
  return [
    "import math",
    "",
    "",
    ...SCHEDULES.flatMap((s) => [`def ${RULES[s].name}(step):`, `    return ${RULES[s].expr}`, "", ""]),
    `SCHEDULES = {${SCHEDULES.map((s) => `"${s}": ${RULES[s].name}`).join(", ")}}`,
    "",
    "",
    "def train(steps, schedule):",
    "    return [round(schedule(step), 4) for step in steps]",
    "",
    "",
    `print(train(${call}, SCHEDULES["${schedule}"]))`,
  ];
}

/** The line, counted from 0, that works out the chosen schedule's rate. */
export function ruleLine(schedule: Schedule, form: Form): number {
  const lines = strategyLines(schedule, form);
  const expr = RULES[schedule].expr;
  return lines.findIndex((line) => line.endsWith(form === FORMS[0] ? `lr = ${expr}` : `return ${expr}`));
}

/** What the program prints: the rates at each step, rounded to four places. */
export function strategyPrinted(schedule: Schedule): string {
  return `[${STEPS.map((s) => pyRound4(RULES[schedule].at(s))).join(", ")}]`;
}

/** Lines of train that must change to add a fifth schedule, in each form. */
export const TRAIN_CHANGES: Record<Form, string> = {
  [FORMS[0]]: "2: a new elif and its rate, inside train",
  [FORMS[1]]: "0: a new function and one entry in SCHEDULES",
};
