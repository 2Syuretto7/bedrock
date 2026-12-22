import { ComputeEngine } from "@cortex-js/compute-engine";
import { beforeAll, describe, expect, it } from "vitest";
import { BANK } from "@/content/bank";
import { checkAnswer, checkFitch, normaliseOutput, type Answer, type AnswerKey } from "@/engine/assess/answers";
import { RULES } from "@/engine/assess/logic/fitch";
import { parseFormula, tryParseFormula, type Formula } from "@/engine/assess/logic/formula";
import { column, entails, letters } from "@/engine/assess/logic/truth-table";
import { itemFingerprint } from "@/engine/learn/fingerprint";
import { CRITERIA, FAILURE_KINDS, GENRES, numberLines, rubricVerdict } from "@/engine/assess/rubric";
import {
  isCode,
  isFitch,
  isWritten,
  type BankItem,
  type BankTemplate,
  type CodeItem,
  type FitchItem,
  type QuickItem,
  type WrittenItem,
} from "@/engine/learn/items";
import { seeded } from "@/engine/review/random";
import { bankPart } from "./support/bank-part";
import { pytestValue } from "./support/pytest";
import { hasPython, runPythonInParallel, type PythonJob, type PythonResult } from "./support/python";
import { hasBash, hasGit, runShells, type ShellResult } from "./support/shell";
import { hasDocker, runDocker, usesDocker, type DockerJob } from "./support/docker";
import { opsJob } from "./support/ops";
import { cSession, hasGcc } from "./support/c";
import { cppSession, hasGpp } from "./support/cpp";
import { hasMypy, revealed, runMypy, type MypyLine } from "./support/mypy";
import { runTypeScript, type TypeScriptJob, type TypeScriptResult } from "./support/typescript";
import { filled, runEach, withLine, type Program, type Ran } from "./support/gaps";
import { GAP } from "@/content/make";
import { recipesOf } from "@/content/reading";

/**
 * The bank checks, as Axiom's item checks: every question, written or
 * generated, is well formed, its key marks its own answer right, generators
 * vary so a question is never repeated, and every answer agrees with a real
 * run of Python. Code questions: the model program passes every test and
 * the starter code fails one. Proofs: the rubric is built from the shared
 * criteria, and each anchored example answer's marks agree with it. Shell
 * sessions run in real bash, with real Git, or in real Docker where they
 * use it, and SQL in the editor's own
 * SQLite and in Postgres (./bank-sql.test.ts); truth tables and verdicts on
 * arguments are worked out again in Python; and every Fitch proof's model
 * proof passes the checker, its goal following from its premises.
 */

const SEEDS = 40;
/** Fills of a gap run in one job: each may take a twentieth of a second before it counts as looping forever. */
const FILLS_PER_JOB = 16;
/**
 * How many of a generator's questions real Docker checks: a session takes a second, and they run one at a time.
 * The rest rest on the same rules (lib/viz/layer-cache.ts), which tests/unit/viz-containers.test.ts checks in Docker too.
 */
const DOCKER_SEEDS = 8;
const made = bankPart().map((template) => ({
  template,
  items: template.fixed
    ? [template.make(seeded(1))]
    : Array.from({ length: SEEDS }, (_, seed) => template.make(seeded(seed * 7919 + 13))),
}));

/** The answer a learner who knows it would give. */
function rightAnswer(key: AnswerKey): Answer {
  switch (key.kind) {
    case "number":
      return { kind: "number", text: String(key.value) };
    case "expression":
      return { kind: "expression", latex: key.expected };
    case "choice":
      return { kind: "choice", selected: key.correct };
    case "output":
      return { kind: "output", text: key.expected };
    case "word":
      return { kind: "word", text: key.expected };
    case "truth-table":
      return { kind: "truth-table", column: column(parseFormula(key.formula)) };
    case "validity": {
      const truth = entails(key.premises.map(parseFormula), parseFormula(key.conclusion));
      return truth.valid
        ? { kind: "validity", valid: true }
        : { kind: "validity", valid: false, counterexample: truth.counterexample };
    }
  }
}

/** A sentence as a Python expression over its letters, worked out independently of the checker's own evaluator. */
function toPython(f: Formula): string {
  switch (f.kind) {
    case "atom":
      return f.name;
    case "bottom":
      return "False";
    case "not":
      return `(not ${toPython(f.arg)})`;
    case "and":
      return `(${toPython(f.left)} and ${toPython(f.right)})`;
    case "or":
      return `(${toPython(f.left)} or ${toPython(f.right)})`;
    case "implies":
      return `((not ${toPython(f.left)}) or ${toPython(f.right)})`;
    case "iff":
      return `(${toPython(f.left)} == ${toPython(f.right)})`;
  }
}

/** Every row of a table over these letters, all true first, as Python works them out with itertools. */
const pythonRows = (names: string[], body: string) =>
  `[(lambda ${names.join(", ") || "_"}: ${body})(*row) for row in __import__("itertools").product([True, False], repeat=${names.length || 1})]`;

/** The most letters a question's table may have: sixteen rows fit on a phone and in a minute or two. */
const MOST_LETTERS = 4;

/** The words a session's command line splits into, quoted words kept whole. */
const argvOf = (command: string) =>
  [...command.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)].map((m) => m[1] ?? m[2] ?? m[3]);

