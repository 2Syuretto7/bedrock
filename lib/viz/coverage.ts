/**
 * Coverage, worked out as coverage.py reports it, for functions made of
 * plain lines and ifs with one line in their body: which lines a set of
 * calls runs, which ways each if goes, and the row `coverage report -m`
 * prints, with and without --branch. The visual for Coverage, mutants and
 * fuzzing shows it, and the bank's coverage questions are made with it;
 * tests/unit/viz-testing.test.ts and the bank check both against real
 * coverage.py. Pure, and safe to send to the browser.
 */

/** A line of a function's body: plain, or an if with one line in its body, true for some arguments. */
export type CoverStatement<A> = { text: string } | { text: string; body: string; when: (args: A) => boolean };

export type CoverFunction<A> = { header: string; body: CoverStatement<A>[] };

/** The function's source, a line for each statement, then its if's body. */
export function coverSource<A>(f: CoverFunction<A>): string[] {
  return [
    f.header,
    ...f.body.flatMap((s) => ("body" in s ? [`    ${s.text}`, `        ${s.body}`] : [`    ${s.text}`])),
  ];
}

export type CoverReport = {
  stmts: number;
  miss: number;
  branches: number;
  /** Ifs that ran but went only one way. */
  partial: number;
  /** Lines run, counted from 1 as the editor numbers them. */
  run: number[];
  /** The Cover column, a whole percentage, as coverage.py rounds it. */
  cover: number;
  /** The Missing column. */
  missing: string;
};

/** coverage.py's rounding of a percentage: never 0 unless nothing ran, never 100 unless everything did; halves to even. */
export function displayCovered(pc: number): number {
  if (pc > 0 && pc < 1) return 1;
  if (pc > 99 && pc < 100) return 99;
  const floor = Math.floor(pc);
  const rest = pc - floor;
  if (Math.abs(rest - 0.5) < 1e-9) return floor % 2 === 0 ? floor : floor + 1;
  return Math.round(pc);
}

/** Line numbers as coverage.py lists them: runs of neighbouring lines become ranges, such as 2-4. */
function ranges(lines: number[]): { at: number; text: string }[] {
  const out: { at: number; text: string }[] = [];
  let start = -1;
  let end = -1;
  for (const line of [...lines].sort((a, b) => a - b)) {
    if (line === end + 1) end = line;
    else {
      if (start >= 0) out.push({ at: start, text: start === end ? `${start}` : `${start}-${end}` });
      start = end = line;
    }
  }
  if (start >= 0) out.push({ at: start, text: start === end ? `${start}` : `${start}-${end}` });
  return out;
}

/** What `coverage report -m` says of a function, alone in its file, after the calls; with --branch when `branch`. */
export function coverReport<A>(f: CoverFunction<A>, calls: A[], branch: boolean): CoverReport {
  // The def line runs when the file is imported; the rest only when the function is called.
  const run = new Set<number>([1]);
  const all: number[] = [1];
  const ifs: { line: number; yes: number; no: number; wentYes: boolean; wentNo: boolean }[] = [];
  let line = 2;
  for (const s of f.body) {
    all.push(line);
    if (calls.length > 0) run.add(line);
    if ("body" in s) {
      const yes = line + 1;
      all.push(yes);
      const wentYes = calls.some((c) => s.when(c));
      const wentNo = calls.some((c) => !s.when(c));
      if (wentYes) run.add(yes);
      ifs.push({ line, yes, no: line + 2, wentYes, wentNo });
      line += 2;
    } else line += 1;
  }
  const missingLines = all.filter((l) => !run.has(l));
  const branches = branch ? ifs.length * 2 : 0;
  const taken = branch ? ifs.reduce((n, i) => n + Number(i.wentYes) + Number(i.wentNo), 0) : 0;
  const partial = branch ? ifs.filter((i) => run.has(i.line) && i.wentYes !== i.wentNo).length : 0;
  const entries = ranges(missingLines);
  if (branch) {
    for (const i of ifs) {
      if (!run.has(i.line)) continue;
      // An arc to a line that never ran is not listed: the line already is.
      if (!i.wentYes && run.has(i.yes)) entries.push({ at: i.line, text: `${i.line}->${i.yes}` });
      if (!i.wentNo && run.has(i.no)) entries.push({ at: i.line, text: `${i.line}->${i.no}` });
    }
  }
  entries.sort((a, b) => a.at - b.at);
  const pc = (100 * (run.size + taken)) / (all.length + branches);
  return {
    stmts: all.length,
    miss: missingLines.length,
    branches,
    partial,
    run: [...run].sort((a, b) => a - b),
    cover: displayCovered(pc),
    missing: entries.map((e) => e.text).join(", "),
  };
}

/** The visual's function and the calls its tests can make. */
export type Parcel = { weight: number; express: boolean };

export const SHIPPING: CoverFunction<Parcel> = {
  header: "def shipping(weight, express):",
  body: [
    { text: "cost = 50" },
    { text: "if weight > 5:", body: "cost += 10 * (weight - 5)", when: (p) => p.weight > 5 },
    { text: "if express:", body: "cost *= 2", when: (p) => p.express },
    { text: "return cost" },
  ],
};

export const SHIPPING_TESTS: { name: string; call: Parcel; returns: number }[] = [
  { name: "test_heavy_express", call: { weight: 8, express: true }, returns: 160 },
  { name: "test_light", call: { weight: 2, express: false }, returns: 50 },
  { name: "test_light_express", call: { weight: 3, express: true }, returns: 100 },
];

export const callText = (p: Parcel) => `shipping(${p.weight}, ${p.express ? "True" : "False"})`;

/** The test file for the tests chosen. */
export function shippingTestLines(chosen: string[]): string[] {
  const out = ["from shipping import shipping"];
  for (const t of SHIPPING_TESTS.filter((t) => chosen.includes(t.name)))
    out.push("", "", `def ${t.name}():`, `    assert ${callText(t.call)} == ${t.returns}`);
  return out;
}
