/**
 * What the edit distance visual shows, worked out here so that the tests
 * can hold it against real Python (tests/unit/viz-dsa.test.ts): the table
 * of edit distances between every prefix of one word and every prefix of
 * another, filled row by row, then walked back from the last cell to read
 * off a shortest list of edits. Each insertion, deletion or change of one
 * letter costs 1; a letter kept costs nothing.
 */

export type Pair = "kitten to sitting" | "sunday to saturday" | "horse to ros";
export const PAIRS: Pair[] = ["kitten to sitting", "sunday to saturday", "horse to ros"];

export const WORDS: Record<Pair, readonly [string, string]> = {
  "kitten to sitting": ["kitten", "sitting"],
  "sunday to saturday": ["sunday", "saturday"],
  "horse to ros": ["horse", "ros"],
};

/** The full table: d[i][j] is the edit distance from the first i letters of a to the first j of b. */
export function editTable(pair: Pair): number[][] {
  const [a, b] = WORDS[pair];
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = a[i - 1] === b[j - 1] ? d[i - 1][j - 1] : 1 + Math.min(d[i - 1][j], d[i][j - 1], d[i - 1][j - 1]);
  return d;
}

/** The cells in the order they are filled: row by row, after the first row and column, which are given. */
export function fillOrder(pair: Pair): [number, number][] {
  const [a, b] = WORDS[pair];
  const out: [number, number][] = [];
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) out.push([i, j]);
  return out;
}

export type Edit = { kind: "keep" | "change" | "delete" | "insert"; from: string; to: string };

/**
 * A shortest list of edits, read back from the last cell: keep a letter
 * when the two match, else take a change, then a deletion, then an
 * insertion, whichever the cell came from. Returns the cells walked
 * through too, last cell first.
 */
export function walkBack(pair: Pair): { cells: [number, number][]; edits: Edit[] } {
  const [a, b] = WORDS[pair];
  const d = editTable(pair);
  let i = a.length;
  let j = b.length;
  const cells: [number, number][] = [[i, j]];
  const edits: Edit[] = [];
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) {
      edits.push({ kind: "keep", from: a[i - 1], to: b[j - 1] });
      i--;
      j--;
    } else if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + 1) {
      edits.push({ kind: "change", from: a[i - 1], to: b[j - 1] });
      i--;
      j--;
    } else if (i > 0 && d[i][j] === d[i - 1][j] + 1) {
      edits.push({ kind: "delete", from: a[i - 1], to: "" });
      i--;
    } else {
      edits.push({ kind: "insert", from: "", to: b[j - 1] });
      j--;
    }
    cells.push([i, j]);
  }
  return { cells, edits: edits.reverse() };
}

/** The edits in words, as the program prints them: "k>s" for a change, "-e" for a deletion, "+g" for an insertion. */
export const editWords = (edits: readonly Edit[]) =>
  edits
    .filter((e) => e.kind !== "keep")
    .map((e) => (e.kind === "change" ? `${e.from}>${e.to}` : e.kind === "delete" ? `-${e.from}` : `+${e.to}`));

/** The program the visual stands for: it fills the table, walks back, and prints the distance and the edits. */
export function editProgram(pair: Pair): string[] {
  const [a, b] = WORDS[pair];
  return [
    `a, b = "${a}", "${b}"`,
    "d = [[i + j if i * j == 0 else 0 for j in range(len(b) + 1)] for i in range(len(a) + 1)]",
    "for i in range(1, len(a) + 1):",
    "    for j in range(1, len(b) + 1):",
    "        if a[i - 1] == b[j - 1]:",
    "            d[i][j] = d[i - 1][j - 1]",
    "        else:",
    "            d[i][j] = 1 + min(d[i - 1][j], d[i][j - 1], d[i - 1][j - 1])",
    "i, j, edits = len(a), len(b), []",
    "while i > 0 or j > 0:",
    "    if i and j and a[i - 1] == b[j - 1]:",
    "        i, j = i - 1, j - 1",
    "    elif i and j and d[i][j] == d[i - 1][j - 1] + 1:",
    '        edits.append(a[i - 1] + ">" + b[j - 1])',
    "        i, j = i - 1, j - 1",
    "    elif i and d[i][j] == d[i - 1][j] + 1:",
    '        edits.append("-" + a[i - 1])',
    "        i -= 1",
    "    else:",
    '        edits.append("+" + b[j - 1])',
    "        j -= 1",
    "print(d[-1][-1], *reversed(edits))",
  ];
}

/** What that program prints. */
export function editPrinted(pair: Pair): string {
  const d = editTable(pair);
  return [String(d.at(-1)!.at(-1)), ...editWords(walkBack(pair).edits)].join(" ") + "\n";
}
