import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const TEST_NAMES = ["test_first", "test_second", "test_third", "test_fourth"];

// ---------------------------------------------------------------------------
// Fixtures: a fresh list for each test, or one list for the file

type Op = { code: string; apply: (xs: number[]) => void };

function op(rng: Rng): Op {
  const k = rng.int(3, 9);
  const kind = rng.pick(["append", "extend", "insert"] as const);
  if (kind === "append") return { code: `items.append(${k})`, apply: (xs) => void xs.push(k) };
  if (kind === "insert") return { code: `items.insert(0, ${k})`, apply: (xs) => void xs.unshift(k) };
  const j = rng.int(3, 9);
  return { code: `items.extend([${k}, ${j}])`, apply: (xs) => void xs.push(k, j) };
}

const listText = (xs: number[]) => `[${xs.join(", ")}]`;

type ListTest = { name: string; ops: Op[]; assert: string; fresh: boolean; shared: boolean };

/**
 * Tests that change a list and then check it. Each check is what the list
 * holds when the test starts afresh, or what it holds when it carries on
 * from the tests before, or one item out; `fresh` and `shared` say whether
 * the check holds with a fixture, and with one list for the file.
 */
function listTests(rng: Rng, start: number[], n: number): ListTest[] {
  const shared = [...start];
  return TEST_NAMES.slice(0, n).map((name) => {
    const ops = Array.from({ length: rng.int(1, 2) }, () => op(rng));
    const own = [...start];
    for (const o of ops) {
      o.apply(own);
      o.apply(shared);
    }
    const byLength = rng.next() < 0.5;
    const target = rng.pick(["fresh", "shared", "off"] as const);
    const value = target === "fresh" ? own : target === "shared" ? [...shared] : [...own, 1];
    const assert = byLength ? `len(items) == ${value.length}` : `items == ${listText(value)}`;
    const holds = (xs: number[]) => (byLength ? xs.length === value.length : listText(xs) === listText(value));
    return {
      name,
      ops,
      assert,
      fresh: holds(own),
      shared: holds(shared),
    };
  });
}

function listFile(start: number[], ts: ListTest[], fixture: boolean): string {
  const head = fixture
    ? ["import pytest", "", "", "@pytest.fixture", "def items():", `    return ${listText(start)}`]
    : [`items = ${listText(start)}`];
  return lines([
    ...head,
    ...ts.flatMap((t) => [
      "",
      "",
      `def ${t.name}(${fixture ? "items" : ""}):`,
      ...t.ops.map((o) => `    ${o.code}`),
      `    assert ${t.assert}`,
    ]),
  ]);
}

const STARTS = [[], [1], [5], [1, 2], [2, 7], [0, 0]];

// Fixtures that work and one that raises, and tests that pass, fail, or cannot start.
type Kind = "pass" | "fail" | "error";
const SETTINGS_TESTS: { name: string; kind: Kind; code: string[] }[] = [
  { name: "test_lang", kind: "pass", code: ["def test_lang(settings):", '    assert settings["lang"] == "en"'] },
  { name: "test_size", kind: "pass", code: ["def test_size(settings):", '    assert settings["size"] > 10'] },
  { name: "test_keys", kind: "pass", code: ["def test_keys(settings):", "    assert len(settings) == 2"] },
  { name: "test_small", kind: "fail", code: ["def test_small(settings):", '    assert settings["size"] < 10'] },
  { name: "test_french", kind: "fail", code: ["def test_french(settings):", '    assert settings["lang"] == "fr"'] },
  { name: "test_font", kind: "error", code: ["def test_font(font):", '    assert font == "mono"'] },
  { name: "test_font_size", kind: "error", code: ["def test_font_size(font, settings):", "    assert font"] },
  { name: "test_colour", kind: "error", code: ["def test_colour(colour):", "    assert colour"] },
];

const SETTINGS = [
  "import pytest",
  "",
  "",
  "@pytest.fixture",
  "def settings():",
  '    return {"lang": "en", "size": 12}',
  "",
  "",
  "@pytest.fixture",
  "def font(settings):",
  '    return settings["font"]',
];

const LETTER: Record<Kind, string> = { pass: ".", fail: "F", error: "E" };

