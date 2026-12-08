import "server-only";
import { GAP, gapOf, quick, retry, type Fill } from "@/content/make";
import type { Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/**
 * Reading questions on nested lists that running the code cannot answer, as
 * Arnav asked: each program has a gap, and the output says what fills it.
 */

/** A grid of distinct numbers, `rows` by `cols`, as Python writes it. */
function grid(rng: Rng, rows: number, cols: number) {
  const pool = rng.shuffle(Array.from({ length: 80 }, (_, k) => k + 10)).slice(0, rows * cols);
  return Array.from({ length: rows }, (_, r) => pool.slice(r * cols, r * cols + cols));
}
const gridText = (g: number[][]) => `[${g.map((row) => `[${row.join(", ")}]`).join(", ")}]`;

/**
 * Ways to build a grid of two rows from `row`, and which list each place of
 * the grid holds: "row" is row itself, and the same label twice is one list
 * held twice.
 */
const BUILDS = (size: number): { fill: string; holds: [string, string] }[] => [
  { fill: "[row, row]", holds: ["row", "row"] },
  { fill: "[row] * 2", holds: ["row", "row"] },
  { fill: "[row[:], row[:]]", holds: ["a", "b"] },
  { fill: "[row[:]] * 2", holds: ["a", "a"] },
  { fill: "[row, row[:]]", holds: ["row", "a"] },
  { fill: "[row[:], row]", holds: ["a", "row"] },
  { fill: `[[0] * ${size}] * 2`, holds: ["a", "a"] },
  { fill: `[[0] * ${size} for _ in range(2)]`, holds: ["a", "b"] },
];

export const reading: Generator[] = [
  quick({
    id: "py.nested.gap-index",
    concept: "py.nested",
    slot: "ns-index",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const g = grid(rng, 4, 3);
        const [r, c] = [rng.int(0, 3), rng.int(0, 2)];
        const gapRow = rng.int(0, 1) === 0;
        const rowFill = (k: number) => ({ fill: String(k), prints: String(g.at(k)![c]) });
        const colFill = (k: number) => ({ fill: String(k), prints: String(g[r].at(k)!) });
        const fills: Fill[] = gapRow ? [0, 1, 2, 3, -1].map(rowFill) : [0, 1, 2, -1, -2].map(colFill);
        const right = gapRow ? rowFill(r) : colFill(c);
        const code = gapRow ? `print(grid[${GAP}][${c}])` : `print(grid[${r}][${GAP}])`;
        return gapOf(rng, `grid = ${gridText(g)}\n${code}\n`, right, fills, {
          explanation: `grid[${r}] is row ${r} counted from 0, ${gridText([g[r]]).slice(1, -1)}, and grid[${r}][${c}] is item ${c} of that row: ${g[r][c]}. The first index picks the row, the second the item in it.`,
          hints: [
            "The first index picks a row; the second picks an item in that row.",
            `Find ${right.prints} in the grid: which row is it in, counted from 0?`,
          ],
        });
      });
    },
  }),
  quick({
    id: "py.nested.gap-alias",
    concept: "py.nested",
    slot: "ns-alias",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const size = rng.int(2, 4);
        const [i, j, v] = [rng.int(0, 1), rng.int(0, size - 1), rng.int(1, 9)];
        const show = (holds: [string, string]) => {
          const list = (label: string) =>
            `[${Array.from({ length: size }, (_, k) => (label === holds[i] && k === j ? v : 0)).join(", ")}]`;
          return `[${list(holds[0])}, ${list(holds[1])}] ${list("row")}`;
        };
        const fills = BUILDS(size).map((b) => ({ fill: b.fill, prints: show(b.holds) }));
        const [right, ...others] = rng.shuffle(fills);
        const zeros = `[${Array(size).fill(0).join(", ")}]`;
        return gapOf(rng, `row = ${zeros}\ngrid = ${GAP}\ngrid[${i}][${j}] = ${v}\nprint(grid, row)\n`, right, others, {
          explanation: `\`${right.fill}\` gives the grid that prints this. A list named twice, or multiplied, is one list held twice, so a change through one place shows in both; \`row[:]\` and a new \`[0] * ${size}\` each make a list of their own. Only a place that holds row itself changes row.`,
          hints: [
            "Which places in the grid hold the same list?",
            "Does row[:] make a new list, or name the same one?",
            "Did row itself change?",
          ],
        });
      });
    },
  }),
];
