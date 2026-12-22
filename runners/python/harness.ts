import { SQL_SOURCE } from "./sql";

/**
 * The Python side of the runner. Loaded once per worker, then called for
 * every run. It executes the learner's code under its file name (main.py
 * unless the question names another) in a fresh
 * namespace, then runs each top-level test_* function from the question's
 * tests in definition order, and returns a JSON report.
 *
 * Tests use expect_equal / expect_close / expect_raises so the report can
 * show expected and actual values side by side. A plain assert works too.
 * output() gives the tests what the program printed, so a question can be
 * marked before the learner has met functions. run_with(year=2024) runs the
 * program again with an input the question sets changed, so the tests check
 * a rule on several inputs, and what it prints for each, not only the one
 * input the question gives, where a wrong rule may give the right answer.
 *
 * Each run, its tests included, works in an empty folder of its own, so a
 * program that writes a file and reads it back meets only its own files.
 *
 * A file named test_*.py is a pytest file. Run runs pytest on it, as
 * pytest -q would in a terminal, with its report in the console; and a
 * question's tests call run_pytest() to run it, with a bug put in place
 * when they want to see whether the learner's tests catch it. Pyodide
 * ships pytest; the worker loads it for a test file.
 *
 * Pyodide starts no threads or processes, but asyncio runs: asyncio.run
 * there runs asyncio's own loop with its idle waits skipped, so a program
 * prints and measures what it would in CPython, without waiting
 * (`_use_browser_asyncio` below). A web server's code runs too: FastAPI's
 * TestClient calls an app from a thread of its own and runs a plain def
 * endpoint in another, and here both run in turn on that loop
 * (`_use_browser_portal`).
 *
 * A file named .sql runs in SQLite, which Python carries (`sql.ts`), and its
 * tests, in Python, ask the database what the script did.
 */
