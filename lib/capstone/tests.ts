import { isCodePart, type CapstoneSpec } from "@/content/capstones/types";
import type { CodeRun } from "./grade";

/**
 * The names of a program part's tests, in the order the runner reports
 * them: its top-level test_* functions, in definition order, as
 * runners/python/harness.ts finds them, or a TypeScript part's calls of
 * test("..."), as runners/typescript/compile.ts does.
 */
export function testNames(tests: string): string[] {
  const named = [...tests.matchAll(/^test\(("(?:[^"\\]|\\.)*")/gm)].map((m) => JSON.parse(m[1]) as string);
  if (named.length > 0) return named;
  return [...tests.matchAll(/^(?:async\s+)?def\s+(test_\w*)\s*\(/gm)].map((m) => m[1]);
}

/** The longest list of tests a program part reports, and the longest name or message kept. */
const MAX_TESTS = 50;
const TEXT_LIMIT = 500;

/** What the page reports when a program stops before its tests run. */
export const STOPPED = "the program runs";

/**
 * Each program's run, as the page reports it: one result for each of the
 * part's tests, by name and in order, or one saying the program stopped
 * before them. Anything else counts as not run.
 */
export function cleanRuns(capstone: Pick<CapstoneSpec, "parts">, raw: unknown): Record<string, CodeRun> {
  const given = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const out: Record<string, CodeRun> = {};
  for (const part of capstone.parts) {
    if (!isCodePart(part)) continue;
    const tests = (given[part.id] as { tests?: unknown } | undefined)?.tests;
    if (!Array.isArray(tests) || tests.length === 0 || tests.length > MAX_TESTS) continue;
    const results = tests.flatMap((t: unknown) => {
      const r = t as { name?: unknown; passed?: unknown; message?: unknown } | null;
      if (typeof r?.name !== "string" || typeof r.passed !== "boolean") return [];
      const message = typeof r.message === "string" ? r.message.slice(0, TEXT_LIMIT) : null;
      return [{ name: r.name.slice(0, TEXT_LIMIT), passed: r.passed, message }];
    });
    const names = testNames(part.answer.tests);
    const complete = results.length === names.length && results.every((r, i) => r.name === names[i]);
    const stopped = results.length === 1 && !results[0].passed && results[0].name === STOPPED;
    if (complete || stopped) out[part.id] = { tests: results };
  }
  return out;
}
