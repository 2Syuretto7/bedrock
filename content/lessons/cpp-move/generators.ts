import "server-only";
import { mistakes } from "@/content/algebra";
import { cppMain, LOUD } from "@/content/cpp";
import { cppProgram, quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const loud = (body: string[], before: string[] = []) =>
  cppMain(["cstdio", "utility"], body, [...LOUD, ...(before.length ? ["", ...before] : [])]);

/** A line of a program on Loud objects, and what Loud prints when it runs. */
type Statement = { line: string; prints: string[] };

const COPIES: Statement[] = [
  { line: "Loud c = a;", prints: ["copy"] },
  { line: "b = a;", prints: ["copy="] },
  { line: "keep(a);", prints: ["copy"] },
  { line: "look(a);", prints: [] },
  { line: "Loud d(b);", prints: ["copy"] },
  { line: "a = b;", prints: ["copy="] },
];

const MOVES: Statement[] = [
  { line: "b = std::move(a);", prints: ["move="] },
  { line: "Loud d = std::move(b);", prints: ["move"] },
  { line: "keep(std::move(c));", prints: ["move"] },
  { line: "b = fresh();", prints: ["make", "move="] },
  { line: "Loud e = fresh();", prints: ["make"] },
  { line: "keep(fresh());", prints: ["make"] },
  { line: "c = b;", prints: ["copy="] },
];

/** Some statements in a random order, each used once; those that declare a name keep it unique. */
function pickStatements(rng: Rng, pool: Statement[], n: number): Statement[] {
  return rng.shuffle(pool).slice(0, n);
}

/** What a learner who takes every = for a copy, or every std::move for a copy, would type instead. */
const slips = (prints: string[]) => [
  prints.map((p) => p.replace("move=", "copy=").replace(/^move$/, "copy")).join("\n"),
  prints.map((p) => p.replace("copy=", "copy").replace("move=", "move")).join("\n"),
  prints.filter((p) => p !== "make").join("\n"),
];

const ITEM = (noexcept: boolean) => [
  "int copies = 0, moves = 0;",
  "",
  "struct Item {",
  "    Item() {}",
  "    Item(const Item&) { ++copies; }",
  `    Item(Item&&)${noexcept ? " noexcept" : ""} { ++moves; }`,
  "};",
];

const templates: Generator[] = [
  // Copies.
  quick({
    id: "cpp.copy.loud",
    concept: "cpp.copy",
    slot: "copy-rule",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const chosen = pickStatements(rng, COPIES, rng.int(3, 4));
        const prints = ["make", "make", ...chosen.flatMap((s) => s.prints)];
        const answer = prints.join("\n");
        const wrong = mistakes(answer, slips(prints));
        if (wrong.length < 1) return null;
        return {
          ...cppProgram(
            loud(
              ["Loud a;", "Loud b;", ...chosen.map((s) => s.line)],
              ["void look(const Loud&) {}", "void keep(Loud) {}"],
            ),
            answer,
            {
              explanation:
                "a and b are made first. A declaration made from a, such as Loud c = a or Loud d(b), runs the copy constructor; assigning to an object that exists runs copy assignment, copy=; keep takes its parameter by value, so it copies its argument; look takes a const reference and copies nothing.",
              hints: [
                "Does the line make a new object, or assign to an old one?",
                "A reference parameter copies nothing.",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "cpp.copy.independent",
    concept: "cpp.copy",
    slot: "copy-ctor",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const xs = Array.from({ length: rng.int(3, 4) }, () => rng.int(1, 9));
        const k = rng.int(10, 40);
        const m = rng.int(1, 9);
        const answer = `${xs.length + 1} ${xs[0]} ${xs.length} ${k}`;
        const wrong = mistakes(answer, [
          `${xs.length + 1} ${k} ${xs.length + 1} ${k}`,
          `${xs.length + 1} ${xs[0]} ${xs.length + 1} ${k}`,
          `${xs.length} ${xs[0]} ${xs.length} ${k}`,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...cppProgram(
            cppMain(
              ["cstdio", "vector"],
              [
                `std::vector<int> a{${xs.join(", ")}};`,
                "std::vector<int> b = a;",
                `b[0] = ${k};`,
                `a.push_back(${m});`,
                'std::printf("%zu %d %zu %d\\n", a.size(), a[0], b.size(), b[0]);',
              ],
            ),
            answer,
            {
              explanation: `std::vector<int> b = a runs the copy constructor, which gives b its own block holding copies of a's ${xs.length} ints. So b[0] = ${k} changes only b, and a.push_back(${m}) only a: a has ${xs.length + 1} elements and still starts with ${xs[0]}; b has ${xs.length} and starts with ${k}.`,
              hints: ["Does b share a's block, or have its own?", "Each change touches one vector only."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "cpp.copy.count",
    concept: "cpp.copy",
    slot: "copy-rule",
    seconds: 90,
    difficulty: 1,
    make(rng) {
      const n = rng.int(2, 5);
      const byValue = rng.next() < 0.5;
      const size = rng.int(2, 4);
      const copy = rng.next() < 0.5;
      // Each call by value copies the vector of Tracked, so every element is copied; a const reference copies nothing.
      const calls = byValue ? (n + (copy ? 1 : 0)) * size : 0;
      const total = calls + (copy ? size : 0);
      return cppProgram(
        cppMain(
          ["cstdio", "vector"],
          [
            `std::vector<Tracked> v(${size});`,
            "int sum = 0;",
            `for (int i = 0; i < ${n}; ++i) sum += total(v);`,
            ...(copy ? ["std::vector<Tracked> w = v;", "sum += total(w);"] : []),
            'std::printf("%d %d\\n", sum, copies);',
          ],
          [
            "int copies = 0;",
            "",
            "struct Tracked {",
            "    int value = 1;",
            "    Tracked() = default;",
            "    Tracked(const Tracked& o) : value(o.value) { ++copies; }",
            "};",
            "",
            `int total(${byValue ? "std::vector<Tracked> xs" : "const std::vector<Tracked>& xs"}) {`,
            "    int sum = 0;",
            "    for (const Tracked& t : xs) sum += t.value;",
            "    return sum;",
            "}",
          ],
        ),
        `${(n + (copy ? 1 : 0)) * size} ${total}`,
        {
          explanation: `Each call adds up ${size} ones. ${
            byValue
              ? `total takes the vector by value, so each of the ${n + (copy ? 1 : 0)} calls copies all ${size} elements: ${calls} copies.`
              : "total takes a const reference, so the calls copy nothing."
          }${copy ? ` w = v copies the ${size} elements once more.` : ""} The loop inside total uses a const reference to each element, which copies nothing.`,
          hints: ["Is the vector passed by value or by reference?", "Copying a vector copies every element."],
        },
      );
    },
  }),

  // Moves.
  quick({
    id: "cpp.move.loud",
    concept: "cpp.move",
    slot: "move-basics",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const chosen = pickStatements(rng, MOVES, rng.int(3, 4));
        const prints = ["make", "make", "make", ...chosen.flatMap((s) => s.prints)];
        const answer = prints.join("\n");
        const wrong = mistakes(answer, slips(prints));
        if (wrong.length < 1) return null;
        return {
          ...cppProgram(
            loud(
              ["Loud a;", "Loud b;", "Loud c;", ...chosen.map((s) => s.line)],
              ["Loud fresh() { return Loud(); }", "void keep(Loud) {}"],
            ),
            answer,
            {
              explanation:
                "a, b and c are made first. std::move turns a name into an rvalue, so a declaration from it moves and an assignment from it is move assignment, move=. fresh() returns a temporary built straight where it is wanted, with just a make, which is then moved from only if it is assigned to an object that exists. Assigning a name with no std::move copies.",
              hints: [
                "Which lines declare a new object, and which assign to an old one?",
                "A temporary returned from fresh() is built in place.",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "cpp.move.sizes",
    concept: "cpp.move",
    slot: "move-basics",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const n = rng.int(2, 6);
        const m = rng.int(1, 4);
        const how = rng.pick(["construct", "assign"] as const);
        const lines =
          how === "construct"
            ? [`std::vector<int> a(${n}, 1);`, "std::vector<int> b = std::move(a);", `a.assign(${m}, 2);`]
            : [`std::vector<int> a(${n}, 1);`, `std::vector<int> b(${m}, 2);`, "b = std::move(a);"];
        const aSize = how === "construct" ? m : 0;
        const answer = `${aSize} ${n}`;
        const wrong = mistakes(answer, [`${n} ${n}`, `${aSize} 0`, `${n} 0`, `${m} ${n + m}`]);
        if (wrong.length < 3) return null;
        return {
          ...cppProgram(
            cppMain(["cstdio", "utility", "vector"], [...lines, 'std::printf("%zu %zu\\n", a.size(), b.size());']),
            answer,
            {
              explanation:
                how === "construct"
                  ? `b is made by moving from a, so it takes a's block of ${n} and a is left empty. A moved-from vector may be given a new value, and a.assign(${m}, 2) gives it ${m} element${m === 1 ? "" : "s"}.`
                  : `b = std::move(a) frees b's block of ${m} and takes a's block of ${n}, leaving a empty: a moved-from vector is empty.`,
              hints: ["A move hands the whole block over.", "What is left in a vector after it is moved from?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "cpp.move.growth",
    concept: "cpp.move",
    slot: "move-five",
    seconds: 70,
    difficulty: 1,
    make(rng) {
      return retry(() => {
        const n = rng.int(3, 20);
        const noexcept = rng.next() < 0.5;
        const emplace = rng.next() < 0.5;
        let relocated = 0;
        for (let s = 1; s < n; s *= 2) relocated += s;
        const copies = noexcept ? 0 : relocated;
        const moves = (noexcept ? relocated : 0) + (emplace ? 0 : n);
        const answer = `${copies} ${moves}`;
        const swapped = `${noexcept ? relocated : 0} ${(noexcept ? 0 : relocated) + (emplace ? 0 : n)}`;
        const wrong = mistakes(answer, [
          swapped,
          `0 ${relocated + (emplace ? 0 : n)}`,
          `${copies} ${emplace ? n : 0}`,
          `0 0`,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...cppProgram(
            cppMain(
              ["cstdio", "vector"],
              [
                "std::vector<Item> v;",
                `for (int i = 0; i < ${n}; ++i) ${emplace ? "v.emplace_back();" : "v.push_back(Item());"}`,
                'std::printf("%d %d\\n", copies, moves);',
              ],
              ITEM(noexcept),
            ),
            answer,
            {
              explanation: `${
                emplace
                  ? "emplace_back builds each new element in place, with neither a copy nor a move."
                  : `push_back(Item()) moves each temporary in: ${n} moves.`
              } Growing from empty, the vector moves to a new block at sizes 1, 2, 4 and so on below ${n}, carrying ${relocated} elements across in all. ${
                noexcept
                  ? "The move constructor is noexcept, so they are moved."
                  : "The move constructor is not noexcept, so the vector copies them, to stay safe if one threw."
              }`,
              hints: [
                "How many elements are carried to new blocks as it grows?",
                "Does the vector trust the move constructor not to throw?",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "cpp.move.count",
    concept: "cpp.move",
    slot: "move-five",
    seconds: 100,
    difficulty: 1,
    make(rng) {
      const chosen = pickStatements(rng, [...MOVES, { line: "Loud f = a;", prints: ["copy"] }, COPIES[2]], 4);
      const prints = ["make", "make", "make", ...chosen.flatMap((s) => s.prints)];
      const copies = prints.filter((p) => p === "copy" || p === "copy=").length;
      const moves = prints.filter((p) => p === "move" || p === "move=").length;
      return cppProgram(
        cppMain(
          ["cstdio", "utility"],
          ["Loud a;", "Loud b;", "Loud c;", ...chosen.map((s) => s.line), 'std::printf("%d %d\\n", copies, moves);'],
          [
            "int copies = 0, moves = 0;",
            "",
            "struct Loud {",
            "    Loud() {}",
            "    Loud(const Loud&) { ++copies; }",
            "    Loud(Loud&&) noexcept { ++moves; }",
            "    Loud& operator=(const Loud&) { ++copies; return *this; }",
            "    Loud& operator=(Loud&&) noexcept { ++moves; return *this; }",
            "    ~Loud() {}",
            "};",
            "",
            "Loud fresh() { return Loud(); }",
            "void keep(Loud) {}",
          ],
        ),
        `${copies} ${moves}`,
        {
          explanation: `Counting each line: ${chosen
            .map((s) => {
              const c = s.prints.filter((p) => p.startsWith("copy")).length;
              const m = s.prints.filter((p) => p.startsWith("move")).length;
              return `${s.line} ${c ? "copies" : m ? "moves" : "does neither"}`;
            })
            .join(
              "; ",
            )}. A copy or move constructor and a copy or move assignment each count once; a temporary from fresh() is built in place.`,
          hints: ["Take the lines one at a time: copy, move or neither?", "fresh() itself copies and moves nothing."],
        },
      );
    },
  }),
];

export const generators = generated(templates);
