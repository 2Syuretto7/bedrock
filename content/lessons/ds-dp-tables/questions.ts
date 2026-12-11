import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const EDIT = (a: string, b: string) =>
  `(lambda a, b: (lambda d: [[d[i].__setitem__(j, d[i - 1][j - 1] if a[i - 1] == b[j - 1] else 1 + min(d[i - 1][j], d[i][j - 1], d[i - 1][j - 1])) for j in range(1, len(b) + 1)] for i in range(1, len(a) + 1)] and d[len(a)][len(b)])([[i + j if i * j == 0 else 0 for j in range(len(b) + 1)] for i in range(len(a) + 1)]))(${JSON.stringify(a)}, ${JSON.stringify(b)})`;
const LCS = (a: string, b: string) =>
  `(lambda a, b: (lambda L: [[L[i].__setitem__(j, L[i - 1][j - 1] + 1 if a[i - 1] == b[j - 1] else max(L[i - 1][j], L[i][j - 1])) for j in range(1, len(b) + 1)] for i in range(1, len(a) + 1)] and L[len(a)][len(b)])([[0] * (len(b) + 1) for _ in range(len(a) + 1)]))(${JSON.stringify(a)}, ${JSON.stringify(b)})`;
const KNAP = (cap: number, items: [number, number][]) =>
  `(lambda cap, items: (lambda K: [[K.__setitem__(c, max(K[c], K[c - w] + v)) for c in range(cap, w - 1, -1)] for w, v in items] and K[cap])([0] * (cap + 1)))(${cap}, ${JSON.stringify(items)})`;

