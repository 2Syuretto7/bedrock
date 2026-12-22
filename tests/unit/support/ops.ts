import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { PythonJob } from "./python";

const OPS = readFileSync(join(process.cwd(), "tests/unit/support/ops.py"), "utf8");

/** A job that says what GitHub, or an installer, makes of a file: an expression over ops.py's functions, with the file's text as `shown`. */
export const opsJob = (shown: string, value: string): PythonJob => ({
  code: `${OPS}\n\nshown = ${JSON.stringify(shown)}\n`,
  value,
});
