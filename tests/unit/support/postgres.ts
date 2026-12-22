import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { chmodSync, existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import postgres from "postgres";
import type { SqlRows } from "./sql";

/**
 * A real Postgres server of the tests' own, for what takes two connections
 * at once: locks, isolation levels and deadlocks. PGlite, which checks the
 * lessons' other SQL (./sql.ts), has only one. It uses the Postgres that is
 * installed, as GitHub's Ubuntu image has it, keeps its files in a folder of
 * its own, and listens on a socket there and nowhere else.
 */

const ROOT = "/usr/lib/postgresql";
const installed = existsSync(ROOT)
  ? readdirSync(ROOT)
      .filter((version) => existsSync(join(ROOT, version, "bin", "initdb")))
      .sort((a, b) => Number(b) - Number(a))
  : [];
const BIN = installed.length ? join(ROOT, installed[0], "bin") : null;
export const hasPostgres = BIN !== null;

/** Postgres refuses to run as root, as a sandbox may be: its own user runs it there. */
const own = (): { uid: number; gid: number } | Record<string, never> => {
  if (process.getuid?.() !== 0) return {};
  const id = (flag: string) => Number(spawnSync("id", [flag, "postgres"], { encoding: "utf8" }).stdout.trim());
  return { uid: id("-u"), gid: id("-g") };
};

/** One statement of a transcript, and what became of it. */
export type Step = {
  session: "A" | "B";
  /** Its line in the transcript, from 1. */
  line: number;
  sql: string;
  /** Whether it had to wait for a lock the other session held. */
  waits: boolean;
  /** What it gave, once done; null when Postgres refused it. */
  gave: (SqlRows & { command: string; count: number }) | null;
  /** Postgres's own name for the error that refused it, and its message. */
  error: { name: string; message: string } | null;
  /** Null while it still waits when the transcript ends. */
  done: boolean;
};

/** Postgres's names for the errors the lessons meet, as its manual lists them by SQLSTATE. */
const ERRORS: Record<string, string> = {
  "40P01": "deadlock detected",
  "40001": "serialization failure",
  "23505": "unique violation",
  "23514": "check violation",
  "23503": "foreign key violation",
  "25P02": "in failed sql transaction",
};

/** A transcript's set-up, and its statements with their sessions and lines. */
export function readTranscript(code: string): { setup: string; steps: Pick<Step, "session" | "line" | "sql">[] } {
  const setup: string[] = [];
  const steps: Pick<Step, "session" | "line" | "sql">[] = [];
  code.split("\n").forEach((text, index) => {
    const said = /^([AB]):\s*(.*?);?\s*(?:--.*)?$/.exec(text);
    if (said) steps.push({ session: said[1] as "A" | "B", line: index + 1, sql: said[2] });
    else if (steps.length === 0) setup.push(text);
    else if (text.trim() !== "" && !text.trim().startsWith("--"))
      throw new Error(`Line ${index + 1} names no session: ${text}`);
  });
  return { setup: setup.join("\n"), steps };
}

export type Server = {
  version: string;
  /** Runs a transcript statement by statement, each sent once the one before it is done or waits for a lock. */
  play: (code: string) => Promise<Step[]>;
  stop: () => Promise<void>;
};

export async function startPostgres(): Promise<Server> {
  if (!BIN) throw new Error("Postgres is not installed");
  const folder = mkdtempSync(join(tmpdir(), "bedrock-pg-"));
  chmodSync(folder, 0o777);
  const data = join(folder, "data");
  const user = own();
  const made = spawnSync(join(BIN, "initdb"), ["-D", data, "-U", "bedrock", "-A", "trust", "-N", "-E", "UTF8"], {
    ...user,
    cwd: folder,
    encoding: "utf8",
  });
  if (made.status !== 0) throw new Error(`initdb failed: ${made.stderr}`);
  const settings = { listen_addresses: "", unix_socket_directories: folder, fsync: "off", deadlock_timeout: "300ms" };
  const server: ChildProcess = spawn(
    join(BIN, "postgres"),
    ["-D", data, ...Object.entries(settings).flatMap(([name, value]) => ["-c", `${name}=${value}`])],
    { ...user, cwd: folder, stdio: "ignore" },
  );
  const connect = () =>
    postgres({
      host: folder,
      port: 5432,
      user: "bedrock",
      database: "postgres",
      max: 1,
      onnotice: () => {},
      idle_timeout: 0,
    });
  const watch = connect();
  const sessions = { A: connect(), B: connect() };
  const rest = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
  for (let tries = 0; ; tries++) {
    try {
      await watch`SELECT 1`;
      break;
    } catch (error) {
      if (tries > 100) throw error;
      await rest(100);
    }
  }
  const [{ server_version: version }] = await watch`SHOW server_version`;
  const pids = {
    A: Number((await sessions.A`SELECT pg_backend_pid() AS pid`)[0].pid),
    B: Number((await sessions.B`SELECT pg_backend_pid() AS pid`)[0].pid),
  };
  const locked = async (session: "A" | "B") =>
    (await watch`SELECT 1 FROM pg_locks WHERE pid = ${pids[session]} AND NOT granted`).length > 0;

  async function play(code: string): Promise<Step[]> {
    const { setup, steps: read } = readTranscript(code);
    await watch.unsafe(`DROP SCHEMA public CASCADE; CREATE SCHEMA public; ${setup}`);
    const steps: Step[] = [];
    const waiting: Partial<Record<"A" | "B", { step: Step; ended: Promise<void> }>> = {};
    /** Waits until a session's statement is done, or is seen waiting for a lock. */
    const settle = async (session: "A" | "B") => {
      const pending = waiting[session];
      while (pending && !pending.step.done) {
        await Promise.race([pending.ended, rest(10)]);
        if (pending.step.done) break;
        // Seen waiting twice, a moment apart, so a lock that is just being handed over is not called a wait.
        if ((await locked(session)) && (await rest(15), await locked(session)) && !pending.step.done) {
          pending.step.waits = true;
          return;
        }
      }
      delete waiting[session];
    };
    for (const each of read) {
      if (waiting[each.session]) throw new Error(`Line ${each.line}: ${each.session} is still waiting`);
      const step: Step = { ...each, waits: false, gave: null, error: null, done: false };
      steps.push(step);
      const ended = sessions[each.session].unsafe(each.sql).then(
        (rows) => {
          step.gave = {
            columns: (rows.columns ?? []).map((column) => column.name),
            rows: rows.map((row) => Object.values(row)),
            command: rows.command,
            count: rows.count,
          };
          step.done = true;
        },
        (error: { code?: string; message: string }) => {
          step.error = { name: ERRORS[error.code ?? ""] ?? error.code ?? "error", message: error.message };
          step.done = true;
        },
      );
      waiting[each.session] = { step, ended };
      await settle(each.session);
      // What it did may have let the other session go on, or broken a deadlock.
      const other = each.session === "A" ? "B" : "A";
      if (waiting[other]) await settle(other);
      if (waiting.A && waiting.B) {
        // Each waits for the other: Postgres breaks it within deadlock_timeout.
        await Promise.race([waiting.A.ended, waiting.B.ended]);
        await settle("A");
        await settle("B");
      }
    }
    if (waiting.A || waiting.B) throw new Error(`The transcript ends with a statement still waiting:\n${code}`);
    await Promise.all([sessions.A.unsafe("ROLLBACK"), sessions.B.unsafe("ROLLBACK")]);
    return steps;
  }

  return {
    version: String(version),
    play,
    stop: async () => {
      await Promise.all([watch, sessions.A, sessions.B].map((sql) => sql.end({ timeout: 1 })));
      const closed = new Promise((resolve) => server.once("close", resolve));
      server.kill("SIGINT");
      await closed;
      rmSync(folder, { recursive: true, force: true });
    },
  };
}