// A chain of fixtures, one of which raises, and tests that need them.
const PRICES = [
  "import pytest",
  "",
  "",
  "@pytest.fixture",
  "def prices():",
  '    return {"tea": 20, "coffee": 30}',
  "",
  "",
  "@pytest.fixture",
  "def tea(prices):",
  '    return prices["tea"]',
  "",
  "",
  "@pytest.fixture",
  "def cocoa(prices):",
  '    return prices["cocoa"]',
  "",
  "",
  "@pytest.fixture",
  "def order(cocoa, tea):",
  "    return cocoa + tea",
];

const PRICE_TESTS: { name: string; kind: Kind; code: string[]; why: string }[] = [
  {
    name: "test_prices",
    kind: "pass",
    code: ["def test_prices(prices):", "    assert len(prices) == 2"],
    why: "passes",
  },
  { name: "test_tea", kind: "pass", code: ["def test_tea(tea):", "    assert tea == 20"], why: "passes" },
  {
    name: "test_tea_price",
    kind: "fail",
    code: ["def test_tea_price(tea):", "    assert tea == 25"],
    why: "runs, and its assert fails",
  },
  {
    name: "test_cocoa",
    kind: "error",
    code: ["def test_cocoa(cocoa):", "    assert cocoa > 0"],
    why: "needs cocoa, which raises KeyError",
  },
  {
    name: "test_order",
    kind: "error",
    code: ["def test_order(order):", "    assert order == 50"],
    why: "needs order, which needs cocoa, which raises",
  },
  {
    name: "test_milk",
    kind: "error",
    code: ["def test_milk(milk):", "    assert milk"],
    why: "names milk, which is no fixture",
  },
  {
    name: "test_both",
    kind: "pass",
    code: ["def test_both(prices, tea):", '    assert prices["tea"] == tea'],
    why: "passes",
  },
  {
    name: "test_coffee",
    kind: "fail",
    code: ["def test_coffee(prices):", '    assert prices["coffee"] == 20'],
    why: "runs, and its assert fails",
  },
];

// ---------------------------------------------------------------------------
// capsys and tmp_path

const WORDS = ["ready", "go", "ada", "alan", "tea", "done", "x", "ok", "hi", "end"];

/** A print call and exactly what it prints. */
function printCall(rng: Rng): { code: string; out: string } {
  const [a, b] = rng.shuffle(WORDS).slice(0, 2);
  return rng.pick([
    { code: `print("${a}")`, out: `${a}\n` },
    { code: `print("${a}", "${b}")`, out: `${a} ${b}\n` },
    { code: `print("${a}", end="")`, out: a },
    { code: `print("${a}", "${b}", sep="-")`, out: `${a}-${b}\n` },
    { code: `print("${a}", end=" ")`, out: `${a} ` },
    { code: "print()", out: "\n" },
  ]);
}

/** Python's way of writing a string in code, with \n for a newline. */
const pyStr = (s: string) => `"${s.replace(/\n/g, "\\n")}"`;

/** Near misses of a printed string: the last newline dropped or added, a space for a newline, and the like. */
function nearMiss(rng: Rng, out: string): string {
  const options = [
    out.endsWith("\n") ? out.slice(0, -1) : `${out}\n`,
    out.replace("\n", " "),
    out.replace(" ", ""),
    out.replace("-", " "),
    `${out} `,
  ].filter((o) => o !== out);
  return rng.pick(options);
}

/** Writes to one file in a test, with "w" or "a", and what the file holds after each. */
function saves(rng: Rng): { code: string[]; holds: string; allAppended: string; lastOnly: string } {
  const texts = rng.shuffle(["ab", "cd", "ef", "gh", "ij", "kl"]).slice(0, rng.int(2, 3));
  let holds = "";
  const code = texts.map((t, k) => {
    const mode = k === 0 ? "w" : rng.pick(["w", "a"]);
    holds = mode === "w" ? t : holds + t;
    return `    save(path, "${t}", "${mode}")`;
  });
  return { code, holds, allAppended: texts.join(""), lastOnly: texts.at(-1) as string };
}

