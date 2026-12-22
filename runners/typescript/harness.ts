/**
 * Runs a compiled TypeScript program, then its question's tests, and
 * reports as the Python harness does (../python/harness.ts), in the same
 * shape. The same code runs in the browser, in a worker made afresh for
 * each run (./run-worker.ts), and in Node.js for the content tests, so a
 * question is checked by exactly what marks it.
 *
 * Its clock skips idle waits, as asyncio's does in the Python harness:
 * while everything the program waits for is a timer, nothing else can
 * happen, so the clock moves straight on to the next one, and Date.now,
 * performance.now and AbortSignal.timeout move with it. A program prints
 * and measures what it would in Node.js, without the wait, and one that
 * waits for something that can never happen says so.
 */
import type { PythonError as RunError, RunReport, TestResult } from "../python/protocol";
import { errorText, format, inspect } from "./inspect";

export type Program = {
  js: string;
  /** For each line of `js`, the line of the source it came from. */
  lines: number[];
  file: string;
  /** How many of the source's lines are the learner's; the tests' come after. */
  own: number;
  hasTests: boolean;
  testErrors: Record<string, string>;
};

export type Write = (stream: "stdout" | "stderr", text: string) => void;

class ExpectationFailed extends Error {
  constructor(
    message: string,
    readonly expected: string | null,
    readonly actual: string | null,
  ) {
    super(message);
    this.name = "ExpectationFailed";
  }
}

const STUCK = "every promise is waiting and nothing is left that could settle one, so this would wait forever";

/* The clock */

type Timer = { id: number; at: number; order: number; run: () => void; every: number | null };

/** How long, in real milliseconds, a body or a digest being read may keep the clock from moving on. */
const PATIENCE_MS = 40;

function makeClock() {
  const g = globalThis as unknown as Record<string, unknown> & typeof globalThis;
  const real = {
    setTimeout: g.setTimeout,
    clearTimeout: g.clearTimeout,
    setInterval: g.setInterval,
    clearInterval: g.clearInterval,
    Date: g.Date,
    now: performance.now,
    timeout: AbortSignal.timeout,
    fetch: g.fetch,
  };
  const realNow = () => real.now.call(performance);
  let skipped = 0;
  let timers: Timer[] = [];
  let next = 1;
  let requests = 0;
  let reading = 0;
  let readingSince = 0;
  const now = () => realNow() + skipped;

  const add = (body: unknown, delay: unknown, args: unknown[], repeats: boolean) => {
    if (typeof body !== "function") throw new TypeError("The callback must be a function");
    const wait = Math.max(1, Number(delay) || 0);
    const id = next++;
    timers.push({
      id,
      at: now() + wait,
      order: id,
      run: () => (body as (...a: unknown[]) => void)(...args),
      every: repeats ? wait : null,
    });
    return id;
  };
  const remove = (id: unknown) => {
    timers = timers.filter((t) => t.id !== Number(id));
  };

  class RunDate extends real.Date {
    constructor(...args: unknown[]) {
      if (args.length === 0) super(real.Date.now() + skipped);
      else super(...(args as [number]));
    }
    static now() {
      return real.Date.now() + Math.round(skipped);
    }
  }
  Object.defineProperty(RunDate, "name", { value: "Date" });

  /** Counts a body or a digest being read, which settles in its own time, off this thread. */
  const counted = <F extends (...args: never[]) => Promise<unknown>>(body: F): F =>
    function (this: unknown, ...args: never[]) {
      if (reading++ === 0) readingSince = realNow();
      return body.apply(this, args).finally(() => {
        reading--;
        readingSince = realNow();
      });
    } as F;
  const patched: [object, string, unknown][] = [];
  const patch = (home: object | undefined, names: string[]) => {
    for (const name of names) {
      const slot = (home as Record<string, unknown> | undefined)?.[name];
      if (typeof slot !== "function") continue;
      patched.push([home!, name, slot]);
      (home as Record<string, unknown>)[name] = counted(slot as (...args: never[]) => Promise<unknown>);
    }
  };

  return {
    install() {
      Object.assign(g, {
        setTimeout: (body: unknown, delay?: unknown, ...args: unknown[]) => add(body, delay, args, false),
        setInterval: (body: unknown, delay?: unknown, ...args: unknown[]) => add(body, delay, args, true),
        clearTimeout: remove,
        clearInterval: remove,
        Date: RunDate,
        fetch: (...args: Parameters<typeof fetch>) => {
          requests++;
          return real.fetch(...args).finally(() => requests--);
        },
      });
      performance.now = now;
      AbortSignal.timeout = (ms: number) => {
        const controller = new AbortController();
        add(
          () => controller.abort(new DOMException("The operation was aborted due to timeout", "TimeoutError")),
          ms,
          [],
          false,
        );
        return controller.signal;
      };
      for (const type of [globalThis.Response, globalThis.Request, globalThis.Blob])
        patch(type?.prototype, ["text", "json", "arrayBuffer", "bytes", "blob"]);
      patch(globalThis.crypto?.subtle && Object.getPrototypeOf(crypto.subtle), [
        "digest",
        "sign",
        "verify",
        "importKey",
        "encrypt",
        "decrypt",
        "deriveBits",
      ]);
    },
    restore() {
      const { now: realPerformanceNow, timeout, ...rest } = real;
      Object.assign(g, rest);
      performance.now = realPerformanceNow;
      AbortSignal.timeout = timeout;
      for (const [home, name, slot] of patched) (home as Record<string, unknown>)[name] = slot;
    },
    now,
    /** The real clock, which skips nothing. */
    real: realNow,
    /** Something off this thread may still settle: a request on the network, or for a moment a body being read. */
    busy: () => requests > 0 || (reading > 0 && realNow() - readingSince < PATIENCE_MS),
    waiting: () => timers.length > 0,
    clear: () => {
      timers = [];
    },
    /** Moves on to the next timer and runs it; false when there is none. */
    fire(): boolean {
      if (timers.length === 0) return false;
      const timer = timers.reduce((a, b) => (b.at < a.at || (b.at === a.at && b.order < a.order) ? b : a));
      skipped += Math.max(0, timer.at - now());
      if (timer.every === null) remove(timer.id);
      else {
        timer.at += timer.every;
        timer.order = next++;
      }
      timer.run();
      return true;
    },
    rest: (ms: number) => new Promise<void>((resolve) => real.setTimeout.call(globalThis, resolve, ms)),
  };
}

