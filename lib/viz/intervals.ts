/**
 * What the meetings visual shows, worked out here so that the tests can
 * hold it against real Python (tests/unit/viz-dsa.test.ts): six meetings
 * that want one room, and three greedy rules for choosing as many as can
 * fit, each taking the meetings in its own order and keeping each one that
 * clashes with none already kept. A meeting may start when another ends.
 */

export const MEETINGS = {
  A: [0, 9],
  B: [1, 4],
  C: [4, 7],
  D: [6, 8],
  E: [7, 10],
  F: [10, 12],
} as const satisfies Record<string, readonly [number, number]>;

export type Meeting = keyof typeof MEETINGS;
export const MEETING_NAMES = Object.keys(MEETINGS) as Meeting[];
export const LAST_HOUR = 12;

export type Rule = "Earliest start" | "Shortest" | "Earliest finish";
export const RULES: Rule[] = ["Earliest start", "Shortest", "Earliest finish"];

const [start, end] = [(m: Meeting) => MEETINGS[m][0], (m: Meeting) => MEETINGS[m][1]];

/** The order a rule takes the meetings in; ties go to the earlier start. */
export function ruleOrder(rule: Rule): Meeting[] {
  const key = (m: Meeting) => (rule === "Earliest start" ? start(m) : rule === "Shortest" ? end(m) - start(m) : end(m));
  return [...MEETING_NAMES].sort((x, y) => key(x) - key(y) || start(x) - start(y));
}

const clash = (x: Meeting, y: Meeting) => start(x) < end(y) && start(y) < end(x);

/** One step: the meeting looked at, whether it is kept, the one it clashes with if not, and all kept so far. */
export type Pick = {
  looked: Meeting | null;
  kept: boolean;
  clashes: Meeting | null;
  chosen: Meeting[];
  rejected: Meeting[];
};

export function pickFrames(rule: Rule): Pick[] {
  const chosen: Meeting[] = [];
  const rejected: Meeting[] = [];
  const frames: Pick[] = [{ looked: null, kept: false, clashes: null, chosen: [], rejected: [] }];
  for (const m of ruleOrder(rule)) {
    const against = chosen.find((c) => clash(c, m)) ?? null;
    if (against === null) chosen.push(m);
    else rejected.push(m);
    frames.push({ looked: m, kept: against === null, clashes: against, chosen: [...chosen], rejected: [...rejected] });
  }
  return frames;
}

const KEYS: Record<Rule, string> = {
  "Earliest start": "meetings[m][0]",
  Shortest: "(meetings[m][1] - meetings[m][0], meetings[m][0])",
  "Earliest finish": "meetings[m][1]",
};

/** The program a rule stands for: it prints the meetings kept, then how many. */
export function pickProgram(rule: Rule): string[] {
  return [
    `meetings = {${MEETING_NAMES.map((m) => `"${m}": (${start(m)}, ${end(m)})`).join(", ")}}`,
    "chosen = []",
    `for m in sorted(meetings, key=lambda m: ${KEYS[rule]}):`,
    "    start, end = meetings[m]",
    "    if all(end <= meetings[c][0] or start >= meetings[c][1] for c in chosen):",
    "        chosen.append(m)",
    "print(*chosen, len(chosen))",
  ];
}
