import "server-only";
import { mistakes } from "@/content/algebra";
import { magicCount, mostRead } from "@/content/design";
import { number, output, quick, retry, short, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** Wrong whole-number answers that are not the answer, none of them below zero. */
function near(answer: number, tries: number[]) {
  return mistakes(String(answer), tries.map(String)).filter((w) => Number(w) >= 0);
}

/** Titles for the slug question, some with runs of spaces. */
const TITLES = [
  "Fast  Training of Large Models",
  "Notes on Scaling  Laws",
  "A Study of Attention, Again",
  "What Is  a Tokeniser For",
  "Sparse Mixtures of Experts",
  "Why  Loss Curves Spike",
];

/** Attributes each object in the envy question might have read. */
const ATTRIBUTES: Record<string, string[]> = {
  report: ["title", "period", "author", "pages"],
  order: ["count", "total", "placed", "items"],
  customer: ["name", "email", "city", "tier"],
  invoice: ["number", "tax", "currency", "due"],
};

/** Checks of a job, each reading one attribute against a threshold. */
const FLAGS: [string, string][] = [
  ["hours", "long"],
  ["gpus", "wide"],
  ["retries", "flaky"],
  ["memory_gb", "big"],
  ["errors", "failing"],
  ["queued_minutes", "stuck"],
];

const templates: Generator[] = [
  // Refactoring.
  quick({
    id: "design.refactoring.rename",
    concept: "design.refactoring",
    slot: "rf-steps",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const [old, renamed] = rng.pick([
          ["total", "subtotal"],
          ["acc", "running"],
          ["s", "amount_sum"],
        ]);
        const doc = rng.int(0, 1) === 1;
        const missed = rng.pick(["init", "add", "mean", "return"] as const);
        const name = (where: typeof missed) => (where === missed ? old : renamed);
        const body = [
          ...(doc ? ['    """Total and mean of the amounts."""'] : []),
          `    ${name("init")} = 0`,
          "    count = 0",
          "    for row in rows:",
          `        ${name("add")} += row["amount"]`,
          "        count += 1",
          `    mean = ${name("mean")} / count`,
          `    return {"total": ${name("return")}, "mean": mean}`,
        ];
        const amounts = rng.shuffle([2, 4, 6, 9]).slice(0, 2);
        const code = lines([
          "def summarise(rows):",
          ...body,
          "",
          "",
          `print(summarise([${amounts.map((a) => `{"amount": ${a}}`).join(", ")}]))`,
        ]);
        const at = (where: string) => 1 + body.findIndex((l) => l.includes(where)) + 1;
        const lineOf = { init: at(" = 0"), add: at("+= row"), mean: at("mean = "), return: at("return ") };
        // Missing the first line leaves the new name read by += before anything is put in it.
        const answer = missed === "init" ? lineOf.add : lineOf[missed];
        const wrong = near(answer, [lineOf.init, lineOf.add, lineOf.mean, lineOf.return, 1]).filter(
          (w) => Number(w) > 0,
        );
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A rename of \`${old}\` to \`${renamed}\` missed one place. On which line does the program stop with an error?`,
            answer,
            {
              code,
              run: "line",
              explanation:
                missed === "init"
                  ? `${old} = 0 left the new name without a first value, so line ${answer}, ${renamed} += ..., reads ${renamed} before anything is put in it: UnboundLocalError.`
                  : missed === "add"
                    ? `${old} += ... assigns ${old} inside the function, so it is local, and line ${answer} reads it before any value is put in it: UnboundLocalError.`
                    : `${old} is never given a value anywhere, so line ${answer}, which reads it, raises NameError.`,
              hints: [
                `Find the one place that still says ${old}.`,
                "A name assigned anywhere in a function is local to the whole function.",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "design.refactoring.characterise",
    concept: "design.refactoring",
    slot: "rf-steps",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const title = rng.pick(TITLES);
        const limit = rng.pick([12, 15, 18, 20]);
        const words = title.toLowerCase().split(/\s+/);
        const expected = words.join("-").slice(0, limit);
        const options = [
          words.join("-"),
          title.toLowerCase().split(" ").join("-").slice(0, limit),
          expected.replace(/-+$/, ""),
          words.join("-").slice(0, limit + 1),
          title.split(/\s+/).join("-").slice(0, limit),
        ];
        const wrong = [...new Set(options)].filter((w) => w !== expected).slice(0, 3);
        if (wrong.length < 3) return null;
        const code = lines([
          "def slug(title):",
          "    words = title.lower().split()",
          `    return "-".join(words)[:${limit}]`,
          "",
          "",
          `print(slug("${title}"))`,
        ]);
        return {
          ...output(code, expected, {
            explanation: `split() with no argument splits on any run of spaces, the words are joined with hyphens, and the slice keeps the first ${limit} characters, wherever that falls${expected.endsWith("-") ? ", here just after a hyphen" : ""}. A characterisation test pins exactly this, quirks included.`,
            hints: ["split() treats two spaces as one.", `Count ${limit} characters, hyphens included.`],
          }),
          wrong,
        };
      });
    },
  }),
  short({
    id: "design.refactoring.equivalent",
    concept: "design.refactoring",
    slot: "rf-safety",
    seconds: 80,
    difficulty: 0.5,
    make(rng) {
      const [top, mid] = rng.pick([
        [90, 75],
        [80, 60],
        [70, 50],
      ]);
      const kind = rng.pick(["faithful", "strict", "order", "floor"] as const);
      const grades: [number, string][] =
        kind === "order"
          ? [
              [mid, "B"],
              [top, "A"],
            ]
          : kind === "floor"
            ? [
                [top, "A"],
                [mid - 5, "B"],
              ]
            : [
                [top, "A"],
                [mid, "B"],
              ];
      const op = kind === "strict" ? ">" : ">=";
      const pool = [mid - 6, mid - 3, mid, mid + 2, top - 1, top, top + 4];
      const checks = rng
        .shuffle(pool)
        .slice(0, 5)
        .sort((a, b) => a - b);
      const before = (s: number) => (s >= top ? "A" : s >= mid ? "B" : "C");
      const after = (s: number) => {
        for (const [floor, grade] of grades) if (op === ">" ? s > floor : s >= floor) return grade;
        return "C";
      };
      const differ = checks.filter((s) => before(s) !== after(s));
      const code = lines([
        "def before(score):",
        `    if score >= ${top}:`,
        '        return "A"',
        `    if score >= ${mid}:`,
        '        return "B"',
        '    return "C"',
        "",
        "",
        `GRADES = [${grades.map(([f, g]) => `(${f}, "${g}")`).join(", ")}]`,
        "",
        "",
        "def after(score):",
        "    for floor, grade in GRADES:",
        `        if score ${op} floor:`,
        "            return grade",
        '    return "C"',
        "",
        "",
        `checks = [${checks.join(", ")}]`,
      ]);
      return number(
        "`after` was meant as a refactoring of `before`, with the thresholds moved into a table. On how many of the checks do the two give different grades?",
        differ.length,
        {
          code,
          run: { value: "sum(before(s) != after(s) for s in checks)" },
          explanation:
            differ.length === 0
              ? "after tries the same floors in the same order with the same comparison, so it agrees with before on every check: 0. This one is a true refactoring."
              : `${kind === "strict" ? "after uses > where before used >=, so a score exactly on a floor drops a grade" : kind === "order" ? `after tries ${mid} before ${top}, so every score of ${top} or more stops at B` : `after's floor for B is ${mid - 5}, not ${mid}`}: the checks ${differ.join(", ")} differ, ${differ.length} in all.`,
          hints: [
            "Compare the floors, their order and the comparison.",
            "Scores exactly on a floor are where slips show.",
          ],
        },
      );
    },
  }),

  // Code smells.
  quick({
    id: "design.code-smells.magic",
    concept: "design.code-smells",
    slot: "sm-smells",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const checks = rng.shuffle(FLAGS).slice(0, 5);
        const thresholds = checks.map(() => rng.pick([0, 1, 3, 8, 8, 24, 72, 80]));
        const body = checks.flatMap(([attr, flag], i) => [
          `    if job.${attr} > ${thresholds[i]}:`,
          `        found.append("${flag}")`,
        ]);
        const code = lines(["def flags(job):", "    found = []", ...body, "    return found"]);
        const distinct = new Set(thresholds.filter((t) => t !== 0 && t !== 1));
        const answer = distinct.size;
        if (answer === 0) return null;
        const wrong = near(answer, [
          thresholds.filter((t) => t !== 0 && t !== 1).length,
          new Set(thresholds).size,
          answer + 1,
          answer - 1,
        ]).filter((w) => Number(w) > 0);
        if (wrong.length < 3) return null;
        return {
          ...number(
            "Counting each different number once, and leaving out 0 and 1, how many magic numbers does `flags` hold?",
            answer,
            {
              code,
              run: { value: magicCount(code, "flags") },
              explanation: `The thresholds are ${thresholds.join(", ")}. Leaving out 0 and 1 and counting each value once leaves ${[...distinct].join(", ")}: ${answer}, each worth a named constant such as MAX_HOURS.`,
              hints: ["List the thresholds.", "A number that appears twice counts once."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "design.code-smells.envy",
    concept: "design.code-smells",
    slot: "sm-cures",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const objects = Object.keys(ATTRIBUTES);
        const counts = rng.shuffle([4, 2, 1, rng.int(0, 2)]);
        const most = objects[counts.indexOf(Math.max(...counts))];
        if (counts.filter((c) => c === Math.max(...counts)).length > 1) return null;
        const reads = objects.flatMap((o, i) =>
          rng
            .shuffle(ATTRIBUTES[o])
            .slice(0, counts[i])
            .map((attr) => `    parts.append(str(${o}.${attr}))`),
        );
        const code = lines([
          "def describe(report, order, customer, invoice):",
          "    parts = []",
          ...rng.shuffle(reads),
          '    return " / ".join(parts)',
        ]);
        return {
          ...word(
            "Feature envy shows as a function reading one object's data more than any other's. Whose attributes does `describe` read most?",
            most,
            {
              code,
              run: { value: mostRead(code, "describe") },
              explanation: `describe reads ${objects
                .map((o, i) => `${counts[i]} of ${o}'s attributes`)
                .join(", ")}. It is most interested in ${most}, so it may belong as a method of ${most}, or beside it.`,
              hints: ["Count the reads of each object.", "Only the object before each dot matters."],
            },
          ),
          wrong: objects.filter((o) => o !== most),
        };
      });
    },
  }),
  short({
    id: "design.code-smells.swapped",
    concept: "design.code-smells",
    slot: "sm-smells",
    seconds: 75,
    difficulty: 0.5,
    make(rng) {
      return retry(() => {
        const x0 = rng.int(0, 4);
        const y0 = rng.int(5, 12);
        const x1 = rng.int(x0 + 6, x0 + 15);
        const y1 = rng.int(y0 + 3, y0 + 12);
        const meant = (x1 - x0) * (y1 - y0);
        const got = Math.max(0, y0 - x0) * Math.max(0, y1 - x1);
        if (got === meant) return null;
        const code = lines([
          "def box_area(x0, y0, x1, y1):",
          "    return max(0, x1 - x0) * max(0, y1 - y0)",
          "",
          "",
          `area = box_area(${x0}, ${x1}, ${y0}, ${y1})`,
        ]);
        return number(
          `The caller meant the box from (${x0}, ${y0}) to (${x1}, ${y1}), but passed \`x1\` and \`y0\` the wrong way round. What is \`area\`?`,
          got,
          {
            code,
            run: { value: "area" },
            explanation: `Inside box_area, y0 is ${x1} and x1 is ${y0}, so the area is max(0, ${y0} - ${x0}) * max(0, ${y1} - ${x1}) = ${got}, not the ${meant} meant, and nothing complains. Four numbers of one type in a row is a data clump: two Point objects, or keyword arguments, make the swap impossible to miss.`,
            hints: ["Match each argument to its parameter by position.", "Then work out each max."],
          },
        );
      });
    },
  }),
];

export const generators = generated(templates);