type Clock = ReturnType<typeof makeClock>;

/** One turn of the real event loop, by which every promise that can settle has. */
function turn(): Promise<void> {
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    channel.port1.onmessage = () => {
      channel.port1.close();
      resolve();
    };
    channel.port2.postMessage(0);
  });
}

/** Turns with nothing to do before the clock moves on, and before a wait is called endless. */
const QUIET = 2;
const ENDLESS = 25;

type Failure = { error: unknown } | null;

/** Runs the event loop until `work` settles, or, with none, until nothing is left to happen. */
async function drive(clock: Clock, failures: unknown[], work: Promise<unknown> | null): Promise<Failure> {
  let end: Failure | undefined;
  work?.then(
    () => (end = null),
    (error: unknown) => (end = { error }),
  );
  let quiet = 0;
  for (;;) {
    await turn();
    if (failures.length > 0) return { error: failures.shift() };
    if (end !== undefined) return end;
    if (clock.busy()) {
      quiet = 0;
      await clock.rest(1);
      continue;
    }
    quiet++;
    if (quiet < QUIET) continue;
    if (clock.waiting()) {
      quiet = 0;
      try {
        clock.fire();
      } catch (error) {
        return { error };
      }
      continue;
    }
    if (work === null) return null;
    if (quiet >= ENDLESS) return { error: new Error(STUCK) };
  }
}

/* What tests check with */

const isObject = (value: unknown): value is object => typeof value === "object" && value !== null;

/** The same value all the way down: the same types, keys and items, as Node's assert.deepStrictEqual has it. */
export function same(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (!isObject(a) || !isObject(b)) return false;
  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (a instanceof Error && b instanceof Error && (a.name !== b.name || a.message !== b.message)) return false;
  if (a instanceof RegExp && b instanceof RegExp && String(a) !== String(b)) return false;
  if (a instanceof Map && b instanceof Map) {
    if (a.size !== b.size) return false;
    for (const [key, value] of a) if (!b.has(key) || !same(value, b.get(key))) return false;
    return true;
  }
  if (a instanceof Set && b instanceof Set) {
    if (a.size !== b.size) return false;
    return [...a].every((x) => b.has(x) || [...b].some((y) => same(x, y)));
  }
  if (Array.isArray(a) && Array.isArray(b) && a.length !== b.length) return false;
  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length &&
    keys.every(
      (key) => Object.hasOwn(b, key) && same((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]),
    )
  );
}

type ErrorType = abstract new (...args: never[]) => Error;

function checkError(error: unknown, type: ErrorType | undefined, verb: string): Error {
  if (type && !(error instanceof type))
    throw new ExpectationFailed(
      `It ${verb} the wrong error`,
      type.name,
      error instanceof Error ? errorText(error) : inspect(error),
    );
  return error as Error;
}

const helpers = (tests: { name: string; body: () => unknown }[], printed: () => string) => ({
  test: (name: string, body: () => unknown) => void tests.push({ name, body }),
  expectEqual(actual: unknown, expected: unknown, message?: string) {
    if (!same(actual, expected))
      throw new ExpectationFailed(message ?? "Values are not equal", inspect(expected), inspect(actual));
  },
  expectClose(actual: number, expected: number, tolerance = 1e-9) {
    if (!(Math.abs(actual - expected) <= tolerance))
      throw new ExpectationFailed(`Not within ${tolerance}`, inspect(expected), inspect(actual));
  },
  expectThrows(body: () => unknown, type?: ErrorType) {
    let returned: unknown;
    try {
      returned = body();
    } catch (error) {
      return checkError(error, type, "threw");
    }
    throw new ExpectationFailed("It should have thrown", type?.name ?? "an error", `returned ${inspect(returned)}`);
  },
  async expectRejects(work: Promise<unknown> | (() => Promise<unknown>), type?: ErrorType) {
    let value: unknown;
    try {
      value = await (typeof work === "function" ? work() : work);
    } catch (error) {
      return checkError(error, type, "rejected with");
    }
    throw new ExpectationFailed(
      "It should have rejected",
      type?.name ?? "an error",
      `fulfilled with ${inspect(value)}`,
    );
  },
  expectType() {},
  output: printed,
});