export const HARNESS_SOURCE = String.raw`
import ast as _ast
import contextlib as _contextlib
import json as _json
import linecache as _linecache
import math as _math
import os as _os
import shutil as _shutil
import sys as _sys
import tempfile as _tempfile
import time as _time
import traceback as _traceback
import warnings as _warnings

# Draw Matplotlib figures off screen; the Plots tab shows them after the run.
_os.environ.setdefault("MPLBACKEND", "agg")
_warnings.filterwarnings("ignore", message=".*non-interactive, and thus cannot be shown")


# asyncio in the browser. Pyodide's own event loop belongs to the page, and
# a program cannot run it to the end, so there asyncio.run runs a loop of
# the harness's own: asyncio's BaseEventLoop, with its real tasks, timers,
# queues and cancellation, that skips its idle waits instead of sleeping
# through them. While every task waits for a timer nothing else can happen,
# so the loop moves its clock straight on to the next one, and
# time.monotonic and time.perf_counter move on with it: a program prints,
# and measures, what it would in CPython, without the wait. A loop whose
# every task waits with no timer left would wait forever, and says so. In
# CPython, as in the unit tests, asyncio.run is CPython's own.
_skipped = [0.0]
_real_monotonic = _time.monotonic
_real_perf_counter = _time.perf_counter
_real_monotonic_ns = _time.monotonic_ns
_real_perf_counter_ns = _time.perf_counter_ns


class _SkipIdle:
    """The browser loop's selector: with no sockets, a wait is only ever for the next timer."""

    def select(self, timeout=None):
        if timeout is None:
            raise RuntimeError(
                "every task is waiting and nothing is left that could wake one, so this would wait forever"
            )
        _skipped[0] += max(0.0, timeout)
        return []


def _browser_loop():
    import asyncio as _asyncio

    class BrowserEventLoop(_asyncio.BaseEventLoop):
        def __init__(self):
            super().__init__()
            self._selector = _SkipIdle()

        def time(self):
            return _real_monotonic() + _skipped[0]

        def _process_events(self, event_list):
            pass

        def _write_to_self(self):
            pass

    return BrowserEventLoop()


@_contextlib.contextmanager
def _no_loop_running():
    """The page's own loop is always running, and asyncio runs or closes no other until it is set aside."""
    import asyncio.events as _events

    page_loop = _events._get_running_loop()
    _events._set_running_loop(None)
    try:
        yield
    finally:
        _events._set_running_loop(page_loop)


def _use_browser_asyncio():
    import asyncio as _asyncio

    def run(main, *, debug=None, loop_factory=None):
        with _no_loop_running():
            with _asyncio.Runner(debug=debug, loop_factory=loop_factory or _browser_loop) as runner:
                return runner.run(main)

    run.__doc__ = _asyncio.run.__doc__
    _asyncio.run = run
    _time.monotonic = lambda: _real_monotonic() + _skipped[0]
    _time.perf_counter = lambda: _real_perf_counter() + _skipped[0]
    _time.monotonic_ns = lambda: _real_monotonic_ns() + int(_skipped[0] * 1e9)
    _time.perf_counter_ns = lambda: _real_perf_counter_ns() + int(_skipped[0] * 1e9)


if _sys.platform == "emscripten":
    _use_browser_asyncio()


# FastAPI's TestClient in the browser. It calls the app through anyio, which
# gives it an event loop in a thread of its own, a portal, and runs a plain
# def endpoint in a worker thread, so that it cannot hold the loop up. With
# no threads there, the portal is a loop of the harness's own that goes only
# while a call waits on it, and the endpoint runs where it is called. A test
# waits for each call's answer either way, so it sees the same.
_portal_ready = False


def _use_browser_portal():
    global _portal_ready
    if _portal_ready:
        return
    import asyncio as _asyncio
    import inspect as _inspect
    from concurrent.futures import Future as _Future

    import anyio.from_thread as _from_thread
    import anyio.to_thread as _to_thread
    from anyio import CancelScope as _CancelScope

    async def run_sync(func, *args, abandon_on_cancel=False, cancellable=None, limiter=None):
        return func(*args)

    class Work(_Future):
        """A task's result, which runs the portal's loop until there is one."""

        portal = None
        scope = None
        task = None

        def result(self, timeout=None):
            if not self.done():
                self.portal.call(self.wait)
            return super().result(timeout)

        async def wait(self):
            await _asyncio.wait([self.task])

    class Started:
        def __init__(self):
            self.value = _asyncio.get_running_loop().create_future()

        def started(self, value=None):
            self.value.set_result(value)

    class Portal:
        def __init__(self, runner):
            self.runner = runner

        def call(self, func, *args):
            async def work():
                result = func(*args)
                return await result if _inspect.isawaitable(result) else result

            with _no_loop_running():
                return self.runner.run(work())

        def _begin(self, func, args, options):
            work = Work()
            work.portal = self

            async def run():
                with _CancelScope() as work.scope:
                    try:
                        work.set_result(await func(*args, **options))
                    except _asyncio.CancelledError:
                        work.cancel()
                        raise
                    except BaseException as error:
                        work.set_exception(error)

            work.task = _asyncio.get_running_loop().create_task(run())
            return work

        def start_task_soon(self, func, *args, name=None):
            return self.call(self._begin, func, args, {})

        def start_task(self, func, *args, name=None):
            async def begin():
                status = Started()
                work = self._begin(func, args, {"task_status": status})
                await _asyncio.wait([status.value, work.task], return_when=_asyncio.FIRST_COMPLETED)
                if not status.value.done():
                    work.result()
                    raise RuntimeError("Task exited without calling task_status.started()")
                return work, status.value.result()

            return self.call(begin)

    @_contextlib.contextmanager
    def start_blocking_portal(backend="asyncio", backend_options=None, *, name=None):
        runner = _asyncio.Runner(loop_factory=_browser_loop)
        try:
            yield Portal(runner)
        finally:
            with _no_loop_running():
                runner.close()

    _to_thread.run_sync = run_sync
    _from_thread.start_blocking_portal = start_blocking_portal
    _portal_ready = True


def _imports_anyio(code):
    """Whether a program, or its tests, may reach anyio: only the web packages bring it."""
    return any(name in code for name in ("fastapi", "starlette", "anyio", "httpx"))


class ExpectationFailed(AssertionError):
    def __init__(self, message, expected, actual):
        super().__init__(message)
        self.expected = expected
        self.actual = actual


def expect_equal(actual, expected, message=None):
    if actual != expected:
        raise ExpectationFailed(message or "Values are not equal", repr(expected), repr(actual))


def expect_close(actual, expected, tol=1e-9, message=None):
    ok = isinstance(actual, (int, float)) and _math.isclose(actual, expected, rel_tol=tol, abs_tol=tol)
    if not ok:
        raise ExpectationFailed(
            message or f"Values differ by more than {tol}", repr(expected), repr(actual)
        )


class _Raises:
    def __init__(self, kind, message):
        self.kind = kind
        self.message = message

    def __enter__(self):
        return self

    def __exit__(self, kind, value, tb):
        if kind is None:
            raise ExpectationFailed(
                self.message or f"Expected {self.kind.__name__} to be raised",
                self.kind.__name__,
                "no exception",
            )
        if issubclass(kind, self.kind):
            return True
        return False


def expect_raises(kind, message=None):
    return _Raises(kind, message)


_file = "main.py"
_source = ""
_printed = ""


class _Tee:
    """Passes printed text through to the console and keeps a copy."""

    def __init__(self, stream):
        self._stream = stream
        self._parts = []

    def write(self, text):
        self._parts.append(text)
        return self._stream.write(text)

    def flush(self):
        return self._stream.flush()

    def __getattr__(self, name):
        return getattr(self._stream, name)

    def value(self):
        return "".join(self._parts)


def output():
    """Everything the program printed when it ran, as one string."""
    return _printed


class _Ran(dict):
    """The names a run of the program ends with, and what it printed, as .output."""

    def __init__(self, names, printed, inputs):
        super().__init__(names)
        self.output = printed
        self._inputs = inputs

    def __missing__(self, name):
        given = ", ".join(f"{key} = {value!r}" for key, value in self._inputs.items())
        raise AssertionError(f"With {given}, the program never sets {name}")


def run_with(**inputs):
    """
    Runs the program again with each named input set to another value, in
    place of what its first top-level assignment to that name gives it, and
    returns the names it ends with, as a dict, with what it printed as
    .output. A question that sets an input, such as year = 1900, checks its
    rule on other inputs this way, so a wrong rule that happens to give the
    right answer for the one input the question sets still fails:

        ran = run_with(year=2024)
        expect_equal(ran["is_leap"], True)
        expect_equal(ran.output, "2024 is a leap year: True\n")

    Each run gets its own copy of each value, so a program that changes a
    list it is given changes only that run's.
    """
    import contextlib as _contextlib
    import copy as _copy
    import io as _io

    tree = _ast.parse(_source, _file)
    hidden = "__bedrock_inputs__"
    unset = set(inputs)
    for node in tree.body:
        if isinstance(node, _ast.Assign) and len(node.targets) == 1:
            target = node.targets[0]
        elif isinstance(node, _ast.AnnAssign) and node.value is not None:
            target = node.target
        else:
            continue
        if isinstance(target, _ast.Name) and target.id in unset:
            unset.discard(target.id)
            given = _ast.Subscript(
                value=_ast.Name(id=hidden, ctx=_ast.Load()),
                slice=_ast.Constant(value=target.id),
                ctx=_ast.Load(),
            )
            node.value = _ast.copy_location(given, node.value)
    if unset:
        names = ", ".join(sorted(unset))
        raise AssertionError(
            f"The program has no line that sets {names} at the top, so it cannot be tried with other values"
        )
    _ast.fix_missing_locations(tree)
    namespace = {"__name__": "__main__", "__builtins__": __builtins__, hidden: _copy.deepcopy(inputs)}
    printed = _io.StringIO()
    with _contextlib.redirect_stdout(printed):
        exec(compile(tree, _file, "exec"), namespace)
    namespace.pop(hidden, None)
    namespace.pop("__builtins__", None)
    return _Ran(namespace, printed.getvalue(), inputs)


# pytest draws its rules this wide, to suit the console beside a lesson.
_PYTEST_COLUMNS = "60"


def run_pytest(swap=None, show=True):
    """
    Runs pytest on the program, saved under its own file name in the run's
    folder, as pytest -q would run it there, and returns each test's
    outcome by name: "passed", "failed", "error" or "skipped". A
    parametrized test gives a name for each case, such as test_area[2-3-6].
    swap maps names in the program to stand-ins, put in place before each
    test, to see whether the tests catch a bug; show=False keeps pytest's
    report off the console.
    """
    import contextlib as _contextlib
    import io as _io

    import pytest as _pytest

    with open(_file, "w") as handle:
        handle.write(_source)
    # The run's folder is the root, so no settings from outside it apply.
    with open("pytest.ini", "w") as handle:
        handle.write("[pytest]\n")
    stand_ins = dict(swap or {})
    outcomes = {}

    class _Bedrock:
        @_pytest.hookimpl(tryfirst=True)
        def pytest_runtest_setup(self, item):
            for name, value in stand_ins.items():
                setattr(item.module, name, value)

        def pytest_runtest_logreport(self, report):
            name = report.nodeid.split("::")[-1]
            if report.when == "call":
                outcomes[name] = report.outcome
            elif report.failed:
                outcomes[name] = "error"
            elif report.skipped:
                outcomes[name] = "skipped"

    path = list(_sys.path)
    columns = _os.environ.get("COLUMNS")
    _os.environ["COLUMNS"] = _PYTEST_COLUMNS
    # A fresh import of the file each time, never one kept from an earlier run.
    _sys.modules.pop(_file[:-3], None)
    # The report is printed whole once pytest is done: the console takes
    # each piece written as a line, and pytest writes a dot at a time.
    report = _io.StringIO()
    # No cache folder, and no hunt for exceptions raised where nothing can
    # catch them: that plugin runs the garbage collector five times after
    # every run, most of the time a run takes, and a test here never needs it.
    try:
        with _contextlib.redirect_stdout(report):
            _pytest.main([_file, "-q", "-p", "no:cacheprovider", "-p", "no:unraisableexception"], plugins=[_Bedrock()])
        if show:
            print(f"$ pytest -q {_file}")
            print(report.getvalue(), end="")
    finally:
        _sys.path[:] = path
        _sys.modules.pop(_file[:-3], None)
        if columns is None:
            _os.environ.pop("COLUMNS", None)
        else:
            _os.environ["COLUMNS"] = columns
    return outcomes


${SQL_SOURCE}

def _remember(name, source):
    # Keep the source where traceback can find it, so each frame shows its line of code, as Python does for a file.
    _linecache.cache[name] = (len(source), None, source.splitlines(True), name)


def _user_frames(tb):
    return [f for f in _traceback.extract_tb(tb) if f.filename in (_file, "tests.py")]


def _format_error(error):
    if isinstance(error, SQLError):
        return {
            "type": error.kind,
            "message": str(error),
            "line": error.line,
            "traceback": f"Error on line {error.line}: {error}\n",
        }
    frames = _user_frames(error.__traceback__)
    line = None
    for frame in reversed(frames):
        if frame.filename == _file:
            line = frame.lineno
            break
    if line is None and isinstance(error, SyntaxError) and error.filename == _file:
        line = error.lineno
    lines = ["Traceback (most recent call last):\n"]
    lines += _traceback.format_list(frames)
    lines += _traceback.format_exception_only(type(error), error)
    return {
        "type": type(error).__name__,
        "message": str(error),
        "line": line,
        "traceback": "".join(lines),
    }


def _test_names(test_code):
    tree = _ast.parse(test_code, "tests.py")
    return [
        node.name
        for node in tree.body
        if isinstance(node, (_ast.FunctionDef, _ast.AsyncFunctionDef)) and node.name.startswith("test_")
    ]


def _run_tests(namespace, test_code):
    helpers = {
        "expect_equal": expect_equal,
        "expect_close": expect_close,
        "expect_raises": expect_raises,
        "ExpectationFailed": ExpectationFailed,
        "output": output,
        "run_with": run_with,
        "run_pytest": run_pytest,
        **(_sql_helpers() if _file.endswith(".sql") else {}),
    }
    test_namespace = {**namespace, **helpers, "__name__": "tests"}
    _remember("tests.py", test_code)
    exec(compile(test_code, "tests.py", "exec"), test_namespace)
    results = []
    for name in _test_names(test_code):
        started = _real_perf_counter()
        entry = {"name": name, "status": "passed", "message": None, "expected": None, "actual": None}
        try:
            test_namespace[name]()
        except KeyboardInterrupt:
            raise
        except ExpectationFailed as failure:
            entry.update(status="failed", message=str(failure), expected=failure.expected, actual=failure.actual)
        except AssertionError as failure:
            entry.update(status="failed", message=str(failure) or "Assertion failed")
        except BaseException as error:
            entry.update(status="error", message=f"{type(error).__name__}: {error}")
            entry["error"] = _format_error(error)
        entry["ms"] = round((_real_perf_counter() - started) * 1000, 2)
        results.append(entry)
    return results


_MAX_PLOTS = 8


def _collect_plots():
    pyplot = _sys.modules.get("matplotlib.pyplot")
    if pyplot is None:
        return []
    images = []
    try:
        import base64 as _base64
        import io as _io

        for number in pyplot.get_fignums()[:_MAX_PLOTS]:
            buffer = _io.BytesIO()
            pyplot.figure(number).savefig(buffer, format="png", dpi=110, bbox_inches="tight")
            images.append(_base64.b64encode(buffer.getvalue()).decode("ascii"))
    except Exception:
        pass
    finally:
        try:
            pyplot.close("all")
        except Exception:
            pass
    return images


def bedrock_run(code, test_code, file_name="main.py"):
    global _file, _source
    _file = file_name
    _source = code
    # Each run starts in an empty folder of its own, so the files a program
    # writes and reads are its own, never left over from another run.
    home = _os.getcwd()
    folder = _tempfile.mkdtemp(prefix="run-")
    _os.chdir(folder)
    if _sys.platform == "emscripten" and _imports_anyio(code + (test_code or "")):
        try:
            _use_browser_portal()
        except ImportError:
            pass
    try:
        report = _run(code, test_code)
        report["plots"] = _collect_plots()
    finally:
        _os.chdir(home)
        _shutil.rmtree(folder, ignore_errors=True)
    return _json.dumps(report)


def _run(code, test_code):
    global _printed
    report = {"status": "ok", "error": None, "tests": None}
    namespace = {"__name__": "__main__", "__builtins__": __builtins__}
    stdout = _sys.stdout
    tee = _Tee(stdout)
    _sys.stdout = tee
    _remember(_file, code)
    try:
        if _file.endswith(".sql"):
            _sql_run_script(code)
        else:
            exec(compile(code, _file, "exec"), namespace)
    except KeyboardInterrupt:
        report["status"] = "interrupted"
        return report
    except BaseException as error:
        report["status"] = "error"
        report["error"] = _format_error(error)
        return report
    finally:
        _sys.stdout = stdout
        _printed = tee.value()
    if test_code:
        try:
            report["tests"] = _run_tests(namespace, test_code)
        except KeyboardInterrupt:
            report["status"] = "interrupted"
        except BaseException as error:
            report["status"] = "error"
            report["error"] = _format_error(error)
    elif _file.startswith("test_"):
        # A test file runs as pytest runs it, with pytest's report in the console.
        try:
            run_pytest()
        except KeyboardInterrupt:
            report["status"] = "interrupted"
        except BaseException as error:
            report["status"] = "error"
            report["error"] = _format_error(error)
    return report
`;
