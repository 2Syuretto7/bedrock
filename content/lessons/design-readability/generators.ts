import "server-only";
import { mistakes } from "@/content/algebra";
import { commentCount, complexityOf, pep8Breaks, pep8Kind } from "@/content/design";
import { counted, gapOf, number, output, quick, retry, short, word, type Fill } from "@/content/make";
import { GAP } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** PEP 8's kinds of name, each with names of that kind and what the convention marks. */
const KINDS: { mark: string; names: string[] }[] = [
  { mark: "a constant", names: ["MAX_LEN", "BATCH_SIZE", "DEFAULT_LR", "PAD_ID", "NUM_WORKERS"] },
  { mark: "a class", names: ["TokenCounter", "DataLoader", "RunConfig", "ShardReader", "Trainer"] },
  { mark: "a function or variable", names: ["load_batch", "mean_loss", "steps_done", "read_shard", "seen"] },
  { mark: "an internal name", names: ["_cache", "_parse_row", "_lock", "_pending", "_seen"] },
  { mark: "mangled in a class", names: ["__secret", "__token", "__balance", "__state"] },
  { mark: "special to Python", names: ["__len__", "__init__", "__all__", "__repr__", "__iter__"] },
  { mark: "avoids a keyword", names: ["class_", "from_", "lambda_", "global_", "import_"] },
];

/** Names for the PEP 8 count: right and wrong spellings of classes and functions. */
const CLASS_NAMES: [string, string][] = [
  ["TokenCounter", "token_counter"],
  ["ShardReader", "shardReader"],
  ["RunConfig", "runconfig"],
  ["Trainer", "trainer"],
  ["BatchSampler", "batch_sampler"],
];
const FUNCTION_NAMES: [string, string][] = [
  ["load_batch", "loadBatch"],
  ["mean_loss", "MeanLoss"],
  ["read_shard", "readShard"],
  ["clip_grads", "ClipGrads"],
  ["save_checkpoint", "saveCheckpoint"],
];

/** Pieces of a function body, each with how many decisions it adds. */
type Piece = { lines: string[]; decisions: number };
const PIECES: Piece[] = [
  { lines: ["if not items:", "    return 0"], decisions: 1 },
  { lines: ["if limit < 0 or limit > 1000:", "    raise ValueError(limit)"], decisions: 2 },
  {
    lines: ["for item in items:", '    if item.startswith("#"):', "        continue", "    total += len(item)"],
    decisions: 2,
  },
  { lines: ["while total > limit:", "    total -= limit"], decisions: 1 },
  { lines: ['label = "long" if total > 100 else "short"'], decisions: 1 },
  { lines: ['if strict and total > 0 and label == "long":', "    total = limit"], decisions: 3 },
  { lines: ["try:", "    limit = int(limit)", "except (TypeError, ValueError):", "    limit = 10"], decisions: 1 },
  {
    lines: [
      'if mode == "sum":',
      "    pass",
      'elif mode == "mean":',
      "    total /= len(items)",
      "else:",
      "    total = -1",
    ],
    decisions: 2,
  },
  { lines: ["for item in items:", "    total += 1 if item else 0"], decisions: 2 },
];

function complexFunction(rng: Rng, count: number) {
  const chosen = rng.shuffle(PIECES).slice(0, count);
  const name = rng.pick(["summarise", "score_items", "tally", "measure"]);
  const body = ["total = 0", 'label = ""', ...chosen.flatMap((p) => p.lines), "return total, label"];
  const code = lines([`def ${name}(items, limit, mode, strict):`, ...body.map((l) => `    ${l}`)]);
  const decisions = chosen.reduce((sum, p) => sum + p.decisions, 0);
  return { code, name, answer: decisions + 1, ifs: chosen.filter((p) => p.lines[0].startsWith("if")).length };
}

/** Lines that hold a comment, or a # inside a string that is not one. */
const COMMENTED: string[] = [
  "rate = 0.25  # a quarter of the batch",
  "# rows count from 1 in the file",
  "count = 3  # three tries, then give up",
  "    # the server rounds down",
  "seed = 7  # fixed so runs repeat",
];
const NOT_COMMENTS: string[] = [
  'label = "item #4"',
  "url = 'https://example.com/docs#setup'",
  'rule = "#" * 40',
  'heading = "## Results"',
  'print(f"{count} # tries")',
  "pattern = r'^#\\d+$'",
];

