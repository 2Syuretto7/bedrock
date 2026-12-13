/**
 * Unit and integration tests, worked out for its visual: where mock.patch
 * must go. report.py imports api's fetch one of two ways, a test patches
 * one of three names, and what the test prints follows from which name
 * report looks fetch up by when it runs. tests/unit/viz-testing.test.ts
 * writes the three files and runs the test with real Python. Pure, and
 * safe to send to the browser.
 */

export const IMPORT_STYLES = ["from api import fetch", "import api"] as const;
export type ImportStyle = (typeof IMPORT_STYLES)[number];

export const PATCH_TARGETS = ["api.fetch", "report.fetch", "report.api.fetch"] as const;
export type PatchTarget = (typeof PATCH_TARGETS)[number];

/** api.py: the real fetch, which a test must never call. */
export const API_LINES = ["def fetch(city):", '    raise ConnectionError("no network in tests")'];

/** report.py, importing fetch one way or the other. */
export function reportLines(style: ImportStyle): string[] {
  return [
    style,
    "",
    "",
    "def report(city):",
    style === "import api" ? '    return f"{city}: {api.fetch(city)} C"' : '    return f"{city}: {fetch(city)} C"',
  ];
}

/** test_report.py: patch one name, call report, and say what happened. */
export function patchTestLines(target: PatchTarget): string[] {
  return [
    "from unittest import mock",
    "",
    "import report",
    "",
    "try:",
    `    with mock.patch("${target}", return_value=31) as fake:`,
    "        try:",
    '            print(report.report("Pune"))',
    "        except ConnectionError as error:",
    '            print("ConnectionError:", error)',
    '        print("calls:", fake.call_count)',
    "except Exception as error:",
    '    print("patch failed:", type(error).__name__)',
  ];
}

export type PatchRun = { printed: string[]; outcome: "faked" | "missed" | "failed"; note: string };

/** What the test prints, and why. */
export function patchRun(style: ImportStyle, target: PatchTarget): PatchRun {
  const faked: PatchRun = {
    printed: ["Pune: 31 C", "calls: 1"],
    outcome: "faked",
    note: "",
  };
  if (style === "from api import fetch") {
    if (target === "report.fetch")
      return {
        ...faked,
        note: "report's own name fetch is swapped for the mock, and report looks fetch up in its own module when it runs, so it gets 31 and the mock records one call.",
      };
    if (target === "api.fetch")
      return {
        printed: ["ConnectionError: no network in tests", "calls: 0"],
        outcome: "missed",
        note: "The patch swaps api.fetch, but report copied the name fetch into its own module when it was imported, and that copy still points at the real function. The real fetch runs, and the mock is never called.",
      };
    return {
      printed: ["patch failed: AttributeError"],
      outcome: "failed",
      note: "report never imported the module api, only the name fetch from it, so report has no attribute api for the patch to look in.",
    };
  }
  if (target === "report.fetch")
    return {
      printed: ["patch failed: AttributeError"],
      outcome: "failed",
      note: "report holds the module api, not a name fetch, so there is nothing called report.fetch to swap.",
    };
  return {
    ...faked,
    note:
      target === "api.fetch"
        ? "report looks fetch up in the module api at every call, so swapping api.fetch is seen at once: report gets 31 and the mock records one call."
        : "report.api is the module api itself, so this swaps the same attribute as api.fetch: report gets 31 and the mock records one call.",
  };
}
