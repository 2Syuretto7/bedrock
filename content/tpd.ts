/**
 * Helpers for the questions of Testing, profiling and debugging: Python
 * expressions that the bank's tests evaluate after a question's code has
 * run (`run: { value }` in content/make.ts), so each answer is checked
 * against real pytest, real unittest.mock and the real profilers. Server
 * and test code only reads them; nothing here holds an answer.
 */

/** What a pytest run with extra arguments, such as -m "not slow", makes of a test file. */
export type PytestCount = "passed" | "failed" | "deselected" | "collected" | "failing" | "selected";

/**
 * A Python expression that runs `pytest -q` with `args` on `code`, saved as
 * test_example.py in the run's own folder with the markers slow, gpu and
 * network registered, and gives a count or the failing tests' names.
 */
export function pytestWith(code: string, args: string[], fact: PytestCount): string {
  const snippet = `import contextlib as _c, io as _io, sys as _s
import pytest as _p
with open("test_example.py", "w") as _f:
    _f.write(${JSON.stringify(code)})
with open("pytest.ini", "w") as _f:
    _f.write("[pytest]\\nmarkers =\\n    slow\\n    gpu\\n    network\\n")
_s.modules.pop("test_example", None)


class _Seen:
    def __init__(self):
        self.of = {}
        self.deselected = 0

    def pytest_deselected(self, items):
        self.deselected += len(items)

    def pytest_runtest_logreport(self, report):
        name = report.nodeid.split("::")[-1]
        if report.when == "call":
            self.of[name] = report.outcome
        elif report.failed:
            self.of[name] = "error"


_seen = _Seen()
with _c.redirect_stdout(_io.StringIO()):
    _p.main(["test_example.py", "-q", "-p", "no:cacheprovider", "-p", "no:unraisableexception", *${JSON.stringify(args)}], plugins=[_seen])
_o = _seen.of
_tpd_fact = {
    "passed": sum(v == "passed" for v in _o.values()),
    "failed": sum(v != "passed" for v in _o.values()),
    "deselected": _seen.deselected,
    "selected": len(_o),
    "collected": len(_o) + _seen.deselected,
    "failing": " ".join(n for n, v in _o.items() if v != "passed"),
}
`;
  return `[exec(${JSON.stringify(snippet)}, globals()), _tpd_fact[${JSON.stringify(fact)}]][1]`;
}

/** Python source for a module made in memory and put in sys.modules, so a program can show two files and import one from the other. */
export const MODULE_HELPER = [
  "import sys",
  "import types",
  "",
  "",
  "def module(name, source):",
  "    made = types.ModuleType(name)",
  "    sys.modules[name] = made",
  "    exec(source, made.__dict__)",
  "    return made",
];

/** A Python string literal for a module's source, on one line. */
export const sourceLiteral = (lines: string[]) => JSON.stringify(lines.join("\n") + "\n");

/** What `coverage report -m` says of a file: its counts, the Cover column as a whole number, and the Missing column. */
export type CoverageFact = "stmts" | "miss" | "branches" | "partial" | "cover" | "missing";

/**
 * A Python expression that saves `source` as a module of its own, imports
 * it under real coverage.py, with --branch when `branch`, makes the calls,
 * each a Python expression evaluated in the module, and gives one fact
 * from `coverage report -m`'s row for it.
 */
export function coverageOf(source: string, calls: string[], branch: boolean, fact: CoverageFact): string {
  const snippet = `import coverage as _cv, importlib as _il, io as _io, os as _os, sys as _s
_n = "cov_target_%d" % len(_s.modules)
with open(_n + ".py", "w") as _f:
    _f.write(${JSON.stringify(source)})
if _os.getcwd() not in _s.path:
    _s.path.insert(0, _os.getcwd())
_il.invalidate_caches()
_c = _cv.Coverage(data_file=None, branch=${branch ? "True" : "False"}, include=[_os.path.abspath(_n + ".py")])
_c.start()
try:
    _m = _il.import_module(_n)
    for _call in ${JSON.stringify(calls)}:
        try:
            eval(_call, vars(_m))
        except Exception:
            pass
finally:
    _c.stop()
_out = _io.StringIO()
_c.report(file=_out, show_missing=True)
_cells = [_l for _l in _out.getvalue().splitlines() if _l.startswith(_n)][0].split()
_k = 5 if ${branch ? "True" : "False"} else 3
_tpd_cov = {
    "stmts": int(_cells[1]),
    "miss": int(_cells[2]),
    "branches": int(_cells[3]) if _k == 5 else 0,
    "partial": int(_cells[4]) if _k == 5 else 0,
    "cover": int(_cells[_k].rstrip("%")),
    "missing": " ".join(_cells[_k + 1:]),
}
`;
  return `[exec(${JSON.stringify(snippet)}, globals()), _tpd_cov[${JSON.stringify(fact)}]][1]`;
}

/**
 * A Python expression that feeds the inputs named `inputs` to the function
 * named `target` in order, as a coverage-guided fuzzer does with its
 * corpus empty at the start, and counts the inputs it keeps: those that run
 * a line of `target` no earlier input ran. Lines are traced with
 * sys.settrace, and an input that raises keeps the lines it ran.
 */
export function keptByCoverage(target: string, inputs: string): string {
  const snippet = `import sys as _s


def _tpd_lines(f, data):
    seen = set()

    def tracer(frame, event, arg):
        if frame.f_code is f.__code__ and event == "line":
            seen.add(frame.f_lineno)
        return tracer

    _s.settrace(tracer)
    try:
        f(data)
    except Exception:
        pass
    finally:
        _s.settrace(None)
    return seen


_tpd_seen = set()
_tpd_kept = 0
for _d in ${inputs}:
    _l = _tpd_lines(${target}, _d)
    if not _l <= _tpd_seen:
        _tpd_kept += 1
        _tpd_seen |= _l
`;
  return `[exec(${JSON.stringify(snippet)}, globals()), _tpd_kept][1]`;
}