const between = (text: string) => /`([^`]*)`/.exec(text)?.[1] ?? null;

/** The single-letter unknowns in a Python check, for algebra, and the points they are compared at. */
const unknowns = (check: string) => [...new Set(check.replace(/"[^"]*"/g, "").match(/\b[a-z]\b/g) ?? [])].sort();
const POINTS = [
  [2, 3, 5],
  [-1, 4, 7],
  [0.5, -3, 2],
  [7, 0, -2],
  [-4, 1.5, 3],
];
const engine = new ComputeEngine();

function checkQuick(label: string, item: QuickItem, generated: boolean, template: BankTemplate) {
  expect(item.explanation.length, label).toBeGreaterThan(20);
  if (item.key.kind === "truth-table" || item.key.kind === "validity") {
    // A truth table or a verdict on an argument is a short answer, reasoning: never served as a choice.
    expect(template.mode, `${label}: a ${item.key.kind} question is reasoning`).toBe("reasoning");
    const formulas = item.key.kind === "truth-table" ? [item.key.formula] : [...item.key.premises, item.key.conclusion];
    for (const f of formulas) expect(tryParseFormula(f).ok, `${label}: ${f} reads`).toBe(true);
    expect(
      letters(...formulas.map(parseFormula)).length,
      `${label}: at most ${MOST_LETTERS} letters`,
    ).toBeLessThanOrEqual(MOST_LETTERS);
    expect(item.question, label).toEqual(
      item.key.kind === "truth-table"
        ? { kind: "truth-table", formula: item.key.formula }
        : { kind: "validity", premises: item.key.premises, conclusion: item.key.conclusion },
    );
  }
  if ("lang" in item.question && item.question.lang === "c") {
    // A C program is checked by compiling and running it: what it prints is the answer.
    expect(item.run, `${label}: a C program is run as it is`).toBeUndefined();
    expect(["output", "choice"], `${label}: a C program asks what it prints`).toContain(item.question.kind);
    expect(
      "command" in item.question && item.question.command,
      `${label}: a C program has no command line`,
    ).toBeFalsy();
  }
  if ("lang" in item.question && item.question.lang === "cpp") {
    // A C++ program is compiled and run: what it prints, the line g++ or the sanitiser names, or the sanitiser's error is the answer.
    const q = item.question;
    expect("command" in q && q.command, `${label}: a C++ program has no command line`).toBeFalsy();
    if (q.kind === "output" || q.kind === "choice")
      expect(item.run, `${label}: a C++ program asked what it prints is run as it is`).toBeUndefined();
    else if (q.kind === "number") expect(item.run, `${label}: a number is the line an error names`).toBe("line");
    else if (q.kind === "word") expect(item.run, `${label}: a word is the error the sanitiser names`).toBe("error");
    else throw new Error(`${label}: a C++ program is asked about what it prints, a line or an error`);
  }
  if ("lang" in item.question && item.question.lang === "ts") {
    // A TypeScript program is checked by its compiler and run: how is always said, unless it is what it prints.
    const q = item.question;
    expect("command" in q && q.command, `${label}: a TypeScript program has no command line`).toBeFalsy();
    if (q.kind === "output")
      expect(item.run, `${label}: a program asked what it prints is run as it is`).toBeUndefined();
    else expect(item.run, `${label}: says how its answer is checked`).toBeDefined();
  }
  if ("lang" in item.question && (item.question.lang === "sql" || item.question.lang === "sessions")) {
    // SQL is run too: how its answer is found is always said, unless it is the rows it gives.
    const q = item.question;
    expect("command" in q && q.command, `${label}: a SQL script has no command line`).toBeFalsy();
    if (item.key.kind === "output") {
      expect(item.run, `${label}: a query asked for its rows is run as it is`).toBeUndefined();
      expect(item.key.rows, `${label}: marked as rows`).toBe(true);
    } else expect(item.run, `${label}: says how its answer is checked`).toBeDefined();
  }
  if ("lang" in item.question && ["dockerfile", "yaml", "text"].includes(item.question.lang ?? "")) {
    // A file is read, never run as it is: how its answer is found is always said.
    expect(["number", "word", "choice"], `${label}: a file prints nothing`).toContain(item.question.kind);
    expect(
      typeof item.run === "object" && ("docker" in item.run || "ops" in item.run),
      `${label}: says how its answer is checked`,
    ).toBe(true);
  } else if (item.run && typeof item.run === "object")
    expect("docker" in item.run || "ops" in item.run, `${label}: only a file is checked so`).toBe(false);
  if ("lang" in item.question && item.question.lang === "shell") {
    // A shell session is checked by running it: what it prints is the answer.
    expect(
      item.run === undefined || item.run === "stdout" || item.run === "lines",
      `${label}: a session is run as it is`,
    ).toBe(true);
    expect("command" in item.question && item.question.command, `${label}: a session has no command line`).toBeFalsy();
  }
  if ("command" in item.question && item.question.command)
    expect(item.question.command, label).toMatch(/^python3 [a-z_]+\.py\b/);
  expect(item.key.kind, label).toBe(item.question.kind);
  // Explanations and hints are plain text with code between backticks: no maths markup.
  expect(/\\(frac|times|overline)|\$/.test(item.explanation + item.hints.join(" ")), label).toBe(false);
  if (item.question.kind === "choice" && item.key.kind === "choice") {
    expect(item.question.options.length, label).toBeGreaterThanOrEqual(generated ? 3 : 2);
    expect(new Set(item.question.options).size, label).toBe(item.question.options.length);
    expect(item.key.options, label).toBe(item.question.options.length);
    expect(item.key.correct, label).toBeLessThan(item.question.options.length);
  }
  if (item.question.kind === "output") expect(normaliseOutput(item.question.code).length, label).toBeGreaterThan(0);
  if (item.run && typeof item.run === "object" && ("gap" in item.run || "bug" in item.run)) {
    // A gap to fill or a bug to find is read, never run as shown: a gap has a gap, and each is a choice of four or a typed number.
    const program = "code" in item.question ? item.question.code : undefined;
    expect(program, `${label}: shows its program`).toBeTruthy();
    if ("gap" in item.run && item.run.commands) {
      expect(program, `${label}: a program run with each command line has no gap`).not.toContain(GAP);
      if (item.question.kind === "choice")
        for (const o of item.question.options) expect(o, label).toMatch(/^`python3 [a-z_]+\.py\b[^`]*`$/);
    } else if ("gap" in item.run) expect(program, `${label}: has a gap`).toContain(GAP);
    else expect(program, `${label}: a bug question has no gap`).not.toContain(GAP);
    if (item.question.kind === "choice") expect(item.question.options, label).toHaveLength(4);
    else expect(item.question.kind, `${label}: typed, a gap takes a number`).toBe("number");
    if ("bug" in item.run || item.question.kind === "choice")
      expect(template.mode, `${label}: a choice is fluency`).toBe("fluency");
    else expect(template.mode, `${label}: a typed number is reasoning`).toBe("reasoning");
  }
  // A generated question about code is checked against a run of it; a written one may show a traceback instead.
  if (generated && (item.question.kind === "number" || item.question.kind === "word") && item.question.code)
    expect(item.run, `${label} checks its code`).toBeDefined();
  // A typed word is a word or a name, a few words at most, never a sentence.
  if (item.key.kind === "word") expect(item.key.expected.trim().split(/\s+/).length, label).toBeLessThanOrEqual(4);
  if (item.run) expect("code" in item.question && item.question.code, `${label} checks a run of no code`).toBeTruthy();
  if (item.key.kind === "output") expect(normaliseOutput(item.key.expected).length, label).toBeGreaterThan(0);
  expect(checkAnswer(item.key, rightAnswer(item.key)).correct, label).toBe(true);
}

