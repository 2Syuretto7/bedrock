import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import type { RunReport } from "@/runners/python/protocol";
import { HARNESS_SOURCE } from "@/runners/python/harness";

/**
 * Runs SQL scripts as the editor does: through the same harness, in the same
 * Pyodide and so the very same SQLite, in Node.js instead of a worker. Then
 * runs them again in Postgres (PGlite, Postgres itself compiled to
 * WebAssembly), since the lessons teach SQL that holds in both.
 */

export type SqlJob = {
  code: string;
  /** The file it is: query.sql unless it says otherwise. A Python file has no results of its own, only what it prints. */
  file?: string;
  tests?: string | null;
  /** Run the tests on the script with each query's rows written down in its place, not on the script itself. */
  writeDown?: boolean;
};

/** A query's rows. EXPLAIN QUERY PLAN's are its steps alone, one value to a row. */
export type SqlRows = { columns: string[]; rows: unknown[][] };

export type SqlResult = {
  report: Omit<RunReport, "ms">;
  /** What the console shows. */
  printed: string;
  /** What each query gave, in order, up to the first statement that failed. */
  results: SqlRows[];
  /** With writeDown: the script the tests ran, or null when the script runs no query. */
  written?: string | null;
};

const DRIVER = String.raw`
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const [root, input, output] = process.argv.slice(2);
const { loadPyodide } = await import(pathToFileURL(root + "/node_modules/pyodide/pyodide.mjs").href);
const { harness, jobs } = JSON.parse(readFileSync(input, "utf8"));
const pyodide = await loadPyodide();
const printed = [];
pyodide.setStdout({ batched: (text) => printed.push(text) });
pyodide.runPython(harness);
pyodide.runPython(${"`"}
def bedrock_literal(value):
    if value is None:
        return "NULL"
    return "'" + value.replace("'", "''") + "'" if isinstance(value, str) else repr(value)


def bedrock_written(code):
    """The script with each query in it replaced by the rows it gives, written out."""
    ran = _SQLRan()
    parts, queries = [], 0
    for line, statement in _sql_statements(code):
        columns, rows, changed = ran.ask(statement, line=line)
        if columns is None:
            parts.append(statement)
            continue
        queries += 1
        names = [f'"{name}"' for name in columns]
        selects = ["SELECT " + ", ".join(f"{bedrock_literal(v)} AS {n}" for v, n in zip(row, names)) for row in rows]
        parts.append((" UNION ALL ".join(selects) or "SELECT " + ", ".join("NULL AS " + n for n in names) + " WHERE 0") + ";")
    return "\\n".join(parts) if queries else None


def bedrock_sql(code, tests, write_down, file):
    if write_down:
        code = bedrock_written(code)
        if code is None:
            return _json.dumps({"report": None, "results": [], "written": None})
    report = _json.loads(bedrock_run(code, tests, file))
    results = []
    for columns, rows in _sql_ran.results if file.endswith(".sql") else []:
        if columns == ["id", "parent", "notused", "detail"]:
            columns, rows = ["detail"], [[row[3]] for row in rows]
        results.append({"columns": columns, "rows": [[_sql_text(v) if isinstance(v, bytes) else v for v in row] for row in rows]})
    return _json.dumps({"report": report, "results": results, "written": code if write_down else None})