/* Errors, at the learner's own lines */

/** Lines `new Function` puts above the body it is given. */
const HEADER = 2;

function describeError(program: Program, error: unknown): RunError {
  if (!(error instanceof Error)) {
    const text = inspect(error);
    return { type: "Uncaught", message: text, line: null, traceback: `Uncaught ${text}` };
  }
  const name = error.name || "Error";
  const head = error.message ? `${name}: ${error.message}` : name;
  const escaped = program.file.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const frames = [
    ...(error.stack ?? "").matchAll(new RegExp(`(?:at (?:async )?([\\w$.<> ]+?) \\()?${escaped}:(\\d+):(\\d+)`, "g")),
  ]
    .map((m) => ({ within: m[1] as string | undefined, line: program.lines[Number(m[2]) - HEADER - 1] ?? 0 }))
    .filter((f) => f.line > 0);
  const line = frames.find((f) => f.line <= program.own)?.line ?? null;
  const where = frames.map((f) => {
    const place = f.line <= program.own ? `${program.file}:${f.line}` : `tests:${f.line - program.own}`;
    return f.within && f.within !== "eval" ? `    at ${f.within} (${place})` : `    at ${place}`;
  });
  return { type: name, message: error.message, line, traceback: [head, ...where].join("\n") };
}

/* A run */

const AsyncFunction = (async () => {}).constructor as new (
  ...args: string[]
) => (...args: unknown[]) => Promise<unknown>;

/** Runs the program to its end, then each of its tests in turn. `print` turns a console call into text. */
export async function runProgram(program: Program, write: Write, print = format): Promise<Omit<RunReport, "ms">> {
  const g = globalThis as unknown as { console: Console };
  const realConsole = g.console;
  const clock = makeClock();
  const failures: unknown[] = [];
  let printed = "";
  let running = true;
  const log =
    (stream: "stdout" | "stderr") =>
    (...args: unknown[]) => {
      const text = print(args);
      // What the tests print is theirs, not the program's.
      if (running) printed += stream === "stdout" ? `${text}\n` : "";
      write(stream, text);
    };
  const out = log("stdout");
  const err = log("stderr");
  const report = (rest: Partial<RunReport>): Omit<RunReport, "ms"> => ({
    status: "ok",
    error: null,
    tests: null,
    plots: [],
    ...rest,
  });
  const onRejection = (event: Event & { reason?: unknown }) => {
    event.preventDefault();
    failures.push(event.reason);
  };
  const onNodeRejection = (reason: unknown) => void failures.push(reason);
  const node = (
    globalThis as { process?: { on?: (e: string, f: unknown) => void; off?: (e: string, f: unknown) => void } }
  ).process;
  if (node?.on) node.on("unhandledRejection", onNodeRejection);
  else globalThis.addEventListener?.("unhandledrejection", onRejection);

  clock.install();
  g.console = Object.assign(Object.create(realConsole) as Console, {
    log: out,
    info: out,
    debug: out,
    error: err,
    warn: err,
  });
  const tests: { name: string; body: () => unknown }[] = [];
  try {
    const own = helpers(tests, () => printed);
    const run = new AsyncFunction("exports", ...Object.keys(own), `${program.js}\n//# sourceURL=${program.file}`);
    const failure =
      (await drive(clock, failures, run({}, ...Object.values(own)))) ?? (await drive(clock, failures, null));
    running = false;
    if (failure) return report({ status: "error", error: describeError(program, failure.error) });
    if (!program.hasTests) return report({});

    const results: TestResult[] = [];
    for (const { name, body } of tests) {
      const started = clock.real();
      const entry: TestResult = { name, status: "passed", message: null, expected: null, actual: null, ms: 0 };
      if (Object.hasOwn(program.testErrors, name)) {
        entry.status = "failed";
        entry.message = program.testErrors[name];
      } else {
        const failed = await drive(
          clock,
          failures,
          (async () => {
            await body();
          })(),
        );
        clock.clear();
        const error = failed?.error;
        if (error instanceof ExpectationFailed)
          Object.assign(entry, {
            status: "failed",
            message: error.message,
            expected: error.expected,
            actual: error.actual,
          });
        else if (failed) {
          const described = describeError(program, error);
          entry.status = "error";
          entry.message = described.message ? `${described.type}: ${described.message}` : described.type;
          entry.error = described;
        }
      }
      entry.ms = Math.round((clock.real() - started) * 100) / 100;
      results.push(entry);
    }
    return report({ tests: results });
  } catch (error) {
    return report({ status: "error", error: describeError(program, error) });
  } finally {
    clock.restore();
    g.console = realConsole;
    if (node?.off) node.off("unhandledRejection", onNodeRejection);
    else globalThis.removeEventListener?.("unhandledrejection", onRejection);
  }
}
