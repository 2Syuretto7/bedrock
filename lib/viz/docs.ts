/**
 * The doctest visual of Software design and code review: slugify, its
 * docstring with three examples, and four bodies an editor might give it.
 * For each body the visual shows what `python -m doctest slug.py` prints:
 * nothing when every example holds, and a report of each that does not.
 * Every report is checked against real Python in
 * tests/unit/viz-design.test.ts.
 */

export const BODIES = ["finds its words", "splits on spaces", "replaces each space", "keeps the case"] as const;
export type Body = (typeof BODIES)[number];

/** The file down to the end of the docstring, which no body changes. */
const HEAD = [
  "import re",
  "",
  "",
  "def slugify(title):",
  '    """Turn a title into a lower-case address, its words joined by hyphens.',
  "",
  '    >>> slugify("Hello, World")',
  "    'hello-world'",
  '    >>> slugify("  Many   spaces  ")',
  "    'many-spaces'",
  '    >>> slugify("")',
  "    ''",
  '    """',
];

/** The line the body starts on, counted from 0. */
export const BODY_START = HEAD.length;

const BODY_LINES: Record<Body, string[]> = {
  "finds its words": ['    words = re.findall(r"[a-z0-9]+", title.lower())', '    return "-".join(words)'],
  "splits on spaces": ['    return "-".join(title.lower().split())'],
  "replaces each space": ['    return title.lower().replace(" ", "-")'],
  "keeps the case": ['    words = re.findall(r"[A-Za-z0-9]+", title)', '    return "-".join(words)'],
};

/** The docstring's examples: the call, what it promises, and the line of the call, counted from 1. */
export const EXAMPLES = [
  { call: 'slugify("Hello, World")', want: "'hello-world'", line: 7 },
  { call: 'slugify("  Many   spaces  ")', want: "'many-spaces'", line: 9 },
  { call: 'slugify("")', want: "''", line: 11 },
];

/** What each example's call gives with each body, as the interactive prompt shows it. */
export const GOT: Record<Body, string[]> = {
  "finds its words": ["'hello-world'", "'many-spaces'", "''"],
  "splits on spaces": ["'hello,-world'", "'many-spaces'", "''"],
  "replaces each space": ["'hello,-world'", "'--many---spaces--'", "''"],
  "keeps the case": ["'Hello-World'", "'Many-spaces'", "''"],
};

/** slug.py with the given body. */
export function slugLines(body: Body): string[] {
  return [...HEAD, ...BODY_LINES[body]];
}

/** How many of the examples hold with the given body. */
export function passing(body: Body): number {
  return EXAMPLES.filter((example, i) => GOT[body][i] === example.want).length;
}

const RULE = "*".repeat(70);
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** What `python -m doctest slug.py` prints with the given body: nothing when every example holds. */
export function doctestReport(body: Body): string {
  const failed = EXAMPLES.flatMap((example, i) =>
    GOT[body][i] === example.want
      ? []
      : [
          RULE,
          `File "slug.py", line ${example.line}, in slug.slugify`,
          "Failed example:",
          `    ${example.call}`,
          "Expected:",
          `    ${example.want}`,
          "Got:",
          `    ${GOT[body][i]}`,
        ],
  );
  if (failed.length === 0) return "";
  const failures = EXAMPLES.length - passing(body);
  return [
    ...failed,
    RULE,
    "1 item had failures:",
    `${String(failures).padStart(4)} of ${String(EXAMPLES.length).padStart(3)} in slug.slugify`,
    `***Test Failed*** ${plural(failures, "failure")}.`,
  ]
    .map((line) => `${line}\n`)
    .join("");
}

/** A sentence on what the body does to the documentation, for each body. */
export const WHY: Record<Body, string> = {
  "finds its words":
    "The body the docstring was written for: every example holds, and doctest prints nothing, which is what a passing run looks like.",
  "splits on spaces":
    "Splitting on spaces keeps punctuation inside a word, so the comma survives. The docstring still promises hello-world, and doctest says so.",
  "replaces each space":
    "Replacing each space keeps the punctuation and turns every space, even leading and trailing ones, into a hyphen. Two promises now fail.",
  "keeps the case":
    "The summary line promises lower case, but only the examples are checked: doctest catches the capitals because two examples show them.",
};