${"`"});
const run = pyodide.globals.get("bedrock_sql");
const done = jobs.map((job) => {
  printed.length = 0;
  const made = JSON.parse(run(job.code, job.tests ?? null, job.writeDown ?? false, job.file ?? "query.sql"));
  return { ...made, printed: printed.map((line) => line + "\n").join("") };
});
writeFileSync(output, JSON.stringify({ sqlite: pyodide.runPython("import sqlite3; sqlite3.sqlite_version"), results: done }));
`;

type Ran = { sqlite: string; results: SqlResult[] };

function runPart(jobs: SqlJob[]): Promise<Ran> {
  const folder = mkdtempSync(join(tmpdir(), "bedrock-sql-"));
  const [driver, input, output] = ["driver.mjs", "jobs.json", "results.json"].map((name) => join(folder, name));
  writeFileSync(driver, DRIVER);
  writeFileSync(input, JSON.stringify({ harness: HARNESS_SOURCE, jobs }));
  return new Promise<Ran>((resolve, reject) => {
    const child = spawn(process.execPath, [driver, process.cwd(), input, output], {
      stdio: ["ignore", "ignore", "pipe"],
    });
    let err = "";
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => (err += chunk));
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve(JSON.parse(readFileSync(output, "utf8")) as Ran);
      else reject(new Error(`The SQL checks stopped (${code}): ${err.slice(-2000)}`));
    });
  }).finally(() => rmSync(folder, { recursive: true, force: true }));
}

/** Runs each script in a new database, in the editor's own SQLite, a couple of processes side by side when there are many. */
export async function runSql(jobs: SqlJob[]): Promise<SqlResult[]> {
  if (jobs.length === 0) return [];
  const width = jobs.length < 200 ? 1 : Math.max(1, Math.min(2, availableParallelism() - 1));
  const parts = await Promise.all(
    Array.from({ length: width }, (_, part) => runPart(jobs.filter((_, index) => index % width === part))),
  );
  return jobs.map((_, index) => parts[index % width].results[Math.floor(index / width)]);
}

/** The version of SQLite the editor runs. */
export const sqliteVersion = async () => (await runPart([])).sqlite;

/** What only SQLite understands, or says in its own words: a script that uses it is not run in Postgres. */
export const SQLITE_ONLY = /\b(?:EXPLAIN|PRAGMA|STRICT|AUTOINCREMENT|WITHOUT\s+ROWID|sqlite_\w+)\b/i;

export type PostgresResult = {
  /** The error that stopped the script: its SQLSTATE and message. */
  error: { code: string; message: string } | null;
  results: SqlRows[];
};

/** A value as SQLite gives it: Postgres's true is 1, and its exact decimals are numbers. */
function plain(value: unknown, type: number): unknown {
  if (value === null) return null;
  const NUMERIC = 1700;
  const BIGINT = 20;
  if (typeof value === "boolean") return value ? 1 : 0;
  if (type === NUMERIC || type === BIGINT || typeof value === "bigint") return Number(value);
  return value;
}

/** Runs each script in Postgres, one after another, each in an empty schema of its own. */
export async function runPostgres(scripts: string[]): Promise<PostgresResult[]> {
  const db = new PGlite();
  const done: PostgresResult[] = [];
  try {
    for (const script of scripts) {
      await db.exec("ROLLBACK; DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
      try {
        // Sent together, statements before a BEGIN would join its transaction, so those scripts go one by one, as the editor runs them.
        const sent = /\bBEGIN\b/.test(script) ? script.split(/(?<=;)[ \t]*\n/).filter((part) => part.trim()) : [script];
        const ran: Awaited<ReturnType<typeof db.exec>> = [];
        for (const part of sent) ran.push(...(await db.exec(part, { rowMode: "array" })));
        done.push({
          error: null,
          results: ran
            .filter((r) => r.fields.length > 0)
            .map((r) => ({
              columns: r.fields.map((f) => f.name),
              rows: (r.rows as unknown as unknown[][]).map((row) =>
                row.map((value, i) => plain(value, r.fields[i].dataTypeID)),
              ),
            })),
        });
      } catch (error) {
        const { code = "", message = String(error) } = error as { code?: string; message?: string };
        done.push({ error: { code, message }, results: [] });
      }
    }
  } finally {
    await db.close();
  }
  return done;
}

/** A value as the lessons write it in a row: numbers to nine figures, so 88.5 is 88.5 in both databases. */
const shown = (value: unknown) =>
  value === null ? "NULL" : typeof value === "number" ? String(Number(value.toPrecision(9))) : String(value);

/** A query's rows as a learner types them: one to a line, with | between their values. */
export const rowsText = (rows: unknown[][]) => rows.map((row) => row.map(shown).join(" | ")).join("\n");