/**
 * A Python expression that saves `code` as prog.py, and any other `files`
 * beside it, runs it under real pdb from its first line with `commands`
 * typed one a line, and gives what pdb
 * printed, split at each (Pdb) prompt, with the folder taken out of paths:
 * the first piece is where pdb first stopped, and piece k answers the
 * k-th command.
 */
export function pdbOutput(code: string, commands: string[], files: Record<string, string> = {}): string {
  const snippet = `import contextlib as _c, io as _io, os as _os, pdb as _pdb, sys as _sys
for _name, _text in ${JSON.stringify({ ...files, "prog.py": code })}.items():
    with open(_name, "w") as _f:
        _f.write(_text)
_fn = _os.path.abspath("prog.py")
_out = _io.StringIO()
_pdb.bdb.Breakpoint.clearBreakpoints()
_dbg = _pdb.Pdb(stdin=_io.StringIO(${JSON.stringify(commands.join("\n") + "\n")}), stdout=_out)
_dbg.use_rawinput = False
_sys.path.insert(0, _os.path.dirname(_fn))
try:
    with _c.redirect_stdout(_io.StringIO()):
        _dbg.run(compile(${JSON.stringify(code)}, _fn, "exec"), {"__name__": "__main__"})
except SystemExit:
    pass
finally:
    _sys.path.remove(_os.path.dirname(_fn))
_tpd_pdb = _out.getvalue().replace(_os.path.dirname(_fn) + "/", "").split("(Pdb) ")
`;
  return `[exec(${JSON.stringify(snippet)}, globals()), _tpd_pdb][1]`;
}

/**
 * A Python expression that runs `code` as prog.py until it crashes, opens
 * real pdb on the frames the crash left, as pdb.pm() does, types
 * `commands`, and gives what pdb printed, split at each (Pdb) prompt as
 * pdbOutput's is. A question shows the code without its crashing call,
 * which the bank's run of the shown code would stop at, and names the call
 * in its prompt.
 */
export function postMortem(code: string, commands: string[]): string {
  const snippet = `import contextlib as _c, io as _io, os as _os, pdb as _pdb
with open("prog.py", "w") as _f:
    _f.write(${JSON.stringify(code)})
_fn = _os.path.abspath("prog.py")
_tb = None
try:
    with _c.redirect_stdout(_io.StringIO()):
        exec(compile(${JSON.stringify(code)}, _fn, "exec"), {"__name__": "__main__"})
except Exception as _e:
    _tb = _e.__traceback__.tb_next
_out = _io.StringIO()
_pdb.bdb.Breakpoint.clearBreakpoints()
_dbg = _pdb.Pdb(stdin=_io.StringIO(${JSON.stringify(commands.join("\n") + "\n")}), stdout=_out)
_dbg.use_rawinput = False
_dbg.reset()
_dbg.interaction(None, _tb)
_tpd_pm = _out.getvalue().replace(_os.path.dirname(_fn) + "/", "").split("(Pdb) ")
`;
  return `[exec(${JSON.stringify(snippet)}, globals()), _tpd_pm][1]`;
}

/**
 * A Python expression that runs `code` until it crashes and gives the
 * frames the crash left, outermost first, as pdb's w lists them: each
 * frame's function name, its line, and the names of its local variables.
 */
export function crashFrames(code: string): string {
  const snippet = `import contextlib as _c, io as _io, traceback as _t
_tpd_frames = []
try:
    with _c.redirect_stdout(_io.StringIO()):
        exec(compile(${JSON.stringify(code)}, "prog.py", "exec"), {"__name__": "__main__"})
except Exception as _e:
    _tpd_frames = [{"name": f.f_code.co_name, "line": n, "locals": sorted(f.f_locals)} for f, n in _t.walk_tb(_e.__traceback__.tb_next)]
`;
  return `[exec(${JSON.stringify(snippet)}, globals()), _tpd_frames][1]`;
}

/**
 * A Python expression that runs `code` as prog.py, profiles `call` with
 * real cProfile, and gives each function's ncalls as pstats prints it,
 * "15/1" for a recursive one, by name: the functions prog.py defines and the
 * built-ins they call.
 */
export function profiledCalls(code: string, call: string): string {
  const snippet = `import contextlib as _c, cProfile as _cp, io as _io, pstats as _ps
_ns = {"__name__": "__main__"}
with _c.redirect_stdout(_io.StringIO()):
    exec(compile(${JSON.stringify(code)}, "prog.py", "exec"), _ns)
    _pr = _cp.Profile()
    _pr.enable()
    eval(${JSON.stringify(call)}, _ns)
    _pr.disable()
_tpd_calls = {}
for (_file, _line, _name), (_cc, _nc, _tt, _ct, _callers) in _ps.Stats(_pr).stats.items():
    if _file == "prog.py" or (_file == "~" and _callers):
        _tpd_calls[_name] = str(_nc) if _nc == _cc else f"{_nc}/{_cc}"
`;
  return `[exec(${JSON.stringify(snippet)}, globals()), _tpd_calls][1]`;
}

/**
 * A Python expression that runs `code` as its own program, in a fresh
 * Python, and gives what it wrote, so that logging's loggers and handlers,
 * which last as long as the process, start empty for every question.
 */
export function freshRun(code: string, stream: "stdout" | "stderr" = "stderr"): string {
  return `__import__("subprocess").run([__import__("sys").executable, "-c", ${JSON.stringify(code)}], capture_output=True, text=True, timeout=4).${stream}`;
}
