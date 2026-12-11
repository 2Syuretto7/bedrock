import { GAP } from "@/content/make";

/**
 * Runs several programs in real Python, one after another in one job, and
 * says how each ended and what it printed: "ok", "forever" (it was still
 * going after a moment's work, as a loop that never ends is), or the name
 * of the error it stopped with. The bank's tests use it to check a gap
 * question, whose program is run with each of its options in the gap, and
 * a bug question, run as it stands and with its bug put right.
 */
export type Ran = [status: string, printed: string];

/**
 * CPU seconds a program may take before it counts as running forever: far
 * more than any question's program needs. The collector of cyclic garbage is
 * off while a program runs, so that a collection of what earlier jobs in the
 * same process left behind is never timed as the program's own work.
 */
const SECONDS = 0.05;

// A timer of its own (CPU time, SIGVTALRM), so the harness's alarm on the whole job runs on undisturbed.
const SOURCE = (programs: Program[]) =>
  [
    "import sys, io, contextlib, signal, os, shutil, tempfile, gc",
    `PROGRAMS = ${JSON.stringify(programs)}`,
    "class Forever(BaseException):",
    "    pass",
    "def on_timer(signum, frame):",
    "    raise Forever()",
    "signal.signal(signal.SIGVTALRM, on_timer)",
    "def run(job):",
    "    code, argv = job if isinstance(job, list) else (job, None)",
    '    sys.argv = argv or ["prog.py"]',
    "    out = io.StringIO()",
    '    status = "ok"',
    // Each run in an empty folder of its own, as the harness gives every run, so files one writes never reach the next.
    "    home, folder = os.getcwd(), tempfile.mkdtemp(prefix='gap-')",
    "    os.chdir(folder)",
    "    gc.disable()",
    `    signal.setitimer(signal.ITIMER_VIRTUAL, ${SECONDS})`,
    "    try:",
    "        with contextlib.redirect_stdout(out):",
    '            exec(compile(code, "prog.py", "exec"), {"__name__": "__main__"})',
    "    except Forever:",
    '        status = "forever"',
    "    except BaseException as error:",
    "        status = type(error).__name__",
    "    finally:",
    "        signal.setitimer(signal.ITIMER_VIRTUAL, 0)",
    "        gc.enable()",
    "        os.chdir(home)",
    "        shutil.rmtree(folder, ignore_errors=True)",
    "    return [status, out.getvalue()]",
    "found = [run(p) for p in PROGRAMS]",
  ].join("\n");

/** A program, or a program and the command line's words after python3 (sys.argv). */
export type Program = string | [code: string, argv: string[]];

/** One Python expression whose value is how each program ran: [status, printed]. */
export function runEach(programs: Program[]): string {
  return `(lambda g: (exec(${JSON.stringify(SOURCE(programs))}, g), g["found"])[1])({})`;
}

/** The program with its gap filled. */
export const filled = (program: string, fill: string) => program.split(GAP).join(fill);

/** The program with line `line` (from 1) made `to`. */
export function withLine(program: string, line: number, to: string): string {
  const lines = program.split("\n");
  lines[line - 1] = to;
  return lines.join("\n");
}
