import "server-only";
import { mistakes } from "@/content/algebra";
import { cProgram, number, program, quick, retry, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/** A C program with stdio and stdlib included: functions before main, then main's lines. */
const cMain = (body: string[], before: string[] = []) =>
  `#include <stdio.h>\n#include <stdlib.h>\n\n${before.length ? before.join("\n") + "\n\n" : ""}int main(void) {\n${body
    .map((l) => `    ${l}`)
    .join("\n")}\n    return 0;\n}\n`;

const fenced = (lines: string[]) => "```c\n" + lines.join("\n") + "\n```";

const TYPES = [
  { type: "char", size: 1 },
  { type: "short", size: 2 },
  { type: "int", size: 4 },
  { type: "long", size: 8 },
  { type: "double", size: 8 },
] as const;

const NAMES = ["parse", "load", "check", "draw", "send", "read", "step", "merge", "split", "score"];

/** A well-formed trace of calls and returns that ends with only main left, and the deepest it goes, main counted. */
function trace(rng: Rng): { events: string[]; deepest: number } {
  const events: string[] = [];
  let depth = 1;
  let deepest = 1;
  const calls = rng.int(4, 7);
  let made = 0;
  while (made < calls || depth > 1) {
    if (made < calls && (depth === 1 || rng.int(0, 2) > 0)) {
      events.push(`call ${rng.pick(NAMES)}`);
      made++;
      depth++;
      deepest = Math.max(deepest, depth);
    } else {
      events.push("return");
      depth--;
    }
  }
  return { events, deepest };
}

const templates: Generator[] = [
  // The stack.
  quick({
    id: "sys.stack.frames",
    concept: "sys.stack",
    slot: "mem-frames",
    seconds: 45,
    make(rng) {
      if (rng.int(0, 1) === 0) {
        const chain = rng.shuffle([...NAMES]).slice(0, rng.int(2, 5));
        const value = chain.length + 1;
        const said = ["main", ...chain].map((f) => `\`${f}\``);
        const item = number(
          `${said
            .slice(0, -1)
            .map((f, i) => `${f} calls ${said[i + 1]}`)
            .join(
              ", ",
            )}, and none has returned. While ${said[said.length - 1]} runs, how many frames are on the stack?`,
          value,
          {
            check: `len(${JSON.stringify(["main", ...chain])})`,
            explanation: `Every call still running has a frame of its own: ${["main", ...chain].join(", ")}. That makes ${value}, with ${chain[chain.length - 1]}'s on top.`,
            hints: ["A frame is popped only when its call returns.", "Count main too."],
          },
        );
        return { ...item, wrong: mistakes(String(value), [value - 1, value + 1, 1].map(String)) };
      }
      const n = rng.int(3, 12);
      const value = n + 2;
      const item = number(
        `\`main\` calls \`sum_to(${n})\`, which returns 0 when its \`n\` is 0 and otherwise calls \`sum_to(n - 1)\`. While \`sum_to(0)\` runs, how many frames are on the stack, \`main\`'s included?`,
        value,
        {
          check: `len(range(${n}, -1, -1)) + 1`,
          explanation: `sum_to(${n}) down to sum_to(0) are ${n + 1} calls, all still running, and main's frame is beneath them: ${n + 1} + 1 = ${value}.`,
          hints: [`List the calls from sum_to(${n}) down to sum_to(0).`, "Then add main."],
        },
      );
      return { ...item, wrong: mistakes(String(value), [n, n + 1, n + 3].map(String)) };
    },
  }),
  quick({
    id: "sys.stack.locals",
    concept: "sys.stack",
    slot: "mem-frames",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const x = rng.int(2, 9);
        const a = rng.int(1, 5);
        const b = rng.int(2, 4);
        const changed = x + a;
        const result = changed * b;
        const answer = `${x} ${result}`;
        const wrong = mistakes(answer, [
          `${changed} ${result}`,
          `${x} ${x * b}`,
          `${changed} ${changed * b + a}`,
          `${result} ${result}`,
        ]);
        if (wrong.length < 3) return null;
        const name = rng.pick(["bump", "grow", "step", "lift"]);
        return {
          ...cProgram(
            cMain(
              [`int x = ${x};`, `int y = ${name}(x);`, 'printf("%d %d\\n", x, y);'],
              [`int ${name}(int x) {`, `    x = x + ${a};`, `    return x * ${b};`, "}"],
            ),
            answer,
            {
              explanation: `${name}'s x is a parameter in ${name}'s own frame, a copy of main's ${x}. It becomes ${changed} and ${name} returns ${changed} × ${b} = ${result}, but main's x, in main's frame, is still ${x}.`,
              hints: [
                "Each call has its own frame with its own variables.",
                `Does changing ${name}'s x change main's x?`,
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "sys.stack.frame-bytes",
    concept: "sys.stack",
    slot: "mem-frames",
    seconds: 50,
    make(rng) {
      const picked = rng.shuffle([...TYPES]).slice(0, 2);
      const k = rng.int(5, 20);
      const names = rng.shuffle(["a", "b", "c", "n", "x", "t"]).slice(0, 2);
      const value = picked[0].size + picked[1].size + k;
      const decls = [`${picked[0].type} ${names[0]};`, `${picked[1].type} ${names[1]};`, `char buf[${k}];`];
      const item = number(
        `A function's local variables are ${decls.map((d) => `\`${d}\``).join(", ")}. Leaving out padding, how many bytes do they take in its frame on 64-bit Linux?`,
        value,
        {
          check: `${picked[0].size} + ${picked[1].size} + ${k}`,
          explanation: `A ${picked[0].type} takes ${picked[0].size}, a ${picked[1].type} ${picked[1].size}, and an array of ${k} chars ${k}: ${picked[0].size} + ${picked[1].size} + ${k} = ${value}.`,
          hints: ["How many bytes is each type on 64-bit Linux?", "An array of chars takes a byte for each char."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [3, value - k + 1, picked[0].size + picked[1].size, value + 8].map(String)),
      };
    },
  }),
  short({
    id: "sys.stack.halving",
    concept: "sys.stack",
    slot: "mem-depth",
    seconds: 90,
    make(rng) {
      const d = rng.pick([2, 3, 10]);
      const n = d === 10 ? rng.int(1000, 99999) : rng.int(30, 2000);
      const values: number[] = [];
      for (let m = n; ; m = Math.floor(m / d)) {
        values.push(m);
        if (m === 0) break;
      }
      return number(
        `\`int f(int n) { if (n == 0) return 0; return 1 + f(n / ${d}); }\` is called as \`f(${n})\`. At its deepest, how many frames of \`f\` are on the stack?`,
        values.length,
        {
          check: `(lambda f: f(f, ${n}))(lambda f, n: 1 if n == 0 else 1 + f(f, n // ${d}))`,
          explanation: `Each call divides n by ${d}, dropping the fraction, until it reaches 0: ${values.map((v) => `f(${v})`).join(", ")}. All of them are running at once when f(0) starts, so the deepest point has ${values.length} frames of f.`,
          hints: [`List the values of n, dividing by ${d} each time.`, "Count f(0) too."],
        },
      );
    },
  }),
  short({
    id: "sys.stack.count",
    concept: "sys.stack",
    slot: "mem-depth",
    seconds: 90,
    make(rng) {
      const n = rng.int(2, 5);
      const kind = rng.pick(["before", "after", "both"] as const);
      const down = Array.from({ length: n }, (_, i) => n - i);
      const up = [...down].reverse();
      const printed = { before: down, after: up, both: [...down, ...up] }[kind];
      const name = rng.pick(["count", "walk", "echo"]);
      const body = [
        `void ${name}(int n) {`,
        "    if (n == 0) {",
        "        return;",
        "    }",
        ...(kind !== "after" ? ['    printf("%d ", n);'] : []),
        `    ${name}(n - 1);`,
        ...(kind !== "before" ? ['    printf("%d ", n);'] : []),
        "}",
      ];
      return cProgram(cMain([`${name}(${n});`, 'printf("\\n");'], body), printed.join(" "), {
        explanation:
          kind === "before"
            ? `Each call prints its n before calling ${name}(n − 1), so the numbers come out on the way down: ${down.join(", ")}.`
            : kind === "after"
              ? `Each call first calls ${name}(n − 1) and waits, and prints its n only once that returns. So nothing is printed on the way down, and the frames print as they finish, the last called first: ${up.join(", ")}.`
              : `Each call prints its n, calls ${name}(n − 1) and waits, then prints its n again. On the way down that gives ${down.join(", ")}; then the frames finish in reverse order, giving ${up.join(", ")}.`,
        hints: [
          "Each call keeps its own n in its frame while it waits.",
          "Code after the recursive call runs only once that call has returned.",
        ],
      });
    },
  }),
  slow({
    id: "sys.stack.write",
    concept: "sys.stack",
    slot: "mem-depth",
    make(rng) {
      const kind = rng.pick(["depth", "sum", "brackets"] as const);
      if (kind === "depth") {
        const { events, deepest } = trace(rng);
        return program(
          `A trace of a program lists its events in order, each \`"call <name>"\` or \`"return"\`, starting with only \`main\` on the stack. Define \`max_depth(events)\` that returns the most frames the stack ever held, \`main\`'s included. Then print \`max_depth(${JSON.stringify(events).replace(/","/g, '", "')})\`.`,
          {
            fileName: "depth.py",
            starterCode: "def max_depth(events):\n    return 1\n",
            tests: `def test_no_calls():\n    expect_equal(max_depth([]), 1)\n\n\ndef test_chain():\n    expect_equal(max_depth(["call a", "call b", "return", "return"]), 3)\n\n\ndef test_siblings():\n    expect_equal(max_depth(["call a", "return", "call b", "return"]), 2)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${deepest}\n`)})\n`,
          },
          `def max_depth(events):\n    depth = 1\n    deepest = 1\n    for event in events:\n        if event == "return":\n            depth -= 1\n        else:\n            depth += 1\n            deepest = max(deepest, depth)\n    return deepest\n\n\nprint(max_depth(${JSON.stringify(events).replace(/","/g, '", "')}))\n`,
          ["A call pushes a frame and a return pops one.", "Keep the current depth and the largest seen."],
        );
      }
      if (kind === "sum") {
        const xs = [rng.int(1, 9), [rng.int(1, 9), [rng.int(1, 9), rng.int(1, 9)]], [], rng.int(1, 9)];
        const flat = JSON.stringify(xs).match(/\d+/g)!.map(Number);
        const total = flat.reduce((s, x) => s + x, 0);
        const shown = JSON.stringify(xs).replace(/,/g, ", ");
        return program(
          `Define \`deep_sum(nested)\` that returns the sum of all the numbers in a list of numbers and lists, nested to any depth, without recursion, so that a list nested deeper than Python's limit of about a thousand calls cannot overflow the stack: keep your own stack of lists still to add up. Then print \`deep_sum(${shown})\`.`,
          {
            fileName: "deep_sum.py",
            starterCode: "def deep_sum(nested):\n    return 0\n",
            tests: `def test_flat():\n    expect_equal(deep_sum([]), 0)\n    expect_equal(deep_sum([1, 2, 3]), 6)\n\n\ndef test_nested():\n    expect_equal(deep_sum([[1, [2]], [[[3]]]]), 6)\n\n\ndef test_very_deep():\n    deep = [1]\n    for _ in range(1500):\n        deep = [deep, 1]\n    expect_equal(deep_sum(deep), 1501)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${total}\n`)})\n`,
          },
          `def deep_sum(nested):\n    total = 0\n    stack = [nested]\n    while stack:\n        for x in stack.pop():\n            if isinstance(x, list):\n                stack.append(x)\n            else:\n                total += x\n    return total\n\n\nprint(deep_sum(${shown}))\n`,
          [
            "Start with a stack holding the whole list.",
            "Pop a list, add its numbers, and push the lists inside it for later.",
          ],
        );
      }
      const text = rng.pick(["(a[b]{c})", "([)]", "{[()()]}", "((x)", "[{}](())", "a(b]c", "{{[[(())]]}}", ")("]);
      const ok = (() => {
        const stack: string[] = [];
        const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
        for (const c of text) {
          if ("([{".includes(c)) stack.push(c);
          else if (c in pairs && stack.pop() !== pairs[c]) return false;
        }
        return stack.length === 0;
      })();
      return program(
        `Brackets balance when each closing one matches the latest opening one not yet closed, as calls and returns do. Define \`balanced(text)\` that returns whether the brackets \`()\`, \`[]\` and \`{}\` in \`text\` balance, ignoring every other character, using a list as a stack. Then print \`balanced(${JSON.stringify(text)})\`.`,
        {
          fileName: "balanced.py",
          starterCode: "def balanced(text):\n    return True\n",
          tests: `def test_balanced():\n    expect_equal(balanced(""), True)\n    expect_equal(balanced("f(x[0])"), True)\n    expect_equal(balanced("{()[]}"), True)\n\n\ndef test_unbalanced():\n    expect_equal(balanced("("), False)\n    expect_equal(balanced(")"), False)\n    expect_equal(balanced("(]"), False)\n    expect_equal(balanced("([)]"), False)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${ok ? "True" : "False"}\n`)})\n`,
        },
        `def balanced(text):\n    pairs = {")": "(", "]": "[", "}": "{"}\n    stack = []\n    for c in text:\n        if c in "([{":\n            stack.append(c)\n        elif c in pairs:\n            if not stack or stack.pop() != pairs[c]:\n                return False\n    return not stack\n\n\nprint(balanced(${JSON.stringify(text)}))\n`,
        [
          "Push each opening bracket.",
          "A closing bracket must match the one on top, which you pop; at the end the stack must be empty.",
        ],
      );
    },
  }),

  // The heap.
  quick({
    id: "sys.heap.bytes",
    concept: "sys.heap",
    slot: "mem-heap",
    seconds: 40,
    make(rng) {
      const { type, size } = rng.pick(TYPES);
      const n = rng.int(6, 60);
      const value = n * size;
      const item = number(
        `With \`n\` equal to ${n}, how many bytes does \`malloc(n * sizeof(${type}))\` ask for on 64-bit Linux?`,
        value,
        {
          check: `${n} * ${size}`,
          explanation: `malloc counts bytes, and a ${type} is ${size} ${size === 1 ? "byte" : "bytes"}, so room for ${n} of them is ${n} × ${size} = ${value}.`,
          hints: [`How big is a ${type}?`, "malloc's argument is a number of bytes."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [n, n + size, value * 2, n * (size === 4 ? 8 : 4)].map(String)),
      };
    },
  }),
  quick({
    id: "sys.heap.sum",
    concept: "sys.heap",
    slot: "mem-heap",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const n = rng.int(3, 6);
        const a = rng.int(2, 5);
        const b = rng.int(0, 4);
        const xs = Array.from({ length: n }, (_, i) => a * i + b);
        const total = xs.reduce((s, x) => s + x, 0);
        const wrong = mistakes(
          String(total),
          [total - xs[n - 1], total + a * n + b, total - b * n, total + a].map(String),
        );
        if (wrong.length < 3) return null;
        return {
          ...cProgram(
            cMain([
              `int n = ${n};`,
              "int *xs = malloc(n * sizeof(int));",
              "for (int i = 0; i < n; i++) {",
              `    xs[i] = ${a} * i + ${b};`,
              "}",
              "int total = 0;",
              "for (int i = 0; i < n; i++) {",
              "    total += xs[i];",
              "}",
              "free(xs);",
              'printf("%d\\n", total);',
            ]),
            String(total),
            {
              explanation: `The block holds ${xs.join(", ")}, for i from 0 to ${n - 1}, which add to ${total}. total is a local on the stack, so printing it after free is safe.`,
              hints: [`What is ${a} * i + ${b} for i from 0 to ${n - 1}?`, "Add them up."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "sys.heap.shared",
    concept: "sys.heap",
    slot: "mem-heap",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const xs = [rng.int(1, 9), rng.int(1, 9), rng.int(1, 9)];
        const i = rng.int(0, 2);
        const v = rng.int(10, 40);
        const after = [...xs];
        after[i] = v;
        const j = (i + 1) % 3;
        const answer = `${after[i]} ${after[j]}`;
        const wrong = mistakes(answer, [
          `${xs[i]} ${xs[j]}`,
          `${xs[i]} ${after[j]}`,
          `${v} ${v}`,
          `${after[j]} ${after[i]}`,
        ]);
        if (wrong.length < 3 || new Set(xs).size < 3) return null;
        return {
          ...cProgram(
            cMain([
              "int *a = malloc(3 * sizeof(int));",
              "int *b = a;",
              ...xs.map((x, k) => `a[${k}] = ${x};`),
              `b[${i}] = ${v};`,
              `printf("%d %d\\n", a[${i}], b[${j}]);`,
              "free(a);",
            ]),
            answer,
            {
              explanation: `b = a copies the address, not the block, so a and b point at the same three ints. Setting b[${i}] to ${v} sets a[${i}] too, and b[${j}] is still ${after[j]}.`,
              hints: ["Does int *b = a; make a second block?", "a and b are two names for the same memory."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "sys.heap.left",
    concept: "sys.heap",
    slot: "mem-heap",
    seconds: 100,
    make(rng) {
      return retry(() => {
        const sizes = rng.shuffle([4, 8, 12, 16, 24, 32, 40, 64]).slice(0, 4);
        const [s1, s2, s3, s4] = sizes;
        const kind = rng.int(0, 2);
        const lines =
          kind === 0
            ? [
                `char *a = malloc(${s1});`,
                `char *b = malloc(${s2});`,
                "free(a);",
                `a = malloc(${s3});`,
                "char *c = b;",
                "free(c);",
                `char *d = malloc(${s4});`,
              ]
            : kind === 1
              ? [
                  `char *a = malloc(${s1});`,
                  "char *b = a;",
                  `a = malloc(${s2});`,
                  "free(b);",
                  `char *c = malloc(${s3});`,
                  "free(a);",
                  `a = malloc(${s4});`,
                ]
              : [
                  `char *a = malloc(${s1});`,
                  `char *b = malloc(${s2});`,
                  `char *c = malloc(${s3});`,
                  "free(b);",
                  "b = c;",
                  "free(b);",
                  `c = malloc(${s4});`,
                ];
        const left = [s3 + s4, s3 + s4, s1 + s4][kind];
        const freed = [
          `the first ${s1} through a, and the ${s2} that b points at through c, which holds the same address`,
          `the ${s1} through b, which kept its address, and the ${s2} through a`,
          `the ${s2} through b, and the ${s3} through b again, once b holds c's address`,
        ][kind];
        const kept = [`a's new ${s3} and d's ${s4}`, `c's ${s3} and a's newest ${s4}`, `a's ${s1} and c's new ${s4}`][
          kind
        ];
        return number(
          `After these lines run, how many bytes are still allocated on the heap?\n\n${fenced(lines)}`,
          left,
          {
            check: String(left),
            explanation: `Follow the blocks, not the names. Two blocks are freed: ${freed}. That leaves ${kept}: ${left} bytes.`,
            hints: [
              "Follow each block, not each name.",
              "Copying a pointer copies an address: freeing through the copy frees the same block.",
            ],
          },
        );
      });
    },
  }),
  short({
    id: "sys.heap.grows",
    concept: "sys.heap",
    slot: "mem-heap",
    seconds: 100,
    make(rng) {
      const start = rng.pick([1, 2, 3]);
      const count = rng.int(5, 40);
      let cap = start;
      let grows = 0;
      for (let n = 0; n < count; n++) {
        if (n === cap) {
          cap *= 2;
          grows++;
        }
      }
      return cProgram(
        cMain([
          `int cap = ${start}, n = 0, grows = 0;`,
          "int *xs = malloc(cap * sizeof(int));",
          `for (int i = 0; i < ${count}; i++) {`,
          "    if (n == cap) {",
          "        cap = cap * 2;",
          "        xs = realloc(xs, cap * sizeof(int));",
          "        grows++;",
          "    }",
          "    xs[n] = i;",
          "    n++;",
          "}",
          'printf("%d %d %d\\n", n, cap, grows);',
          "free(xs);",
        ]),
        `${count} ${cap} ${grows}`,
        {
          explanation: `${count} ints are added, so n ends at ${count}. The room starts at ${start} and doubles whenever it is full, ${grows} ${grows === 1 ? "time" : "times"}, ending at ${cap}, the first doubling of ${start} that holds ${count}.`,
          hints: ["When is n equal to cap?", `List cap's values, starting from ${start}, as the ints arrive.`],
        },
      );
    },
  }),
  slow({
    id: "sys.heap.write",
    concept: "sys.heap",
    slot: "mem-heap",
    make(rng) {
      const kind = rng.pick(["arena", "first fit"] as const);
      if (kind === "arena") {
        const size = rng.int(10, 30);
        const asks = [rng.int(3, 9), rng.int(3, 9), rng.int(3, 12)];
        let used = 0;
        const got = asks.map((n) => {
          if (used + n > size) return "None";
          const at = used;
          used += n;
          return String(at);
        });
        return program(
          `An arena allocator hands out blocks from one region one after another and frees them all at once. Define a class \`Arena\` whose \`__init__(self, size)\` makes a \`bytearray\` of \`size\` bytes, whose \`alloc(self, n)\` returns the address, an index into it, of the next \`n\` bytes not yet handed out, or \`None\` if too few are left, and whose \`reset(self)\` makes the whole region free again. Then, with \`arena = Arena(${size})\`, print \`arena.alloc(${asks[0]})\`, \`arena.alloc(${asks[1]})\` and \`arena.alloc(${asks[2]})\` on one line.`,
          {
            fileName: "arena.py",
            starterCode:
              "class Arena:\n    def __init__(self, size):\n        self.memory = bytearray(size)\n\n    def alloc(self, n):\n        return None\n\n    def reset(self):\n        pass\n",
            tests: `def test_in_order():\n    arena = Arena(16)\n    expect_equal(arena.alloc(3), 0)\n    expect_equal(arena.alloc(5), 3)\n\n\ndef test_full():\n    arena = Arena(8)\n    expect_equal(arena.alloc(6), 0)\n    expect_equal(arena.alloc(3), None)\n    expect_equal(arena.alloc(2), 6)\n\n\ndef test_reset():\n    arena = Arena(4)\n    arena.alloc(4)\n    arena.reset()\n    expect_equal(arena.alloc(4), 0)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${got.join(" ")}\n`)})\n`,
          },
          `class Arena:\n    def __init__(self, size):\n        self.memory = bytearray(size)\n        self.used = 0\n\n    def alloc(self, n):\n        if self.used + n > len(self.memory):\n            return None\n        address = self.used\n        self.used += n\n        return address\n\n    def reset(self):\n        self.used = 0\n\n\narena = Arena(${size})\nprint(arena.alloc(${asks[0]}), arena.alloc(${asks[1]}), arena.alloc(${asks[2]}))\n`,
          [
            "Keep one number: how many bytes have been handed out.",
            "alloc hands out the bytes from there, if there are enough.",
          ],
        );
      }
      const total = rng.pick([32, 48, 64]);
      const used: [number, number][] = [];
      let at = rng.pick([0, 4, 8]);
      while (used.length < 3 && at < total - 8) {
        const size = rng.pick([4, 8, 12]);
        if (at + size > total) break;
        used.push([at, size]);
        at += size + rng.pick([0, 4, 8, 12]);
      }
      const n = rng.pick([4, 8, 12, 16]);
      let answer: number | null = null;
      let start = 0;
      for (const [s, size] of [...used, [total, 0] as [number, number]]) {
        if (s - start >= n) {
          answer = start;
          break;
        }
        start = Math.max(start, s + size);
      }
      const shown = `[${used.map(([s, size]) => `(${s}, ${size})`).join(", ")}]`;
      return program(
        `A simple malloc keeps a list of the blocks in use, each a tuple \`(start, size)\`, sorted by start, in a heap of \`total\` bytes. Define \`first_fit(used, total, n)\`, which returns the lowest address where \`n\` bytes in a row are free, or \`None\` if there is no such gap. Then print \`first_fit(${shown}, ${total}, ${n})\`.`,
        {
          fileName: "first_fit.py",
          starterCode: "def first_fit(used, total, n):\n    return None\n",
          tests: `def test_empty_heap():\n    expect_equal(first_fit([], 16, 16), 0)\n    expect_equal(first_fit([], 16, 17), None)\n\n\ndef test_gap_between():\n    expect_equal(first_fit([(0, 4), (12, 4)], 16, 8), 4)\n    expect_equal(first_fit([(0, 4), (12, 4)], 16, 9), None)\n\n\ndef test_gap_at_the_start_and_end():\n    expect_equal(first_fit([(8, 4)], 32, 8), 0)\n    expect_equal(first_fit([(0, 8)], 32, 20), 8)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${answer === null ? "None" : answer}\n`)})\n`,
        },
        `def first_fit(used, total, n):\n    start = 0\n    for block_start, size in used + [(total, 0)]:\n        if block_start - start >= n:\n            return start\n        start = max(start, block_start + size)\n    return None\n\n\nprint(first_fit(${shown}, ${total}, ${n}))\n`,
        [
          "Walk the blocks in order, keeping the first address after the last block you have passed.",
          "Treat the end of the heap as one more block, at total, so the last gap is checked too.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
