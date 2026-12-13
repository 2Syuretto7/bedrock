import "server-only";
import { mistakes } from "@/content/algebra";
import { counted, number, quick, retry, short, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** Wrong whole-number answers that are not the answer, none of them below zero. */
function near(answer: number, tries: number[]) {
  return mistakes(String(answer), tries.map(String)).filter((w) => Number(w) >= 0);
}

const TANK = [
  "class Tank:",
  "    def __init__(self, capacity):",
  "        self._capacity = capacity",
  "        self._level = 0",
  "",
  "    def fill(self, litres):",
  "        self._level += litres",
  "        self._check()",
  "",
  "    def drain(self, litres):",
  "        self._level -= litres",
  "        self._check()",
  "",
  "    def _check(self):",
  "        assert 0 <= self._level <= self._capacity, self._level",
];

/** Exceptions a line can raise, each with the classes it derives from, nearest first. */
const RAISERS: { code: string; error: string; bases: string[] }[] = [
  { code: '{"lr": 0.1}["steps"]', error: "KeyError", bases: ["KeyError", "LookupError", "Exception"] },
  { code: "[10, 20][5]", error: "IndexError", bases: ["IndexError", "LookupError", "Exception"] },
  { code: 'int("ten")', error: "ValueError", bases: ["ValueError", "Exception"] },
  {
    code: 'b"\\xff".decode("utf-8")',
    error: "UnicodeDecodeError",
    bases: ["UnicodeDecodeError", "UnicodeError", "ValueError", "Exception"],
  },
  {
    code: "1 / 0",
    error: "ZeroDivisionError",
    bases: ["ZeroDivisionError", "ArithmeticError", "Exception"],
  },
  { code: '"step " + 1', error: "TypeError", bases: ["TypeError", "Exception"] },
  {
    code: 'open("no-such-file.txt")',
    error: "FileNotFoundError",
    bases: ["FileNotFoundError", "OSError", "Exception"],
  },
];

/** Handlers to choose from, each with the label it sets. */
const CATCHERS: { name: string; label: string }[] = [
  { name: "KeyError", label: "key" },
  { name: "LookupError", label: "lookup" },
  { name: "ValueError", label: "value" },
  { name: "OSError", label: "os" },
  { name: "ArithmeticError", label: "maths" },
  { name: "TypeError", label: "type" },
];

const PLAIN_ROWS = ["ana,0.9", "ben,0.75", "cy,1.0", "dev,0.4"];
const PERCENT_ROWS = ["eve,72%", "fay,85%", "gus,60%"];
const BAD_ROWS = ["hal,0.7,1", "ivy,high", "jo", "kai,%"];

/** Fields for the settings check, each as Python writes it and whether the check passes it. */
const LRS: [string, boolean][] = [
  ["0.1", true],
  ["0.001", true],
  ["1", true],
  ["0", false],
  ["1.5", false],
  ["-0.01", false],
];
const BATCHES: [string, boolean][] = [
  ["32", true],
  ["64", true],
  ["1", true],
  ["0", false],
  ["8.0", false],
  ['"16"', false],
];
const WARMUPS: [string, string, boolean][] = [
  ["10", "100", true],
  ["0", "50", true],
  ["100", "1000", true],
  ["100", "100", false],
  ["200", "100", false],
];

function settingsRun(rng: Rng, bad: boolean) {
  for (;;) {
    const lr = rng.pick(LRS);
    const batch = rng.pick(BATCHES);
    const warm = rng.pick(WARMUPS);
    const ok = lr[1] && batch[1] && warm[2];
    if (ok !== bad)
      return {
        text: `{"lr": ${lr[0]}, "batch": ${batch[0]}, "warmup": ${warm[0]}, "steps": ${warm[1]}}`,
        why: !lr[1]
          ? `lr is ${lr[0]}`
          : !batch[1]
            ? `batch is ${batch[0]}`
            : `warmup ${warm[0]} is not below steps ${warm[1]}`,
      };
  }
}

const templates: Generator[] = [
  // Contracts.
  quick({
    id: "design.contracts.invariant",
    concept: "design.contracts",
    slot: "ct-invariants",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const capacity = rng.pick([10, 12, 20]);
        const n = rng.int(5, 6);
        const ops: ["fill" | "drain", number][] = [];
        let level = 0;
        let breaks = -1;
        for (let i = 0; i < n; i++) {
          const kind = level === 0 || rng.int(0, 1) ? "fill" : "drain";
          const amount = rng.int(2, Math.max(3, Math.floor(capacity / 2)));
          ops.push([kind, amount]);
          level += kind === "fill" ? amount : -amount;
          if (breaks < 0 && (level < 0 || level > capacity)) breaks = i;
        }
        if (breaks < 2) return null;
        const answer = breaks;
        const code = lines([
          ...TANK,
          "",
          "",
          `tank = Tank(${capacity})`,
          "done = 0",
          "try:",
          `    for kind, litres in [${ops.map(([k, a]) => `("${k}", ${a})`).join(", ")}]:`,
          '        if kind == "fill":',
          "            tank.fill(litres)",
          "        else:",
          "            tank.drain(litres)",
          "        done += 1",
          "except AssertionError:",
          "    pass",
        ]);
        const wrong = near(answer, [answer + 1, answer - 1, n, answer + 2]);
        if (wrong.length < 3) return null;
        const [kind, amount] = ops[breaks];
        return {
          ...number("What is `done` after this runs?", answer, {
            code,
            run: { value: "done" },
            explanation: `Each call ends by checking the invariant, 0 <= level <= ${capacity}. The first ${counted(answer, "call")} keep it, and the next, ${kind} ${amount}, takes the level ${kind === "fill" ? `above ${capacity}` : "below 0"}, so _check raises AssertionError before done is counted: ${answer}.`,
            hints: ["Keep a running total of the level.", "done is added to only after a call returns."],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "design.contracts.precondition",
    concept: "design.contracts",
    slot: "ct-contracts",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const size = rng.int(5, 8);
        const pool: [number, number][] = [
          [0, 2],
          [size - 2, 2],
          [size - 1, 2],
          [-1, 2],
          [2, 0],
          [1, size - 1],
          [0, size + 1],
          [3, 1],
          [size, 1],
        ];
        const calls = rng.shuffle(pool).slice(0, 5);
        const fits = ([start, n]: [number, number]) => start >= 0 && n > 0 && start + n <= size;
        const answer = calls.filter(fits).length;
        if (answer === 0 || answer === calls.length) return null;
        const code = lines([
          "def window(xs, start, n):",
          '    assert start >= 0 and n > 0 and start + n <= len(xs), "precondition"',
          "    return xs[start:start + n]",
          "",
          "",
          `xs = list(range(${size}))`,
          "ok = 0",
          `for start, n in [${calls.map(([s, k]) => `(${s}, ${k})`).join(", ")}]:`,
          "    try:",
          "        window(xs, start, n)",
          "        ok += 1",
          "    except AssertionError:",
          "        pass",
        ]);
        const wrong = near(answer, [answer + 1, answer - 1, calls.length, calls.length - answer]);
        if (wrong.length < 3) return null;
        const failed = calls.filter((c) => !fits(c)).map(([s, k]) => `(${s}, ${k})`);
        return {
          ...number("How many of the calls meet `window`'s precondition, so that `ok` counts them?", answer, {
            code,
            run: { value: "ok" },
            explanation: `xs has ${size} items, so a window needs start >= 0, n > 0 and start + n <= ${size}. ${failed.join(", ")} ${failed.length === 1 ? "breaks" : "break"} it, which leaves ${answer}.`,
            hints: [`start + n may equal ${size}, but not pass it.`, "n of 0 fails n > 0."],
          }),
          wrong,
        };
      });
    },
  }),
  short({
    id: "design.contracts.postcondition",
    concept: "design.contracts",
    slot: "ct-contracts",
    seconds: 75,
    difficulty: 0.5,
    make(rng) {
      return retry(() => {
        const width = rng.pick([5, 10, 25]);
        const count = rng.pick([4, 5, 8]);
        const top = width * count;
        const pool = [-1, -width, 0, width - 1, width, top - 1, top, top + width, 2 * top, Math.floor(top / 2) + 0.5];
        const values = rng.shuffle(pool).slice(0, 6);
        const answer = values.filter((v) => v >= top).length;
        const pre = values.filter((v) => v < 0).length;
        if (answer === 0) return null;
        const code = lines([
          "def bucket(value, width, count):",
          '    assert value >= 0, "pre"',
          "    b = value // width",
          '    assert 0 <= b < count, "post"',
          "    return b",
          "",
          "",
          "failures = []",
          `for value in [${values.join(", ")}]:`,
          "    try:",
          `        bucket(value, ${width}, ${count})`,
          "    except AssertionError as err:",
          "        failures.append(str(err))",
        ]);
        return number('How many times does `failures` hold `"post"`?', answer, {
          code,
          run: { value: 'failures.count("post")' },
          explanation: `A negative value fails the precondition first${pre ? ` (${counted(pre, "value")} here)` : ""}. Any value of ${top} or more passes it, then gives a bucket of ${count} or more, failing the postcondition: ${answer}. The precondition lets in values the function cannot handle, so the contract itself needs mending: require value < width * count, or clamp the bucket.`,
          hints: [`For which values is value // ${width} at least ${count}?`, `${top} // ${width} is ${count}.`],
        });
      });
    },
  }),

  // Errors.
  quick({
    id: "design.error-design.handler",
    concept: "design.error-design",
    slot: "ct-catching",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const raiser = rng.pick(RAISERS);
        const chosen = rng.shuffle(CATCHERS).slice(0, 3);
        const handlers = [...chosen, { name: "Exception", label: "other" }];
        const caught = handlers.find((h) => raiser.bases.includes(h.name));
        if (!caught) return null;
        // Worth asking when the first handler that matches is not the obvious one, or when one that matches comes too late.
        const matching = handlers.filter((h) => raiser.bases.includes(h.name));
        if (matching.length < 2 && caught.label === "other" && rng.int(0, 2) > 0) return null;
        const code = lines([
          "try:",
          `    value = ${raiser.code}`,
          ...handlers.flatMap((h) => [`except ${h.name}:`, `    caught = "${h.label}"`]),
        ]);
        const later = matching.slice(1).map((h) => h.name);
        return {
          ...word("What is `caught` after this runs?", caught.label, {
            code,
            run: { value: "caught" },
            explanation: `The line raises ${raiser.error}, which derives from ${raiser.bases.slice(1).join(", then ")}. Handlers are tried in order, and the first that matches wins: except ${caught.name}${later.length ? `, ahead of ${later.join(" and ")}` : ""}, so caught is "${caught.label}".`,
            hints: [`Which error does ${raiser.code} raise?`, "Only the first handler that matches runs."],
          }),
          wrong: handlers.filter((h) => h !== caught).map((h) => h.label),
        };
      });
    },
  }),
  quick({
    id: "design.error-design.swallow",
    concept: "design.error-design",
    slot: "ct-catching",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const plain = rng.shuffle(PLAIN_ROWS).slice(0, rng.int(1, 2));
        const percent = rng.shuffle(PERCENT_ROWS).slice(0, rng.int(1, 2));
        const bad = rng.shuffle(BAD_ROWS).slice(0, 5 - plain.length - percent.length);
        if (bad.length < 1) return null;
        const rows = rng.shuffle([...plain, ...percent, ...bad]);
        const typoInPercent = rng.int(0, 1) === 1;
        const misspelt = typoInPercent ? percent : plain;
        const answer = bad.length + misspelt.length;
        const code = lines([
          "def parse(row):",
          "    try:",
          '        name, score = row.split(",")',
          '        if score.endswith("%"):',
          `            return name, float(${typoInPercent ? "scroe" : "score"}[:-1]) / 100`,
          `        return name, float(${typoInPercent ? "score" : "scroe"})`,
          "    except Exception:",
          "        return None",
          "",
          "",
          `results = [parse(row) for row in [${rows.map((r) => `"${r}"`).join(", ")}]]`,
        ]);
        const wrong = near(answer, [bad.length, answer - 1, answer + 1, rows.length]).filter((w) => Number(w) > 0);
        if (wrong.length < 3) return null;
        return {
          ...number("How many of `results` are `None`?", answer, {
            code,
            run: { value: "results.count(None)" },
            explanation: `The ${counted(bad.length, "malformed row")} fail as expected. But scroe is misspelt on the ${typoInPercent ? "percentage" : "plain"} branch, so ${misspelt.join(" and ")} raise${misspelt.length === 1 ? "s" : ""} NameError, which except Exception swallows too: ${answer} in all. A broad catch hides the bug it should have shown.`,
            hints: ["Read every name in the try block carefully.", "except Exception catches NameError as well."],
          }),
          wrong,
        };
      });
    },
  }),
  short({
    id: "design.error-design.boundary",
    concept: "design.error-design",
    slot: "ct-boundary",
    seconds: 90,
    difficulty: 0.5,
    make(rng) {
      return retry(() => {
        const n = 5;
        const answer = rng.int(1, 4);
        const marks = rng.shuffle(Array.from({ length: n }, (_, i) => i < answer));
        const runs = marks.map((bad) => settingsRun(rng, bad));
        const code = lines([
          "def check_settings(s):",
          '    if not 0 < s["lr"] <= 1:',
          "        raise ValueError(f\"lr must be in (0, 1], got {s['lr']}\")",
          '    if not isinstance(s["batch"], int) or s["batch"] < 1:',
          "        raise ValueError(f\"batch must be a whole number above 0, got {s['batch']!r}\")",
          '    if s["warmup"] >= s["steps"]:',
          "        raise ValueError(f\"warmup {s['warmup']} must be below steps {s['steps']}\")",
          "",
          "",
          "runs = [",
          ...runs.map((r) => `    ${r.text},`),
          "]",
          "rejected = 0",
          "for s in runs:",
          "    try:",
          "        check_settings(s)",
          "    except ValueError:",
          "        rejected += 1",
        ]);
        const reasons = runs.filter((_, i) => marks[i]).map((r) => r.why);
        return number("How many of the runs does `check_settings` reject?", answer, {
          code,
          run: { value: "rejected" },
          explanation: `Each run is checked whole at the boundary, and the first rule it breaks raises. In the rejected ${answer === 1 ? "run" : "runs"}, ${reasons.join(", ")}: ${answer}, each with a message that names the setting.`,
          hints: ["8.0 and the string '16' are not ints, whatever they look like.", "lr may be exactly 1, but not 0."],
        });
      });
    },
  }),
];

export const generators = generated(templates);