const SAVE_HEAD = [
  "def save(path, text, mode):",
  "    with open(path, mode) as f:",
  "        f.write(text)",
  "",
  "",
  "def load(path):",
  "    with open(path) as f:",
  "        return f.read()",
];

const ADD_HEAD = [
  "def add(path, text):",
  '    with open(path, "a") as f:',
  '        f.write(text + "\\n")',
  "",
  "",
  "def count(path):",
  "    with open(path) as f:",
  "        return len(f.readlines())",
];

const templates: Generator[] = [
  // Fixtures.
  quick({
    id: "py.fixtures.fresh",
    concept: "py.fixtures",
    slot: "fx-fresh",
    seconds: 60,
    make(rng) {
      for (;;) {
        const start = rng.pick(STARTS);
        const ts = listTests(rng, start, rng.int(3, 4));
        const passed = ts.filter((t) => t.fresh).length;
        if (passed === 0 || passed === ts.length) continue;
        const right = String(passed);
        const item = number("pytest runs this file. How many tests pass?", passed, {
          code: listFile(start, ts, true),
          run: { pytest: "passed" },
          explanation: `The fixture is called again for each test, so each starts with a fresh ${listText(start)}. ${ts
            .map((t) => `${t.name} checks ${t.assert}, which ${t.fresh ? "holds" : "does not hold"}`)
            .join("; ")}. So ${passed} pass.`,
          hints: ["Does each test get its own list?", "Work out each test's list from the fixture's."],
        });
        return {
          ...item,
          wrong: mistakes(right, [
            String(ts.filter((t) => t.shared).length),
            String(ts.length - passed),
            String(ts.length),
            String(passed + 1),
            String(passed - 1),
            String(passed + 2),
            String(ts.length + 1),
          ]).filter((w) => Number(w) >= 0),
        };
      }
    },
  }),
  quick({
    id: "py.fixtures.progress",
    concept: "py.fixtures",
    slot: "fx-errors",
    seconds: 55,
    make(rng) {
      for (;;) {
        const ts = rng.shuffle(SETTINGS_TESTS).slice(0, 4);
        const progress = ts.map((t) => LETTER[t.kind]).join("");
        if (!progress.includes("E") || progress === "EEEE") continue;
        const item = word("What progress line does pytest -q print for this file, without the percentage?", progress, {
          code: lines([...SETTINGS, ...ts.flatMap((t) => ["", "", ...t.code])]),
          run: { pytest: "progress" },
          explanation: `settings has no "font", so the fixture font raises KeyError, and a test that needs it, or that names a fixture that does not exist, cannot start: an E. ${ts
            .map((t) => `${t.name}: ${LETTER[t.kind]}`)
            .join(", ")}.`,
          hints: [
            "Which tests need the fixture that raises, or name one that does not exist?",
            "E is for a test that could not start; F for one whose assert failed.",
          ],
        });
        const swap = (k: number, to: string) => progress.slice(0, k) + to + progress.slice(k + 1);
        const wrong = [
          progress.replaceAll("E", "F"),
          ...[...progress].map((c, k) => swap(k, c === "E" ? "." : c === "F" ? "E" : "F")),
        ].filter((w) => w !== progress && /[EF]/.test(w));
        return { ...item, wrong: rng.shuffle([...new Set(wrong)]).slice(0, 3) };
      }
    },
  }),
  short({
    id: "py.fixtures.shared",
    concept: "py.fixtures",
    slot: "fx-fresh",
    seconds: 100,
    make(rng) {
      for (;;) {
        const start = rng.pick(STARTS);
        const ts = listTests(rng, start, rng.int(3, 4));
        const passed = ts.filter((t) => t.shared).length;
        if (passed === 0 || passed === ts.length || passed === ts.filter((t) => t.fresh).length) continue;
        return number(
          "The list is made once, at the top of the file. pytest runs this file, in the order it is written. How many tests pass?",
          passed,
          {
            code: listFile(start, ts, false),
            run: { pytest: "passed" },
            explanation: `There is one list for the whole file, so each test carries on from the last. ${ts
              .map((t) => `${t.name} checks ${t.assert}, which ${t.shared ? "holds" : "does not hold"}`)
              .join("; ")}. So ${passed} pass.`,
            hints: [
              "Track the one list from test to test.",
              "A failed assert ends its test, but what it changed stays.",
            ],
          },
        );
      }
    },
  }),
  short({
    id: "py.fixtures.errors",
    concept: "py.fixtures",
    slot: "fx-errors",
    seconds: 90,
    make(rng) {
      for (;;) {
        const ts = rng.shuffle(PRICE_TESTS).slice(0, 5);
        const errors = ts.filter((t) => t.kind === "error").length;
        const failed = ts.filter((t) => t.kind === "fail").length;
        if (errors === 0) continue;
        const askErrors = rng.next() < 0.5 || failed === 0;
        const code = lines([...PRICES, ...ts.flatMap((t) => ["", "", ...t.code])]);
        const explanation = `${ts.map((t) => `${t.name} ${t.why}`).join("; ")}. That makes ${errors} ${
          errors === 1 ? "error" : "errors"
        } and ${failed} ${failed === 1 ? "failure" : "failures"}.`;
        const hints = [
          "Which fixture raises, and which fixtures and tests need it?",
          "An error is a test that could not start; a failure is an assert that did not hold.",
        ];
        return askErrors
          ? number("pytest runs this file. How many errors does it report?", errors, {
              code,
              run: { pytest: "errors" },
              explanation,
              hints,
            })
          : number("pytest runs this file. How many tests fail, not counting errors?", failed, {
              code,
              run: { pytest: "failed" },
              explanation,
              hints,
            });
      }
    },
  }),

  // tmp_path and capsys.
  quick({
    id: "py.builtin-fixtures.capsys",
    concept: "py.builtin-fixtures",
    slot: "fx-capsys",
    seconds: 60,
    make(rng) {
      for (;;) {
        const n = rng.int(3, 4);
        const ts = TEST_NAMES.slice(0, n).map((name) => {
          const calls = Array.from({ length: rng.int(1, 2) }, () => printCall(rng));
          const out = calls.map((c) => c.out).join("");
          const passes = rng.next() < 0.5;
          const expected = passes ? out : nearMiss(rng, out);
          return { name, calls, out, expected, passes: expected === out };
        });
        const passed = ts.filter((t) => t.passes).length;
        if (passed === 0 || passed === n) continue;
        const code = lines(
          ts.flatMap((t, k) => [
            ...(k > 0 ? ["", ""] : []),
            `def ${t.name}(capsys):`,
            ...t.calls.map((c) => `    ${c.code}`),
            `    assert capsys.readouterr().out == ${pyStr(t.expected)}`,
          ]),
        );
        const right = String(passed);
        const item = number("pytest runs this file. How many tests pass?", passed, {
          code,
          run: { pytest: "passed" },
          explanation: `${ts
            .map((t) => `${t.name} prints ${pyStr(t.out)}, so it ${t.passes ? "passes" : "fails"}`)
            .join(
              "; ",
            )}. print ends with a newline unless end says otherwise, and puts a space between its values unless sep does.`,
          hints: ["Write out exactly what each test prints, newlines included.", "What do end and sep change?"],
        });
        return { ...item, wrong: mistakes(right, [String(n - passed), String(n), "0", String(passed + 1)]) };
      }
    },
  }),
  quick({
    id: "py.builtin-fixtures.files",
    concept: "py.builtin-fixtures",
    slot: "fx-tmp",
    seconds: 60,
    make(rng) {
      for (;;) {
        const n = rng.int(3, 4);
        const ts = TEST_NAMES.slice(0, n).map((name) => {
          const s = saves(rng);
          const expected = rng.pick([s.holds, s.holds, s.allAppended, s.lastOnly]);
          return { name, ...s, expected, passes: expected === s.holds };
        });
        const passed = ts.filter((t) => t.passes).length;
        if (passed === 0 || passed === n) continue;
        const code = lines([
          ...SAVE_HEAD,
          ...ts.flatMap((t) => [
            "",
            "",
            `def ${t.name}(tmp_path):`,
            '    path = tmp_path / "out.txt"',
            ...t.code,
            `    assert load(path) == "${t.expected}"`,
          ]),
        ]);
        const right = String(passed);
        const item = number("pytest runs this file. How many tests pass?", passed, {
          code,
          run: { pytest: "passed" },
          explanation: `Each test has an empty folder of its own. "w" starts the file again and "a" adds to its end. ${ts
            .map((t) => `${t.name} leaves "${t.holds}", so it ${t.passes ? "passes" : "fails"}`)
            .join("; ")}.`,
          hints: ['What does "w" do to a file that already holds text?', "Does any test see another's file?"],
        });
        return { ...item, wrong: mistakes(right, [String(n - passed), String(n), "0", String(passed + 1)]) };
      }
    },
  }),
  short({
    id: "py.builtin-fixtures.reads",
    concept: "py.builtin-fixtures",
    slot: "fx-capsys",
    seconds: 90,
    make(rng) {
      for (;;) {
        const n = 3;
        const ts = TEST_NAMES.slice(0, n).map((name) => {
          const [a, b, c] = rng.shuffle(WORDS).slice(0, 3);
          const readAfter = rng.int(0, 2);
          const prints = [a, b, c].slice(0, rng.int(2, 3));
          const body: string[] = [];
          let since = "";
          prints.forEach((w, k) => {
            body.push(`    print("${w}")`);
            since += `${w}\n`;
            if (k + 1 === readAfter) {
              body.push("    capsys.readouterr()");
              since = "";
            }
          });
          const everything = prints.map((w) => `${w}\n`).join("");
          const expected = rng.pick([since, everything, since === everything ? `${prints.at(-1)}\n` : since]);
          return { name, body, since, expected, passes: expected === since };
        });
        const passed = ts.filter((t) => t.passes).length;
        if (passed === 0 || passed === n) continue;
        const code = lines(
          ts.flatMap((t, k) => [
            ...(k > 0 ? ["", ""] : []),
            `def ${t.name}(capsys):`,
            ...t.body,
            `    assert capsys.readouterr().out == ${pyStr(t.expected)}`,
          ]),
        );
        return number("pytest runs this file. How many tests pass?", passed, {
          code,
          run: { pytest: "passed" },
          explanation: `readouterr gives what was printed since the last read, and empties it. ${ts
            .map((t) => `The last read in ${t.name} gives ${pyStr(t.since)}, so it ${t.passes ? "passes" : "fails"}`)
            .join("; ")}.`,
          hints: ["What has been printed since each test's last read?"],
        });
      }
    },
  }),
  short({
    id: "py.builtin-fixtures.shared-file",
    concept: "py.builtin-fixtures",
    slot: "fx-tmp",
    seconds: 90,
    make(rng) {
      for (;;) {
        const n = rng.int(3, 4);
        let inFolder = 0;
        const ts = TEST_NAMES.slice(0, n).map((name) => {
          const own = rng.next() < 0.5;
          const adds = rng.int(1, 2);
          const words = rng.shuffle(WORDS).slice(0, adds);
          if (!own) inFolder += adds;
          const actual = own ? adds : inFolder;
          const expected = rng.pick([adds, actual]);
          const path = own ? 'tmp_path / "log.txt"' : '"log.txt"';
          return {
            name,
            own,
            code: [
              `def ${name}(${own ? "tmp_path" : ""}):`,
              ...words.map((w) => `    add(${path}, "${w}")`),
              `    assert count(${path}) == ${expected}`,
            ],
            actual,
            fails: expected !== actual,
          };
        });
        const failed = ts.filter((t) => t.fails).length;
        if (failed === 0 || failed === n) continue;
        return number("pytest runs this file in an empty folder. How many tests fail?", failed, {
          code: lines([...ADD_HEAD, ...ts.flatMap((t) => ["", "", ...t.code])]),
          run: { pytest: "failed" },
          explanation: `The tests that write "log.txt" share one file in the folder pytest runs in, so its lines pile up from test to test; each tmp_path is a new empty folder. ${ts
            .map((t) => `${t.name} counts ${t.actual}, so it ${t.fails ? "fails" : "passes"}`)
            .join("; ")}.`,
          hints: ["Which tests write to the same file?", "How many lines does that file hold when each test counts?"],
        });
      }
    },
  }),
];

/** Fresh questions for What a test starts with, made from a seed. */
export const generators = generated(templates);
