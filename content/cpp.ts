/**
 * Small helpers for the C++ programs of C and C++ for performance, so a
 * question is its program and little else. Every program is compiled by
 * g++ as C++20 and run with the sanitisers in the bank's tests
 * (tests/unit/bank.test.ts, tests/unit/support/cpp.ts).
 */

const indent = (lines: string[]) => lines.map((l) => (l ? `    ${l}` : "")).join("\n");
const asLines = (code: string[] | string) =>
  typeof code === "string" ? (code.trim() === "" ? [] : code.replace(/\n$/, "").split("\n")) : code;

/**
 * A C++ program: the standard headers it includes, in order, anything
 * before main (functions, structs), and main's own lines. main needs no
 * return in C++: reaching its end returns 0.
 */
export function cppMain(headers: string[], body: string[] | string, before: string[] | string = []): string {
  const top = headers.map((h) => `#include <${h}>`).join("\n");
  const pre = asLines(before);
  return `${top}\n\n${pre.length ? `${pre.join("\n")}\n\n` : ""}int main() {\n${indent(asLines(body))}\n}\n`;
}

/** Code in a fenced block for a prompt, marked as C++. */
export const fencedCpp = (code: string) => "```cpp\n" + code.replace(/\n$/, "") + "\n```";

/** Code in a fenced block for a prompt, with no language. */
export const fenced = (code: string) => "```\n" + code.replace(/\n$/, "") + "\n```";

/** The line, counted from 1, of the first line of a program that contains the text: for questions on which line g++ refuses. */
export function lineOf(code: string, text: string): number {
  const at = code.split("\n").findIndex((l) => l.includes(text));
  if (at < 0) throw new Error(`No line holds ${text} in:\n${code}`);
  return at + 1;
}

/** A class whose objects print when they are made and dropped, for programs on lifetimes. */
export const NOISY = [
  "struct Noisy {",
  "    const char* name;",
  '    explicit Noisy(const char* n) : name(n) { std::printf("make %s\\n", name); }',
  '    ~Noisy() { std::printf("drop %s\\n", name); }',
  "};",
];

/** A class whose special members each print which one ran, for programs on copies and moves. */
export const LOUD = [
  "struct Loud {",
  '    Loud() { std::printf("make\\n"); }',
  '    Loud(const Loud&) { std::printf("copy\\n"); }',
  '    Loud(Loud&&) noexcept { std::printf("move\\n"); }',
  '    Loud& operator=(const Loud&) { std::printf("copy=\\n"); return *this; }',
  '    Loud& operator=(Loud&&) noexcept { std::printf("move=\\n"); return *this; }',
  "    ~Loud() {}",
  "};",
];
