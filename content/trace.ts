/**
 * Checks for the questions of Python 7, Tracing and debugging, that ask what
 * a program holds when it reaches a line, as a debugger would show it. Each
 * builds a Python expression that runs the question's code under
 * sys.settrace and stops where the question says, so the bank's tests
 * (tests/unit/bank.test.ts) compare the key with what real Python holds
 * there. A line is "reached" when Python is about to run it: the moment a
 * debugger stops at a breakpoint on that line.
 */

/** Python source that runs CODE under a tracer calling ON_LINE(frame) at each line it reaches. */
function traced(code: string, onLine: string[]): string {
  return [
    "import sys, copy, io, contextlib",
    `CODE = ${JSON.stringify(code)}`,
    "hits = 0",
    "found = None",
    "def tracer(frame, event, arg):",
    "    global hits, found",
    '    if frame.f_code.co_filename != "prog.py":',
    "        return None",
    '    if event == "line":',
    ...onLine.map((line) => `        ${line}`),
    "    return tracer",
    "with contextlib.redirect_stdout(io.StringIO()):",
    "    sys.settrace(tracer)",
    "    try:",
    '        exec(compile(CODE, "prog.py", "exec"), {"__name__": "__main__"})',
    "    except Exception:",
    "        pass",
    "    finally:",
    "        sys.settrace(None)",
  ].join("\n");
}

/** Wraps a program that sets `found` into one Python expression whose value is `found`. */
const expression = (source: string) => `(lambda g: (exec(${JSON.stringify(source)}, g), g["found"])[1])({})`;

/**
 * The value `name` holds the `nth` time Python reaches line `line` of
 * `code`, before running it: a local name of the call running then, or
 * else a name of the program.
 */
export function stateAt(code: string, line: number, nth: number, name: string): string {
  return expression(
    traced(code, [
      `if frame.f_lineno == ${line}:`,
      "    hits += 1",
      `    if hits == ${nth}:`,
      `        found = copy.deepcopy(frame.f_locals.get(${JSON.stringify(name)}, frame.f_globals.get(${JSON.stringify(name)})))`,
    ]),
  );
}

/** How many times Python reaches line `line` of `code`. */
export function timesReached(code: string, line: number): string {
  return expression(traced(code, [`if frame.f_lineno == ${line}:`, "    hits += 1", "    found = hits"]));
}
