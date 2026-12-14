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
};

export type PythonResult = {
  report: Omit<RunReport, "ms">;
  /** Everything the code printed. */
  printed: string;
  /** repr-free value of `value`, as JSON, or an error message. */
  value?: { ok: true; json: unknown } | { ok: false; error: string };
};

const DRIVER = String.raw`
import contextlib, io, json, os, shutil, signal, sys, tempfile
data = json.load(sys.stdin)
harness = {}
exec(data["harness"], harness)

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
        with contextlib.redirect_stdout(buffer):
            report = json.loads(harness["bedrock_run"](job["code"], job.get("tests"), job.get("file") or "main.py"))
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
