/**
 * Property-based testing, worked out for its visual: shrinking a failing
 * input. A run-length codec whose decoder reads one digit of count fails
 * its round-trip property on any run of ten or more of a letter; starting
 * from a failing text, a shrinker tries smaller and simpler texts one at a
 * time and keeps each that still fails, as Hypothesis does.
 * tests/unit/viz-testing.test.ts runs the codec on every text tried, in
 * real Python. Pure, and safe to send to the browser.
 */

/** The codec, as Python: encode writes each run as its count and letter; decode reads one digit of count. */
export const CODEC_LINES = [
  "def encode(text):",
  '    out = ""',
  "    k = 0",
  "    while k < len(text):",
  "        run = 1",
  "        while k + run < len(text) and text[k + run] == text[k]:",
  "            run += 1",
  "        out += str(run) + text[k]",
  "        k += run",
  "    return out",
  "",
  "",
  "def decode(code):",
  '    out = ""',
  "    for k in range(0, len(code), 2):",
  "        out += int(code[k]) * code[k + 1]",
  "    return out",
  "",
  "",
  "def holds(text):",
  "    return decode(encode(text)) == text",
];

/** Texts the visual starts from, each failing the property. */
export const SHRINK_STARTS = ["xyzzzzzzzzzzzzq", "mmmmmmmmmmmmmmnop", "abbbbbbbbbbbbbbbc"] as const;
export type ShrinkStart = (typeof SHRINK_STARTS)[number];

/** The longest run of one letter in a text. */
export function longestRun(text: string): number {
  let best = 0;
  let run = 0;
  for (let k = 0; k < text.length; k++) {
    run = k > 0 && text[k] === text[k - 1] ? run + 1 : 1;
    best = Math.max(best, run);
  }
  return best;
}

/**
 * What the property makes of a text: it holds, or decode raises ValueError,
 * since a run of ten or more writes a two-digit count, and decode, reading
 * the count's second digit as a count, then meets a letter where it expects
 * a digit.
 */
export function outcome(text: string): "holds" | "ValueError" {
  return longestRun(text) >= 10 ? "ValueError" : "holds";
}

export type ShrinkStep = {
  /** The smallest failing text found so far. */
  current: string;
  /** The text tried at this step. */
  tried: string;
  /** How it was made from the current text. */
  how: string;
  result: "holds" | "ValueError";
  /** Kept: it still fails, so it becomes the current text. */
  kept: boolean;
};

/**
 * Shrinks a failing text, as a simple shrinker does: first try deleting
 * each letter in turn; when no deletion still fails, try making every copy
 * of one letter an a; keep the first change that still fails and start
 * again, until no change does.
 */
export function shrinkSteps(start: string): ShrinkStep[] {
  const steps: ShrinkStep[] = [];
  let current = start;
  for (;;) {
    let next: string | null = null;
    for (let k = 0; k < current.length && next === null; k++) {
      const tried = current.slice(0, k) + current.slice(k + 1);
      const result = outcome(tried);
      const kept = result !== "holds";
      steps.push({ current, tried, how: `delete letter ${k + 1}`, result, kept });
      if (kept) next = tried;
    }
    if (next === null) {
      const letters = [...new Set(current)].filter((c) => c !== "a");
      for (const c of letters) {
        const tried = current.split(c).join("a");
        const result = outcome(tried);
        const kept = result !== "holds";
        steps.push({ current, tried, how: `every ${c} made a`, result, kept });
        if (kept) {
          next = tried;
          break;
        }
      }
    }
    if (next === null) return steps;
    current = next;
  }
}

/** The text a shrink ends on: the last one kept, or the start if none was. */
export function shrunk(start: string): string {
  const kept = shrinkSteps(start).filter((s) => s.kept);
  return kept.length > 0 ? kept.at(-1)!.tried : start;
}

export type ShrinkRound = {
  /** The text at the start of the round. */
  from: string;
  /** Changes tried that made the property hold, so were thrown away. */
  thrown: number;
  /** The change kept, or null in the last round, where every change held. */
  kept: { tried: string; how: string } | null;
};

/** The steps grouped into rounds, each ending with the change it kept: what the visual steps through. */
export function shrinkRounds(start: string): ShrinkRound[] {
  const rounds: ShrinkRound[] = [];
  let round: ShrinkRound = { from: start, thrown: 0, kept: null };
  for (const step of shrinkSteps(start)) {
    if (step.kept) {
      rounds.push({ ...round, kept: { tried: step.tried, how: step.how } });
      round = { from: step.tried, thrown: 0, kept: null };
    } else round.thrown += 1;
  }
  rounds.push(round);
  return rounds;
}
