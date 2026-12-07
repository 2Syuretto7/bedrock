import type { PytestFact } from "@/engine/review/types";

/**
 * The bank's check of a question about a test file: a Python expression
 * that runs `pytest -q` on it for real, saved as test_example.py in a
 * folder of its own, as the harness's run_pytest() runs one in the
 * browser (runners/python/harness.ts), and gives the fact the question
 * asks about, which must equal its answer (tests/unit/bank.test.ts).
 */
export function pytestValue(code: string, fact: PytestFact, fileName = "test_example.py"): string {
  const snippet = `import contextlib as _c, io as _io, re as _re, sys as _s
import pytest as _p
with open(${JSON.stringify(fileName)}, "w") as _f:
    _f.write(${JSON.stringify(code)})
with open("pytest.ini", "w") as _f:
    _f.write("[pytest]\\n")
_s.modules.pop(${JSON.stringify(fileName.replace(/\.py$/, ""))}, None)


class _Outcomes:
    def __init__(self):
        self.of = {}
        self.crash = ""

    def pytest_runtest_logreport(self, report):
        name = report.nodeid.split("::")[-1]
        if report.failed and not self.crash:
            # A fixture that is not found has no crash message; its error is named in its text.
            crash = getattr(report.longrepr, "reprcrash", None)
            self.crash = crash.message.split(":")[0] if crash else "FixtureLookupError"
        if report.when == "call":
            self.of[name] = report.outcome
        elif report.failed:
            self.of[name] = "error"
        elif report.skipped:
            self.of[name] = "skipped"


_seen = _Outcomes()
_shown = _io.StringIO()
with _c.redirect_stdout(_shown):
    _p.main([${JSON.stringify(fileName)}, "-q", "-p", "no:cacheprovider", "-p", "no:unraisableexception"], plugins=[_seen])
_o = _seen.of
_lines = _shown.getvalue().strip().splitlines()
_pytest_fact = {
    "passed": sum(v == "passed" for v in _o.values()),
    "failed": sum(v == "failed" for v in _o.values()),
    "errors": sum(v == "error" for v in _o.values()),
    "collected": len(_o),
    "failing": " ".join(n for n, v in _o.items() if v != "passed"),
    "summary": _re.sub(r" in [0-9.]+s$", "", _lines[-1]),
    "progress": _re.sub(r"\\s*\\[100%\\]$", "", _lines[0]),
    "assertion": next((l[1:].strip() for l in _lines if l.startswith("E ")), ""),
    "crash": _seen.crash,
}
`;
  return `[exec(${JSON.stringify(snippet)}, globals()), _pytest_fact[${JSON.stringify(fact)}]][1]`;
}