/** The questions written for Dynamic programming in two dimensions, each served as written. */
export const questions = [
  // Two-dimensional tables.
  written({
    id: "dt-edit-out",
    concept: "ds.dp-tables",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 90,
    slot: "dt-edit",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `a, b = "sunday", "saturday"
d = [[i + j if i * j == 0 else 0 for j in range(len(b) + 1)] for i in range(len(a) + 1)]
for i in range(1, len(a) + 1):
    for j in range(1, len(b) + 1):
        same = a[i - 1] == b[j - 1]
        d[i][j] = d[i - 1][j - 1] if same else 1 + min(d[i - 1][j], d[i][j - 1], d[i - 1][j - 1])
print(d[-1][-1], d[1][1], d[0][5])
`,
    },
    key: { kind: "output", expected: "3 0 5" },
    wrong: ["3 1 5", "2 0 5", "3 0 0"],
    explanation:
      "Sunday becomes saturday by inserting a and t after s and changing n to r: 3. d[1][1] compares s with s, which match: 0. d[0][5] turns nothing into five letters: 5 insertions.",
    hints: ["The first row and column are i + j where one of them is 0.", "Which letters of sunday can be kept?"],
  }),
  written({
    id: "dt-lcs-len",
    concept: "ds.dp-tables",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 75,
    slot: "dt-lcs",
    prompt: "How long is the longest common subsequence of AGGTAB and GXTXAYB?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["3", "5", "2"],
    explanation: "GTAB is a subsequence of both, and the table shows none longer: 4.",
    hints: ["Look for letters in the same order in both.", "Fill the table, or try to extend GTA."],
    check: LCS("AGGTAB", "GXTXAYB"),
  }),
  written({
    id: "dt-knap",
    concept: "ds.dp-tables",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 75,
    slot: "dt-knap",
    prompt:
      "A bag holds 50 kg. Items weigh 10 kg worth 60, 20 kg worth 100 and 30 kg worth 120, each taken whole or not at all. What is the most value the bag can carry?",
    question: { kind: "number" },
    key: { kind: "number", value: 220 },
    wrong: ["160", "280", "180"],
    explanation:
      "The 20 kg and 30 kg items fill the bag exactly and are worth 220. Value per kilogram would take the 10 kg item first (6 a kilogram) and then the 20 kg one, for 160, with no room for the third.",
    hints: ["Value per kilogram is not safe for whole items.", "Try each pair of items that fits."],
    check: KNAP(50, [
      [10, 60],
      [20, 100],
      [30, 120],
    ]),
  }),
  written({
    id: "dt-cell",
    concept: "ds.dp-tables",
    mode: "fluency",
    difficulty: 0.3,
    seconds: 45,
    slot: "dt-edit",
    prompt:
      "In the edit distance table from flaw to lawn, cell d[i][j] holds the distance from the first i letters of flaw to the first j letters of lawn. What is d[2][1], the distance from fl to l?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["2", "0", "3"],
    explanation: "Deleting f from fl leaves l: one edit.",
    hints: ["Which letters are the two prefixes?", "One deletion may be enough."],
  }),
  written({
    id: "dt-size",
    concept: "ds.dp-tables",
    mode: "fluency",
    difficulty: 0.3,
    seconds: 45,
    slot: "dt-edit",
    prompt:
      "How many cells has the full edit distance table between a word of 9 letters and a word of 12 letters, the row and column for the empty prefix included?",
    question: { kind: "number" },
    key: { kind: "number", value: 130 },
    wrong: ["108", "21", "120"],
    explanation: "There are 10 rows, for prefixes of 0 to 9 letters, and 13 columns: 10 × 13 = 130.",
    hints: ["A word of 9 letters has 10 prefixes, the empty one included.", "Multiply the rows by the columns."],
  }),
  written({
    id: "dt-row-out",
    concept: "ds.dp-tables",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 75,
    slot: "dt-lcs",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `a, b = "ACB", "ABC"
L = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
for i in range(1, len(a) + 1):
    for j in range(1, len(b) + 1):
        if a[i - 1] == b[j - 1]:
            L[i][j] = L[i - 1][j - 1] + 1
        else:
            L[i][j] = max(L[i - 1][j], L[i][j - 1])
print(L[-1])
`,
    },
    key: { kind: "output", expected: "[0, 1, 2, 2]" },
    wrong: ["[0, 1, 1, 2]", "[0, 1, 2, 3]", "[0, 0, 1, 2]"],
    explanation:
      "The last row compares all of ACB with each prefix of ABC: with A, 1; with AB, AB, 2; with ABC, AB or AC, 2. All three letters cannot be kept, since C and B come in different orders.",
    hints: ["The last row is the whole of a against each prefix of b.", "Is ABC a subsequence of ACB?"],
  }),
  written({
    id: "dt-edit-calc",
    concept: "ds.dp-tables",
    mode: "reasoning",
    difficulty: 1,
    seconds: 180,
    slot: "dt-edit",
    prompt:
      "What is the edit distance from intention to execution, where an edit inserts, deletes or changes one letter?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "The two share the ending tion and an e. A shortest script deletes i, changes n to e, t to x and n to c, and inserts u: 5 edits, which the table confirms is the least.",
    hints: [
      "Both end in tion; how much of the start can be lined up?",
      "Fill the table for intenti against executi, or work from the end.",
    ],
    check: EDIT("intention", "execution"),
  }),
  written({
    id: "dt-lcs-calc",
    concept: "ds.dp-tables",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "dt-lcs",
    prompt: "How long is the longest common subsequence of ABCBDAB and BDCABA?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation: "BCBA, BCAB and BDAB are common subsequences of length 4, and the table's last cell is 4.",
    hints: ["Fill the table row by row.", "On matching letters, add 1 to the cell diagonally above."],
    check: LCS("ABCBDAB", "BDCABA"),
  }),
  written({
    id: "dt-knap-calc",
    concept: "ds.dp-tables",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "dt-knap",
    prompt:
      "A bag holds 15 kg. Items weigh 12 kg worth 4, 2 kg worth 2, 1 kg worth 1, 4 kg worth 10 and 1 kg worth 2, each taken whole or not at all. What is the most value the bag can carry?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    explanation:
      "Every item but the 12 kg one weighs 8 kg in all and is worth 15. Taking the 12 kg item leaves 3 kg, at most 2 + 2 = 4 more, for 8. So 15.",
    hints: ["Is the heaviest item worth taking?", "Without it, do the other items all fit?"],
    check: KNAP(15, [
      [12, 4],
      [2, 2],
      [1, 1],
      [4, 10],
      [1, 2],
    ]),
  }),
  written({
    id: "dt-edit-flaw",
    concept: "ds.dp-tables",
    mode: "reasoning",
    difficulty: 0.8,
    seconds: 90,
    slot: "dt-edit",
    prompt: "What is the edit distance from flaw to lawn?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation: "Delete f and insert n at the end: 2. One edit cannot do it, since the two differ at both ends.",
    hints: ["Which letters can be kept in place?", "Could one edit be enough?"],
    check: EDIT("flaw", "lawn"),
  }),
  written({
    id: "dt-write-edit",
    concept: "ds.dp-tables",
    mode: "reasoning",
    difficulty: 1.2,
    slot: "dt-edit",
    prompt:
      'Define `edit_distance(s, t)` that returns the fewest insertions, deletions and changes of one letter that turn the string `s` into `t`, by filling a table. It must handle two strings of 500 letters in a second or two. Then print `edit_distance("kitten", "sitting")` and `edit_distance("", "abc")` on one line.',
    question: {
      kind: "code",
      fileName: "edits.py",
      starterCode: `def edit_distance(s, t):
    return sum(x != y for x, y in zip(s, t)) + abs(len(s) - len(t))
`,
      tests: `import time


def test_examples():
    expect_equal(edit_distance("", ""), 0)
    expect_equal(edit_distance("abc", "abc"), 0)
    expect_equal(edit_distance("abcdef", "bcdefa"), 2)
    expect_equal(edit_distance("horse", "ros"), 3)
    expect_equal(edit_distance("ab", "ba"), 2)


def test_long_strings_are_quick():
    s = "ab" * 250
    t = "ba" * 250
    start = time.perf_counter()
    expect_equal(edit_distance(s, t), 2)
    expect_equal(edit_distance("a" * 500, "b" * 400), 500)
    expect_equal(time.perf_counter() - start < 3.0, True, "took too long")


def test_program():
    expect_equal(output(), "3 3\\n")
`,
    },
    solution: `def edit_distance(s, t):
    prev = list(range(len(t) + 1))
    for x in range(1, len(s) + 1):
        row = [x]
        for y in range(1, len(t) + 1):
            if s[x - 1] == t[y - 1]:
                row.append(prev[y - 1])
            else:
                row.append(1 + min(prev[y], row[y - 1], prev[y - 1]))
        prev = row
    return prev[len(t)]


print(edit_distance("kitten", "sitting"), edit_distance("", "abc"))
`,
    hints: [
      "The starter code compares letters in the same position, which misses insertions in the middle.",
      "The first row is 0, 1, 2, …: turning nothing into each prefix of t.",
      "Each cell is the diagonal cell when the letters match, and otherwise 1 more than the least of its three neighbours above and to the left.",
    ],
  }),
  written({
    id: "dt-prove",
    concept: "ds.dp-tables",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "dt-prove",
    ...proof(
      "Let $L(i, j)$ be the length of a longest common subsequence of the strings $a_1 \\dots a_i$ and $b_1 \\dots b_j$. Prove that when $i, j \\ge 1$ and $a_i \\ne b_j$, $L(i, j) = \\max\\big(L(i - 1, j),\\ L(i, j - 1)\\big)$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide: "Proves two inequalities: the maximum is at most L(i, j), and L(i, j) is at most the maximum.",
            concepts: ["ds.dp-tables"],
          },
          {
            criterion: "justified",
            guide:
              "For at least: a common subsequence of a shorter prefix pair is a common subsequence of a_1…a_i and b_1…b_j, so L(i − 1, j) ≤ L(i, j) and L(i, j − 1) ≤ L(i, j).",
            concepts: ["ds.dp-tables"],
          },
          {
            criterion: "cases",
            guide:
              "For at most: takes a longest common subsequence S of the full prefixes; since a_i ≠ b_j, its last letter cannot be matched to both a_i and b_j, so S does not use a_i or does not use b_j, and is a common subsequence of a_1…a_{i−1} and b_1…b_j, or of a_1…a_i and b_1…b_{j−1}.",
            concepts: ["ds.dp-tables"],
          },
          {
            criterion: "conclusion",
            guide: "Combines the two inequalities into the equality.",
            concepts: ["ds.dp-tables"],
          },
        ],
        solution: [
          "First, $\\max\\big(L(i - 1, j), L(i, j - 1)\\big) \\le L(i, j)$: a common subsequence of $a_1 \\dots a_{i-1}$ and $b_1 \\dots b_j$ is also one of $a_1 \\dots a_i$ and $b_1 \\dots b_j$, and likewise with $b_j$ dropped instead.",
          "Next, let $S$ be a longest common subsequence of $a_1 \\dots a_i$ and $b_1 \\dots b_j$, with its letters matched to positions in each.",
          "If $S$ used both $a_i$ and $b_j$, both would be matched to the last letter of $S$, the only letter that can sit at the very end of each, so $a_i = b_j$, which is false.",
          "So $S$ leaves out $a_i$, and is a common subsequence of $a_1 \\dots a_{i-1}$ and $b_1 \\dots b_j$, giving $L(i, j) \\le L(i - 1, j)$; or it leaves out $b_j$, giving $L(i, j) \\le L(i, j - 1)$.",
          "Either way $L(i, j) \\le \\max\\big(L(i - 1, j), L(i, j - 1)\\big)$, and with the first inequality the two are equal. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Any common subsequence of the shorter prefixes is one of the full prefixes, so the max is at most L(i, j).",
              "Take a longest common subsequence S of the full prefixes. If it used both a_i and b_j, they would both be matched to its last letter, so a_i = b_j, a contradiction.",
              "So S misses a_i or misses b_j, and is a common subsequence counted by L(i − 1, j) or by L(i, j − 1). So L(i, j) is at most the max.",
              "Hence they are equal.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one direction only",
            answer: [
              "Take a longest common subsequence S. Since a_i ≠ b_j, S cannot end with both, so it is a common subsequence of the prefixes with one letter dropped.",
              "So L(i, j) = max(L(i − 1, j), L(i, j − 1)).",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, cases: 2, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "drops both letters",
            answer: [
              "Since a_i ≠ b_j, neither last letter can be in a longest common subsequence.",
              "So L(i, j) = L(i − 1, j − 1), which is the max of L(i − 1, j) and L(i, j − 1).",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, cases: 0, conclusion: 0 },
            failsAt: 1,
            failure: "non-sequitur",
          },
          {
            label: "example",
            answer: [
              "For ABC and ABD, L = 2, and L(AB, ABD) = 2, L(ABC, AB) = 2, so the max is 2.",
              "So the formula holds.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, cases: 0, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Show that each side is at most the other.",
          "Can a longest common subsequence use both a_i and b_j when they differ?",
          "If it leaves one out, which smaller pair of prefixes is it a common subsequence of?",
        ],
      },
    ),
  }),

  // Reconstruction and saving space.
  written({
    id: "rc-lcs-out",
    concept: "ds.dp-reconstruction",
    mode: "fluency",
    difficulty: 0.8,
    seconds: 90,
    slot: "rc-walk",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `a, b = "SPAIN", "PAINTS"
L = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
for i in range(1, len(a) + 1):
    for j in range(1, len(b) + 1):
        if a[i - 1] == b[j - 1]:
            L[i][j] = L[i - 1][j - 1] + 1
        else:
            L[i][j] = max(L[i - 1][j], L[i][j - 1])
i, j, kept = len(a), len(b), ""
while i and j:
    if a[i - 1] == b[j - 1]:
        kept = a[i - 1] + kept
        i, j = i - 1, j - 1
    elif L[i - 1][j] >= L[i][j - 1]:
        i -= 1
    else:
        j -= 1
print(kept, L[-1][-1])
`,
    },
    key: { kind: "output", expected: "PAIN 4" },
    wrong: ["SPAIN 5", "PAINS 5", "PAIN 5"],
    explanation:
      "The walk starts at the last cell. S and N differ, so it moves to the larger neighbour, and then picks up N, I, A and P diagonally as they match: PAIN, the longest common subsequence, of length 4.",
    hints: [
      "The walk builds kept from the end backwards.",
      "Which letters of SPAIN appear in PAINTS in the same order?",
    ],
  }),
  written({
    id: "rc-knap-items",
    concept: "ds.dp-reconstruction",
    mode: "fluency",
    difficulty: 0.8,
    seconds: 90,
    slot: "rc-walk",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `items = [(5, 10), (4, 40), (6, 30), (3, 50)]  # weight, value
cap = 10
K = [[0] * (cap + 1) for _ in range(len(items) + 1)]
for i, (w, v) in enumerate(items, start=1):
    for c in range(cap + 1):
        K[i][c] = K[i - 1][c]
        if w <= c:
            K[i][c] = max(K[i][c], v + K[i - 1][c - w])
taken, c = [], cap
for i in range(len(items), 0, -1):
    if K[i][c] != K[i - 1][c]:
        taken.append(i - 1)
        c -= items[i - 1][0]
print(taken, c)
`,
    },
    key: { kind: "output", expected: "[3, 1] 3" },
    wrong: ["[1, 3] 3", "[3, 1] 0", "[3, 2] 1"],
    explanation:
      "The best load, worth 90, is items 1 and 3 (4 kg and 3 kg). Walking back from the last item, item 3 changed the best and was taken, leaving capacity 7; item 2 did not; item 1 did, leaving 3, where item 0 does not change anything. The list is built last item first, with 3 kg to spare.",
    hints: [
      "An item was taken exactly when its row changed the best at that capacity.",
      "The walk goes from the last item to the first.",
    ],
  }),
  written({
    id: "rc-two-rows-out",
    concept: "ds.dp-reconstruction",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 75,
    slot: "rc-space",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `a, b = "horse", "ros"
prev = list(range(len(b) + 1))
for i in range(1, len(a) + 1):
    row = [i]
    for j in range(1, len(b) + 1):
        if a[i - 1] == b[j - 1]:
            row.append(prev[j - 1])
        else:
            row.append(1 + min(prev[j], row[j - 1], prev[j - 1]))
    prev = row
print(prev[-1], len(prev))
`,
    },
    key: { kind: "output", expected: "3 4" },
    wrong: ["3 6", "4 4", "2 4"],
    explanation:
      "Horse becomes ros in 3 edits: change h to r, delete r, delete e. Only one row of len(b) + 1 = 4 numbers is kept from row to row.",
    hints: ["prev always holds one row of the table.", "A row has one cell for each prefix of b."],
  }),
  written({
    id: "rc-space",
    concept: "ds.dp-reconstruction",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "rc-space",
    prompt:
      "The edit distance between strings of 1,000 and 10,000 letters is worked out keeping two rows, each with one cell for every prefix of the shorter string. How many numbers are kept at once?",
    question: { kind: "number" },
    key: { kind: "number", value: 2002 },
    wrong: ["2000", "20002", "11000"],
    explanation:
      "The shorter string has 1,001 prefixes, the empty one included, so each row has 1,001 cells: 2,002 numbers.",
    hints: ["Count the prefixes of the shorter string.", "Two rows are kept."],
  }),
  written({
    id: "rc-direction",
    concept: "ds.dp-reconstruction",
    mode: "fluency",
    difficulty: 0.3,
    seconds: 45,
    slot: "rc-walk",
    prompt:
      "Walking back through a longest common subsequence table, you reach a cell whose two letters are the same. Which way does the walk go next: up, left, diagonal, or stop?",
    question: { kind: "word" },
    key: { kind: "word", expected: "diagonal", accept: ["diagonally"] },
    wrong: ["up", "left", "stop"],
    explanation:
      "Matching letters are kept: the letter is recorded and the walk moves diagonally, to both shorter prefixes, as the cell was made from the one diagonally above.",
    hints: ["Which cell was this one made from?", "Matching letters shorten both strings."],
  }),
  written({
    id: "rc-upward-out",
    concept: "ds.dp-reconstruction",
    mode: "fluency",
    difficulty: 0.8,
    seconds: 90,
    slot: "rc-space",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `items = [(5, 10), (4, 40), (6, 30), (3, 50)]  # weight, value
up = [0] * 11
down = [0] * 11
for w, v in items:
    for c in range(w, 11):
        up[c] = max(up[c], up[c - w] + v)
    for c in range(10, w - 1, -1):
        down[c] = max(down[c], down[c - w] + v)
print(up[10], down[10])
`,
    },
    key: { kind: "output", expected: "150 90" },
    wrong: ["90 90", "90 150", "150 150"],
    explanation:
      "Running the capacities upwards lets a cell read one already updated for the same item, so the 3 kg item worth 50 is taken three times: 150. Running downwards takes each item at most once: 40 + 50 = 90.",
    hints: [
      "Upwards, can a cell read a value that already includes the same item?",
      "Downwards gives the knapsack of whole items, each once.",
    ],
  }),
  written({
    id: "rc-edit-changes",
    concept: "ds.dp-reconstruction",
    mode: "reasoning",
    difficulty: 0.8,
    seconds: 90,
    slot: "rc-walk",
    prompt:
      "A shortest list of edits turns kitten into sitting with three edits. How many of the three are changes of one letter into another, rather than insertions or deletions?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "The words differ in length by one, so at least one edit is an insertion; the other two must change k to s and e to i. Any three-edit script has one insertion and two changes.",
    hints: ["The words have 6 and 7 letters.", "Line them up: k/s and e/i differ."],
  }),
  written({
    id: "rc-diff-lines",
    concept: "ds.dp-reconstruction",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "rc-walk",
    prompt:
      "A diff keeps a longest common subsequence of two files' lines and marks every other line as removed or added. The old file's lines are A, B, C, D, E, F and the new file's are A, C, B, D, F, G. How many lines does the diff mark as removed or added, counting both?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "A longest common subsequence is A, B, D, F (or A, C, D, F), four lines. The old file has 2 lines outside it and the new file 2: 4 marked.",
    hints: [
      "Find the longest common subsequence of the two lists of lines.",
      "Each file's lines outside it are marked.",
    ],
    check: `12 - 2 * ${LCS("ABCDEF", "ACBDFG")}`,
  }),
  written({
    id: "rc-space-calc",
    concept: "ds.dp-reconstruction",
    mode: "reasoning",
    difficulty: 0.8,
    seconds: 90,
    slot: "rc-space",
    prompt:
      "A knapsack of 40 items and a bag of 5,000 kg is solved once with the full table and once with one row, run from the largest capacity down. How many cells does the full table have more than the one row?",
    question: { kind: "number" },
    key: { kind: "number", value: 200040 },
    explanation:
      "The full table has 41 rows of 5,001 cells, 205,041 in all; one row has 5,001. The difference is 40 × 5,001 = 200,040.",
    hints: ["The full table has a row for 0 items too.", "Each row has a cell for every capacity from 0 to 5,000."],
    check: "41 * 5001 - 5001",
  }),
  written({
    id: "rc-write-lcs",
    concept: "ds.dp-reconstruction",
    mode: "reasoning",
    difficulty: 1.4,
    slot: "rc-walk",
    prompt:
      'Define `common(s, t)` that returns one longest common subsequence of the strings `s` and `t`, as a string, by filling the table and walking back through it. Any longest one will do. It must handle two strings of 400 letters in a second or two. Then print `common("SPAN", "PANS")` and `len(common("ABCBDAB", "BDCABA"))` on one line.',
    question: {
      kind: "code",
      fileName: "common.py",
      starterCode: `def common(s, t):
    return "".join(x for x in s if x in t)
`,
      tests: `import random
import time


def is_subsequence(small, big):
    letters = iter(big)
    return all(x in letters for x in small)


def check(s, t, length):
    got = common(s, t)
    expect_equal(len(got), length)
    expect_equal(is_subsequence(got, s) and is_subsequence(got, t), True, f"{got!r} is not a subsequence of both")


def test_examples():
    check("", "abc", 0)
    check("abc", "abc", 3)
    check("ABCBDAB", "BDCABA", 4)
    check("AGGTAB", "GXTXAYB", 4)
    check("abc", "cba", 1)


def test_long_strings_are_quick():
    rng = random.Random(2)
    s = "".join(rng.choice("ab") for _ in range(400))
    start = time.perf_counter()
    check(s, s[::-1] + s, 400)
    check("a" * 400, "b" * 400, 0)
    expect_equal(time.perf_counter() - start < 3.0, True, "took too long")


def test_program():
    expect_equal(output(), "PAN 4\\n")
`,
    },
    solution: `def common(s, t):
    m, n = len(s), len(t)
    best = [[0] * (n + 1) for _ in range(m + 1)]
    for x in range(m):
        for y in range(n):
            best[x + 1][y + 1] = best[x][y] + 1 if s[x] == t[y] else max(best[x][y + 1], best[x + 1][y])
    out = []
    x, y = m, n
    while x and y:
        if s[x - 1] == t[y - 1]:
            out.append(s[x - 1])
            x, y = x - 1, y - 1
        elif best[x - 1][y] >= best[x][y - 1]:
            x -= 1
        else:
            y -= 1
    return "".join(reversed(out))


print(common("SPAN", "PANS"), len(common("ABCBDAB", "BDCABA")))
`,
    hints: [
      "The starter code keeps letters of s that appear anywhere in t, ignoring their order in t.",
      "Fill the table of lengths first, then walk back from the last cell.",
      "On matching letters record the letter and go diagonally; otherwise go towards the larger neighbour.",
    ],
  }),
];
