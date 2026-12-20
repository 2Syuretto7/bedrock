import { spawn, spawnSync } from "node:child_process";
import { availableParallelism } from "node:os";
import type { RunReport } from "@/runners/python/protocol";
import { HARNESS_SOURCE } from "@/runners/python/harness";

/**
 * Runs Python jobs through Bedrock's own harness with the system Python,
 * which behaves like Pyodide for the standard library. One process runs a
 * whole batch, each job under a time limit and in an empty folder of its
 * own, as the harness gives every run.
 */

export type PythonJob = {
  code: string;
  tests?: string | null;
  file?: string;
  /** A Python expression to evaluate after the code has run, in its namespace. */
  value?: string;
  /** The command line's words after python3, file name first: sys.argv while the code runs. */
  argv?: string[];
  /**
   * A question's starter code: run its tests on the code's answer written
   * down instead (`writtenDown` below), not on the code itself.
   */
  writeDown?: string;
};

export type PythonResult = {
  report: Omit<RunReport, "ms">;
  /** Everything the code printed. */
  printed: string;
  /** repr-free value of `value`, as JSON, or an error message. */
  value?: { ok: true; json: unknown } | { ok: false; error: string };
  /** With writeDown: the program the tests ran, or null when the starter code sets no input to write it down for. */
  written?: string | null;
};

const DRIVER = String.raw`
import ast, contextlib, io, json, os, shutil, signal, sys, tempfile, types
data = json.load(sys.stdin)
harness = {}
exec(data["harness"], harness)


def first_assignments(tree):
    found = {}
    for node in tree.body:
        if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name):
            found.setdefault(node.targets[0].id, node)
        elif isinstance(node, ast.AnnAssign) and node.value is not None and isinstance(node.target, ast.Name):
            found.setdefault(node.target.id, node)
    return found


def literal(node):
    try:
        return True, ast.literal_eval(node)
    except Exception:
        return False, None


def written_down(code, starter, file):
    """
    The model program's answer written down, with nothing worked out: the
    inputs the starter code sets (a name it gives a value written out, not
    empty, such as year = 1900, that the model program keeps as it is and
    reads, as scripts/derive-reading.py finds a program's inputs), then
    every other name the model program ends with, set to its value written
    out, then one print of all it printed. None when there is no input. A
    question's tests must fail it, or a wrong rule that gives the right
    answer for the one input the question sets would pass.
    """
    try:
        given = first_assignments(ast.parse(starter))
    except SyntaxError:
        given = {}
    tree = ast.parse(code)
    kept = first_assignments(tree)
    namespace = {"__name__": "__main__"}
    printed = io.StringIO()
    home, folder = os.getcwd(), tempfile.mkdtemp(prefix="run-")
    os.chdir(folder)
    try:
        with contextlib.redirect_stdout(printed):
            exec(compile(code, file, "exec"), namespace)
    finally:
        os.chdir(home)
        shutil.rmtree(folder, ignore_errors=True)
    reads = {n.id for n in ast.walk(tree) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Load)}
    inputs = []
    for name, node in given.items():
        ok, value = literal(node.value)
        if not ok or name not in kept or name not in reads:
            continue
        # An empty list, text or the like is where the program keeps its work, not an input.
        if isinstance(value, (str, list, tuple, dict, set)) and not value:
            continue
        same, model = literal(kept[name].value)
        if same and model == value and namespace.get(name) == value:
            inputs.append(name)
    if not inputs:
        return None
    lines = [ast.unparse(n) for n in tree.body if isinstance(n, (ast.Import, ast.ImportFrom))]
    lines += [ast.unparse(kept[name]) for name in inputs]
    scope = {}
    exec("\n".join(lines), scope)
    for name, value in namespace.items():
        if name.startswith("__") or name in inputs or callable(value) or isinstance(value, types.ModuleType):
            continue
        try:
            text = repr(value)
            back = eval(text, dict(scope))
        except Exception:
            continue
        if type(back) is type(value) and back == value:
            lines.append(f"{name} = {text}")
    if printed.getvalue():
        lines.append(f"print({printed.getvalue()!r}, end='')")
    return "\n".join(lines) + "\n"


class Timeout(BaseException):
    pass

def on_alarm(signum, frame):
    raise Timeout()

signal.signal(signal.SIGALRM, on_alarm)
results = []
for job in data["jobs"]:
    result = {}
    signal.alarm(5)
    try:
        sys.argv = job.get("argv") or [job.get("file") or "main.py"]
        buffer = io.StringIO()
        code = job["code"]
        if job.get("writeDown") is not None:
            with contextlib.redirect_stdout(io.StringIO()):
                code = written_down(code, job["writeDown"], job.get("file") or "main.py")
            result["written"] = code
        if code is None:
            results.append({"report": None, "printed": "", "written": None})
            continue
        with contextlib.redirect_stdout(buffer):
            report = json.loads(harness["bedrock_run"](code, job.get("tests"), job.get("file") or "main.py"))
        result["report"] = report
        result["printed"] = buffer.getvalue()
        if job.get("value"):
            namespace = {"__name__": "__main__"}
            home, folder = os.getcwd(), tempfile.mkdtemp(prefix="run-")
            os.chdir(folder)
            try:
                with contextlib.redirect_stdout(io.StringIO()):
                    exec(compile(job["code"], "main.py", "exec"), namespace)
                result["value"] = {"ok": True, "json": eval(job["value"], namespace)}
            except Exception as error:
                result["value"] = {"ok": False, "error": type(error).__name__ + ": " + str(error)}
            finally:
                os.chdir(home)
                shutil.rmtree(folder, ignore_errors=True)
    except Timeout:
        result = {"report": {"status": "timeout", "error": None, "tests": None, "plots": []}, "printed": ""}
    finally:
        signal.alarm(0)
    results.append(result)
sys.__stdout__.write(json.dumps(results))
`;

