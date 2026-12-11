import "server-only";
import { mistakes } from "@/content/algebra";
import { number, program, quick, retry, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const fenced = (lines: string[]) => "```c\n" + lines.join("\n") + "\n```";
const report = (lines: string[]) => "```\n" + lines.join("\n") + "\n```";

const TYPES = [
  { type: "char", size: 1 },
  { type: "short", size: 2 },
  { type: "int", size: 4 },
  { type: "long", size: 8 },
  { type: "double", size: 8 },
] as const;

const NAMES = ["buf", "line", "row", "item", "word", "node", "cell", "entry"];

const templates: Generator[] = [
  // Memory bugs.
  quick({
    id: "sys.memory-bugs.leaked",
    concept: "sys.memory-bugs",
    slot: "mb-bugs",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const n = rng.int(3, 12);
        const size = rng.pick([16, 24, 32, 48, 64, 100, 128, 256]);
        const name = rng.pick(NAMES);
        const value = n * size;
        const wrong = mistakes(String(value), [size, n, value - size, 2 * value].map(String));
        if (wrong.length < 3) return null;
        const item = number(
          `How many bytes has this C program leaked when its loop ends?\n\n${fenced([
            `for (int i = 0; i < ${n}; i++) {`,
            `    char *${name} = malloc(${size});`,
            `    ${name}[0] = 'x';`,
            "}",
          ])}`,
          value,
          {
            check: `${n} * ${size}`,
            explanation: `Each of the ${n} passes asks for ${size} bytes and frees none of them. ${name} is overwritten on the next pass, or goes out of scope at the end, so nothing can free them afterwards: ${n} × ${size} = ${value} bytes leaked.`,
            hints: ["How many times does malloc run?", "Is any block freed?"],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  quick({
    id: "sys.memory-bugs.last-index",
    concept: "sys.memory-bugs",
    slot: "mb-bugs",
    seconds: 40,
    make(rng) {
      return retry(() => {
        const { type, size } = rng.pick(TYPES);
        const n = rng.int(3, 40);
        const name = rng.pick(["xs", "ys", "vals", "data", "buf"]);
        const value = n - 1;
        const wrong = mistakes(String(value), [n, n + 1, n * size - 1, n - 2].map(String));
        if (wrong.length < 3) return null;
        const item = number(
          `After \`${type} *${name} = malloc(${n} * sizeof(${type}));\`, what is the largest index \`i\` for which \`${name}[i]\` is inside the block?`,
          value,
          {
            check: `${n} - 1`,
            explanation: `The block holds ${n} ${type}s, at indexes 0 to ${n} − 1 = ${value}. ${name}[${n}] is the first ${type} past the end, and writing it is a buffer overflow.`,
            hints: ["Indexes count elements from 0.", `How many ${type}s does the block hold?`],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  short({
    id: "sys.memory-bugs.left",
    concept: "sys.memory-bugs",
    slot: "mb-bugs",
    seconds: 90,
    make(rng) {
      return retry(() => {
        const n = rng.int(5, 12);
        const k = rng.int(2, 4);
        const r = rng.int(0, k - 1);
        const size = rng.pick([16, 32, 40, 64, 100]);
        const kept = Array.from({ length: n }, (_, i) => i).filter((i) => i % k !== r);
        if (kept.length === 0 || kept.length === n) return null;
        const value = kept.length * size;
        return number(
          `How many bytes does this C program leak?\n\n${fenced([
            `for (int i = 0; i < ${n}; i++) {`,
            `    char *buf = malloc(${size});`,
            `    if (i % ${k} == ${r}) {`,
            "        free(buf);",
            "    }",
            "}",
          ])}`,
          value,
          {
            check: `sum(${size} for i in range(${n}) if i % ${k} != ${r})`,
            explanation: `Only the passes with i % ${k} equal to ${r} free their block. The other ${kept.length} passes, i = ${kept.join(", ")}, lose theirs when buf is overwritten, so ${kept.length} × ${size} = ${value} bytes leak.`,
            hints: [
              "Which values of i free their block?",
              "Count the passes that do not, and multiply by the block's size.",
            ],
          },
        );
      });
    },
  }),
  slow({
    id: "sys.memory-bugs.write",
    concept: "sys.memory-bugs",
    slot: "mb-ownership",
    make(rng) {
      if (rng.pick([true, false])) {
        const names = ["a", "b", "c"];
        const events: string[] = [];
        const live = new Map<string, number>();
        for (const name of names) {
          const n = rng.pick([8, 16, 24, 32, 64]);
          events.push(`malloc ${name} ${n}`);
          live.set(name, n);
        }
        const gone = rng.shuffle([...names]).slice(0, rng.int(1, 2));
        for (const name of gone) {
          events.push(`free ${name}`);
          live.delete(name);
        }
        const total = [...live.values()].reduce((s, n) => s + n, 0);
        const shown = JSON.stringify(events).replace(/","/g, '", "');
        return program(
          `A leak checker reads a log of a program's heap, each event \`"malloc <name> <bytes>"\` or \`"free <name>"\`. Define \`in_use(events)\` that returns how many bytes are still allocated at the end, and raises \`ValueError\` on a free of a name that is not allocated, a double free or a free of nothing. Then print \`in_use(${shown})\`.`,
          {
            fileName: "leaks.py",
            starterCode: "def in_use(events):\n    return 0\n",
            tests: `def test_nothing():\n    expect_equal(in_use([]), 0)\n\n\ndef test_leak():\n    expect_equal(in_use(["malloc x 16", "malloc y 8", "free x"]), 8)\n\n\ndef test_all_freed():\n    expect_equal(in_use(["malloc x 4", "free x", "malloc x 12", "free x"]), 0)\n\n\ndef test_double_free():\n    with expect_raises(ValueError):\n        in_use(["malloc x 4", "free x", "free x"])\n\n\ndef test_free_of_nothing():\n    with expect_raises(ValueError):\n        in_use(["free y"])\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${total}\n`)})\n`,
          },
          `def in_use(events):\n    blocks = {}\n    for event in events:\n        parts = event.split()\n        if parts[0] == "malloc":\n            blocks[parts[1]] = int(parts[2])\n        elif parts[1] in blocks:\n            del blocks[parts[1]]\n        else:\n            raise ValueError(f"free of {parts[1]}, which is not allocated")\n    return sum(blocks.values())\n\n\nprint(in_use(${shown}))\n`,
          [
            "Keep a dictionary from each allocated name to its size.",
            "A free removes a name; a free of a name not there is the error.",
          ],
        );
      }
      const names = rng.shuffle(["a", "b", "c"]);
      const kind = rng.pick(["double free", "use after free", "invalid free"] as const);
      const events = [`malloc ${names[0]}`, `malloc ${names[1]}`, `use ${names[0]}`, `free ${names[0]}`];
      if (kind === "double free") events.push(`use ${names[1]}`, `free ${names[0]}`);
      if (kind === "use after free") events.push(`free ${names[1]}`, `use ${names[0]}`);
      if (kind === "invalid free") events.push(`use ${names[1]}`, `free ${names[2]}`);
      const index = events.length - 1;
      const shown = JSON.stringify(events).replace(/","/g, '", "');
      return program(
        `A program's log lists what it does with memory, each event \`"malloc <name>"\`, \`"free <name>"\` or \`"use <name>"\`. Define \`first_bug(events)\` that returns a tuple of the index of the first event that is a bug and its kind: \`"double free"\` for a free of a name already freed, \`"invalid free"\` for a free of a name never allocated, and \`"use after free"\` for a use of a freed name; or \`None\` if there is no bug. A name allocated again after being freed is fine to use. Then print \`first_bug(${shown})\`.`,
        {
          fileName: "first_bug.py",
          starterCode: "def first_bug(events):\n    return None\n",
          tests: `def test_no_bug():\n    expect_equal(first_bug([]), None)\n    expect_equal(first_bug(["malloc x", "use x", "free x"]), None)\n\n\ndef test_double_free():\n    expect_equal(first_bug(["malloc x", "free x", "free x"]), (2, "double free"))\n\n\ndef test_use_after_free():\n    expect_equal(first_bug(["malloc x", "free x", "use x", "free y"]), (2, "use after free"))\n\n\ndef test_invalid_free():\n    expect_equal(first_bug(["free y"]), (0, "invalid free"))\n\n\ndef test_allocated_again():\n    expect_equal(first_bug(["malloc x", "free x", "malloc x", "use x", "free x"]), None)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`(${index}, '${kind}')\n`)})\n`,
        },
        `def first_bug(events):\n    state = {}\n    for i, event in enumerate(events):\n        action, name = event.split()\n        if action == "malloc":\n            state[name] = "live"\n        elif action == "free":\n            if name not in state:\n                return (i, "invalid free")\n            if state[name] == "freed":\n                return (i, "double free")\n            state[name] = "freed"\n        elif state.get(name) == "freed":\n            return (i, "use after free")\n    return None\n\n\nprint(first_bug(${shown}))\n`,
        [
          "Keep a dictionary from each name to whether it is live or freed.",
          "Check each event against the state its name is in before the event changes it.",
        ],
      );
    },
  }),

  // Sanitisers.
  quick({
    id: "sys.sanitisers.region",
    concept: "sys.sanitisers",
    slot: "sn-asan",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const { type, size } = rng.pick(TYPES.filter((t) => t.size > 1));
        const n = rng.int(3, 10);
        const extra = rng.int(0, 4);
        const region = n * size;
        const after = extra * size;
        const value = n + extra;
        const wrong = mistakes(String(value), [n + extra - 1, extra, region + after, value + 1].map(String));
        if (wrong.length < 3) return null;
        const item = number(
          `A program writes \`xs[i]\` with \`${type} *xs = malloc(${n} * sizeof(${type}));\`, and AddressSanitizer reports that the address written \`is located ${after} bytes after ${region}-byte region\`. What was \`i\`?`,
          value,
          {
            check: `(${region} + ${after}) // ${size}`,
            explanation: `The block is ${region} bytes, ${n} ${type}s of ${size}. ${after} bytes after its end is ${region} + ${after} = ${region + after} bytes from its start, and ${region + after} / ${size} = ${value}, so the write was to xs[${value}].`,
            hints: ["How far from the start of the block was the write?", `Divide by the size of a ${type}, ${size}.`],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  quick({
    id: "sys.sanitisers.leak",
    concept: "sys.sanitisers",
    slot: "sn-tools",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const each = rng.pick([12, 16, 24, 32, 40, 48, 64, 80, 96, 128]);
        const count = rng.int(2, 9);
        const total = each * count;
        const line = rng.int(5, 40);
        const wrong = mistakes(String(each), [total, count, total - each, each * 2].map(String));
        if (wrong.length < 3) return null;
        const item = number(
          `LeakSanitizer ends a program's run with:\n\n${report([
            "ERROR: LeakSanitizer: detected memory leaks",
            "",
            `Direct leak of ${total} byte(s) in ${count} object(s) allocated from:`,
            "    #0 0x7f22 in malloc",
            `    #1 0x55a0 in main prog.c:${line}`,
          ])}\n\nThe leaked blocks were all the same size. How many bytes was each?`,
          each,
          {
            check: `${total} // ${count}`,
            explanation: `An object is one block from malloc: ${count} blocks leaked ${total} bytes between them, all from line ${line}, so each was ${total} / ${count} = ${each} bytes.`,
            hints: ["An object here is one block.", "Share the bytes between the blocks."],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  short({
    id: "sys.sanitisers.report",
    concept: "sys.sanitisers",
    slot: "sn-asan",
    seconds: 100,
    make(rng) {
      return retry(() => {
        const { type, size } = rng.pick(TYPES.filter((t) => t.size > 1));
        const n = rng.int(5, 12);
        const step = rng.int(2, 3);
        const count = rng.int(4, 8);
        const bad = Array.from({ length: count }, (_, i) => step * i).find((j) => j >= n);
        if (bad === undefined) return null;
        const value = (bad - n) * size;
        return number(
          `This program is compiled with \`-fsanitize=address\`. AddressSanitizer stops it at its first bad write and reports that the address \`is located K bytes after ${n * size}-byte region\`. What is K?\n\n${fenced(
            [
              `${type} *xs = malloc(${n} * sizeof(${type}));`,
              `for (int i = 0; i < ${count}; i++) {`,
              `    xs[${step} * i] = i;`,
              "}",
              "free(xs);",
            ],
          )}`,
          value,
          {
            check: `next((${step} * i - ${n}) * ${size} for i in range(${count}) if ${step} * i >= ${n})`,
            explanation: `The block holds xs[0] to xs[${n - 1}]. The loop writes xs[0], xs[${step}], xs[${2 * step}] and so on, and the first index of ${n} or more is ${bad}, where the sanitiser stops it. xs[${bad}] is ${bad - n} ${type}s past the end, ${bad - n} × ${size} = ${value} bytes.`,
            hints: [
              "Which indexes does the loop write?",
              `Find the first one past xs[${n - 1}], and count bytes from the end of the block.`,
            ],
          },
        );
      });
    },
  }),
  slow({
    id: "sys.sanitisers.write",
    concept: "sys.sanitisers",
    slot: "sn-tools",
    make(rng) {
      if (rng.pick([true, false])) {
        const error = rng.pick(["heap-use-after-free", "heap-buffer-overflow", "stack-buffer-overflow"]);
        const line = rng.int(6, 40);
        const text = `=================================================================\\n==4413==ERROR: AddressSanitizer: ${error} on address 0x502000000010 at pc 0x55c8\\nWRITE of size 4 at 0x502000000010 thread T0\\n    #0 0x55c8 in main prog.c:${line}\\n`;
        return program(
          `Define \`parse_report(text)\` that takes the text AddressSanitizer prints and returns a tuple of the error's name, the word after \`AddressSanitizer: \` on the line with \`ERROR\`, and the line number in the first frame that names \`prog.c\`, as an int. Then print \`parse_report(report)\` with \`report = "${text}"\`.`,
          {
            fileName: "parse_report.py",
            starterCode: `def parse_report(text):\n    return ("", 0)\n\n\nreport = "${text}"\n`,
            tests: `REPORT = """==1==ERROR: AddressSanitizer: heap-buffer-overflow on address 0x60 at pc 0x55\nREAD of size 1 at 0x60 thread T0\n    #0 0x55 in strlen\n    #1 0x55 in count prog.c:12\n    #2 0x55 in main prog.c:30\n"""\n\n\ndef test_skips_library_frames():\n    expect_equal(parse_report(REPORT), ("heap-buffer-overflow", 12))\n\n\ndef test_double_free():\n    text = "==7==ERROR: AddressSanitizer: attempting double-free on 0x50 in thread T0:\\n    #0 0x7f in free\\n    #1 0x55 in main prog.c:9\\n"\n    expect_equal(parse_report(text), ("attempting", 9))\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`('${error}', ${line})\n`)})\n`,
          },
          `def parse_report(text):\n    error = None\n    line = None\n    for row in text.splitlines():\n        if error is None and "ERROR: AddressSanitizer: " in row:\n            error = row.split("ERROR: AddressSanitizer: ")[1].split()[0]\n        elif line is None and "prog.c:" in row:\n            line = int(row.split("prog.c:")[1].split()[0])\n    return (error, line)\n\n\nreport = "${text}"\nprint(parse_report(report))\n`,
          [
            "Go through the report a line at a time with splitlines.",
            "split around the text that comes just before what you want, then take the first word after it.",
          ],
        );
      }
      const blocks = [
        [16, rng.int(4, 12) * 4, false],
        [96, rng.int(4, 12) * 4, true],
      ] as const;
      const pick = rng.pick(["inside freed", "just after", "fine"] as const);
      const address =
        pick === "inside freed"
          ? 96 + 4 * rng.int(0, blocks[1][1] / 4 - 1)
          : pick === "just after"
            ? 16 + blocks[0][1] + 4 * rng.int(0, 3)
            : 16 + 4 * rng.int(0, blocks[0][1] / 4 - 1);
      const answer = { "inside freed": "heap-use-after-free", "just after": "heap-buffer-overflow", fine: "ok" }[pick];
      const shown = `[${blocks.map(([s, n, f]) => `(${s}, ${n}, ${f ? "True" : "False"})`).join(", ")}]`;
      return program(
        `AddressSanitizer keeps 16 poisoned bytes, a redzone, just after every block, and keeps freed blocks poisoned. With blocks given as \`(start, size, freed)\` tuples, define \`classify(blocks, address)\`, which returns \`"heap-use-after-free"\` for an address inside a freed block, \`"heap-buffer-overflow"\` for one in the 16 bytes just after a block, \`"ok"\` for one inside a block still in use, and \`"wild"\` for any other. Then print \`classify(${shown}, ${address})\`.`,
        {
          fileName: "classify.py",
          starterCode: 'def classify(blocks, address):\n    return "wild"\n',
          tests: `BLOCKS = [(0, 8, False), (40, 4, True)]\n\n\ndef test_inside():\n    expect_equal(classify(BLOCKS, 0), "ok")\n    expect_equal(classify(BLOCKS, 7), "ok")\n    expect_equal(classify(BLOCKS, 41), "heap-use-after-free")\n\n\ndef test_redzone():\n    expect_equal(classify(BLOCKS, 8), "heap-buffer-overflow")\n    expect_equal(classify(BLOCKS, 23), "heap-buffer-overflow")\n    expect_equal(classify(BLOCKS, 44), "heap-buffer-overflow")\n\n\ndef test_wild():\n    expect_equal(classify(BLOCKS, 24), "wild")\n    expect_equal(classify(BLOCKS, 1000), "wild")\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${answer}\n`)})\n`,
        },
        `def classify(blocks, address):\n    for start, size, freed in blocks:\n        if start <= address < start + size:\n            return "heap-use-after-free" if freed else "ok"\n        if start + size <= address < start + size + 16:\n            return "heap-buffer-overflow"\n    return "wild"\n\n\nprint(classify(${shown}, ${address}))\n`,
        [
          "For each block, test whether the address is inside it, then whether it is in the 16 bytes after it.",
          "Only if no block claims the address is it wild.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
