/**
 * Small C++ programs whose objects say when they are made and dropped, run
 * a line at a time, for the visual of the lesson on resources and
 * ownership: the line being run, what it prints, and the objects alive
 * after it. What each step prints is held against g++ in
 * tests/unit/viz-cpp.test.ts, so the visual never shows an object living
 * longer, or shorter, than C++ lets it.
 */

export type LifetimeStep = {
  /** The line of the program, counted from 1, that this step runs. */
  line: number;
  /** What the step prints, a line at a time. */
  prints: string[];
  note: string;
};

export type LifetimeProgram = {
  title: string;
  lines: string[];
  steps: LifetimeStep[];
};

/** The class every program uses: it prints when an object is made and when it is dropped. */
export const NOISY = [
  "#include <cstdio>",
  "#include <memory>",
  "#include <stdexcept>",
  "",
  "struct Noisy {",
  "    const char* name;",
  '    explicit Noisy(const char* n) : name(n) { std::printf("make %s\\n", name); }',
  '    ~Noisy() { std::printf("drop %s\\n", name); }',
  "};",
  "",
];

const at = (lines: string[], text: string, from = 0) => {
  const i = lines.findIndex((l, k) => k >= from && l.includes(text));
  if (i < 0) throw new Error(`No line holds ${text}`);
  return i + 1;
};

function program(title: string, body: string[], steps: (lines: string[]) => LifetimeStep[]): LifetimeProgram {
  const lines = [...NOISY, ...body];
  return { title, lines, steps: steps(lines) };
}