const templates: Generator[] = [
  // Names.
  quick({
    id: "design.naming.kind",
    concept: "design.naming",
    slot: "rd-naming",
    seconds: 35,
    make(rng) {
      const kind = rng.pick(KINDS);
      const name = rng.pick(kind.names);
      const others = rng.shuffle(KINDS.filter((k) => k !== kind)).slice(0, 3);
      return {
        ...word(`By PEP 8's conventions, what does the name \`${name}\` mark?`, kind.mark, {
          check: pep8Kind(name),
          explanation: `${name} is written as PEP 8 writes ${kind.mark === "a function or variable" ? "functions and variables, in snake_case" : kind.mark === "a constant" ? "constants, in UPPER_CASE" : kind.mark === "a class" ? "classes, in CapWords" : kind.mark === "an internal name" ? "internal names, with one leading underscore" : kind.mark === "mangled in a class" ? "a name Python renames inside a class, with two leading underscores and none at the end" : kind.mark === "special to Python" ? "names that mean something to Python itself, with two underscores at each end" : "a name that would otherwise be a keyword, with one trailing underscore"}.`,
          hints: ["Look at the underscores first: where are they, and how many?", "Then look at the capitals."],
        }),
        wrong: others.map((k) => k.mark),
      };
    },
  }),
  quick({
    id: "design.naming.cases",
    concept: "design.naming",
    slot: "rd-naming",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const classes = rng.shuffle(CLASS_NAMES).slice(0, rng.int(2, 3));
        const functions = rng.shuffle(FUNCTION_NAMES).slice(0, rng.int(2, 3));
        const defs = [
          ...classes.map(([good, bad]) => ({ name: rng.int(0, 1) ? good : bad, kind: "class" as const, good })),
          ...functions.map(([good, bad]) => ({ name: rng.int(0, 1) ? good : bad, kind: "def" as const, good })),
        ];
        const ordered = rng.shuffle(defs);
        const answer = ordered.filter((d) => d.name !== d.good).length;
        if (answer === 0 || answer === ordered.length) return null;
        const code = lines(
          ordered.flatMap((d, i) => [
            ...(i > 0 ? ["", ""] : []),
            ...(d.kind === "class" ? [`class ${d.name}:`, "    pass"] : [`def ${d.name}(x):`, "    return x"]),
          ]),
        );
        const wrong = mistakes(String(answer), [
          String(ordered.length - answer),
          String(answer + 1),
          String(answer - 1),
          String(ordered.length),
        ]).filter((w) => Number(w) > 0);
        if (wrong.length < 3) return null;
        const broken = ordered.filter((d) => d.name !== d.good).map((d) => d.name);
        return {
          ...number("How many of these class and function names break PEP 8's conventions?", answer, {
            code,
            run: { value: pep8Breaks(code) },
            explanation: `Classes are written in CapWords and functions in snake_case. ${broken.join(", ")} ${broken.length === 1 ? "breaks" : "break"} the rule for what ${broken.length === 1 ? "it is" : "they are"}: ${answer}.`,
            hints: [
              "Classes start with a capital and have no underscores.",
              "Functions are lower case, with underscores between words.",
            ],
          }),
          wrong,
        };
      });
    },
  }),

  // Functions.
  quick({
    id: "design.functions.complexity",
    concept: "design.functions",
    slot: "rd-complexity",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const { code, name, answer, ifs } = complexFunction(rng, 3);
        const wrong = mistakes(String(answer), [
          String(answer - 1),
          String(ifs + 1),
          String(answer + 1),
          String(answer + 2),
        ]).filter((w) => Number(w) > 0);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `Cyclomatic complexity is one, plus one for each \`if\`, \`elif\`, \`for\`, \`while\` and \`except\`, each conditional expression, and each \`and\` and \`or\`. What is the complexity of \`${name}\`?`,
            answer,
            {
              code,
              run: { value: complexityOf(code, name) },
              explanation: `The function has ${counted(answer - 1, "decision")}, counting every if, elif, loop, except, conditional expression, and and or, and the function itself adds one: ${answer}. An else adds nothing.`,
              hints: ["Go line by line and count the decisions.", "Each and and each or is a decision of its own."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "design.functions.complexity-long",
    concept: "design.functions",
    slot: "rd-complexity",
    seconds: 75,
    difficulty: 1,
    make(rng) {
      const { code, name, answer } = complexFunction(rng, 5);
      return number(
        `Cyclomatic complexity is one, plus one for each \`if\`, \`elif\`, \`for\`, \`while\` and \`except\`, each conditional expression, and each \`and\` and \`or\`. What is the complexity of \`${name}\`?`,
        answer,
        {
          code,
          run: { value: complexityOf(code, name) },
          explanation: `Counting every if, elif, loop, except, conditional expression, and and or gives ${counted(answer - 1, "decision")}; with one for the function, ${answer}. Above 10, many teams would split it.`,
          hints: ["Count block by block, then add them up.", "The if inside a loop counts as well as the loop."],
        },
      );
    },
  }),
  quick({
    id: "design.functions.guard",
    concept: "design.functions",
    slot: "rd-complexity",
    seconds: 70,
    make(rng) {
      return retry(() => {
        const limit = rng.pick([12, 16, 18, 21, 60]);
        const [child, member, cheap, full] = rng.pick([
          [5, 8, 6, 12],
          [3, 7, 5, 10],
          [4, 9, 7, 15],
        ]);
        const day = rng.pick(["tue", "wed", "mon"]);
        const price = (age: number, member_: boolean, d: string, cond: (a: number) => boolean) => {
          if (cond(age)) return child;
          if (member_) return member;
          if (d === day) return cheap;
          return full;
        };
        const calls: [number, boolean, string][] = [
          [limit + 10, false, "sat"],
          [limit - 1, true, day],
          [limit, false, day],
          [limit + 1, true, "sun"],
          [limit - 5, false, "fri"],
        ];
        const show = (cond: (a: number) => boolean) =>
          calls.map(([a, m, d]) => String(price(a, m, d, cond))).join("\n");
        const right: Fill = { fill: `age < ${limit}`, prints: show((a) => a < limit) };
        const fills: Fill[] = [
          { fill: `age <= ${limit}`, prints: show((a) => a <= limit) },
          { fill: `age >= ${limit}`, prints: show((a) => a >= limit) },
          { fill: `age > ${limit}`, prints: show((a) => a > limit) },
          { fill: `age < ${limit - 1}`, prints: show((a) => a < limit - 1) },
          { fill: `not age < ${limit}`, prints: show((a) => !(a < limit)) },
        ];
        const program = lines([
          "def ticket_price(age, member, day):",
          `    if ${GAP}:`,
          `        return ${child}`,
          "    if member:",
          `        return ${member}`,
          `    if day == "${day}":`,
          `        return ${cheap}`,
          `    return ${full}`,
          "",
          "",
          `for args in [${calls.map(([a, m, d]) => `(${a}, ${m ? "True" : "False"}, "${d}")`).join(", ")}]:`,
          "    print(ticket_price(*args))",
        ]);
        const nested = [
          "def ticket_price(age, member, day):",
          `    if age >= ${limit}:`,
          "        if member:",
          `            return ${member}`,
          "        else:",
          `            if day == "${day}":`,
          `                return ${cheap}`,
          `            return ${full}`,
          "    else:",
          `        return ${child}`,
        ].join("\n");
        return gapOf(rng, program, right, fills, {
          prompt: `This nested function was rewritten with guard clauses:\n\n\`\`\`\n${nested}\n\`\`\`\n\nWhich condition goes in the gap, so that the new version prints what the old one would?\n\n\`\`\`\n${right.prints}\n\`\`\``,
          explanation: `The old version charges ${child} in its else, which runs when age >= ${limit} is false, that is when age < ${limit}. A guard clause tests that case first and returns, so it takes the opposite of the old condition: age < ${limit}.`,
          hints: [
            `When does the old version reach return ${child}?`,
            `The opposite of age >= ${limit} is not age <= ${limit}.`,
          ],
        });
      });
    },
  }),

  // Comments.
  quick({
    id: "design.comments.tokens",
    concept: "design.comments",
    slot: "rd-comments",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const comments = rng
          .shuffle(COMMENTED)
          .slice(0, rng.int(1, 3))
          .map((l) => l.trimStart());
        const strings = rng.shuffle(NOT_COMMENTS).slice(0, rng.int(2, 3));
        const all = rng.shuffle([...comments, ...strings]);
        const code = lines(["count = 3", ...all]);
        const answer = comments.length;
        const hashes = all.join("\n").split("#").length - 1;
        const withHash = all.length;
        const wrong = mistakes(String(answer), [
          String(withHash),
          String(hashes),
          String(answer + 1),
          String(answer - 1),
        ]).filter((w) => Number(w) > 0);
        if (wrong.length < 3) return null;
        return {
          ...number("How many comments does Python's tokenizer find in this code?", answer, {
            code,
            run: { value: commentCount(code) },
            explanation: `A # starts a comment only outside a string. ${counted(answer, "line")} ${answer === 1 ? "has" : "have"} one; the # in each of the other ${counted(strings.length, "line")} is inside a string.`,
            hints: ["For each #, ask whether it sits inside quotes.", "An f-string's text is still a string."],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "design.comments.doc",
    concept: "design.comments",
    slot: "rd-comments",
    seconds: 45,
    make(rng) {
      const fn = rng.pick(["mean", "clip", "scale", "norm"]);
      const text = rng.pick([
        "Return the mean of the values.",
        "Clip each value to the range.",
        "Scale the values to sum to one.",
      ]);
      const shape = rng.pick(["docstring", "comment", "comment then docstring", "statement then string"] as const);
      const body =
        shape === "docstring"
          ? [`    "${text}"`, "    return values"]
          : shape === "comment"
            ? [`    # ${text}`, "    return values"]
            : shape === "comment then docstring"
              ? ["    # Written for the report.", `    "${text}"`, "    return values"]
              : ["    values = list(values)", `    "${text}"`, "    return values"];
      const code = lines([`def ${fn}(values):`, ...body, "", "", `print(${fn}.__doc__)`]);
      const kept = shape === "docstring" || shape === "comment then docstring";
      return {
        ...output(code, kept ? text : "None", {
          explanation: kept
            ? `A docstring is a string literal that is the first statement of the function. ${shape === "comment then docstring" ? "The comment above it is dropped as Python reads the file, so the string is still the first statement, " : "It is "}kept as __doc__.`
            : shape === "comment"
              ? "A comment is dropped as Python reads the file, so the function has no docstring and __doc__ is None."
              : "A string literal counts as a docstring only as the first statement. After another statement it is an expression that does nothing, and __doc__ is None.",
          hints: ["Is the string, if any, the function's first statement?", "Comments do not count as statements."],
        }),
        wrong: kept ? ["None", `# ${text}`, fn] : [text, `# ${text}`, fn],
      };
    },
  }),
  short({
    id: "design.comments.stale",
    concept: "design.comments",
    slot: "rd-comments",
    seconds: 75,
    make(rng) {
      const start = rng.pick([1, 2, 3]);
      const factor = rng.pick([2, 3]);
      const cap = rng.pick([40, 50, 60, 100]);
      const said = rng.pick([20, 30]);
      const n = rng.int(5, 7);
      const waits = Array.from({ length: n }, (_, a) => Math.min(start * factor ** (a + 1), cap));
      const answer = waits.reduce((s, w) => s + w, 0);
      const code = lines([
        "def backoff(attempt):",
        `    # Wait ${start} second${start === 1 ? "" : "s"} after the first failure, doubling each time, at most ${said} seconds.`,
        `    return min(${start} * ${factor} ** attempt, ${cap})`,
        "",
        "",
        `waits = [backoff(a) for a in range(1, ${n + 1})]`,
      ]);
      return number("The comment has gone stale. What is `sum(waits)`?", answer, {
        code,
        run: { value: "sum(waits)" },
        explanation: `Trust the code, not the comment. Attempts 1 to ${n} wait ${waits.join(", ")} seconds, each ${start} times ${factor} to the attempt, capped at ${cap}: ${answer} in all.`,
        hints: ["Work from the return line alone.", `Where does the cap of ${cap} start to bite?`],
      });
    },
  }),
];

export const generators = generated(templates);
