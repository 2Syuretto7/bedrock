import "server-only";
import { lines, reads, term, typedNumber, typedOutput, writes } from "@/content/networking";
import { tsCases } from "@/content/make";

const NUMBERS = { concept: "ts.values", slot: "va-numbers" };
const TRUTH = { concept: "ts.values", slot: "va-truth" };
const OBJECTS = { concept: "ts.objects", slot: "ob-objects" };
const ARRAYS = { concept: "ts.objects", slot: "ob-arrays" };

/** The questions written for JavaScript, from Python, each served as written. */
export const questions = [
  // Values.
  term(
    { ...NUMBERS, id: "va-kind", seconds: 30 },
    "JavaScript has one ordinary type of number. Which of Python's types is it the same as?",
    "float",
    ["int", "Decimal", "Fraction"],
    {
      accept: ["a float", "the float", "floats"],
      explanation:
        "A 64-bit float. So 6 / 2 is 3 and prints without a decimal point, 7 / 2 is 3.5, and whole numbers are exact only up to 2 to the 53.",
      hints: ["What does 7 / 2 give?", "It has 64 bits, and a fraction part."],
    },
  ),
  reads(
    { ...NUMBERS, id: "va-join", seconds: 30 },
    lines(['const typed = "12";', "console.log(typed + 3);"]),
    "123",
    ["15", "TypeError", "NaN"],
    {
      lang: "ts",
      explanation: "One side is text, so + joins: the 3 becomes text and goes on the end. Number(typed) + 3 gives 15.",
      hints: ["What type is typed?", "+ joins as soon as one side is text."],
    },
  ),
  reads(
    { ...NUMBERS, id: "va-remainder", seconds: 30 },
    lines(["console.log(-8 % 5, Math.floor(-8 / 5));"]),
    "-3 -2",
    ["2 -2", "-3 -1", "2 -1"],
    {
      lang: "ts",
      explanation:
        "JavaScript's % takes the sign of its left side, so -8 % 5 is -3, where Python gives 2. Math.floor rounds down, and -1.6 rounds down to -2.",
      hints: ["The remainder's sign is that of the left side.", "Down from -1.6 is away from zero."],
    },
  ),
  term(
    { ...NUMBERS, id: "va-zero", seconds: 25 },
    "What does `5 / 0` give in JavaScript?",
    "Infinity",
    ["NaN", "a ZeroDivisionError", "undefined"],
    {
      explanation:
        "`Infinity`, with no error, as the rules for floats have it. 0 / 0 is `NaN`. Python stops with a ZeroDivisionError instead, so a division by zero here shows up later, in the result.",
      hints: ["Nothing is thrown.", "0 / 0 is the one that gives `NaN`."],
    },
  ),
  term(
    { ...TRUTH, id: "va-equals", seconds: 25 },
    "Which operator compares two values without first turning one into the other's type?",
    "===",
    ["==", "=", "??"],
    {
      accept: ["three equals signs", "triple equals"],
      explanation:
        '=== is true only when both the type and the value are the same. == converts first, so 0 == "" is true, and its rules are not worth remembering.',
      hints: ["There are two ways to ask whether values are equal.", "The longer one."],
    },
  ),
  term(
    { ...TRUTH, id: "va-empty", seconds: 30 },
    'Which of these counts as true in an `if`: `0`, `""`, `null` or `[]`?',
    "[]",
    ["0", '""', "null"],
    {
      accept: ["the empty array", "an empty array", "empty array"],
      explanation:
        "The empty array. Every array and object counts as true, even with nothing in it, where Python takes an empty list for false. Ask for its length instead.",
      hints: ["Python disagrees with JavaScript on one of these.", "Which of them is an object?"],
    },
  ),
  term(
    { ...TRUTH, id: "va-missing", seconds: 25 },
    "A function has no `return`. What does calling it give?",
    "undefined",
    ["null", "0", "an error"],
    {
      explanation:
        "`undefined`, the value of whatever was not given: a missing return, a missing argument, a missing property. `null` has to be put there by someone.",
      hints: ["JavaScript has two kinds of nothing.", "The one nobody put there."],
    },
  ),
  reads(
    { ...TRUTH, id: "va-default", seconds: 45 },
    lines([
      "function pages(count: number | null) {",
      "  return [count || 10, count ?? 10];",
      "}",
      "",
      "console.log(pages(0), pages(null));",
    ]),
    "[ 10, 0 ] [ 10, 10 ]",
    ["[ 0, 0 ] [ 10, 10 ]", "[ 10, 10 ] [ 10, 10 ]", "[ 0, 10 ] [ 10, 10 ]"],
    {
      lang: "ts",
      explanation:
        "0 counts as false, so `||` passes it over and gives 10. `??` replaces only `null` and `undefined`, so it keeps the 0 and replaces the `null`.",
      hints: ["Does 0 count as false?", "`??` cares only about `null` and `undefined`."],
    },
  ),
  typedNumber(
    { ...TRUTH, id: "va-count-false", seconds: 60 },
    'How many of these six count as false in JavaScript: `0`, `"0"`, `""`, `NaN`, `{}` and `undefined`?',
    4,
    {
      explanation:
        '`0`, the empty text, `NaN` and `undefined`. The text "0" is not empty, and {} is an object, so both count as true.',
      hints: ["Text counts as false only when it is empty.", "Every object counts as true."],
    },
  ),
  typedOutput(
    { ...NUMBERS, id: "va-left-to-right", seconds: 60 },
    lines(['console.log(1 + 2 + "3" + 4 + 5);']),
    "3345",
    {
      lang: "ts",
      explanation:
        'It goes from the left. 1 + 2 is 3, both numbers. Then "3" is text, so everything from there on is joined: 33, 334, 3345.',
      hints: ["Work from the left, one + at a time.", "Once one side is text, the result is text."],
    },
  ),
  writes(
    { ...NUMBERS, id: "va-whole" },
    'Text from a form is not a number yet. Write `parseWhole(text)`, which returns the whole number that `text` writes, or `null` when it does not write one. Spaces round it are fine. Digits only, with perhaps a minus sign: `"12abc"`, `"3.5"`, `"1e3"` and `""` all give `null`, and so does a number too large to be exact, past `Number.MAX_SAFE_INTEGER` in size.',
    {
      fileName: "parse.ts",
      starterCode: `function parseWhole(text: string): number | null {
  return parseInt(text);
}
`,
      tests: tsCases([
        { call: 'parseWhole("42")', gives: "42" },
        { call: 'parseWhole("  -7 ")', gives: "-7" },
        { call: 'parseWhole("0")', gives: "0" },
        { call: 'parseWhole("12abc")', gives: "null" },
        { call: 'parseWhole("3.5")', gives: "null" },
        { call: 'parseWhole("1e3")', gives: "null" },
        { call: 'parseWhole("")', gives: "null" },
        { call: 'parseWhole("   ")', gives: "null" },
        { call: 'parseWhole("9007199254740991")', gives: "9007199254740991" },
        { call: 'parseWhole("9007199254740993")', gives: "null" },
      ]),
      solution: `function parseWhole(text: string): number | null {
  const trimmed = text.trim();
  if (!/^-?\\d+$/.test(trimmed)) return null;
  const value = Number(trimmed);
  return Number.isSafeInteger(value) ? value : null;
}
`,
      hints: [
        "parseInt reads as far as it can and ignores the rest, so it takes 12abc for 12.",
        "A pattern can say what is allowed: /^-?\\d+$/ is an optional minus sign and then digits, and nothing else.",
        "Number.isSafeInteger says whether a whole number is small enough to be exact.",
      ],
    },
  ),
  writes(
    { ...TRUTH, id: "va-describe" },
    'Write `describe(count, unit)`, which returns text for a page. `count` may be a number, `null` or left out. Return `"unknown"` when there is no count, `"none"` for 0, `"1 kite"` for one and `"3 kites"` for more, with whatever the unit is. When `unit` is left out it is `"item"`.',
    {
      fileName: "describe.ts",
      starterCode: `function describe(count?: number | null, unit?: string): string {
  if (!count) return "unknown";
  return count + " " + unit + "s";
}
`,
      tests: tsCases([
        { call: 'describe(3, "kite")', gives: '"3 kites"' },
        { call: 'describe(1, "kite")', gives: '"1 kite"' },
        { call: 'describe(0, "kite")', gives: '"none"' },
        { call: 'describe(null, "kite")', gives: '"unknown"' },
        { call: "describe()", gives: '"unknown"' },
        { call: "describe(12)", gives: '"12 items"' },
        { call: "describe(1)", gives: '"1 item"' },
      ]),
      solution: `function describe(count?: number | null, unit = "item"): string {
  if (count === null || count === undefined) return "unknown";
  if (count === 0) return "none";
  return \`\${count} \${unit}\${count === 1 ? "" : "s"}\`;
}
`,
      hints: [
        "!count is true for 0 as well as for nothing.",
        "A parameter can have a default, written after an equals sign.",
        "Compare with `null` and `undefined` by name.",
      ],
    },
  ),

  // Objects and arrays.
  term(
    { ...OBJECTS, id: "ob-lacks", seconds: 30 },
    "`JSON.parse(text)` gives an object with no `name` in it. What does reading `.name` from it give?",
    "undefined",
    ["null", "a KeyError", "an empty text"],
    {
      explanation:
        "`undefined`, with no error. Python raises KeyError at that line; here the slip goes on, and shows up wherever the value is used.",
      hints: ["No error is thrown yet.", "The nothing that nobody put there."],
    },
  ),
  term(
    { ...OBJECTS, id: "ob-chain", seconds: 35 },
    "`user.address` may be missing. Which expression reads the city in it without throwing an error when it is?",
    "user.address?.city",
    ["user.address.city", "user.address || city", "user?.address.city"],
    {
      explanation:
        "`?.` stops at a part that is `null` or `undefined` and gives `undefined`. It goes just after the part that may be missing: `user?.address.city` asks only whether there is a user.",
      hints: ["There is a dot that asks first.", "It goes after the part that may be missing."],
    },
  ),
  reads(
    { ...OBJECTS, id: "ob-shallow", seconds: 50 },
    lines([
      'const first = { name: "a", tags: ["x"] };',
      'const second = { ...first, name: "b" };',
      'second.tags.push("y");',
      "console.log(first.name, first.tags.length);",
    ]),
    "a 2",
    ["a 1", "b 2", "b 1"],
    {
      lang: "ts",
      explanation:
        "Spread makes a new object, so the new name leaves the first alone. It copies one level only: both objects hold the same tags array, so a push through one shows in the other.",
      hints: ["How deep does spread copy?", "Do the two objects hold two arrays, or one?"],
    },
  ),
  reads(
    { ...OBJECTS, id: "ob-same", seconds: 40 },
    lines(["const a = { x: 1 };", "const b = { x: 1 };", "const c = a;", "console.log(a === b, a === c);"]),
    "false true",
    ["true true", "false false", "true false"],
    {
      lang: "ts",
      explanation:
        "`===` on objects asks whether they are the same object, as Python's is does. a and b are two objects that look alike, and c is another name for a.",
      hints: ["It does not look inside.", "How many objects are there?"],
    },
  ),
  reads(
    { ...ARRAYS, id: "ob-sort", seconds: 40 },
    lines(["const sizes = [9, 80, 100];", "sizes.sort();", "console.log(sizes);"]),
    "[ 100, 80, 9 ]",
    ["[ 9, 80, 100 ]", "[ 100, 9, 80 ]", "[ 80, 9, 100 ]"],
    {
      lang: "ts",
      explanation:
        'Given no comparison, sort compares the items as text, and "100" comes before "80", which comes before "9". sort((a, b) => a - b) sorts them as numbers.',
      hints: ["What does sort compare items as, unless told otherwise?", "In a dictionary, 100 comes before 80."],
    },
  ),
  term(
    { ...ARRAYS, id: "ob-sorted", seconds: 30 },
    "Which array method gives a new sorted array and leaves the old one as it was?",
    "toSorted",
    ["sort", "sorted", "slice"],
    {
      accept: ["toSorted()", ".toSorted()"],
      explanation:
        "toSorted, like Python's sorted. sort, like Python's list.sort, changes the array itself, though it also returns it, which hides the change.",
      hints: ["sort changes the array itself.", "Its name is sort with a little more."],
    },
  ),
  term(
    { ...ARRAYS, id: "ob-method", seconds: 30 },
    "Which array method does the work of Python's `[p.name for p in people]`?",
    "map",
    ["filter", "reduce", "find"],
    {
      accept: ["map()", ".map()", "people.map"],
      explanation:
        "map gives a new array with the function's result for each item: people.map((p) => p.name). filter keeps some of the items as they are.",
      hints: ["One result for each item.", "The one that keeps some items is filter."],
    },
  ),
  typedOutput(
    { ...ARRAYS, id: "ob-pipeline", seconds: 80 },
    lines([
      "const stock = [",
      '  { item: "kite", left: 3 },',
      '  { item: "reel", left: 0 },',
      '  { item: "tail", left: 8 },',
      "];",
      "const names = stock.filter((s) => s.left).map((s) => s.item);",
      'console.log(names.join("+"), stock.length);',
    ]),
    "kite+tail 3",
    {
      lang: "ts",
      explanation:
        "The reel's 0 counts as false, so filter leaves it out. map takes the names of the other two, and join puts a + between them. stock itself still has 3 items.",
      hints: ["What does filter do with an item whose left is 0?", "Do filter and map change stock?"],
    },
  ),
  writes(
    { ...ARRAYS, id: "ob-group" },
    "Write `totals(orders)`. Each order is an object with a `customer` and an `amount`. Return an object from each customer's name to the sum of their amounts, in the order the customers first appear.",
    {
      fileName: "totals.ts",
      starterCode: `type Order = { customer: string; amount: number };

function totals(orders: Order[]): Record<string, number> {
  const sums: Record<string, number> = {};
  for (const order of orders) {
    sums[order.customer] = order.amount;
  }
  return sums;
}
`,
      tests: `test("one customer, one order", () => {
  expectEqual(totals([{ customer: "asha", amount: 40 }]), { asha: 40 });
});

test("adds up a customer's orders", () => {
  const orders = [
    { customer: "asha", amount: 40 },
    { customer: "ravi", amount: 5 },
    { customer: "asha", amount: 2.5 },
  ];
  expectEqual(totals(orders), { asha: 42.5, ravi: 5 });
  expectEqual(Object.keys(totals(orders)), ["asha", "ravi"]);
});

test("an amount of 0 still counts as an order", () => {
  expectEqual(totals([{ customer: "mina", amount: 0 }]), { mina: 0 });
});

test("no orders", () => {
  expectEqual(totals([]), {});
});

test("leaves the orders as they were", () => {
  const orders = [{ customer: "asha", amount: 1 }, { customer: "asha", amount: 1 }];
  totals(orders);
  expectEqual(orders, [{ customer: "asha", amount: 1 }, { customer: "asha", amount: 1 }]);
});
`,
      solution: `type Order = { customer: string; amount: number };

function totals(orders: Order[]): Record<string, number> {
  const sums: Record<string, number> = {};
  for (const { customer, amount } of orders) {
    sums[customer] = (sums[customer] ?? 0) + amount;
  }
  return sums;
}
`,
      hints: [
        "A customer seen before already has a sum to add to.",
        "A customer not seen before gives `undefined`: `??` supplies the 0 to start from.",
      ],
    },
  ),
  writes(
    { ...OBJECTS, id: "ob-update", difficulty: 1 },
    "Write `rename(library, id, title)`. `library` is an object with an array `books`, each with an `id` and a `title`. Return a new library in which the book with that id has the new title, without changing the one you were given: neither the library, nor its array, nor the book. Every other book stays the very same object. If no book has that id, return the library itself.",
    {
      fileName: "rename.ts",
      starterCode: `type Book = { id: number; title: string };
type Library = { name: string; books: Book[] };

function rename(library: Library, id: number, title: string): Library {
  const book = library.books.find((b) => b.id === id);
  if (book) book.title = title;
  return library;
}
`,
      tests: `const made = (): Library => ({
  name: "home",
  books: [
    { id: 1, title: "Emma" },
    { id: 2, title: "Ulises" },
    { id: 0, title: "Notes" },
  ],
});

test("renames the book", () => {
  const after = rename(made(), 2, "Ulysses");
  expectEqual(after.books.map((b) => b.title), ["Emma", "Ulysses", "Notes"]);
  expectEqual(after.name, "home");
});

test("leaves the one it was given as it was", () => {
  const before = made();
  rename(before, 2, "Ulysses");
  expectEqual(before, made());
});

test("every other book is the same object", () => {
  const before = made();
  const after = rename(before, 1, "Persuasion");
  expectEqual(after === before, false);
  expectEqual(after.books[1] === before.books[1], true);
  expectEqual(after.books[2] === before.books[2], true);
});

test("an id of 0", () => {
  expectEqual(rename(made(), 0, "Diary").books[2], { id: 0, title: "Diary" });
});

test("no such book", () => {
  const before = made();
  expectEqual(rename(before, 9, "Nothing") === before, true);
});
`,
      solution: `type Book = { id: number; title: string };
type Library = { name: string; books: Book[] };

function rename(library: Library, id: number, title: string): Library {
  if (!library.books.some((b) => b.id === id)) return library;
  const books = library.books.map((b) => (b.id === id ? { ...b, title } : b));
  return { ...library, books };
}
`,
      hints: [
        "map gives a new array; return each book as it is, except the one to change.",
        "Spread a book and then name its title, and the later title wins.",
        "The library needs a new object too, since its books are a new array.",
      ],
    },
  ),
];