export const LIFETIME_PROGRAMS: LifetimeProgram[] = [
  program(
    "Blocks",
    [
      "int main() {",
      '    Noisy a("a");',
      "    {",
      '        Noisy b("b");',
      '        Noisy c("c");',
      "    }",
      '    Noisy d("d");',
      "}",
    ],
    (l) => [
      { line: at(l, 'a("a")'), prints: ["make a"], note: "a is made where it is declared." },
      { line: at(l, 'b("b")'), prints: ["make b"], note: "The inner block's first object." },
      { line: at(l, 'c("c")'), prints: ["make c"], note: "Three objects are alive now." },
      {
        line: at(l, "    }"),
        prints: ["drop c", "drop b"],
        note: "The inner block ends, so its objects are dropped, the last made first: c, then b.",
      },
      { line: at(l, 'd("d")'), prints: ["make d"], note: "d is made after the block, so it never met b or c." },
      {
        line: l.length,
        prints: ["drop d", "drop a"],
        note: "main ends: d, then a, again in reverse order of making.",
      },
    ],
  ),
  program(
    "Early return",
    [
      "int pick(bool early) {",
      '    Noisy a("a");',
      "    if (early) return 1;",
      '    Noisy b("b");',
      "    return 2;",
      "}",
      "",
      "int main() {",
      "    pick(true);",
      "    pick(false);",
      "}",
    ],
    (l) => [
      { line: at(l, "pick(true)"), prints: [], note: "The first call, with early true." },
      { line: at(l, 'a("a")'), prints: ["make a"], note: "a is made." },
      {
        line: at(l, "return 1"),
        prints: ["drop a"],
        note: "The return leaves the function, so every object made so far is dropped: just a. b was never made.",
      },
      { line: at(l, "pick(false)"), prints: [], note: "The second call, with early false." },
      { line: at(l, 'a("a")'), prints: ["make a"], note: "A fresh a for this call." },
      { line: at(l, 'b("b")'), prints: ["make b"], note: "This time the function goes on, and b is made." },
      { line: at(l, "return 2"), prints: ["drop b", "drop a"], note: "Leaving drops both, b first." },
      { line: l.length, prints: [], note: "main ends with no objects of its own." },
    ],
  ),
  program(
    "An exception",
    [
      "void work() {",
      '    Noisy a("a");',
      '    Noisy b("b");',
      '    throw std::runtime_error("disk full");',
      "}",
      "",
      "int main() {",
      "    try {",
      "        work();",
      "    } catch (const std::runtime_error& e) {",
      '        std::printf("caught %s\\n", e.what());',
      "    }",
      "}",
    ],
    (l) => [
      { line: at(l, "work();"), prints: [], note: "main calls work inside a try block." },
      { line: at(l, 'a("a")'), prints: ["make a"], note: "a is made." },
      { line: at(l, 'b("b")'), prints: ["make b"], note: "b is made." },
      {
        line: at(l, "throw"),
        prints: ["drop b", "drop a"],
        note: "The exception leaves work at once, and on its way out every object made so far is dropped, b then a. This is stack unwinding.",
      },
      {
        line: at(l, "caught %s"),
        prints: ["caught disk full"],
        note: "The catch block runs with the exception. Nothing leaked on the way.",
      },
      { line: l.length, prints: [], note: "main ends." },
    ],
  ),
  program(
    "unique_ptr",
    [
      "int main() {",
      '    auto p = std::make_unique<Noisy>("p");',
      "    {",
      "        auto q = std::move(p);",
      '        std::printf("p is %s\\n", p ? "full" : "empty");',
      "    }",
      '    std::printf("end of main\\n");',
      "}",
    ],
    (l) => [
      {
        line: at(l, "make_unique"),
        prints: ["make p"],
        note: "make_unique makes a Noisy on the heap; p is its one owner.",
      },
      {
        line: at(l, "std::move(p)"),
        prints: [],
        note: "Ownership moves to q, and p is left empty. Nothing is made or dropped: only the pointer moved.",
      },
      { line: at(l, "p is %s"), prints: ["p is empty"], note: "An empty unique_ptr reads as false." },
      {
        line: at(l, "    }"),
        prints: ["drop p"],
        note: "q goes out of scope and, as the owner, deletes the object, even though it was made for p.",
      },
      { line: at(l, "end of main"), prints: ["end of main"], note: "The object is already gone." },
      { line: l.length, prints: [], note: "p is dropped too, but it owns nothing, so nothing is deleted." },
    ],
  ),
  program(
    "shared_ptr",
    [
      "int main() {",
      '    auto a = std::make_shared<Noisy>("x");',
      "    {",
      "        auto b = a;",
      '        std::printf("owners %ld\\n", a.use_count());',
      "    }",
      '    std::printf("owners %ld\\n", a.use_count());',
      "    a.reset();",
      '    std::printf("end of main\\n");',
      "}",
    ],
    (l) => [
      { line: at(l, "make_shared"), prints: ["make x"], note: "make_shared makes x on the heap with a count of 1." },
      { line: at(l, "auto b = a"), prints: [], note: "Copying a shared_ptr adds an owner: the count is 2." },
      { line: at(l, "owners %ld"), prints: ["owners 2"], note: "use_count() reads the count." },
      { line: at(l, "    }"), prints: [], note: "b goes, so the count falls to 1. x stays: a still owns it." },
      { line: at(l, "owners %ld", at(l, "    }")), prints: ["owners 1"], note: "One owner left." },
      {
        line: at(l, "a.reset()"),
        prints: ["drop x"],
        note: "The last owner lets go, so the count reaches 0 and x is deleted.",
      },
      { line: at(l, "end of main"), prints: ["end of main"], note: "Nothing is left on the heap." },
      { line: l.length, prints: [], note: "a is dropped, owning nothing." },
    ],
  ),
];

/** What the program has printed after a step. */
export function printedAfter(program: LifetimeProgram, step: number): string[] {
  return program.steps.slice(0, step + 1).flatMap((s) => s.prints);
}

/** The objects alive after a step, oldest first: made and not yet dropped. */
export function aliveAfter(program: LifetimeProgram, step: number): string[] {
  const alive: string[] = [];
  for (const line of printedAfter(program, step)) {
    const [word, name] = line.split(" ");
    if (word === "make") alive.push(name);
    else if (word === "drop") alive.splice(alive.lastIndexOf(name), 1);
  }
  return alive;
}
