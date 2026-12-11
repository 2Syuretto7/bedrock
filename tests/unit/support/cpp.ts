import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { ReviewRun } from "@/engine/review/types";

/**
 * C++ programs, as the questions and visuals of C and C++ for performance
 * show them, compiled and run for real: by g++ for 64-bit Linux, as C++20,
 * with every warning an error and the address and undefined-behaviour
 * sanitisers on, so a program that reads past a vector, uses an object
 * after it is destroyed or overflows a signed int stops at once and prints
 * nothing more. A question's program never leans on behaviour C++ leaves
 * undefined, unless the question is about what the sanitiser reports.
 */

export const hasGpp = spawnSync("g++", ["--version"]).status === 0;

export const CPP_FLAGS =
  "-std=c++20 -O1 -g -Wall -Wextra -Werror -fsanitize=address,undefined -fno-sanitize-recover=all";

/** How long a test that compiles and runs one C++ program may take, as for C (./c.ts). */
export const GPP_TIMEOUT = 30_000;

/**
 * The standard headers the questions use, compiled once into a precompiled
 * header with the same flags, so each of the hundreds of programs compiles
 * in a fifth of a second rather than half a second. A program still names
 * its own headers, and g++ reads each only once.
 */
const HEADERS = [
  "algorithm",
  "array",
  "cassert",
  "climits",
  "cmath",
  "cstddef",
  "cstdint",
  "cstdio",
  "cstring",
  "functional",
  "iterator",
  "list",
  "map",
  "memory",
  "numeric",
  "optional",
  "set",
  "span",
  "string",
  "string_view",
  "type_traits",
  "unordered_map",
  "utility",
  "vector",
];

let pch: string | null | undefined;

/** The -include option for the precompiled header, built on first use; empty if it cannot be built. */
function precompiled(): string {
  if (pch !== undefined) return pch ? `-include ${pch}` : "";
  const key = createHash("sha256")
    .update(CPP_FLAGS + HEADERS.join(","))
    .digest("hex")
    .slice(0, 12);
  const dir = join(tmpdir(), `bedrock-pch-${key}`);
  const header = join(dir, "bedrock.hpp");
  if (!existsSync(`${header}.gch`)) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(header, HEADERS.map((h) => `#include <${h}>`).join("\n") + "\n");
    const made = spawnSync("bash", [
      "-c",
      `g++ ${CPP_FLAGS} -x c++-header -o ${header}.gch.part ${header} && mv ${header}.gch.part ${header}.gch`,
    ]);
    if (made.status !== 0) {
      pch = null;
      return "";
    }
  }
  pch = header;
  return `-include ${header}`;
}

/** The line a compile error or a sanitiser's report names, from build.txt or run.txt. */
const LINE_OF_BUILD = `{ grep -oE '^prog\\.cpp:[0-9]+:[0-9]+: error' build.txt; grep -oE '^prog\\.cpp:[0-9]+:[0-9]+:   required from here' build.txt; } | head -1 | cut -d: -f2`;
const LINE_OF_RUN = `{ grep -oE '^prog\\.cpp:[0-9]+:[0-9]+: runtime error' run.txt; sed -n '/ERROR: AddressSanitizer/,$p' run.txt | grep -oE 'prog\\.cpp:[0-9]+'; } | head -1 | cut -d: -f2`;
/**
 * The error a sanitiser reports, named as its report names it: for
 * UndefinedBehaviorSanitizer, its words up to the first colon, without the
 * type they end with ("signed integer overflow", "load of null pointer"),
 * and without the number in an index or a shift, which leaves the error's
 * kind in four words ("index out of bounds", "shift exponent too large");
 * for AddressSanitizer, the name it gives ("heap-use-after-free"), and
 * for LeakSanitizer, which runs as the program ends, "detected memory leaks".
 */
const ERROR_OF_RUN = `{ sed -nE 's/^.*runtime error: ([^:]*).*$/\\1/p' run.txt | sed -E 's/ (of|for) (type|[0-9]+-bit type) .*$//; s/^index -?[0-9]+ /index /; s/^shift exponent -?[0-9]+ is /shift exponent /'; sed -nE 's/^.*ERROR: (Address|Leak)Sanitizer: (attempting double-free|detected memory leaks|[a-z-]+).*$/\\2/p' run.txt; } | head -1`;

/**
 * A shell session, for runShell or runShells, that writes the program to
 * prog.cpp, compiles it and runs it. As it stands, it prints what the
 * program prints; with run "line", the line of the first compile error or
 * of the sanitiser's report; with run "error", the error the sanitiser
 * reports.
 */
export function cppSession(code: string, run?: ReviewRun): string {
  if (code.includes("BEDROCK_CPP_END")) throw new Error("A C++ program may not contain the heredoc's end mark");
  const write = ["cat > prog.cpp <<'BEDROCK_CPP_END'", code.replace(/\n+$/, ""), "BEDROCK_CPP_END"];
  // A compile error is read from a build without the precompiled header, exactly as g++ reports it.
  const build = (pch: boolean) => `g++ ${CPP_FLAGS} ${pch ? precompiled() : ""} -o prog prog.cpp 2> build.txt`;
  const start = (leaks = 0) =>
    `ASAN_OPTIONS=detect_leaks=${leaks} UBSAN_OPTIONS=print_stacktrace=0 ./prog > out.txt 2> run.txt`;
  if (run === "line")
    return [
      ...write,
      `if ${build(false)}; then`,
      `  ${start()}`,
      `  ${LINE_OF_RUN}`,
      "else",
      `  ${LINE_OF_BUILD}`,
      "fi",
    ].join("\n");
  if (run === "error")
    return [
      ...write,
      `if ${build(true)}; then`,
      `  ${start(1)}`,
      `  ${ERROR_OF_RUN}`,
      "else",
      "  cat build.txt >&2",
      "fi",
    ].join("\n");
  return [
    ...write,
    `if ${build(true)}; then`,
    `  ${start()}; status=$?`,
    "  cat out.txt; cat run.txt >&2; exit $status",
    "else",
    "  cat build.txt >&2; exit 1",
    "fi",
  ].join("\n");
}
