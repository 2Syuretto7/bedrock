import "server-only";
import { mistakes } from "@/content/algebra";
import { cProgram, number, program, quick, retry, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { type CField, type CScalar, layoutStruct, ordered, SIZE_OF } from "@/lib/viz/structs";

/** A C program's main, with stdio included, around the lines given, after any declarations. */
const main = (body: string[], before: string[] = []) =>
  `#include <stdio.h>\n\n${before.length ? `${before.join("\n")}\n\n` : ""}int main(void) {\n${body
    .map((l) => `    ${l}`)
    .join("\n")}\n    return 0;\n}\n`;

const POINT = ["struct point {", "    int x;", "    int y;", "};"];

const CTYPES: Record<CScalar, string> = {
  char: "c_char",
  short: "c_short",
  int: "c_int",
  long: "c_long",
  double: "c_double",
  pointer: "c_void_p",
};

/** A Python expression for a C struct built with ctypes, which lays it out as C does on the machine it runs on. */
const ctypesStruct = (fields: CField[]) =>
  `type("S", (__import__("ctypes").Structure,), {"_fields_": [${fields
    .map((f) => `("${f.name}", __import__("ctypes").${CTYPES[f.type]})`)
    .join(", ")}]})`;

const SCALARS: CScalar[] = ["char", "short", "int", "long", "double"];
const NAMES = ["a", "b", "c", "d", "e", "f"];

/** Fields of random scalar types, named a, b, c and so on. */
const randomFields = (rng: Rng, n: number): CField[] =>
  NAMES.slice(0, n).map((name) => ({ name, type: rng.pick(SCALARS) }));

const inline = (fields: CField[]) => `{ ${fields.map((f) => `${f.type} ${f.name};`).join(" ")} }`;

const templates: Generator[] = [
  // Structs.
  quick({
    id: "sys.structs.sizeof",
    concept: "sys.structs",
    slot: "st-structs",
    seconds: 40,
    make(rng) {
      const type = rng.pick(SCALARS);
      const n = rng.int(2, 6);
      const fields = NAMES.slice(0, n).map((name) => ({ name, type }));
      const size = SIZE_OF[type];
      const value = n * size;
      const tag = rng.pick(["s", "rec", "vec", "row", "cell", "item"]);
      const item = number(
        `On 64-bit Linux, what is \`sizeof(struct ${tag})\` for \`struct ${tag} ${inline(fields)};\`?`,
        value,
        {
          check: `__import__("ctypes").sizeof(${ctypesStruct(fields)})`,
          explanation: `A struct's fields sit side by side in the order they are declared. A ${type} is ${size} ${size === 1 ? "byte" : "bytes"}, and fields of one type each start at a multiple of it already, so ${n} of them take ${n} × ${size} = ${value}.`,
          hints: [`How many bytes is a ${type}?`, "sizeof counts bytes, not fields."],
        },
      );
      return { ...item, wrong: mistakes(String(value), [n, size, 2 * value, 8 * n, value + size].map(String)) };
    },
  }),
  quick({
    id: "sys.structs.fields",
    concept: "sys.structs",
    slot: "st-pointers",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const a = rng.int(1, 9);
        const b = rng.int(1, 9);
        const k = rng.int(2, 9);
        const m = rng.int(2, 5);
        if (a === b) return null;
        if (rng.pick([true, false])) {
          const answer = `${a + k} ${b * m}`;
          const wrong = mistakes(answer, [`${a} ${b * m}`, `${a + k} ${b}`, `${a} ${b}`, `${b * m} ${a + k}`]);
          if (wrong.length < 3) return null;
          return {
            ...cProgram(
              main(
                [
                  `struct point p = {${a}, ${b}};`,
                  "struct point *q = &p;",
                  `q->x = q->x + ${k};`,
                  `p.y = p.y * ${m};`,
                  'printf("%d %d\\n", q->x, p.y);',
                ],
                POINT,
              ),
              answer,
              {
                explanation: `q points at p, so q->x and p.x are the same int: it becomes ${a} + ${k} = ${a + k}. p.y becomes ${b} × ${m} = ${b * m}, and reading either name gives the new values.`,
                hints: ["q->x is (*q).x, which is p.x.", "Follow p.x and p.y through each line."],
              },
            ),
            wrong,
          };
        }
        const answer = `${a} ${m} ${a + k} ${b}`;
        const wrong = mistakes(answer, [
          `${a + k} ${m} ${a + k} ${m}`,
          `${a} ${b} ${a + k} ${b}`,
          `${a} ${m} ${a + k} ${m}`,
          `${a + k} ${m} ${a + k} ${b}`,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...cProgram(
            main(
              [
                `struct point a = {${a}, ${b}};`,
                "struct point b = a;",
                `b.x = b.x + ${k};`,
                `a.y = ${m};`,
                'printf("%d %d %d %d\\n", a.x, a.y, b.x, b.y);',
              ],
              POINT,
            ),
            answer,
            {
              explanation: `struct point b = a copies a's bytes, so from then on a and b are separate. b.x becomes ${a + k} and a.y becomes ${m}, and neither change reaches the other struct: a is {${a}, ${m}} and b is {${a + k}, ${b}}.`,
              hints: ["Assigning a struct copies it.", "Track a and b as two separate pairs of ints."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "sys.structs.calls",
    concept: "sys.structs",
    slot: "st-pointers",
    seconds: 90,
    make(rng) {
      const a = rng.int(1, 20);
      const b = rng.int(1, 20);
      const d = rng.int(2, 9);
      const e = rng.int(2, 9);
      return cProgram(
        main(
          [
            `struct point a = {${a}, ${b}};`,
            `struct point b = moved(a, ${d});`,
            `move(&a, ${e});`,
            'printf("%d %d %d %d\\n", a.x, a.y, b.x, b.y);',
          ],
          [
            ...POINT,
            "",
            "struct point moved(struct point p, int dx) {",
            "    p.x = p.x + dx;",
            "    return p;",
            "}",
            "",
            "void move(struct point *p, int dy) {",
            "    p->y = p->y + dy;",
            "}",
          ],
        ),
        `${a} ${b + e} ${a + d} ${b}`,
        {
          explanation: `moved is given a copy of a, changes the copy's x and returns it, so b is {${a + d}, ${b}} and a is untouched. move is given a's address and changes a.y itself, to ${b} + ${e} = ${b + e}. So a is {${a}, ${b + e}}.`,
          hints: ["A struct passed or returned is copied whole.", "Only the function given an address can change a."],
        },
      );
    },
  }),
  slow({
    id: "sys.structs.write",
    concept: "sys.structs",
    slot: "st-pointers",
    make(rng) {
      if (rng.pick([true, false])) {
        const n = rng.int(3, 4);
        const addresses = rng.shuffle([16, 32, 48, 64, 80, 96]).slice(0, n);
        const values = addresses.map(() => rng.int(-20, 60));
        const memory = addresses.map((at, i) => `${at}: (${values[i]}, ${i + 1 < n ? addresses[i + 1] : 0})`);
        const shown = `{${rng.shuffle(memory).join(", ")}}`;
        return program(
          `A C linked list is made of \`struct node { int value; struct node *next; }\`, each \`next\` holding the address of the node after it, or NULL after the last. Model memory as a dict from addresses to \`(value, next)\` tuples, with NULL as 0. Define \`to_list(memory, head)\`, which returns the values of the list that starts at the address \`head\`, in order, following each \`next\` as \`p = p->next\` does. Then print \`to_list(memory, ${addresses[0]})\`, with \`memory = ${shown}\`.`,
          {
            fileName: "to_list.py",
            starterCode: `def to_list(memory, head):\n    return []\n\n\nmemory = ${shown}\n`,
            tests: `def test_empty():\n    expect_equal(to_list({}, 0), [])\n\n\ndef test_follows_next():\n    memory = {8: (3, 0), 24: (1, 40), 40: (2, 8)}\n    expect_equal(to_list(memory, 24), [1, 2, 3])\n    expect_equal(to_list(memory, 40), [2, 3])\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`[${values.join(", ")}]\n`)})\n`,
          },
          `def to_list(memory, head):\n    values = []\n    p = head\n    while p != 0:\n        value, p = memory[p]\n        values.append(value)\n    return values\n\n\nmemory = ${shown}\nprint(to_list(memory, ${addresses[0]}))\n`,
          [
            "Keep an address p, starting at head, until it is 0.",
            "memory[p] gives the node's value and the address of the next node.",
          ],
        );
      }
      const [x, y] = [rng.int(1, 50), rng.int(51, 99)];
      const [first, second] = rng.shuffle([32, 64, 96, 128]).slice(0, 2);
      return program(
        `A C linked list is made of \`struct node { int value; struct node *next; }\`, with NULL after the last node. Model memory as a dict from addresses to \`(value, next)\` tuples, with NULL as 0. Define \`push_front(memory, head, address, value)\`, which writes a new node at \`address\` holding \`value\`, whose \`next\` is the old head, and returns the new head, as \`n->value = value; n->next = head; return n;\` does in C. Then, with \`memory = {}\` and \`head = 0\`, push ${x} at address ${first}, then ${y} at address ${second}, and print \`head\` and \`memory\` on one line.`,
        {
          fileName: "push_front.py",
          starterCode: "def push_front(memory, head, address, value):\n    return head\n\n\nmemory = {}\nhead = 0\n",
          tests: `def test_first_node():\n    memory = {}\n    expect_equal(push_front(memory, 0, 8, 5), 8)\n    expect_equal(memory, {8: (5, 0)})\n\n\ndef test_in_front():\n    memory = {8: (5, 0)}\n    expect_equal(push_front(memory, 8, 24, 6), 24)\n    expect_equal(memory, {8: (5, 0), 24: (6, 8)})\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${second} {${first}: (${x}, 0), ${second}: (${y}, ${first})}\n`)})\n`,
        },
        `def push_front(memory, head, address, value):\n    memory[address] = (value, head)\n    return address\n\n\nmemory = {}\nhead = 0\nhead = push_front(memory, head, ${first}, ${x})\nhead = push_front(memory, head, ${second}, ${y})\nprint(head, memory)\n`,
        [
          "The new node's next is the old head.",
          "The new head is the new node's address; give it back so the caller can keep it.",
        ],
      );
    },
  }),

  // Alignment and padding.
  quick({
    id: "sys.alignment.sizeof",
    concept: "sys.alignment",
    slot: "al-padding",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const fields = randomFields(rng, rng.int(2, 3));
        const layout = layoutStruct(fields);
        const sum = fields.reduce((n, f) => n + SIZE_OF[f.type], 0);
        const end = layout.fields.at(-1)!.offset + layout.fields.at(-1)!.size;
        if (layout.size === sum) return null;
        const wrong = mistakes(
          String(layout.size),
          [sum, end, layout.size + layout.align, 8 * fields.length].map(String),
        );
        if (wrong.length < 3) return null;
        const item = number(
          `On 64-bit Linux, what is \`sizeof(struct s)\` for \`struct s ${inline(fields)};\`?`,
          layout.size,
          {
            check: `__import__("ctypes").sizeof(${ctypesStruct(fields)})`,
            explanation: `Each field starts at the first multiple of its size: ${layout.fields
              .map((f) => `${f.field.name} at ${f.offset}${f.padBefore ? `, after ${f.padBefore} of padding` : ""}`)
              .join(", ")}. That ends at ${end}${
              layout.padEnd
                ? `, rounded up to ${layout.size}, a multiple of ${layout.align}, the largest alignment`
                : ""
            }, so the size is ${layout.size}.`,
            hints: [
              "char, short, int, long and double are 1, 2, 4, 8 and 8 bytes, and each is aligned to its size.",
              "The size is a multiple of the largest alignment.",
            ],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  quick({
    id: "sys.alignment.offset",
    concept: "sys.alignment",
    slot: "al-padding",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const fields = randomFields(rng, rng.int(2, 4));
        const layout = layoutStruct(fields);
        const k = rng.int(1, fields.length - 1);
        const target = layout.fields[k];
        if (target.padBefore === 0) return null;
        const unpadded = target.offset - target.padBefore;
        const wrong = mistakes(
          String(target.offset),
          [unpadded, target.offset + target.size, k * 8, unpadded + 1].map(String),
        );
        if (wrong.length < 3) return null;
        const item = number(
          `On 64-bit Linux, at what offset does \`${target.field.name}\` start in \`struct s ${inline(fields)};\`?`,
          target.offset,
          {
            check: `${ctypesStruct(fields)}.${target.field.name}.offset`,
            explanation: `The fields before it end at offset ${unpadded}. ${target.field.name} is a ${target.field.type}, aligned to ${target.size}, so it starts at the first multiple of ${target.size} from there: ${target.offset}, after ${target.padBefore} ${target.padBefore === 1 ? "byte" : "bytes"} of padding.`,
            hints: [
              "Lay the fields out in order, each at the first multiple of its size.",
              "Where do the fields before it end?",
            ],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  short({
    id: "sys.alignment.best",
    concept: "sys.alignment",
    slot: "al-order",
    seconds: 90,
    make(rng) {
      return retry(() => {
        const fields = randomFields(rng, 4);
        const written = layoutStruct(fields).size;
        const best = layoutStruct(ordered(fields, "Largest first"));
        if (best.size >= written) return null;
        return number(
          `On 64-bit Linux, \`struct s ${inline(fields)};\` takes ${written} bytes. What is the smallest size it can have with its fields put in another order?`,
          best.size,
          {
            check: `min(__import__("ctypes").sizeof(type("S", (__import__("ctypes").Structure,), {"_fields_": list(p)})) for p in __import__("itertools").permutations([${fields
              .map((f) => `("${f.name}", __import__("ctypes").${CTYPES[f.type]})`)
              .join(", ")}]))`,
            explanation: `Laid out largest alignment first, ${best.fields
              .map((f) => f.field.name)
              .join(", ")}, no field needs padding before it, so the fields take ${best.fields.reduce(
              (n, f) => n + f.size,
              0,
            )} bytes in a row${best.padEnd ? `, rounded up to ${best.size}, a multiple of ${best.align}` : ""}. No order can be smaller, since every order holds the same fields and rounds up to the same multiple.`,
            hints: [
              "Put the fields with the largest alignment first.",
              "The size is still a multiple of the largest alignment.",
            ],
          },
        );
      });
    },
  }),
  slow({
    id: "sys.alignment.write",
    concept: "sys.alignment",
    slot: "al-order",
    make(rng) {
      const sizes = Array.from({ length: 4 }, () => rng.pick([1, 2, 4, 8]));
      const fields: CField[] = sizes.map((s, i) => ({
        name: NAMES[i],
        type: ({ 1: "char", 2: "short", 4: "int", 8: "long" } as const)[s as 1 | 2 | 4 | 8],
      }));
      const layout = layoutStruct(fields);
      if (rng.pick([true, false])) {
        const padding = layout.size - sizes.reduce((n, s) => n + s, 0);
        return program(
          `C lays out a struct's fields in order, each at the first offset that is a multiple of its alignment, and rounds the struct's size up to a multiple of its largest alignment. For fields whose alignment is their size, 1, 2, 4 or 8 bytes, define \`padding(sizes)\`, which returns how many bytes of padding the struct holds, between fields and at the end. Then print \`padding([${sizes.join(", ")}])\`.`,
          {
            fileName: "padding.py",
            starterCode: "def padding(sizes):\n    return 0\n",
            tests: `def test_none():\n    expect_equal(padding([8, 4, 2, 2]), 0)\n    expect_equal(padding([1]), 0)\n\n\ndef test_between():\n    expect_equal(padding([1, 4]), 3)\n    expect_equal(padding([2, 8, 8]), 6)\n\n\ndef test_at_the_end():\n    expect_equal(padding([8, 1]), 7)\n    expect_equal(padding([4, 2, 1]), 1)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${padding}\n`)})\n`,
          },
          `def padding(sizes):\n    at = 0\n    for size in sizes:\n        at = (at + size - 1) // size * size + size\n    align = max(sizes)\n    total = (at + align - 1) // align * align\n    return total - sum(sizes)\n\n\nprint(padding([${sizes.join(", ")}]))\n`,
          [
            "Walk through the fields, rounding each offset up to a multiple of the field's size.",
            "The padding is the struct's size less the sum of the fields' sizes.",
          ],
        );
      }
      const base = rng.pick([1000, 2000, 4096, 8000]);
      const i = rng.int(1, 5);
      const k = rng.int(1, 3);
      const address = base + i * layout.size + layout.fields[k].offset;
      return program(
        `In an array of C structs each element takes the struct's size, padding included, and a field sits at the same offset in every element. For fields whose alignment is their size, 1, 2, 4 or 8 bytes, define \`field_address(sizes, base, i, k)\`, which returns the address of field \`k\` of element \`i\` in an array of structs with those fields that starts at address \`base\`. Then print \`field_address([${sizes.join(", ")}], ${base}, ${i}, ${k})\`.`,
        {
          fileName: "field_address.py",
          starterCode: "def field_address(sizes, base, i, k):\n    return base\n",
          tests: `def test_first_element():\n    expect_equal(field_address([1, 4], 100, 0, 0), 100)\n    expect_equal(field_address([1, 4], 100, 0, 1), 104)\n\n\ndef test_later_elements():\n    expect_equal(field_address([1, 4], 100, 2, 1), 120)\n    expect_equal(field_address([8, 1], 0, 3, 1), 56)\n\n\ndef test_no_padding():\n    expect_equal(field_address([4, 4], 0, 5, 1), 44)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${address}\n`)})\n`,
        },
        `def field_address(sizes, base, i, k):\n    offsets = []\n    at = 0\n    for size in sizes:\n        at = (at + size - 1) // size * size\n        offsets.append(at)\n        at += size\n    align = max(sizes)\n    total = (at + align - 1) // align * align\n    return base + i * total + offsets[k]\n\n\nprint(field_address([${sizes.join(", ")}], ${base}, ${i}, ${k}))\n`,
        [
          "First work out each field's offset and the struct's size, padding at the end included.",
          "Element i starts i sizes after base.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
