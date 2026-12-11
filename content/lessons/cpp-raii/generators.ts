import "server-only";
import { mistakes } from "@/content/algebra";
import { cppMain, NOISY } from "@/content/cpp";
import { cppProgram, quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const NAMES = ["a", "b", "c", "d", "e", "f", "g", "h"];

/**
 * A main of local objects in blocks: its lines, and what it prints, worked
 * out as C++ does it: each object made at its line and dropped at the end
 * of its block, the last made first.
 */
function blocks(rng: Rng) {
  const names = rng.shuffle(NAMES).slice(0, rng.int(4, 5));
  const lines: string[] = [];
  const printed: string[] = [];
  const open: string[][] = [[]];
  const indent = () => "    ".repeat(open.length - 1);
  let depth = 0;
  for (const [i, name] of names.entries()) {
    // Open a block before some objects, and close one after others.
    if (i > 0 && depth < 2 && rng.next() < 0.45) {
      lines.push(`${indent()}{`);
      open.push([]);
      depth++;
    }
    lines.push(`${indent()}Noisy ${name}("${name}");`);
    open.at(-1)!.push(name);
    printed.push(`make ${name}`);
    if (depth > 0 && rng.next() < 0.5) {
      for (const n of open.pop()!.reverse()) printed.push(`drop ${n}`);
      depth--;
      lines.push(`${indent()}}`);
    }
  }
  while (open.length > 1) {
    for (const n of open.pop()!.reverse()) printed.push(`drop ${n}`);
    lines.push(`${indent()}}`);
  }
  for (const n of open.pop()!.reverse()) printed.push(`drop ${n}`);
  return { lines, printed, names };
}

const noisy = (body: string[], before: string[] = []) =>
  cppMain(["cstdio"], body, [...NOISY, ...(before.length ? ["", ...before] : [])]);

const templates: Generator[] = [
  // RAII.
  quick({
    id: "cpp.raii.blocks",
    concept: "cpp.raii",
    slot: "raii-lifetimes",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const { lines, printed, names } = blocks(rng);
        if (!lines.some((l) => l.trim() === "{")) return null;
        const answer = printed.join("\n");
        // Two slips: dropping in the order made, and dropping everything at the end of main.
        const made = printed.filter((p) => p.startsWith("make"));
        const fifo: string[] = [];
        {
          const open: string[][] = [[]];
          for (const l of lines) {
            const t = l.trim();
            if (t === "{") open.push([]);
            else if (t === "}") for (const n of open.pop()!) fifo.push(`drop ${n}`);
            else {
              const n = /Noisy (\w)/.exec(t)![1];
              open.at(-1)!.push(n);
              fifo.push(`make ${n}`);
            }
          }
          for (const n of open.pop()!) fifo.push(`drop ${n}`);
        }
        const atEnd = [...made, ...[...names].reverse().map((n) => `drop ${n}`)];
        const wrong = mistakes(answer, [fifo.join("\n"), atEnd.join("\n")]);
        if (wrong.length < 1) return null;
        return {
          ...cppProgram(noisy(lines), answer, {
            explanation:
              "Each object is made at the line that declares it and dropped at the closing brace of its own block, and the objects of a block are dropped in the reverse order they were made.",
            hints: ["Which objects does each closing brace drop?", "Within a block, the last made goes first."],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "cpp.raii.return",
    concept: "cpp.raii",
    slot: "raii-paths",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const k = rng.int(2, 6);
        const l = k + rng.int(2, 6);
        const n = rng.int(0, l + 3);
        const printed = ["make a"];
        if (n > l) printed.push("drop a");
        else if (n > k) printed.push("make b", "drop b", "drop a");
        else printed.push("make b", "make c", "drop c", "drop b", "drop a");
        const answer = printed.join("\n");
        const all = ["make a", "make b", "make c", "drop c", "drop b", "drop a"].join("\n");
        const wrong = mistakes(answer, [
          all,
          ["make a", "drop a"].join("\n"),
          ["make a", "make b", "drop b", "drop a"].join("\n"),
          ["make a", "make b", "drop a", "drop b"].join("\n"),
        ]);
        if (wrong.length < 3) return null;
        return {
          ...cppProgram(
            noisy(
              [`check(${n});`],
              [
                "void check(int n) {",
                '    Noisy a("a");',
                `    if (n > ${l}) return;`,
                '    Noisy b("b");',
                `    if (n > ${k}) return;`,
                '    Noisy c("c");',
                "}",
              ],
            ),
            answer,
            {
              explanation: `With n = ${n}, ${
                n > l
                  ? `n > ${l}, so the function returns straight after making a, and drops it.`
                  : n > k
                    ? `the first test fails but n > ${k}, so it returns after making a and b, dropping b then a.`
                    : "neither test returns early, so a, b and c are all made and dropped at the end, c first."
              } An object is dropped only if it was made, and a return drops everything made so far, last first.`,
              hints: ["Which return does the call reach, if any?", "Objects after that return are never made."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "cpp.raii.counts",
    concept: "cpp.raii",
    slot: "raii-lifetimes",
    seconds: 60,
    difficulty: 0.5,
    make(rng) {
      return retry(() => {
        const n = rng.int(3, 9);
        const stop = rng.int(1, n + 2);
        const runs = Math.min(n, stop + 1);
        const answer = `${1 + runs} ${runs}`;
        const wrong = mistakes(answer, [
          `${1 + runs} ${1 + runs}`,
          `${runs} ${runs}`,
          `${1 + n} ${n}`,
          `${1 + runs} 0`,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...cppProgram(
            cppMain(
              ["cstdio"],
              [
                "Tick outer;",
                `for (int i = 0; i < ${n}; ++i) {`,
                "    Tick t;",
                `    if (i == ${stop}) break;`,
                "}",
                'std::printf("%d %d\\n", made, gone);',
              ],
              [
                "int made = 0, gone = 0;",
                "",
                "struct Tick {",
                "    Tick() { ++made; }",
                "    ~Tick() { ++gone; }",
                "};",
              ],
            ),
            answer,
            {
              explanation: `Each pass of the loop makes a Tick and drops it at the end of the body, break included. The loop runs ${runs} ${
                runs === 1 ? "time" : "times"
              }${stop < n ? `, stopping when i is ${stop}` : ""}, so ${runs} are made and dropped. outer is made too, but is still alive when the counts are printed: ${1 + runs} made, ${runs} gone.`,
              hints: ["How many times does the body run?", "Is outer dropped before the printf?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "cpp.raii.throw",
    concept: "cpp.raii",
    slot: "raii-paths",
    seconds: 100,
    difficulty: 1,
    make(rng) {
      const depth = rng.int(2, 3);
      const throwAt = rng.int(1, depth);
      const names = rng.shuffle(NAMES).slice(0, 2 * depth);
      const before: string[] = [];
      const printed: string[] = [];
      for (let level = depth; level >= 1; level--) {
        const [x, y] = [names[2 * (level - 1)], names[2 * (level - 1) + 1]];
        const call = level < depth ? `    level${level + 1}();` : null;
        before.push(
          `void level${level}() {`,
          `    Noisy ${x}("${x}");`,
          ...(level === throwAt ? ['    throw std::runtime_error("stop");'] : call ? [call] : []),
          `    Noisy ${y}("${y}");`,
          "}",
          "",
        );
      }
      // Run it: make the first object of each level down to the throw; then drop them on the way back up.
      const made: string[] = [];
      for (let level = 1; level <= throwAt; level++) made.push(names[2 * (level - 1)]);
      for (const n of made) printed.push(`make ${n}`);
      for (const n of [...made].reverse()) printed.push(`drop ${n}`);
      printed.push("caught stop");
      return cppProgram(
        cppMain(
          ["cstdio", "stdexcept"],
          [
            "try {",
            "    level1();",
            "} catch (const std::exception& e) {",
            '    std::printf("caught %s\\n", e.what());',
            "}",
          ],
          [...NOISY, "", ...before.slice(0, -1)],
        ),
        printed.join("\n"),
        {
          explanation: `Each level makes its first object, then calls the next. Level ${throwAt} throws before making its second object, so no level gets that far. The exception unwinds level ${throwAt} back to level 1, dropping each first object on the way, the innermost first, and main catches it.`,
          hints: [
            "Which objects are made before the throw?",
            "Unwinding drops them innermost first, then main's catch runs.",
          ],
        },
      );
    },
  }),

  // Smart pointers.
  quick({
    id: "cpp.smart-pointers.count",
    concept: "cpp.smart-pointers",
    slot: "sp-shared",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const copies = rng.int(1, 3);
        const inner = rng.int(1, 2);
        const resets = rng.int(0, copies);
        const lines = [`auto a = std::make_shared<int>(${rng.int(1, 99)});`];
        const vars = ["b", "c", "d"].slice(0, copies);
        for (const v of vars) lines.push(`auto ${v} = a;`);
        lines.push("{");
        for (let i = 0; i < inner; i++) lines.push(`    auto t${i} = a;`);
        lines.push('    std::printf("%ld ", a.use_count());', "}");
        for (const v of vars.slice(0, resets)) lines.push(`${v}.reset();`);
        lines.push('std::printf("%ld\\n", a.use_count());');
        const first = 1 + copies + inner;
        const second = 1 + copies - resets;
        const answer = `${first} ${second}`;
        const wrong = mistakes(answer, [
          `${first} ${first}`,
          `${first - inner} ${second}`,
          `${first} ${second + inner}`,
          `${first} ${1 + copies}`,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...cppProgram(cppMain(["cstdio", "memory"], lines), answer, {
            explanation: `a and its ${copies} ${copies === 1 ? "copy" : "copies"} make ${1 + copies} owners, and the block adds ${inner} more: ${first}. At the closing brace the block's copies go, and ${resets} ${
              resets === 1 ? "reset" : "resets"
            } take away ${resets}, leaving ${second}.`,
            hints: ["Every shared_ptr holding the int counts.", "The block's copies are dropped at its closing brace."],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "cpp.smart-pointers.drop-time",
    concept: "cpp.smart-pointers",
    slot: "sp-unique",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const kind = rng.pick(["reset", "move", "assign"] as const);
        const [x, y] = rng.shuffle(["tensor", "buffer", "socket", "file", "cache", "lock", "model", "batch"]);
        const lines = [`auto p = std::make_unique<Noisy>("${x}");`];
        const printed = [`make ${x}`];
        if (kind === "reset") {
          lines.push("p.reset();", 'std::printf("after reset\\n");');
          printed.push(`drop ${x}`, "after reset");
        } else if (kind === "move") {
          lines.push(
            "{",
            "    auto q = std::move(p);",
            '    std::printf("moved\\n");',
            "}",
            'std::printf("after block\\n");',
          );
          printed.push("moved", `drop ${x}`, "after block");
        } else {
          lines.push(`p = std::make_unique<Noisy>("${y}");`, 'std::printf("assigned\\n");');
          printed.push(`make ${y}`, `drop ${x}`, "assigned", `drop ${y}`);
        }
        const answer = printed.join("\n");
        const late = [...printed.filter((l) => !l.startsWith("drop")), ...printed.filter((l) => l.startsWith("drop"))];
        const early = [
          printed[0],
          ...printed.filter((l) => l.startsWith("drop")),
          ...printed.slice(1).filter((l) => !l.startsWith("drop")),
        ];
        const wrong = mistakes(answer, [
          late.join("\n"),
          early.join("\n"),
          printed.filter((l) => !l.startsWith("drop")).join("\n"),
        ]);
        if (wrong.length < 3) return null;
        const why =
          kind === "reset"
            ? `p.reset() deletes ${x} at once, before the next line prints.`
            : kind === "move"
              ? `std::move hands ${x} to q, so ${x} is deleted when q goes at the closing brace, after moved and before after block. p, now empty, deletes nothing at the end.`
              : `Assigning a new unique_ptr to p makes ${y} first, then p deletes the ${x} it owned. ${y} is deleted when p goes at the end of main.`;
        return {
          ...cppProgram(cppMain(["cstdio", "memory"], lines, NOISY), answer, {
            explanation: `A unique_ptr deletes its object when it lets go of it. ${why}`,
            hints: ["When does the owner of each object let go of it?", "An empty unique_ptr deletes nothing."],
          }),
          wrong,
        };
      });
    },
  }),
  short({
    id: "cpp.smart-pointers.vector-count",
    concept: "cpp.smart-pointers",
    slot: "sp-shared",
    seconds: 80,
    difficulty: 0.5,
    make(rng) {
      const pushes = rng.int(3, 6);
      const pops = rng.int(1, pushes - 1);
      const extra = rng.int(0, 2);
      const lines = [
        "auto t = std::make_shared<int>(0);",
        "std::vector<std::shared_ptr<int>> cache;",
        `for (int i = 0; i < ${pushes}; ++i) cache.push_back(t);`,
        `for (int i = 0; i < ${pops}; ++i) cache.pop_back();`,
        ...Array.from({ length: extra }, (_, i) => `auto u${i} = cache.back();`),
        'std::printf("%ld ", t.use_count());',
        "cache.clear();",
        'std::printf("%ld\\n", t.use_count());',
      ];
      const first = 1 + pushes - pops + extra;
      return cppProgram(cppMain(["cstdio", "memory", "vector"], lines), `${first} ${1 + extra}`, {
        explanation: `t is one owner and each element of the vector another: 1 + ${pushes} - ${pops} = ${1 + pushes - pops}${
          extra ? `, and ${extra} more ${extra === 1 ? "copy" : "copies"} of the last element make ${first}` : ""
        }. clear() drops every element, leaving t${extra ? " and the copies" : ""}: ${1 + extra}.`,
        hints: [
          "Every shared_ptr holding the int is an owner, the vector's elements included.",
          "clear() drops the elements.",
        ],
      });
    },
  }),
];

export const generators = generated(templates);
