import { spawnSync } from "node:child_process";

/**
 * C programs, as the questions and visuals of Computer systems show them,
 * compiled and run for real: by gcc for 64-bit Linux, where an int is four
 * bytes and a long eight, with every warning an error and the address and
 * undefined-behaviour sanitisers on, so a program that reads past an array,
 * uses freed memory or overflows a signed int stops at once and prints
 * nothing more. A question's program must never lean on behaviour C leaves
 * undefined; these checks make sure it does not.
 */

export const hasGcc = spawnSync("gcc", ["--version"]).status === 0;

export const C_FLAGS = "-std=c17 -O1 -Wall -Werror -fsanitize=address,undefined -fno-sanitize-recover=all";

/**
 * How long a test that compiles and runs one program may take. With the
 * sanitisers on, gcc's first run in a busy test process can take eight
 * seconds on CI, past vitest's five, though the same compile takes a third
 * of a second once warm.
 */
export const GCC_TIMEOUT = 30_000;

/** A shell session, for runShell or runShells, that writes the program to prog.c, compiles it and runs it. */
export function cSession(code: string): string {
  if (code.includes("BEDROCK_C_END")) throw new Error("A C program may not contain the heredoc's end mark");
  return [
    "cat > prog.c <<'BEDROCK_C_END'",
    code.replace(/\n+$/, ""),
    "BEDROCK_C_END",
    `gcc ${C_FLAGS} -o prog prog.c -lm >&2 && ASAN_OPTIONS=detect_leaks=0 ./prog`,
  ].join("\n");
}
