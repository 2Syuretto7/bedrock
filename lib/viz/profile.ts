/**
 * Profiling, worked out for its visual: one small program in two versions,
 * the lines Python runs in it, a sampling profiler's samples of its stack,
 * the flame graph they make, and cProfile's exact count of calls. Time is
 * counted in lines run, so every number is exact: each line Python runs is
 * one tick, and a sampler that looks every k ticks sees the stack at ticks
 * k, 2k, 3k and so on. tests/unit/viz-testing.test.ts traces the same
 * program with sys.settrace and profiles it with cProfile, and checks every
 * stack and every count. Pure, and safe to send to the browser.
 */

export const PROFILE_TEXTS = ["Profile before you optimise", "Measure twice", "Then cut once"];

export type ScoreStyle = "loop" | "sum";

/** score as a loop over the letters, or as one call to sum. */
const SCORE: Record<ScoreStyle, string[]> = {
  loop: ["def score(word):", "    total = 0", "    for ch in word:", "        total += ord(ch)", "    return total"],
  sum: ["def score(word):", "    return sum(map(ord, word))"],
};

/** The program, ranker.py, with score written one way or the other. */
export function profileSource(style: ScoreStyle): string[] {
  return [
    `TEXTS = ${JSON.stringify(PROFILE_TEXTS).replaceAll('","', '", "')}`,
    "",
    "",
    "def clean(text):",
    "    return text.lower().strip()",
    "",
    "",
    ...SCORE[style],
    "",
    "",
    "def rank(words):",
    "    return sorted(words, key=score)",
    "",
    "",
    "def report(texts):",
    "    out = []",
    "    for text in texts:",
    "        words = clean(text).split()",
    "        out.append(rank(words))",
    "    return out",
    "",
    "",
    "report(TEXTS)",
  ];
}

/** The words of each text, as clean and split leave them. */
function wordsOf(text: string): string[] {
  return text.toLowerCase().trim().split(/\s+/);
}

/**
 * The Python stack, outermost first, as each line starts to run: Python's
 * own order, in which a for line runs once more than its body, to find the
 * loop finished, and sorted calls the key on every word, in order, before
 * it compares any.
 */
export function lineStacks(style: ScoreStyle): string[][] {
  const top = ["<module>"];
  // TEXTS, the four def lines, then the call to report.
  const out: string[][] = Array.from({ length: 6 }, () => top);
  const report = [...top, "report"];
  const at = (stack: string[], times = 1) => {
    for (let i = 0; i < times; i++) out.push(stack);
  };
  at(report);
  for (const text of PROFILE_TEXTS) {
    at(report);
    at(report);
    at([...report, "clean"]);
    at(report);
    const rank = [...report, "rank"];
    at(rank);
    for (const word of wordsOf(text)) {
      const score = [...rank, "score"];
      at(score, style === "loop" ? 2 * word.length + 3 : 1);
    }
  }
  at(report);
  at(report);
  return out;
}

/** The stacks a sampler that looks every `every` lines sees. */
export function samples(style: ScoreStyle, every: number): string[][] {
  return lineStacks(style).filter((_, i) => (i + 1) % every === 0);
}

export type FlameFrame = {
  /** The function, and the stack below it, outermost first. */
  name: string;
  path: string[];
  depth: number;
  /** Where it starts, and how many samples it spans: every sample with this stack or one above it. */
  start: number;
  width: number;
  /** Samples in which it was the innermost frame, running its own lines. */
  self: number;
};

/**
 * The flame graph of some samples: one frame for each stack that appears,
 * as wide as the samples it is part of, each frame's callers below it, and
 * callers' children in alphabetical order, as flamegraph.pl draws them.
 */
export function flameGraph(stacks: string[][]): FlameFrame[] {
  type Node = { name: string; count: number; self: number; children: Map<string, Node> };
  const root: Node = { name: "", count: 0, self: 0, children: new Map() };
  for (const stack of stacks) {
    let node = root;
    node.count++;
    for (const name of stack) {
      let child = node.children.get(name);
      if (!child) {
        child = { name, count: 0, self: 0, children: new Map() };
        node.children.set(name, child);
      }
      child.count++;
      node = child;
    }
    node.self++;
  }
  const frames: FlameFrame[] = [];
  const walk = (node: Node, path: string[], start: number) => {
    let at = start;
    for (const name of [...node.children.keys()].sort()) {
      const child = node.children.get(name)!;
      const here = [...path, name];
      frames.push({ name, path: here, depth: here.length - 1, start: at, width: child.count, self: child.self });
      walk(child, here, at);
      at += child.count;
    }
  };
  walk(root, [], 0);
  return frames;
}

export type CallCount = { name: string; calls: number };

/**
 * cProfile's ncalls for the program, by the names pstats gives them, most
 * first. cProfile sees every call made from Python code, so ord called by
 * the loop is counted, while ord called by map, from C, is not.
 */
export function callCounts(style: ScoreStyle): CallCount[] {
  const words = PROFILE_TEXTS.flatMap(wordsOf);
  const n = PROFILE_TEXTS.length;
  const counts: CallCount[] = [
    { name: "report", calls: 1 },
    { name: "clean", calls: n },
    { name: "<method 'lower' of 'str' objects>", calls: n },
    { name: "<method 'strip' of 'str' objects>", calls: n },
    { name: "<method 'split' of 'str' objects>", calls: n },
    { name: "rank", calls: n },
    { name: "<built-in method builtins.sorted>", calls: n },
    { name: "<method 'append' of 'list' objects>", calls: n },
    { name: "score", calls: words.length },
    style === "loop"
      ? { name: "<built-in method builtins.ord>", calls: words.join("").length }
      : { name: "<built-in method builtins.sum>", calls: words.length },
  ];
  return counts.sort((a, b) => b.calls - a.calls);
}
