/**
 * What the coin table visual shows, worked out here so that the tests can
 * hold it against real Python (tests/unit/viz-dsa.test.ts): the fewest
 * coins that make each amount from 0 up to a target, filled in one cell at
 * a time from the cells before it, next to what greedy change gives. A cell
 * is the best of one more coin on top of each amount a coin smaller, or
 * none at all when no coin fits.
 */

export type CoinSet = "1, 3 and 4" | "1, 5, 6 and 9" | "2 and 5";
export const COIN_SETS: CoinSet[] = ["1, 3 and 4", "1, 5, 6 and 9", "2 and 5"];

export const COINS: Record<CoinSet, readonly number[]> = {
  "1, 3 and 4": [1, 3, 4],
  "1, 5, 6 and 9": [1, 5, 6, 9],
  "2 and 5": [2, 5],
};

/** The table runs from 0 to this amount. */
export const TARGET = 12;

/** One candidate for a cell: the coin, the amount it leaves, and the count it would give (null when that amount cannot be made). */
export type Candidate = { coin: number; from: number; count: number | null };

/** One step: the amount just filled, its candidates, the coin chosen, and the table so far. */
export type Fill = {
  amount: number;
  candidates: Candidate[];
  coin: number | null;
  best: (number | null)[];
};

/** The table filled amount by amount; the first frame fills amount 0 with no coins. Ties go to the smaller coin. */
export function fillFrames(set: CoinSet): Fill[] {
  const coins = COINS[set];
  const best: (number | null)[] = [0];
  const frames: Fill[] = [{ amount: 0, candidates: [], coin: null, best: [0] }];
  for (let a = 1; a <= TARGET; a++) {
    const candidates: Candidate[] = coins
      .filter((c) => c <= a)
      .map((c) => ({ coin: c, from: a - c, count: best[a - c] === null ? null : best[a - c]! + 1 }));
    let chosen: Candidate | null = null;
    for (const cand of candidates)
      if (cand.count !== null && (chosen === null || cand.count < chosen.count!)) chosen = cand;
    best.push(chosen === null ? null : chosen.count);
    frames.push({ amount: a, candidates, coin: chosen?.coin ?? null, best: [...best] });
  }
  return frames;
}

/** The coins greedy change gives for an amount: the largest that fits, again and again; null when it is left stuck. */
export function greedyCount(set: CoinSet, amount: number): number | null {
  let used = 0;
  for (const c of [...COINS[set]].sort((x, y) => y - x)) {
    used += Math.floor(amount / c);
    amount %= c;
  }
  return amount === 0 ? used : null;
}

/** The table read back into coins: from the target, take the chosen coin of each cell in turn. */
export function coinsFor(set: CoinSet, amount: number): number[] | null {
  const frames = fillFrames(set);
  if (frames[TARGET].best[amount] === null) return null;
  const out: number[] = [];
  while (amount > 0) {
    const coin = frames[amount].coin!;
    out.push(coin);
    amount -= coin;
  }
  return out;
}

/** The program the table stands for: it prints the table, with None where an amount cannot be made. */
export function tableProgram(set: CoinSet): string[] {
  return [
    `coins = [${COINS[set].join(", ")}]`,
    "best = [0]",
    `for amount in range(1, ${TARGET + 1}):`,
    "    counts = [best[amount - c] + 1 for c in coins",
    "              if c <= amount and best[amount - c] is not None]",
    "    best.append(min(counts) if counts else None)",
    "print(best)",
  ];
}

/** What that program prints. */
export function tablePrinted(set: CoinSet): string {
  return `[${fillFrames(set)
    [TARGET].best.map((b) => (b === null ? "None" : String(b)))
    .join(", ")}]\n`;
}