export const hasPython = spawnSync("python3", ["--version"]).status === 0;

/** The longest one batch may take, in milliseconds. */
const BATCH_LIMIT = 120_000;

export function runPython(jobs: PythonJob[]): PythonResult[] {
  const result = spawnSync("python3", ["-I", "-c", DRIVER], {
    input: JSON.stringify({ harness: HARNESS_SOURCE, jobs }),
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    timeout: BATCH_LIMIT,
  });
  if (result.status !== 0) throw new Error(result.stderr || (result.error ? String(result.error) : "python3 failed"));
  return JSON.parse(result.stdout) as PythonResult[];
}

/** One batch in a process of its own, without waiting for it. */
function runPythonLater(jobs: PythonJob[]): Promise<PythonResult[]> {
  return new Promise((resolve, reject) => {
    const child = spawn("python3", ["-I", "-c", DRIVER]);
    let out = "";
    let err = "";
    let late = false;
    child.stdout.setEncoding("utf8").on("data", (chunk: string) => (out += chunk));
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => (err += chunk));
    const timer = setTimeout(() => {
      late = true;
      child.kill("SIGKILL");
    }, BATCH_LIMIT);
    child.on("error", reject);
    child.on("close", (code, signal) => {
      clearTimeout(timer);
      if (code === 0) resolve(JSON.parse(out) as PythonResult[]);
      // Stopped for time, say so: what the programs wrote to standard error would only mislead.
      else if (late) reject(new Error(`python3 ran ${jobs.length} jobs past ${BATCH_LIMIT / 1000} s and was stopped`));
      else reject(new Error(err || `python3 stopped (${signal ?? code})`));
    });
    child.stdin.end(JSON.stringify({ harness: HARNESS_SOURCE, jobs }));
  });
}

/**
 * The most jobs one process is given. The bank's checks grow with every
 * lesson, and in a few processes alone each outran BATCH_LIMIT on CI (65,677
 * jobs in December 2026, about 22,000 a process). Parts of 8,000 took about
 * half a minute there at first, but beside the other test files and the
 * bank's terminal sessions one of 7,799 outran the limit too (about 70,000
 * jobs, a week later): in parts of this size each has room to spare, however
 * big the bank grows.
 */
const JOBS_PER_PROCESS = 4_000;

/**
 * A big batch, dealt out in turn to parts of at most JOBS_PER_PROCESS jobs,
 * so that jobs written together, such as a lesson's pytest questions, are
 * shared out between them, and run a few processes side by side. The results
 * come back in the jobs' order.
 */
export async function runPythonInParallel(jobs: PythonJob[]): Promise<PythonResult[]> {
  // Three at a time at most, so the other test files still have a core to run on.
  const width = Math.max(1, Math.min(3, availableParallelism() - 1, jobs.length));
  const parts = Math.max(width, Math.ceil(jobs.length / JOBS_PER_PROCESS));
  const dealt = Array.from({ length: parts }, (_, part) => jobs.filter((_, index) => index % parts === part));
  const done: PythonResult[][] = Array.from({ length: parts }, () => []);
  let next = 0;
  await Promise.all(
    Array.from({ length: width }, async () => {
      while (next < parts) {
        const part = next++;
        done[part] = await runPythonLater(dealt[part]);
      }
    }),
  );
  return jobs.map((_, index) => done[index % parts][Math.floor(index / parts)]);
}
