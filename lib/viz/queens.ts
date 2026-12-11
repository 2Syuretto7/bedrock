/**
 * What the queens visual shows, worked out here so that the tests can hold
 * it against real Python (tests/unit/viz-dsa.test.ts): a backtracking search
 * that places one queen in each row of an n by n board, trying the columns
 * left to right, rejecting a square at once when a queen already placed
 * attacks it, and taking the last queen back when a row has no safe square.
 * It stops at the first full board.
 */

export const SIZES = ["4 by 4", "5 by 5", "6 by 6"] as const;
export type Size = (typeof SIZES)[number];
export const SIDE: Record<Size, number> = { "4 by 4": 4, "5 by 5": 5, "6 by 6": 6 };

/** One step: the queens on the board (a column for each row so far), the square just looked at, and what happened. */
export type Move = {
  queens: number[];
  square: [number, number] | null;
  action: "start" | "place" | "attacked" | "back" | "found";
  attacker: [number, number] | null;
  tried: number;
};

const attackerOf = (queens: readonly number[], row: number, col: number): [number, number] | null => {
  for (let r = 0; r < queens.length; r++)
    if (queens[r] === col || Math.abs(queens[r] - col) === row - r) return [r, queens[r]];
  return null;
};

/** Every step of the search, up to and including the first full board. */
export function searchFrames(size: Size): Move[] {
  const n = SIDE[size];
  const queens: number[] = [];
  const frames: Move[] = [{ queens: [], square: null, action: "start", attacker: null, tried: 0 }];
  let tried = 0;
  const solve = (): boolean => {
    if (queens.length === n) {
      frames.push({ queens: [...queens], square: null, action: "found", attacker: null, tried });
      return true;
    }
    const row = queens.length;
    for (let col = 0; col < n; col++) {
      tried++;
      const attacker = attackerOf(queens, row, col);
      if (attacker) {
        frames.push({ queens: [...queens], square: [row, col], action: "attacked", attacker, tried });
        continue;
      }
      queens.push(col);
      frames.push({ queens: [...queens], square: [row, col], action: "place", attacker: null, tried });
      if (solve()) return true;
      queens.pop();
      frames.push({ queens: [...queens], square: [row, col], action: "back", attacker: null, tried });
    }
    return false;
  };
  solve();
  return frames;
}

/** The program the visual stands for: it prints the first full board's columns and the squares it tried. */
export function queensProgram(size: Size): string[] {
  return [
    `n = ${SIDE[size]}`,
    "queens = []",
    "tried = [0]",
    "",
    "",
    "def safe(col):",
    "    row = len(queens)",
    "    return all(c != col and abs(c - col) != row - r for r, c in enumerate(queens))",
    "",
    "",
    "def solve():",
    "    if len(queens) == n:",
    "        return True",
    "    for col in range(n):",
    "        tried[0] += 1",
    "        if safe(col):",
    "            queens.append(col)",
    "            if solve():",
    "                return True",
    "            queens.pop()",
    "    return False",
    "",
    "",
    "solve()",
    "print(queens, tried[0])",
  ];
}

/** What that program prints. */
export function queensPrinted(size: Size): string {
  const last = searchFrames(size).at(-1)!;
  return `[${last.queens.join(", ")}] ${last.tried}\n`;
}
