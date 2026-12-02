import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { allModules, moduleOf, SEQUENCE, TRACKS } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import { KEYS } from "@/content/lessons/keys";
import type { CodeKey, LessonSpec, QuickKey, QuickQuestionSpec } from "@/content/types";
import { normaliseOutput } from "@/engine/assess/answers";
import { hasPython, runPython, type PythonJob } from "./support/python";

/**
 * The content checks: the rules every batch of lessons must pass before it
 * merges (see "Rules every batch must pass" in the plan).
 */

const ROOT = join(process.cwd(), "content/lessons");
const lessons = Object.values(LESSONS);
const body = (id: string) => readFileSync(join(ROOT, id, "body.tsx"), "utf8");
const isQuick = (entry: QuickKey | CodeKey): entry is QuickKey => "key" in entry;
const strandOf = (id: string) =>
  TRACKS.flatMap((track) => track.strands).find((strand) => strand.modules.some((module) => module.lessons.includes(id)))
    ?.id;
/** Text between the first pair of backticks. */
const between = (text: string) => /`([^`]*)`/.exec(text)?.[1] ?? null;

describe("the curriculum map", () => {
  it("has ten tracks, numbered 0 to 9, each with modules", () => {
    expect(TRACKS.map((track) => track.number)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (const track of TRACKS) {
      expect(track.strands.flatMap((strand) => strand.modules).length, track.title).toBeGreaterThan(0);
    }
  });

  it("gives every module a unique id and label", () => {
    const modules = allModules();
    expect(new Set(modules.map((module) => module.id)).size).toBe(modules.length);
    expect(new Set(modules.map((module) => module.label)).size).toBe(modules.length);
  });

  it("places every written lesson in exactly one module, and lists no unwritten ones", () => {
    const placed = allModules().flatMap((module) => module.lessons);
    expect(new Set(placed).size).toBe(placed.length);
    expect([...placed].sort()).toEqual(Object.keys(LESSONS).sort());
  });

  it("keeps a folder for each lesson, named by its id", () => {
    const folders = readdirSync(ROOT, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
    expect(folders.sort()).toEqual(Object.keys(LESSONS).sort());
    for (const lesson of lessons) expect(Object.keys(KEYS)).toContain(lesson.id);
  });

  it("walks the sequence through written lessons in each module's own order", () => {
    expect(new Set(SEQUENCE).size).toBe(SEQUENCE.length);
    for (const id of SEQUENCE) expect(LESSONS[id], id).toBeDefined();
    for (const unit of allModules()) {
      const inSequence = unit.lessons.filter((id) => SEQUENCE.includes(id));
      expect(inSequence, unit.label).toEqual([...inSequence].sort((a, b) => SEQUENCE.indexOf(a) - SEQUENCE.indexOf(b)));
    }
  });
});

describe("the concept graph", () => {
  const taughtBy = new Map<string, string>();
  for (const lesson of lessons) for (const concept of lesson.teaches) taughtBy.set(concept.id, lesson.id);

  it("teaches every concept in exactly one lesson", () => {
    const all = lessons.flatMap((lesson) => lesson.teaches.map((concept) => concept.id));
    expect(new Set(all).size).toBe(all.length);
    for (const lesson of lessons) expect(lesson.teaches.length, lesson.id).toBeGreaterThan(0);
  });

  it("builds each lesson in the sequence only on concepts taught earlier in it", () => {
    for (const [index, id] of SEQUENCE.entries()) {
      const lesson = LESSONS[id];
      for (const concept of [...lesson.requires, ...(lesson.revisits ?? [])]) {
        const teacher = taughtBy.get(concept);
        expect(teacher, `${id} needs ${concept}, which no lesson teaches`).toBeDefined();
        expect(SEQUENCE.indexOf(teacher!), `${id} needs ${concept} before it is taught`).toBeLessThan(index);
      }
    }
  });

  it("connects every lesson after the first to an earlier one", () => {
    for (const id of SEQUENCE.slice(1)) expect(LESSONS[id].requires.length, id).toBeGreaterThan(0);
  });

  it("returns to every concept in a later lesson, except at the frontier of each strand", () => {
    const used = new Set(
      SEQUENCE.flatMap((id) => [...LESSONS[id].requires, ...(LESSONS[id].revisits ?? [])]),
    );
    // The newest lesson of each strand has nothing after it yet.
    const frontier = new Set<string>();
    for (const strand of TRACKS.flatMap((track) => track.strands)) {
      const written = strand.modules.flatMap((module) => module.lessons).filter((id) => SEQUENCE.includes(id));
      if (written.length > 0) frontier.add(written.at(-1)!);
    }
    for (const id of SEQUENCE) {
      if (frontier.has(id)) continue;
      for (const concept of LESSONS[id].teaches) {
        expect(used.has(concept.id), `${concept.id} from ${id} is never used again`).toBe(true);
      }
    }
  });
});

describe("each lesson", () => {
  const questionIds = lessons.flatMap((lesson) => lesson.questions.map((q) => q.id));
  const tryIds = lessons.flatMap((lesson) => (lesson.tries ?? []).map((t) => t.id));

  it("gives every question and try-it a unique id across all lessons", () => {
    const all = [...questionIds, ...tryIds];
    expect(new Set(all).size).toBe(all.length);
  });

  it("has a key for every question and nothing else", () => {
    for (const lesson of lessons) {
      const key = KEYS[lesson.id];
      expect(Object.keys(key).sort(), lesson.id).toEqual(lesson.questions.map((q) => q.id).sort());
      for (const question of lesson.questions) {
        const entry = key[question.id];
        if (question.kind === "code") {
          expect("solution" in entry, question.id).toBe(true);
          continue;
        }
        expect(isQuick(entry), question.id).toBe(true);
        const quick = entry as QuickKey;
        expect(quick.key.kind, question.id).toBe(question.kind);
        expect(quick.explanation.length, question.id).toBeGreaterThan(20);
        if (question.kind === "choice" && quick.key.kind === "choice") {
          expect(quick.key.options, question.id).toBe(question.options.length);
          expect(quick.key.correct, question.id).toBeGreaterThanOrEqual(0);
          expect(quick.key.correct, question.id).toBeLessThan(question.options.length);
        }
        if (quick.run) expect("code" in question && question.code, `${question.id} checks a run of no code`).toBeTruthy();
      }
    }
  });

  it("places every question and try-it on its page once, in the order of its spec", () => {
    for (const lesson of lessons) {
      const source = body(lesson.id);
      const used = [...source.matchAll(/<(Question|CodeQuestion|TryIt)\b[\s\S]*?\bid="([^"]+)"/g)].map((m) => [m[1], m[2]]);
      const asked = used.filter(([tag]) => tag !== "TryIt").map(([, id]) => id);
      const tried = used.filter(([tag]) => tag === "TryIt").map(([, id]) => id);
      expect(asked, lesson.id).toEqual(lesson.questions.map((q) => q.id));
      expect(tried, lesson.id).toEqual((lesson.tries ?? []).map((t) => t.id));
      for (const [tag, id] of used) {
        const spec = lesson.questions.find((q) => q.id === id);
        if (tag === "CodeQuestion") expect(spec?.kind, id).toBe("code");
        if (tag === "Question") expect(spec?.kind, id).not.toBe("code");
      }
    }
  });

  it("has enough practice: eight questions or more, of the kinds its strand needs", () => {
    for (const lesson of SEQUENCE.map((id) => LESSONS[id])) {
      const reading = lesson.questions.filter((q) => q.kind !== "code" && "code" in q && q.code).length;
      const writing = lesson.questions.filter((q) => q.kind === "code").length;
      const maths = lesson.questions.filter((q) => q.kind !== "code" && !("code" in q && q.code)).length;
      expect(lesson.questions.length, lesson.id).toBeGreaterThanOrEqual(8);
      if (strandOf(lesson.id) === "python") {
        expect(reading, `${lesson.id} code reading`).toBeGreaterThanOrEqual(3);
        expect(writing, `${lesson.id} code writing`).toBeGreaterThanOrEqual(3);
      } else {
        expect(maths, `${lesson.id} maths questions`).toBeGreaterThanOrEqual(6);
      }
    }
  });

  it("never asks the learner to explain or teach something back", () => {
    const banned = /in your own words|explain (it |this )?back|teach (it |this )?back|explain to (a|your)|describe in words/i;
    for (const lesson of lessons) {
      expect(banned.test(body(lesson.id)), lesson.id).toBe(false);
      expect(banned.test(JSON.stringify(lesson)), lesson.id).toBe(false);
    }
  });

  it("keeps answer keys out of every file the browser could load", () => {
    const files = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
        entry.isDirectory()
          ? entry.name === "node_modules" || entry.name.startsWith(".")
            ? []
            : files(join(dir, entry.name))
          : /\.(ts|tsx)$/.test(entry.name)
            ? [join(dir, entry.name)]
            : [],
      );
    for (const dir of ["app", "components", "content", "lib", "engine"]) {
      for (const file of files(join(process.cwd(), dir))) {
        const source = readFileSync(file, "utf8");
        const importsKey = /from "(\.\/[^"]+\/key|\.\/key|@\/content\/lessons\/[^"]+\/key|@\/content\/lessons\/keys)"/.test(source);
        if (!importsKey) continue;
        // The marking action, and the tutor's server side, which must say it is server only.
        const allowed =
          file.endsWith("content/lessons/keys.ts") ||
          file.endsWith("app/(lesson)/lab/actions.ts") ||
          (file.endsWith("lib/tutor/app.ts") && source.startsWith('import "server-only";'));
        expect(allowed, `${file} imports an answer key`).toBe(true);
      }
    }
    for (const lesson of lessons) {
      expect(readFileSync(join(ROOT, lesson.id, "key.ts"), "utf8").startsWith('import "server-only";'), lesson.id).toBe(true);
    }
  });

  it("belongs to a module, so its page can say where it sits", () => {
    for (const lesson of lessons) expect(moduleOf(lesson.id), lesson.id).not.toBeNull();
  });
});

describe.skipIf(!hasPython && !process.env.CI)("every piece of code, run for real", () => {
  type Check = { id: string; job: PythonJob; verify: (result: ReturnType<typeof runPython>[number]) => void };
  const checks: Check[] = [];

  const quick = (lesson: LessonSpec, question: QuickQuestionSpec) => KEYS[lesson.id][question.id] as QuickKey;

  for (const lesson of lessons) {
    for (const question of lesson.questions) {
      if (question.kind === "code") {
        const { solution } = KEYS[lesson.id][question.id] as CodeKey;
        checks.push({
          id: `${question.id}: the reference solution passes every test`,
          job: { code: solution, tests: question.tests, file: question.fileName },
          verify: ({ report }) => {
            expect(report.status, JSON.stringify(report.error)).toBe("ok");
            expect(report.tests?.length).toBeGreaterThanOrEqual(2);
            const failing = report.tests?.filter((test) => test.status !== "passed");
            expect(failing, JSON.stringify(failing)).toEqual([]);
          },
        });
        checks.push({
          id: `${question.id}: the starter code fails a test`,
          job: { code: question.starterCode, tests: question.tests, file: question.fileName },
          verify: ({ report }) => {
            const failed = report.status !== "ok" || report.tests?.some((test) => test.status !== "passed");
            expect(failed).toBe(true);
          },
        });
        continue;
      }
      const entry = quick(lesson, question);
      if (question.kind === "output") {
        checks.push({
          id: `${question.id}: the key is what the code prints`,
          job: { code: question.code },
          verify: ({ printed }) => {
            // A program that stops with an error still prints everything before it.
            expect(entry.key.kind).toBe("output");
            if (entry.key.kind === "output") expect(normaliseOutput(entry.key.expected)).toBe(normaliseOutput(printed));
          },
        });
        continue;
      }
      if (!entry.run || !("code" in question) || !question.code) continue;
      const run = entry.run;
      const code = question.code;
      if (run === "stdout" || run === "error") {
        if (question.kind !== "choice" || entry.key.kind !== "choice") throw new Error(`${question.id}: ${run} needs a choice`);
        const option = between(question.options[entry.key.correct]);
        checks.push({
          id: `${question.id}: the right option is what really happens`,
          job: { code },
          verify: ({ report, printed }) => {
            expect(option, "the right option names its answer between backticks").not.toBeNull();
            if (run === "stdout") {
              expect(report.status, JSON.stringify(report.error)).toBe("ok");
              expect(normaliseOutput(printed)).toBe(normaliseOutput(option!));
            } else {
              expect(report.status).toBe("error");
              expect(report.error?.type).toBe(option);
            }
          },
        });
      } else if (run === "line") {
        checks.push({
          id: `${question.id}: the key is the line the error points to`,
          job: { code },
          verify: ({ report }) => {
            expect(report.status).toBe("error");
            if (entry.key.kind === "number") expect(report.error?.line).toBe(entry.key.value);
          },
        });
      } else {
        checks.push({
          id: `${question.id}: the key is the value after a real run`,
          job: { code, value: run.value },
          verify: ({ value }) => {
            expect(value, "the expression could not be read").toMatchObject({ ok: true });
            if (entry.key.kind === "number" && value?.ok) expect(Number(value.json)).toBeCloseTo(entry.key.value, 9);
          },
        });
      }
    }
  }

  const results = checks.length > 0 && hasPython ? runPython(checks.map((check) => check.job)) : [];

  it("has Python to run with", () => {
    expect(hasPython).toBe(true);
  });

  for (const [index, check] of checks.entries()) {
    it(check.id, () => check.verify(results[index]));
  }
});
