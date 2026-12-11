import "server-only";
import { mistakes } from "@/content/algebra";
import { cppMain, fencedCpp } from "@/content/cpp";
import { cppProgram, number, quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const BIGGEST = ["template <typename T>", "T biggest(T a, T b) {", "    return a < b ? b : a;", "}"];

/** A call to biggest, the type T is for it, and how printf shows its result. */
type Call = { text: string; type: string; format: string; value: string };

/** Literals of each type, as a call writes them, and how they print. */
function literal(rng: Rng, type: string): { text: string; value: number } {
  if (type === "int") {
    const v = rng.int(1, 40);
    return { text: String(v), value: v };
  }
  if (type === "long") {
    const v = rng.int(1, 40);
    return { text: `${v}L`, value: v };
  }
  if (type === "double") {
    const v = rng.int(1, 40) + rng.pick([0.25, 0.5, 0.75]);
    return { text: String(v), value: v };
  }
  const v = rng.int(97, 122);
  return { text: `'${String.fromCharCode(v)}'`, value: v };
}

function call(rng: Rng): Call {
  const named = rng.next() < 0.25;
  const type = rng.pick(["int", "long", "double", "char"]);
  if (named) {
    // A named T converts its arguments: ints given to the double copy.
    const a = rng.int(1, 40);
    const b = rng.int(1, 40) + 0.5;
    return { text: `biggest<double>(${a}, ${b})`, type: "double", format: "%g", value: String(Math.max(a, b)) };
  }
  const a = literal(rng, type);
  const b = literal(rng, type);
  const value = Math.max(a.value, b.value);
  const format = { int: "%d", long: "%ld", double: "%g", char: "%c" }[type]!;
  return {
    text: `biggest(${a.text}, ${b.text})`,
    type,
    format,
    value: type === "char" ? String.fromCharCode(value) : String(value),
  };
}

const templates: Generator[] = [
  // Templates.
  quick({
    id: "cpp.templates.instances",
    concept: "cpp.templates",
    slot: "tpl-functions",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const calls = Array.from({ length: rng.int(4, 6) }, () => call(rng));
        const types = [...new Set(calls.map((c) => c.type))];
        if (types.length === calls.length) return null;
        const wrong = mistakes(String(types.length), [
          String(calls.length),
          String(types.length + 1),
          String(Math.max(1, types.length - 1)),
          String(new Set(calls.map((c) => (c.text.startsWith("biggest<") ? "named" : c.type))).size),
        ]);
        return {
          ...number(
            `\`template <typename T> T biggest(T a, T b)\` is called as follows. How many copies of \`biggest\` does the compiler write?\n\n${fencedCpp(calls.map((c) => `${c.text};`).join("\n"))}`,
            types.length,
            {
              explanation: `One copy for each type T stands for, however many calls use it: ${types.join(", ")}. ${
                calls.some((c) => c.text.startsWith("biggest<"))
                  ? "biggest<double> names T as double, so it shares the double copy. "
                  : ""
              }Character literals are char, and the suffix L makes a long.`,
              hints: ["Work out T for each call.", "Calls with the same T share one copy."],
              // Each call's T read again from its text: named, a character, a long, a double, or an int.
              check: `len({"double" if c.startswith("biggest<") else "char" if "'" in c else "long" if "L" in c else "double" if "." in c else "int" for c in ${JSON.stringify(calls.map((c) => c.text))}})`,
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "cpp.templates.values",
    concept: "cpp.templates",
    slot: "tpl-functions",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const calls = Array.from({ length: 3 }, () => call(rng));
        const answer = calls.map((c) => c.value).join("\n");
        // Smallest instead of biggest; a char shown as its code; the named call's first argument.
        const smallest = calls.map((c) => {
          const m = c.text.match(/\((.*), (.*)\)/)!;
          const [a, b] = [m[1], m[2]];
          if (c.type === "char") return a < b ? a[1] : b[1];
          const x = parseFloat(a);
          const y = parseFloat(b);
          return String(Math.min(x, y));
        });
        const codes = calls.map((c) => (c.type === "char" ? String(c.value.charCodeAt(0)) : c.value));
        const wrong = mistakes(answer, [
          smallest.join("\n"),
          codes.join("\n"),
          [...calls.map((c) => c.value)].reverse().join("\n"),
        ]);
        if (wrong.length < 2) return null;
        return {
          ...cppProgram(
            cppMain(
              ["cstdio"],
              calls.map((c) => `std::printf("${c.format}\\n", ${c.text});`),
              BIGGEST,
            ),
            answer,
            {
              explanation:
                "Each call returns the larger of its two arguments, in the type T is deduced or named as. Characters compare by their codes, so a later letter is bigger, and %c prints the letter itself.",
              hints: ["a < b ? b : a gives the larger.", "What type is T in each call?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "cpp.templates.stack",
    concept: "cpp.templates",
    slot: "tpl-classes",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const ops: string[] = [];
        const stack: number[] = [];
        const popped: number[] = [];
        const pushed: number[] = [];
        for (let i = 0; i < 7; i++) {
          if (stack.length > 0 && rng.next() < 0.4) {
            popped.push(stack.pop()!);
            ops.push('std::printf("%d\\n", s.pop());');
          } else {
            const v = rng.int(1, 30);
            stack.push(v);
            pushed.push(v);
            ops.push(`s.push(${v});`);
          }
        }
        if (popped.length < 2) return null;
        const answer = [...popped.map(String), String(stack.length)].join("\n");
        // A queue's order, taking the oldest; or the size counted as pushes.
        const queue = pushed.slice(0, popped.length);
        const wrong = mistakes(answer, [
          [...queue.map(String), String(stack.length)].join("\n"),
          [...popped.map(String), String(pushed.length)].join("\n"),
          [...[...popped].reverse().map(String), String(stack.length)].join("\n"),
        ]);
        if (wrong.length < 2) return null;
        return {
          ...cppProgram(
            cppMain(
              ["cstdio", "vector"],
              ["Stack<int> s;", ...ops, 'std::printf("%zu\\n", s.size());'],
              [
                "template <typename T>",
                "class Stack {",
                "public:",
                "    void push(const T& x) { items.push_back(x); }",
                "    T pop() {",
                "        T x = items.back();",
                "        items.pop_back();",
                "        return x;",
                "    }",
                "    std::size_t size() const { return items.size(); }",
                "",
                "private:",
                "    std::vector<T> items;",
                "};",
              ],
            ),
            answer,
            {
              explanation: `Stack<int> is the template filled in with int. pop takes from the back of the vector, the value pushed last, so the pops print ${popped.join(", ")}, and ${stack.length} are left.`,
              hints: ["Which end does pop take from?", "Count what is left at the end."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "cpp.templates.count",
    concept: "cpp.templates",
    slot: "tpl-classes",
    seconds: 60,
    make(rng) {
      const [a, b, c, d, e] = [rng.int(2, 6), rng.int(2, 6), rng.int(1, 9), rng.int(2, 9), rng.int(1, 9)];
      const value = a * b * c + d * e;
      return cppProgram(
        cppMain(
          ["cstdio"],
          [`std::printf("%d\\n", times<${a}>(times<${b}>(${c})) + times<${d}>(${e}));`],
          ["template <int N>", "int times(int x) {", "    return N * x;", "}"],
        ),
        String(value),
        {
          explanation: `N is a number written into each copy at compile time. times<${b}>(${c}) is ${b * c}, times<${a}> of that is ${a * b * c}, and times<${d}>(${e}) is ${d * e}: ${value} in all.`,
          hints: ["Each copy multiplies by its own N.", "Work out the inner call first."],
        },
      );
    },
  }),

  // The standard library.
  quick({
    id: "cpp.stl.map-order",
    concept: "cpp.stl",
    slot: "stl-containers",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const names = rng.shuffle(["tara", "ben", "omar", "kim", "zoe", "ravi", "ada", "lena"]).slice(0, 4);
        const sets: [string, number][] = names.map((n) => [n, rng.int(10, 60)]);
        const again = rng.pick(names);
        const value = rng.int(10, 60);
        sets.push([again, value]);
        const final = new Map<string, number>();
        for (const [n, v] of sets) final.set(n, v);
        const sorted = [...final.keys()].sort();
        const show = (keys: string[], at: (k: string) => number) => keys.map((k) => `${k} ${at(k)}`).join("\n");
        const answer = show(sorted, (k) => final.get(k)!);
        const first = new Map<string, number>();
        for (const [n, v] of sets) if (!first.has(n)) first.set(n, v);
        const wrong = mistakes(answer, [
          show(names, (k) => final.get(k)!),
          show(sorted, (k) => first.get(k)!),
          sets.map(([n, v]) => `${n} ${v}`).join("\n"),
        ]);
        if (wrong.length < 3) return null;
        return {
          ...cppProgram(
            cppMain(
              ["cstdio", "map", "string"],
              [
                "std::map<std::string, int> m;",
                ...sets.map(([n, v]) => `m["${n}"] = ${v};`),
                'for (const auto& [k, v] : m) std::printf("%s %d\\n", k.c_str(), v);',
              ],
            ),
            answer,
            {
              explanation: `A std::map holds one value per key, sorted by key, so the loop visits ${sorted.join(", ")} in that order. Setting ${again} a second time replaces its value with ${value}.`,
              hints: ["In what order does a map keep its keys?", "What happens when a key is assigned twice?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "cpp.stl.algorithms",
    concept: "cpp.stl",
    slot: "stl-algorithms",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const v = Array.from({ length: rng.int(5, 7) }, () => rng.int(1, 9));
        const k = rng.pick(v);
        const absent = rng.next() < 0.4;
        const f = absent ? rng.pick([0, 10, 11]) : rng.pick(v);
        const count = v.filter((x) => x === k).length;
        const found = absent ? v.length : v.indexOf(f);
        const max = Math.max(...v);
        const at = v.indexOf(max);
        if (count < 2) return null;
        const answer = `${count} ${found} ${max} ${at}`;
        const wrong = mistakes(answer, [
          `${count} ${absent ? -1 : found} ${max} ${at}`,
          `${count} ${found} ${max} ${v.lastIndexOf(max)}`,
          `${count} ${absent ? v.length - 1 : found + 1} ${max} ${at + 1}`,
          `${count - 1} ${found} ${max} ${at}`,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...cppProgram(
            cppMain(
              ["algorithm", "cstdio", "vector"],
              [
                `std::vector<int> v{${v.join(", ")}};`,
                `auto c = std::count(v.begin(), v.end(), ${k});`,
                `auto f = std::find(v.begin(), v.end(), ${f}) - v.begin();`,
                "auto m = std::max_element(v.begin(), v.end());",
                'std::printf("%td %td %d %td\\n", c, f, *m, m - v.begin());',
              ],
            ),
            answer,
            {
              explanation: `${k} appears ${count} times. ${
                absent
                  ? `${f} is not there, so find returns v.end(), ${v.length} places from the start.`
                  : `The first ${f} is at index ${found}.`
              } max_element returns an iterator to the first largest element, ${max}, at index ${at}.`,
              hints: [
                "find returns the end of the range when nothing matches.",
                "max_element points at the first of the largest.",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "cpp.stl.sort",
    concept: "cpp.stl",
    slot: "stl-algorithms",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const how = rng.pick(["desc", "abs", "digit"] as const);
        const v = Array.from({ length: 5 }, () => rng.int(-29, 29));
        const key = (x: number) => (how === "desc" ? -x : how === "abs" ? Math.abs(x) : Math.abs(x) % 10);
        // Distinct keys, so the order std::sort gives is the only one.
        if (new Set(v.map(key)).size < v.length) return null;
        const sorted = [...v].sort((a, b) => key(a) - key(b));
        const lambda = {
          desc: "[](int a, int b) { return a > b; }",
          abs: "[](int a, int b) { return std::abs(a) < std::abs(b); }",
          digit: "[](int a, int b) { return std::abs(a) % 10 < std::abs(b) % 10; }",
        }[how];
        const answer = sorted.join(" ");
        const wrong = mistakes(answer, [
          [...v].sort((a, b) => a - b).join(" "),
          [...sorted].reverse().join(" "),
          [...v].sort((a, b) => b - a).join(" "),
          sorted.map((x) => Math.abs(x)).join(" "),
        ]);
        if (wrong.length < 3) return null;
        return {
          ...cppProgram(
            cppMain(
              ["algorithm", "cstdio", "cstdlib", "vector"],
              [
                `std::vector<int> v{${v.join(", ")}};`,
                `std::sort(v.begin(), v.end(), ${lambda});`,
                'for (int x : v) std::printf("%d ", x);',
                'std::printf("\\n");',
              ],
            ),
            answer,
            {
              explanation: `The lambda says when a comes before b: ${
                how === "desc"
                  ? "when a is larger, so largest first"
                  : how === "abs"
                    ? "when a is nearer zero"
                    : "when a's last digit is smaller"
              }. Sorting moves the numbers and keeps their signs: ${answer}.`,
              hints: ["What does the lambda compare?", "It returns true when a should come first."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "cpp.stl.bounds",
    concept: "cpp.stl",
    slot: "stl-algorithms",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const v = Array.from({ length: rng.int(6, 8) }, () => rng.int(1, 12)).sort((a, b) => a - b);
        const x = rng.next() < 0.7 ? rng.pick(v) : rng.int(0, 13);
        const lo = v.filter((y) => y < x).length;
        const hi = v.filter((y) => y <= x).length;
        if (lo === 0 && hi === 0 && rng.next() < 0.7) return null;
        return cppProgram(
          cppMain(
            ["algorithm", "cstdio", "vector"],
            [
              `std::vector<int> v{${v.join(", ")}};`,
              `auto lo = std::lower_bound(v.begin(), v.end(), ${x}) - v.begin();`,
              `auto hi = std::upper_bound(v.begin(), v.end(), ${x}) - v.begin();`,
              'std::printf("%td %td\\n", lo, hi);',
            ],
          ),
          `${lo} ${hi}`,
          {
            explanation: `lower_bound gives the first position whose element is not less than ${x}: ${lo}, since ${lo} element${lo === 1 ? " is" : "s are"} smaller. upper_bound gives the first greater than ${x}: ${hi}. ${
              hi > lo
                ? `The ${hi - lo} copies of ${x} lie between.`
                : `${x} is not there, so both give the place it would go.`
            }`,
            hints: [
              "Count the elements less than the value, then those not greater.",
              "Both are positions, from 0 to the size.",
            ],
          },
        );
      });
    },
  }),
];

export const generators = generated(templates);
