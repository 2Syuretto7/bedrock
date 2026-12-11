/**
 * Which copies of a function template a program makes the compiler write,
 * for the visual of the lesson on templates: each call either uses an
 * instance already written, makes a new one for a new type, or stops the
 * build because its arguments disagree on what T is. The instance names are
 * as `nm -C` prints them from g++'s object file at -O0, and
 * tests/unit/viz-cpp.test.ts holds them against a real build.
 */

/** The template, above main. */
export const TEMPLATE_LINES = [
  "#include <cstdio>",
  "",
  "template <typename T>",
  "T biggest(T a, T b) {",
  "    return a < b ? b : a;",
  "}",
  "",
];

export type TemplateCall = {
  /** The call, as its button shows it. */
  call: string;
  /** The whole line in main. */
  line: string;
  /** The instance it uses, as nm -C names it, or null when it does not compile. */
  instance: string | null;
  /** What the line prints. */
  prints: string;
  /** Why it is that instance, or why it fails. */
  note: string;
};

export const TEMPLATE_CALLS: TemplateCall[] = [
  {
    call: "biggest(3, 4)",
    line: 'std::printf("%d\\n", biggest(3, 4));',
    instance: "int biggest<int>(int, int)",
    prints: "4",
    note: "Both arguments are int, so T is deduced as int.",
  },
  {
    call: "biggest(9, 2)",
    line: 'std::printf("%d\\n", biggest(9, 2));',
    instance: "int biggest<int>(int, int)",
    prints: "9",
    note: "T is int again, so this call uses the int instance already written: no new code.",
  },
  {
    call: "biggest(2.5, 1.5)",
    line: 'std::printf("%g\\n", biggest(2.5, 1.5));',
    instance: "double biggest<double>(double, double)",
    prints: "2.5",
    note: "Both are double, so T is double and the compiler writes a second copy, for doubles.",
  },
  {
    call: "biggest('a', 'z')",
    line: "std::printf(\"%c\\n\", biggest('a', 'z'));",
    instance: "char biggest<char>(char, char)",
    prints: "z",
    note: "Character literals are char, so T is char: a third copy, comparing character codes.",
  },
  {
    call: "biggest<double>(3, 4.5)",
    line: 'std::printf("%g\\n", biggest<double>(3, 4.5));',
    instance: "double biggest<double>(double, double)",
    prints: "4.5",
    note: "T is given, so nothing is deduced: 3 is converted to 3.0 and the double instance is used.",
  },
  {
    call: "biggest(3L, 8L)",
    line: 'std::printf("%ld\\n", biggest(3L, 8L));',
    instance: "long biggest<long>(long, long)",
    prints: "8",
    note: "The L suffix makes each a long, a different type from int, so a long copy is written.",
  },
  {
    call: "biggest(3, 4.5)",
    line: 'std::printf("%g\\n", biggest(3, 4.5));',
    instance: null,
    prints: "",
    note: "3 says T is int and 4.5 says T is double. Deduction never converts, so the call matches nothing and the build stops.",
  },
];

/** g++'s error for the call whose arguments disagree, and the note under it. */
export const CONFLICT = [
  "error: no matching function for call to 'biggest(int, double)'",
  "note: deduced conflicting types for parameter 'T' ('int' and 'double')",
];

export type Build = {
  /** main's lines. */
  lines: string[];
  /** The instances the compiler writes, in the order first used; none if the build fails. */
  instances: string[];
  /** What the program prints, if it builds. */
  printed: string[];
  /** g++'s error, if it does not. */
  error: string[] | null;
};

/** What a main of these calls, in this order, builds to. */
export function build(calls: number[]): Build {
  const chosen = calls.map((i) => TEMPLATE_CALLS[i]);
  const lines = ["int main() {", ...chosen.map((c) => `    ${c.line}`), "}"];
  if (chosen.some((c) => c.instance === null)) return { lines, instances: [], printed: [], error: CONFLICT };
  const instances = [...new Set(chosen.map((c) => c.instance!))];
  return { lines, instances, printed: chosen.map((c) => c.prints), error: null };
}