function checkCode(label: string, item: CodeItem) {
  if (item.question.fileName.endsWith(".ts")) {
    expect(item.question.fileName, label).toMatch(/^[a-z][a-z-]*\.ts$/);
    expect(item.question.tests, label).toMatch(/^test\("/m);
  } else if (item.question.fileName.endsWith(".sql")) {
    expect(item.question.fileName, label).toMatch(/^[a-z_]+\.sql$/);
    expect(item.question.tests, label).toMatch(/def test_/);
  } else {
    expect(item.question.fileName, label).toMatch(/^[a-z_]+\.py$/);
    expect(item.question.tests, label).toMatch(/def test_/);
  }
  expect(item.solution.trim().length, label).toBeGreaterThan(0);
  expect(item.question.starterCode, label).not.toBe(item.solution);
}

/** A Fitch proof: slow and untimed, and its model proof passes the checker with every line in order. */
function checkFitchItem(label: string, template: BankTemplate, item: FitchItem) {
  expect(template.mode, `${label}: a proof is slow`).toBe("reasoning");
  expect(template.seconds, `${label}: a proof is untimed`).toBeUndefined();
  for (const f of [...item.question.premises, item.question.goal])
    expect(tryParseFormula(f).ok, `${label}: ${f} reads`).toBe(true);
  for (const r of item.question.rules ?? []) expect(RULES, label).toContain(r);
  const result = checkFitch(item.question, { kind: "fitch", lines: item.solution });
  expect(result.lineIssues, `${label}: the model proof checks`).toEqual([]);
  expect(result.correct, label).toBe(true);
  // It proves something longer than its premises.
  expect(item.solution.length, label).toBeGreaterThan(item.question.premises.length);
}

/** Every idea in the bank, so a rubric can only send real ideas back into review. */
const IDEAS = new Set(BANK.map((t) => t.concept));

function checkWritten(label: string, template: BankTemplate, item: WrittenItem) {
  expect(template.fixed, `${label}: a proof is written once`).toBe(true);
  expect(template.mode, `${label}: a proof is slow`).toBe("reasoning");
  expect(template.seconds, `${label}: a proof is untimed`).toBeUndefined();
  expect(GENRES, label).toContain(item.question.genre);
  const shared = CRITERIA[item.question.genre];
  const ids = item.rubric.map((r) => r.criterion);
  expect(ids.length, `${label}: two to six criteria`).toBeGreaterThanOrEqual(2);
  expect(ids.length, `${label}: two to six criteria`).toBeLessThanOrEqual(6);
  expect(new Set(ids).size, `${label}: each criterion once`).toBe(ids.length);
  for (const r of item.rubric) {
    expect(Object.keys(shared), label).toContain(r.criterion);
    expect(r.guide.trim().length, `${label}: ${r.criterion} says what full marks look like`).toBeGreaterThanOrEqual(10);
    for (const c of r.concepts ?? []) expect(IDEAS.has(c), `${label}: ${c} is an idea`).toBe(true);
  }
  // The page names the criteria, and only names them.
  expect(item.question.criteria, label).toEqual(item.rubric.map((r) => shared[r.criterion].label));
  expect(item.solution.trim().length, label).toBeGreaterThan(40);
  expect((item.solution.match(/\$/g) ?? []).length % 2, `${label}: maths in the solution is balanced`).toBe(0);
  for (const a of item.alternatives) expect(a.trim().length, label).toBeGreaterThanOrEqual(10);

  expect(item.anchors.length, `${label}: three to five anchored answers`).toBeGreaterThanOrEqual(3);
  expect(item.anchors.length, `${label}: three to five anchored answers`).toBeLessThanOrEqual(5);
  const verdicts = item.anchors.map((a) => {
    const where = `${label}: anchor "${a.label}"`;
    expect(a.answer.trim().length, where).toBeGreaterThanOrEqual(10);
    expect(Object.keys(a.scores).sort(), `${where} marks every criterion`).toEqual([...ids].sort());
    const lines = numberLines(a.answer).length;
    if (a.failsAt === null) expect(a.failure, `${where} names no failure without a line`).toBeUndefined();
    else {
      expect(a.failsAt, `${where} fails at one of its lines`).toBeLessThanOrEqual(lines);
      expect(FAILURE_KINDS, `${where} names its failure`).toContain(a.failure);
    }
    return rubricVerdict(Object.values(a.scores), a.failsAt);
  });
  expect(verdicts, `${label}: an anchor passes`).toContain(true);
  expect(verdicts, `${label}: an anchor fails`).toContain(false);
}

describe("each question in the bank", () => {
  for (const { template, items } of made) {
    it(`${template.id}: is the same question from the same seed`, () => {
      expect(template.make(seeded(99))).toEqual(template.make(seeded(99)));
    });

    it(`${template.id}: is well formed, and its key marks its own answer right`, () => {
      for (const item of items) {
        const label = `${template.id}: ${item.prompt}`;
        expect(item.prompt.trim().length, label).toBeGreaterThan(10);
        // Maths in the prompt is balanced, so it typesets.
        expect((item.prompt.replace(/`[^`]*`/g, "").match(/\$/g) ?? []).length % 2, label).toBe(0);
        expect(item.hints.length, label).toBeGreaterThanOrEqual(1);
        for (const hint of item.hints) expect(hint.trim().length, label).toBeGreaterThan(5);
        if (isCode(item)) checkCode(label, item);
        else if (isWritten(item)) checkWritten(label, template, item);
        else if (isFitch(item)) checkFitchItem(label, template, item);
        else checkQuick(label, item, !template.fixed, template);
        // A reasoning question is a short answer (System 1) or a long one (System 2), never a choice; a fluency one is served as a choice (./choices.test.ts).
        if (template.mode === "reasoning")
          expect(item.question.kind, `${label} is reasoning, so typed`).not.toBe("choice");
      }
    });

    if (!template.fixed) {
      it(`${template.id}: varies, so a question never has to repeat itself`, () => {
        const prints = new Set(items.map(itemFingerprint));
        // A reading question is made from one of its recipes (content/reading.ts): it serves most of them.
        const recipes = recipesOf(template);
        const least = recipes === undefined ? SEEDS / 2 : Math.min(SEEDS / 2, Math.ceil(recipes / 2));
        expect(prints.size, template.id).toBeGreaterThanOrEqual(least);
      });
    }
  }
});

/** What a TypeScript program's own names are, at its top level: what its tests must call. */
const declaredIn = (code: string) =>
  [...code.matchAll(/^(?:export\s+)?(?:async\s+)?(?:function\*?|const|let|class)\s+(\w+)/gm)].map((m) => m[1]);

/**
 * The bank's TypeScript questions, checked by the compiler and run by the
 * harness that mark them in the browser (./support/typescript.ts).
 */
describe("every TypeScript answer in the bank, checked by the compiler and run", () => {
  type Check = { id: string; job: TypeScriptJob; verify: (result: TypeScriptResult) => void };
  const checks: Check[] = [];
  const errorsOf = (r: TypeScriptResult) =>
    r.compiled.ok ? [] : r.compiled.diagnostics.map((d) => `${d.line}: ${d.code}: ${d.message}`);
  /** Null when it runs to its end, and otherwise what stopped it. */
  const stopped = (r: TypeScriptResult) =>
    r.compiled.ok
      ? r.report?.status === "ok"
        ? null
        : JSON.stringify(r.report?.error)
      : `TypeScript: ${errorsOf(r).join("\n")}`;
  const same = (printed: string, wanted: string) => normaliseOutput(printed) === normaliseOutput(wanted);

  for (const { template, items } of made)
    items.forEach((item, index) => {
      if (isWritten(item) || isFitch(item)) return;
      const id = template.fixed ? template.id : `${template.id} #${index}`;
      const q = item.question;
      const add = (job: TypeScriptJob, verify: Check["verify"]) => checks.push({ id, job, verify });
      if (isCode(item)) {
        const { tests, fileName, starterCode } = item.question;
        if (!fileName.endsWith(".ts")) return;
        add({ code: item.solution, tests, file: fileName }, (r) => {
          expect(stopped(r), `${id}: the model program runs`).toBeNull();
          expect(r.report?.tests?.length, id).toBeGreaterThanOrEqual(2);
          const failing = r.report?.tests?.filter((t) => t.status !== "passed");
          expect(failing, `${id} ${JSON.stringify(failing)}`).toEqual([]);
          // As Arnav set, its tests try it on several inputs, never on one a wrong rule may fit.
          const names = declaredIn(item.solution).join("|");
          const calls = new Set(tests.match(new RegExp(`\\b(?:${names})\\b[^;\\n]*`, "g")) ?? []);
          expect(calls.size, `${id}: its tests try it on three inputs or more`).toBeGreaterThanOrEqual(3);
        });
        add({ code: starterCode, tests, file: fileName }, (r) => {
          const failed = stopped(r) !== null || r.report?.tests?.some((t) => t.status !== "passed");
          expect(failed, `${id}: the starter code fails a test`).toBe(true);
        });
        return;
      }
      if (!("lang" in q) || q.lang !== "ts" || !q.code) return;
      const { code } = q;
      const { run, key } = item;
      const answer =
        key.kind === "number"
          ? String(key.value)
          : key.kind === "word" || key.kind === "output"
            ? key.expected
            : key.kind === "choice" && q.kind === "choice"
              ? (between(q.options[key.correct]) ?? "")
              : "";
      if (run && typeof run === "object" && "typecheck" in run) {
        const fact = run.typecheck;
        add({ code }, (r) => {
          const errors = r.compiled.ok ? [] : r.compiled.diagnostics;
          const found =
            fact === "count"
              ? String(errors.length)
              : fact === "reveal"
                ? (r.types[0] ?? "none")
                : String((fact === "line" ? errors[0]?.line : errors[0]?.code) ?? "none");
          expect(found, `${id}\n${code}\nTypeScript says:\n${errorsOf(r).join("\n")}`).toBe(answer);
        });
        return;
      }
      if (run && typeof run === "object" && "bug" in run) {
        const { line, fix, should, does } = run.bug;
        add({ code }, (r) => {
          expect(stopped(r), `${id}: as it stands, it runs to the end\n${code}`).toBeNull();
          expect(normaliseOutput(r.printed), `${id}: as it stands\n${code}`).toBe(normaliseOutput(does));
          expect(same(does, should), `${id}: the bug changes what it prints`).toBe(false);
          expect(answer, `${id}: the right option is line ${line}`).toBe(code.split("\n")[line - 1].trim());
        });
        add({ code: withLine(code, line, fix) }, (r) => {
          expect(stopped(r), `${id}: put right, it runs to the end`).toBeNull();
          expect(normaliseOutput(r.printed), `${id}: put right\n${fix}`).toBe(normaliseOutput(should));
        });
        return;
      }
      if (run && typeof run === "object" && "gap" in run) {
        const { gap: prints, from = -10, to = 60 } = run;
        if (prints === null) throw new Error(`${id}: a TypeScript gap says what the program prints`);
        const fills =
          q.kind === "choice"
            ? q.options.map((o) => between(o) ?? "")
            : Array.from({ length: to - from + 1 }, (_, k) => String(from + k));
        expect(fills, `${id}: the answer is among the fills`).toContain(answer);
        for (const fill of fills)
          add({ code: filled(code, fill) }, (r) => {
            const does = stopped(r) === null && same(r.printed, prints);
            if (does !== (fill === answer))
              throw new Error(
                `${id}: ${fill} ${does ? "prints it too" : `does not print it, but ${JSON.stringify(r.printed)} ${stopped(r) ?? ""}`}\n${code}`,
              );
          });
        return;
      }
      add({ code }, (r) => {
        expect(errorsOf(r), `${id}: TypeScript finds nothing wrong\n${code}`).toEqual([]);
        if (run === "error") return expect(r.report?.error?.type, `${id}\n${code}`).toBe(answer);
        // A program asked what it prints may still stop with an error at its end.
        if (q.kind !== "output") expect(stopped(r), `${id}\n${code}`).toBeNull();
        if (run === "lines") {
          const count = r.printed === "" ? 0 : r.printed.replace(/\n$/, "").split("\n").length;
          return expect(String(count), `${id}\n${code}`).toBe(answer);
        }
        if (run !== undefined && run !== "stdout")
          throw new Error(`${id}: ${JSON.stringify(run)} is not for TypeScript`);
        expect(normaliseOutput(r.printed), `${id}\n${code}`).toBe(normaliseOutput(answer));
      });
    });

  let results: TypeScriptResult[] = [];
  beforeAll(async () => {
    const keys = checks.map((check) => JSON.stringify(check.job));
    const unique = [...new Set(keys)];
    const ran = await runTypeScript(unique.map((key) => JSON.parse(key) as TypeScriptJob));
    const at = new Map(unique.map((key, index) => [key, index]));
    results = keys.map((key) => ran[at.get(key)!]);
  }, 540_000);

  it("finds every answer right, and prints as Node.js does", { timeout: 60_000 }, () => {
    const wrong: string[] = [];
    checks.forEach((check, index) => {
      try {
        expect(results[index].differs, `${check.id}: printed as Node.js prints it`).toEqual([]);
        check.verify(results[index]);
      } catch (e) {
        wrong.push(e instanceof Error ? e.message.split("\n").slice(0, 24).join("\n") : String(e));
      }
    });
    expect(wrong.slice(0, 20).join("\n\n"), `${wrong.length} wrong`).toBe("");
  });
});

describe.skipIf(!hasPython && !process.env.CI)("every answer in the bank, checked against real Python", () => {
  type Check = { id: string; job: PythonJob; verify: (result: PythonResult) => void };
  const checks: Check[] = [];
  /** Each code question's tests, run on its model program's answer written down for the one input the question sets. */
  const writtenDown: Check[] = [];
  const shellChecks: Array<{ id: string; script: string; item: QuickItem }> = [];
  /** Questions on what a type checker reports, checked by running mypy on their code. */
  const typeChecks: Array<{ id: string; code: string; item: QuickItem }> = [];
  /** Sessions that use Docker, and questions on a Dockerfile or a Compose file. */
  const dockerChecks: Array<{ id: string; job: DockerJob; item: QuickItem }> = [];
  /** Generated questions with nothing to run: a few choices about maths that no expression settles. */
  let unchecked = 0;
  let generated = 0;

  const add = (template: BankTemplate, item: BankItem, index: number) => {
    // A proof is graded against its rubric, not run.
    if (isWritten(item)) return;
    const id = template.fixed ? template.id : `${template.id} #${index}`;
    if (!template.fixed) generated += 1;
    // TypeScript is checked and run by its own compiler, above, and SQL by SQLite and Postgres (./bank-sql.test.ts).
    if (
      isCode(item)
        ? /\.(ts|sql)$/.test(item.question.fileName)
        : "lang" in item.question && ["ts", "sql", "sessions"].includes(item.question.lang ?? "")
    )
      return;
    if (isCode(item)) {
      const { tests, fileName, starterCode } = item.question;
      checks.push({
        id: `${id}: the model program passes every test`,
        job: { code: item.solution, tests, file: fileName },
        verify: ({ report }) => {
          expect(report.status, `${id} ${JSON.stringify(report.error)}`).toBe("ok");
          expect(report.tests?.length, id).toBeGreaterThanOrEqual(2);
          const failing = report.tests?.filter((test) => test.status !== "passed");
          expect(failing, `${id} ${JSON.stringify(failing)}`).toEqual([]);
        },
      });
      checks.push({
        id: `${id}: the starter code fails a test`,
        job: { code: starterCode, tests, file: fileName },
        verify: ({ report }) => {
          expect(report.status !== "ok" || report.tests?.some((test) => test.status !== "passed"), id).toBe(true);
        },
      });
      writtenDown.push({
        id,
        job: { code: item.solution, tests, file: fileName, writeDown: starterCode },
        verify: ({ report, written }) => {
          // A check that runs out of time has proved nothing, so it fails rather than passing unseen.
          expect(report?.status, `${id}: its written-down check ran out of time`).not.toBe("timeout");
          if (!written) return;
          const passed = report.status === "ok" && report.tests?.every((test) => test.status === "passed");
          expect(passed, `${id}: its tests pass this program, which works nothing out:\n${written}`).toBe(false);
        },
      });
      return;
    }
    if (isFitch(item)) {
      // The goal follows from the premises, by every row of the table, worked out in Python.
      const premises = item.question.premises.map(parseFormula);
      const goal = parseFormula(item.question.goal);
      const names = letters(...premises, goal);
      const body = `not (${premises.map(toPython).join(" and ") || "True"}) or ${toPython(goal)}`;
      checks.push({
        id,
        job: { code: "", value: `all(${pythonRows(names, body)})` },
        verify: ({ value }) => {
          expect(value, `${id}: the goal follows from the premises`).toEqual({ ok: true, json: true });
        },
      });
      return;
    }
    if (item.key.kind === "truth-table" || item.key.kind === "validity") {
      const key = item.key;
      if (key.kind === "truth-table") {
        const f = parseFormula(key.formula);
        checks.push({
          id,
          job: { code: "", value: pythonRows(letters(f), toPython(f)) },
          verify: ({ value }) => {
            expect(value, `${id}: ${key.formula}`).toEqual({ ok: true, json: column(f) });
          },
        });
      } else {
        const premises = key.premises.map(parseFormula);
        const conclusion = parseFormula(key.conclusion);
        const body = `not (${premises.map(toPython).join(" and ")}) or ${toPython(conclusion)}`;
        checks.push({
          id,
          job: { code: "", value: `all(${pythonRows(letters(...premises, conclusion), body)})` },
          verify: ({ value }) => {
            expect(value, `${id}: is it valid`).toEqual({ ok: true, json: entails(premises, conclusion).valid });
          },
        });
      }
      return;
    }
    const lang = "lang" in item.question ? item.question.lang : undefined;
    const shown = "code" in item.question ? item.question.code : undefined;
    // A C or C++ program runs as a session that compiles it and runs it.
    const sessionOf = !shown
      ? undefined
      : lang === "shell"
        ? shown
        : lang === "c"
          ? cSession(shown)
          : lang === "cpp"
            ? cppSession(shown, item.run)
            : undefined;
    const inDocker = item.run && typeof item.run === "object" && "docker" in item.run ? item.run.docker : undefined;
    if (inDocker !== undefined || (lang === "shell" && usesDocker(shown!))) {
      const job =
        inDocker === undefined
          ? { script: shown! }
          : {
              script: inDocker,
              file: { name: lang === "dockerfile" ? "Dockerfile" : "compose.yaml", text: shown ?? "" },
            };
      if (index < DOCKER_SEEDS) dockerChecks.push({ id, job, item });
      return;
    }
    if (sessionOf) {
      shellChecks.push({ id, script: sessionOf, item });
      return;
    }
    const q = item.question;
    if (item.run && typeof item.run === "object" && "typecheck" in item.run) {
      if (!shown) throw new Error(`${id}: a type checker needs code to check`);
      typeChecks.push({ id, code: shown, item });
      return;
    }
    if (q.kind === "output") {
      const argv = "command" in q && q.command ? argvOf(q.command).slice(1) : undefined;
      checks.push({
        id,
        job: argv ? { code: q.code, argv, file: argv[0] } : { code: q.code },
        verify: ({ printed }) => {
          // A program that stops with an error still prints everything before it.
          if (item.key.kind === "output")
            expect(normaliseOutput(printed), `${id}\n${q.code}`).toBe(normaliseOutput(item.key.expected));
        },
      });
      return;
    }
    if (item.run && typeof item.run === "object" && ("gap" in item.run || "bug" in item.run)) {
      const program = "code" in q ? q.code : undefined;
      if (!program) throw new Error(`${id}: a gap or a bug needs a program`);
      const same = (printed: string, wanted: string) => normaliseOutput(printed) === normaliseOutput(wanted);
      if ("bug" in item.run) {
        const { line, fix, should, does } = item.run.bug;
        checks.push({
          id,
          job: { code: "", value: runEach([program, withLine(program, line, fix)]) },
          verify: ({ value }) => {
            expect(value, `${id}: the programs could not be run`).toMatchObject({ ok: true });
            if (!value?.ok) return;
            const [[asIs, printed], [fixed, printedFixed]] = value.json as Ran[];
            expect(asIs, `${id}: as it stands, it runs to the end\n${program}`).toBe("ok");
            expect(normaliseOutput(printed), `${id}: as it stands\n${program}`).toBe(normaliseOutput(does));
            expect(fixed, `${id}: put right, it runs to the end`).toBe("ok");
            expect(normaliseOutput(printedFixed), `${id}: put right\n${fix}`).toBe(normaliseOutput(should));
            expect(same(does, should), `${id}: the bug changes what it prints`).toBe(false);
            if (q.kind === "choice" && item.key.kind === "choice")
              expect(between(q.options[item.key.correct]), `${id}: the right option is line ${line}`).toBe(
                program.split("\n")[line - 1].trim(),
              );
          },
        });
        return;
      }
      const { gap: prints, from = -10, to = 60, commands } = item.run;
      const fills =
        q.kind === "choice"
          ? q.options.map((o) => between(o) ?? "")
          : Array.from({ length: to - from + 1 }, (_, k) => String(from + k));
      // Command lines run the program as it is, with sys.argv from the words after python3.
      const programOf = (fill: string): Program =>
        commands ? [program, argvOf(fill).slice(1)] : filled(program, fill);
      const right =
        q.kind === "choice" && item.key.kind === "choice"
          ? item.key.correct
          : item.key.kind === "number"
            ? fills.indexOf(String(item.key.value))
            : -1;
      expect(right, `${id}: the answer is among the fills`).toBeGreaterThanOrEqual(0);
      const does = ([status, printed]: Ran) =>
        prints === null ? status === "forever" : status === "ok" && same(printed, prints);
      // A few fills to a job, so that each job's time limit holds even when every fill loops forever.
      for (let at = 0; at < fills.length; at += FILLS_PER_JOB) {
        const part = fills.slice(at, at + FILLS_PER_JOB);
        checks.push({
          id,
          job: { code: "", value: runEach(part.map(programOf)) },
          verify: ({ value }) => {
            expect(value, `${id}: the programs could not be run`).toMatchObject({ ok: true });
            if (!value?.ok) return;
            const ran = value.json as Ran[];
            // Plain checks, with a message only for a failure: a sweep runs dozens of fills a question.
            part.forEach((fill, k) => {
              const ok = does(ran[k]);
              if (at + k === right && !ok)
                throw new Error(
                  `${id}: with ${fill} in the gap it ${prints === null ? "never stops" : "prints its output"}, but ${JSON.stringify(ran[k])}\n${program}`,
                );
              if (at + k !== right && ok)
                throw new Error(`${id}: only ${fills[right]} does it, but ${fill} does too\n${program}`);
            });
          },
        });
      }
      return;
    }
    const code = "code" in q ? q.code : undefined;
    // A program run with a command line takes its file name and sys.argv from it.
    const argv = "command" in q && q.command ? argvOf(q.command).slice(1) : undefined;
    const ran = argv ? { argv, file: argv[0] } : {};
    if (code && item.run) {
      const run = item.run;
      checks.push({
        id,
        job:
          typeof run !== "object"
            ? { code, ...ran }
            : "ops" in run
              ? opsJob(code, run.ops)
              : "pytest" in run
                ? { code, value: pytestValue(code, run.pytest) }
                : { code, value: "value" in run ? run.value : "", ...ran },
        verify: ({ report, printed, value }) => {
          if ((run === "stdout" || run === "error") && item.key.kind === "word") {
            // A typed word: what the code prints, or the name of the error it stops with.
            if (run === "stdout") {
              expect(report.status, `${id}\n${code}`).toBe("ok");
              expect(normaliseOutput(printed), `${id}\n${code}`).toBe(item.key.expected);
            } else {
              expect(report.status, `${id}\n${code}`).toBe("error");
              expect(report.error?.type, `${id}\n${code}`).toBe(item.key.expected);
            }
          } else if (run === "stdout" || run === "error") {
            if (q.kind !== "choice" || item.key.kind !== "choice")
              throw new Error(`${id}: ${run} needs a choice or a word`);
            const option = between(q.options[item.key.correct]);
            expect(option, `${id}: the right option names its answer between backticks`).not.toBeNull();
            if (run === "stdout") {
              expect(report.status, `${id}\n${code}`).toBe("ok");
              expect(normaliseOutput(printed), `${id}\n${code}`).toBe(normaliseOutput(option ?? ""));
            } else {
              expect(report.status, `${id}\n${code}`).toBe("error");
              expect(report.error?.type, `${id}\n${code}`).toBe(option);
            }
          } else if (run === "lines") {
            expect(report.status, `${id}\n${code}`).toBe("ok");
            const count = printed === "" ? 0 : printed.replace(/\n$/, "").split("\n").length;
            if (item.key.kind === "number") expect(count, `${id}\n${code}`).toBe(item.key.value);
          } else if (run === "line") {
            expect(report.status, `${id}\n${code}`).toBe("error");
            if (item.key.kind === "number") expect(report.error?.line, `${id}\n${code}`).toBe(item.key.value);
          } else {
            expect(value, `${id}: the expression could not be read`).toMatchObject({ ok: true });
            if (!value?.ok) return;
            if (item.key.kind === "number") expect(Number(value.json), `${id}\n${code}`).toBeCloseTo(item.key.value, 9);
            else if (item.key.kind === "word") expect(String(value.json), `${id}\n${code}`).toBe(item.key.expected);
            else if (q.kind === "choice" && item.key.kind === "choice")
              expect(String(value.json), `${id}\n${code}`).toBe(between(q.options[item.key.correct]));
          }
        },
      });
      return;
    }
    if (item.check && item.key.kind === "expression" && unknowns(item.check).length > 0) {
      // Algebra: the check and the key must agree wherever the unknowns are put.
      const names = unknowns(item.check);
      const expected = item.key.expected;
      const at = POINTS.map((p) => names.map((_, i) => p[i % p.length]));
      checks.push({
        id,
        job: {
          code: "",
          value: `[(lambda ${names.join(", ")}: float(${item.check}))(*p) for p in ${JSON.stringify(at)}]`,
        },
        verify: ({ value }) => {
          expect(value, `${id}: ${item.check}`).toMatchObject({ ok: true });
          if (!value?.ok) return;
          const keyed = at.map(
            (p) =>
              engine
                .parse(expected)
                .subs(Object.fromEntries(names.map((n, i) => [n, p[i]])))
                .N().re,
          );
          (value.json as number[]).forEach((v, i) =>
            expect(keyed[i], `${id}: ${expected} against ${item.check} at ${at[i]}`).toBeCloseTo(v, 9),
          );
        },
      });
      return;
    }
    if (item.check) {
      const expression =
        item.key.kind === "expression"
          ? `[__import__("fractions").Fraction(${item.check}).numerator, __import__("fractions").Fraction(${item.check}).denominator]`
          : item.check;
      checks.push({
        id,
        job: { code: "", value: expression },
        verify: ({ value }) => {
          expect(value, `${id}: ${item.check}`).toMatchObject({ ok: true });
          if (!value?.ok) return;
          if (item.key.kind === "number") {
            expect(Number(value.json), `${id}: ${item.check}`).toBeCloseTo(item.key.value, 9);
          } else if (item.key.kind === "expression") {
            const [p, d] = value.json as [number, number];
            const expected = d === 1 ? String(p) : p < 0 ? `-\\frac{${-p}}{${d}}` : `\\frac{${p}}{${d}}`;
            expect(item.key.expected, `${id}: ${item.check}`).toBe(expected);
          } else if (item.key.kind === "word") {
            expect(String(value.json), `${id}: ${item.check}`).toBe(item.key.expected);
          } else if (item.key.kind === "choice" && item.question.kind === "choice" && typeof value.json === "string") {
            // A check that gives text names the right option.
            expect(item.question.options[item.key.correct], `${id}: ${item.check}`).toBe(value.json);
          }
        },
      });
      return;
    }
    if (!template.fixed) unchecked += 1;
  };

  for (const { template, items } of made) items.forEach((item, index) => add(template, item, index));

  let results: PythonResult[] = [];
  let writtenResults: PythonResult[] = [];
  let sessions: ShellResult[] = [];
  let dockerSessions: ShellResult[] = [];
  let reports: MypyLine[][] = [];
  // Run every check before the tests read them, in a few processes at once. The Python checks,
  // the terminal sessions and the type checks run side by side: one after another, the bank of
  // December 2026 outran five minutes on CI's four cores (about 190 s of Python, then the
  // sessions, which C and C++ made heavier). The limit is nine minutes, and CI deals the bank out
  // between machines (BANK_PART), so that a slow one still finishes well within it.
  beforeAll(async () => {
    const python = async () => {
      if (checks.length === 0 || !hasPython) return;
      // A question made twice, as a reading question made from the same recipe is, is run once.
      const keys = [...checks, ...writtenDown].map((check) => JSON.stringify(check.job));
      const unique = [...new Set(keys)];
      const ran = await runPythonInParallel(unique.map((key) => JSON.parse(key) as PythonJob));
      const at = new Map(unique.map((key, index) => [key, index]));
      const all = keys.map((key) => ran[at.get(key)!]);
      results = all.slice(0, checks.length);
      writtenResults = all.slice(checks.length);
    };
    const shells = async () => {
      if (shellChecks.length === 0 || !hasBash || !hasGit || !hasGcc || !hasGpp) return;
      // A session made twice is run once: generated C++ programs often repeat.
      const unique = [...new Set(shellChecks.map((c) => c.script))];
      const ran = await runShells(unique);
      const at = new Map(unique.map((script, index) => [script, ran[index]]));
      sessions = shellChecks.map((c) => at.get(c.script)!);
    };
    const types = async () => {
      if (typeChecks.length === 0 || !hasMypy) return;
      // A question made twice is checked once.
      const unique = [...new Set(typeChecks.map((c) => c.code))];
      const ran = await runMypy(unique);
      const at = new Map(unique.map((code, index) => [code, ran[index]]));
      reports = typeChecks.map((c) => at.get(c.code)!);
    };
    const containers = async () => {
      if (dockerChecks.length === 0 || !hasDocker) return;
      dockerSessions = await Promise.all(dockerChecks.map(({ job }) => runDocker(job)));
    };
    // Docker's sessions come after the shells, so that neither slows the other down.
    await Promise.all([python(), shells().then(containers), types()]);
  }, 540_000);

  it("has Python to run with, and checks nearly every generated answer", () => {
    expect(hasPython).toBe(true);
    expect(unchecked).toBeLessThan(generated * 0.1);
  });

  /** What a session printed is its question's answer; what is wrong otherwise, or null. */
  const sessionSlip = (id: string, script: string, item: QuickItem, { stdout, stderr }: ShellResult): string | null => {
    try {
      const printed = normaliseOutput(stdout);
      const q = item.question;
      if (item.run === "lines") {
        const count = printed === "" ? 0 : printed.split("\n").length;
        expect(item.key.kind === "number" && item.key.value, `${id}\n${script}`).toBe(count);
      } else if (item.key.kind === "output")
        expect(printed, `${id}\n${stderr.slice(-800)}\n${script}`).toBe(normaliseOutput(item.key.expected));
      else if (item.key.kind === "number")
        expect(printed === "" ? null : Number(printed), `${id}\n${stderr.slice(-800)}\n${script}`).toBe(item.key.value);
      else if (item.key.kind === "word")
        expect(printed, `${id}\n${stderr.slice(-800)}\n${script}`).toBe(item.key.expected);
      else if (item.key.kind === "choice" && q.kind === "choice") {
        const option = between(q.options[item.key.correct]);
        expect(option, `${id}: the right option names its answer between backticks`).not.toBeNull();
        expect(printed, `${id}\n${stderr.slice(-800)}\n${script}`).toBe(normaliseOutput(option ?? ""));
      } else throw new Error(`${id}: a shell session answers with what it prints`);
      return null;
    } catch (e) {
      // The program's start, and what it gave against what it should give, at the message's end.
      const lines = e instanceof Error ? e.message.split("\n") : [String(e)];
      return [...lines.slice(0, 12), ...lines.slice(12).slice(-1)].join("\n");
    }
  };

  it("finds every shell session and C and C++ program gives its answer, run in real bash with real Git, C by gcc and C++ by g++", () => {
    if (shellChecks.length === 0) return;
    expect(
      hasBash && hasGit && hasGcc && hasGpp,
      "bash, git, gcc and g++ are needed to check shell, C and C++ questions",
    ).toBe(true);
    const wrong = shellChecks
      .map(({ id, script, item }, index) => sessionSlip(id, script, item, sessions[index]))
      .filter((slip) => slip !== null);
    expect(wrong.slice(0, 10).join("\n\n"), `${wrong.length} wrong`).toBe("");
  });

  it.skipIf(!hasDocker && !process.env.CI)(
    "finds every question on an image, a container or a Compose file answered as real Docker answers it",
    () => {
      if (dockerChecks.length === 0) return;
      expect(hasDocker, "Docker, and busybox for its stand-in images, are needed to check questions on them").toBe(
        true,
      );
      const wrong = dockerChecks
        .map(({ id, job, item }, index) =>
          sessionSlip(id, `${job.file?.text ?? ""}\n${job.script}`, item, dockerSessions[index]),
        )
        .filter((slip) => slip !== null);
      expect(wrong.slice(0, 10).join("\n\n"), `${wrong.length} wrong`).toBe("");
    },
  );

  it("finds every type checker's report as its question says, checked by real mypy", () => {
    if (typeChecks.length === 0) return;
    expect(hasMypy, "mypy is needed to check questions on what a type checker reports").toBe(true);
    const wrong: string[] = [];
    for (const [index, { id, code, item }] of typeChecks.entries()) {
      const report = reports[index];
      const errors = report.filter((r) => r.severity === "error");
      const shown = report
        .map((r) => `${r.line}: ${r.severity}: ${r.message}${r.code ? ` [${r.code}]` : ""}`)
        .join("\n");
      try {
        const fact = (item.run as { typecheck: string }).typecheck;
        const q = item.question;
        const answer =
          item.key.kind === "number"
            ? String(item.key.value)
            : item.key.kind === "word"
              ? item.key.expected
              : item.key.kind === "choice" && q.kind === "choice"
                ? between(q.options[item.key.correct])
                : null;
        expect(answer, `${id}: a type checker's question answers with a number, a word or a choice`).not.toBeNull();
        const found =
          fact === "line"
            ? String(errors[0]?.line ?? "none")
            : fact === "count"
              ? String(errors.length)
              : fact === "code"
                ? (errors[0]?.code ?? "none")
                : (report.map((r) => revealed(r.message)).find((t) => t !== null) ?? "none");
        expect(found, `${id}\n${code}\nmypy says:\n${shown}`).toBe(answer);
      } catch (e) {
        wrong.push(e instanceof Error ? e.message.split("\n").slice(0, 30).join("\n") : String(e));
      }
    }
    expect(wrong.slice(0, 10).join("\n\n"), `${wrong.length} wrong`).toBe("");
  });

  it("finds every code question's tests try its rule on more than the one input it sets", () => {
    // A test that checks one input cannot tell a right rule from a wrong one that happens to fit it,
    // as year % 366 == 0 fits 1900, so the tests run the program again on others (run_with, tries()
    // in content/make.ts), and fail the model program's answer written down for the one input.
    const wrong: string[] = [];
    for (const [index, check] of writtenDown.entries()) {
      try {
        check.verify(writtenResults[index]);
      } catch (e) {
        wrong.push(e instanceof Error ? e.message.split("\n").slice(0, 16).join("\n") : String(e));
      }
    }
    const templates = [...new Set(wrong.map((message) => message.split(/[ :]/)[0]))];
    expect(wrong.slice(0, 20).join("\n\n"), `${wrong.length} wrong, from ${templates.join(", ")}`).toBe("");
  });

  it("finds every answer right", { timeout: 60_000 }, () => {
    const wrong: string[] = [];
    for (const [index, check] of checks.entries()) {
      try {
        check.verify(results[index]);
      } catch (e) {
        wrong.push(e instanceof Error ? e.message.split("\n").slice(0, 6).join("\n") : String(e));
      }
    }
    expect(wrong.slice(0, 20).join("\n\n"), `${wrong.length} wrong`).toBe("");
  });
});
