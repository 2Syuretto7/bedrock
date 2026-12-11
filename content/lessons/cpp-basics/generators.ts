import "server-only";
import { mistakes } from "@/content/algebra";
import { cppMain, lineOf } from "@/content/cpp";
import { cppLine, cppProgram, number, quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** The capacity g++'s std::vector has after n pushes onto an empty one: 0, then doubling from 1. */
const capacityAfter = (n: number, start = 0) => {
  let cap = start;
  for (let size = 0; size < n; size++) if (size === cap) cap = Math.max(1, 2 * size);
  return cap;
};

const WORDS = ["byte", "cache", "kernel", "thread", "vector", "tensor", "socket", "buffer", "pointer", "string"];

const templates: Generator[] = [
  // References.
  quick({
    id: "cpp.references.alias",
    concept: "cpp.references",
    slot: "ref-basics",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const a0 = rng.int(2, 9);
        const k = rng.int(2, 6);
        const m = rng.int(2, 3);
        const d = rng.int(1, 5);
        const a1 = a0 + k;
        const b = a1 * m;
        const a2 = b - d;
        const answer = `${a2} ${b}`;
        const wrong = mistakes(answer, [`${a1} ${b}`, `${a0} ${b}`, `${a2} ${a2}`, `${b} ${b}`]);
        if (wrong.length < 3) return null;
        return {
          ...cppProgram(
            cppMain(
              ["cstdio"],
              [
                `int a = ${a0};`,
                "int& r = a;",
                `r += ${k};`,
                "int b = r;",
                `b *= ${m};`,
                `r = b - ${d};`,
                'std::printf("%d %d\\n", a, b);',
              ],
            ),
            answer,
            {
              explanation: `r is another name for a, so r += ${k} makes a ${a1}. int b = r copies that value into a new variable, b, which becomes ${b}. r = b - ${d} assigns ${a2} to a. b is a separate variable, so it stays ${b}.`,
              hints: ["Every change to r is a change to a.", "Is b a reference, or a variable of its own?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "cpp.references.params",
    concept: "cpp.references",
    slot: "ref-basics",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const a = rng.int(2, 12);
        const b = rng.int(2, 12);
        const k = rng.int(2, 9);
        const x = a + k;
        const y = b + x;
        const answer = `${a} ${y}`;
        const wrong = mistakes(answer, [`${x} ${y}`, `${a} ${b + a}`, `${x} ${b}`, `${a} ${b}`]);
        if (wrong.length < 3) return null;
        const byRefFirst = rng.next() < 0.5;
        const signature = byRefFirst ? "void step(int& y, int x)" : "void step(int x, int& y)";
        const call = byRefFirst ? "step(b, a);" : "step(a, b);";
        return {
          ...cppProgram(
            cppMain(
              ["cstdio"],
              [`int a = ${a}, b = ${b};`, call, 'std::printf("%d %d\\n", a, b);'],
              [`${signature} {`, `    x += ${k};`, "    y += x;", "}"],
            ),
            answer,
            {
              explanation: `x is a copy of a, so x += ${k} makes the copy ${x} and leaves a at ${a}. y is a reference to b, so y += x makes b ${b} + ${x} = ${y}.`,
              hints: ["Which parameter has an &?", "A change to a copy never reaches the caller."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "cpp.references.const-line",
    concept: "cpp.references",
    slot: "ref-const",
    seconds: 60,
    difficulty: 0.5,
    make(rng) {
      return retry(() => {
        const [x, y, c, d] = [rng.int(1, 9), rng.int(1, 9), rng.int(10, 19), rng.int(20, 29)];
        const fine = rng.shuffle(["p = &y;", `*q = ${c};`, `x = ${d};`]);
        const bad = rng.pick(["*p = " + c + ";", "q = &x;"]);
        const at = rng.int(0, 3);
        const statements = [...fine];
        statements.splice(at, 0, bad);
        const code = cppMain(
          ["cstdio"],
          [
            `int x = ${x}, y = ${y};`,
            "const int* p = &x;",
            "int* const q = &y;",
            ...statements,
            'std::printf("%d %d\\n", *p, *q);',
          ],
        );
        const line = lineOf(code, bad);
        const others = statements.filter((s) => s !== bad).map((s) => lineOf(code, s));
        const wrong = mistakes(String(line), others.map(String));
        if (wrong.length < 3) return null;
        const why =
          bad === "q = &x;"
            ? "q is a const pointer to an int, so it may never point at anything else: q = &x is refused."
            : "p is a pointer to a const int, so the int may not be changed through p: *p = " + c + " is refused.";
        return {
          ...cppLine(
            "g++ refuses to compile this program. Which line does its error point to? Count the `#include` as line 1.",
            code,
            line,
            {
              explanation: `Read each pointer from its name leftwards. ${why} p = &y only points p elsewhere, *q = ${c} changes the int q points at, which is not const, and x itself is an ordinary int.`,
              hints: [
                "p is a pointer to a const int; q is a const pointer to an int.",
                "Which statement changes the thing that is const?",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "cpp.references.range-for",
    concept: "cpp.references",
    slot: "vec-string",
    seconds: 75,
    make(rng) {
      const xs = Array.from({ length: rng.int(3, 4) }, () => rng.int(1, 9));
      const k = rng.int(2, 3);
      const d = rng.int(1, 5);
      const refFirst = rng.next() < 0.5;
      // The loop with a reference changes the elements; the one with a copy does not.
      const after = xs.map((v) => v + d);
      const sum = after.reduce((s, v) => s + v, 0);
      const loops = refFirst
        ? [`for (int& x : v) x += ${d};`, `for (int x : v) x *= ${k};`]
        : [`for (int x : v) x *= ${k};`, `for (int& x : v) x += ${d};`];
      return cppProgram(
        cppMain(
          ["cstdio", "vector"],
          [
            `std::vector<int> v{${xs.join(", ")}};`,
            ...loops,
            "int sum = 0;",
            "for (int x : v) sum += x;",
            'std::printf("%d\\n", sum);',
          ],
        ),
        String(sum),
        {
          explanation: `for (int x : v) gives the loop a copy of each element, so x *= ${k} changes only the copies and v is untouched. for (int& x : v) gives a reference to each, so x += ${d} changes the elements themselves: v becomes ${after.join(", ")}, which sum to ${sum}.`,
          hints: ["Which loop has an & on its variable?", "A loop over copies changes nothing in v."],
        },
      );
    },
  }),

  // std::string and std::vector.
  quick({
    id: "cpp.std-types.capacity",
    concept: "cpp.std-types",
    slot: "vec-growth",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const n = rng.int(3, 40);
        const cap = capacityAfter(n);
        if (cap === n) return null;
        const answer = `${n} ${cap}`;
        const wrong = mistakes(answer, [`${n} ${n}`, `${n} ${cap * 2}`, `${n} ${cap / 2}`, `${cap} ${n}`]);
        if (wrong.length < 3) return null;
        return {
          ...cppProgram(
            cppMain(
              ["cstdio", "vector"],
              [
                "std::vector<int> v;",
                `for (int i = 0; i < ${n}; ++i) v.push_back(i);`,
                'std::printf("%zu %zu\\n", v.size(), v.capacity());',
              ],
            ),
            answer,
            {
              explanation: `The size is the number of pushes, ${n}. The capacity doubles each time the vector is full: 1, 2, 4, 8, and so on, so after ${n} pushes it is ${cap}, the first power of two that is ${n} or more.`,
              hints: ["The size is how many elements are in use.", "Capacities go 1, 2, 4, 8, 16, 32, 64."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "cpp.std-types.reserve",
    concept: "cpp.std-types",
    slot: "vec-growth",
    seconds: 55,
    difficulty: 0.5,
    make(rng) {
      return retry(() => {
        const r = rng.pick([5, 6, 10, 12, 20, 24]);
        const n = rng.int(Math.max(1, r - 4), r * 3);
        const cap = capacityAfter(n, r);
        const answer = String(cap);
        const wrong = mistakes(answer, [String(capacityAfter(n)), String(n), String(r), String(cap * 2)]);
        if (wrong.length < 3) return null;
        const more = n > r;
        return {
          ...cppProgram(
            cppMain(
              ["cstdio", "vector"],
              [
                "std::vector<int> v;",
                `v.reserve(${r});`,
                `for (int i = 0; i < ${n}; ++i) v.push_back(i);`,
                'std::printf("%zu\\n", v.capacity());',
              ],
            ),
            answer,
            {
              explanation: more
                ? `reserve(${r}) gives a block of exactly ${r}. The pushes fill it, and each push that finds it full doubles the size from there: ${r}, ${2 * r}, ${4 * r} and so on, so after ${n} pushes the capacity is ${cap}.`
                : `reserve(${r}) gives a block of exactly ${r}, and ${n} pushes fit in it, so no push reallocates and the capacity stays ${r}.`,
              hints: [`What capacity does reserve(${r}) give?`, "A full vector doubles its size from where it is."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "cpp.std-types.strings",
    concept: "cpp.std-types",
    slot: "vec-string",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const [w1, w2] = rng.shuffle(WORDS);
        const tail = rng.pick(["s", "ed", "!"]);
        const a = w1;
        const b = a + tail;
        const answer = `${a} ${b} ${a.length + b.length}`;
        const wrong = mistakes(answer, [
          `${b} ${b} ${2 * b.length}`,
          `${a} ${a} ${2 * a.length}`,
          `${w2} ${b} ${w2.length + b.length}`,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...cppProgram(
            cppMain(
              ["cstdio", "string"],
              [
                `std::string a = "${a}";`,
                "std::string b = a;",
                `b += "${tail}";`,
                'std::printf("%s %s %zu\\n", a.c_str(), b.c_str(), a.size() + b.size());',
              ],
            ),
            answer,
            {
              explanation: `b = a copies the characters into b's own memory, so b += "${tail}" changes only b: a is still ${a}, with ${a.length} characters, and b is ${b}, with ${b.length}. Together ${a.length + b.length}.`,
              hints: ["Does b = a make b share a's characters?", "size() counts characters."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "cpp.std-types.reallocations",
    concept: "cpp.std-types",
    slot: "vec-growth",
    seconds: 90,
    difficulty: 1,
    make(rng) {
      const n = rng.int(5, 70);
      // The first push gives the vector a block; then it moves each time it is full, at 1, 2, 4 and so on below n.
      let moves = 1;
      for (let s = 1; s < n; s *= 2) moves += 1;
      const cap = capacityAfter(n);
      return cppProgram(
        cppMain(
          ["cstdio", "vector"],
          [
            "std::vector<int> v;",
            "const int* block = v.data();",
            "int moves = 0;",
            `for (int i = 0; i < ${n}; ++i) {`,
            "    v.push_back(i);",
            "    if (v.data() != block) {",
            "        ++moves;",
            "        block = v.data();",
            "    }",
            "}",
            'std::printf("%d %zu\\n", moves, v.capacity());',
          ],
        ),
        `${moves} ${cap}`,
        {
          explanation: `v.data() is the address of the vector's block, so it changes exactly when a push reallocates. Starting empty, the vector moves to a new block at its first push and then each time it is full, at sizes 1, 2, 4 and so on below ${n}: ${moves} times in all, ending with a capacity of ${cap}.`,
          hints: [
            "When does v.data() change?",
            "The first push gives an empty vector its first block; after that, count the doublings.",
          ],
        },
      );
    },
  }),
  short({
    id: "cpp.std-types.moved",
    concept: "cpp.std-types",
    slot: "vec-growth",
    seconds: 60,
    make(rng) {
      const n = rng.int(10, 600);
      let moved = 0;
      for (let s = 1; s < n; s *= 2) moved += s;
      return number(
        `An empty \`std::vector<int>\` is given ${n} elements with \`push_back\`, one at a time. g++'s library doubles the capacity when the vector is full, starting from 1. How many elements are moved to a new block, in all?`,
        moved,
        {
          explanation: `A push moves everything when the vector is full, which happens at sizes 1, 2, 4, and so on, each below ${n}. Adding those sizes gives ${moved}, fewer than 2 × ${n}: amortised constant time for each push.`,
          hints: ["At which sizes is the vector full?", "Add the powers of two below the number of elements."],
          check: `sum(1 << i for i in range(20) if (1 << i) < ${n})`,
        },
      );
    },
  }),
];

export const generators = generated(templates);
