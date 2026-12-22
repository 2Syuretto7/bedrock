import "server-only";
import { lines, reads, term, typedNumber, typedOutput, typedWord, writes } from "@/content/networking";
import { tsCases } from "@/content/make";

const TYPES = { concept: "ts.types", slot: "ty-types" };
const SHAPE = { concept: "ts.types", slot: "ty-shape" };
const NARROW = { concept: "ts.narrowing", slot: "na-narrow" };
const UNIONS = { concept: "ts.narrowing", slot: "na-unions" };
const GENERICS = { concept: "ts.generics", slot: "ge-generics" };

/** The questions written for TypeScript, each served as written. */
export const questions = [
  // Types.
  term(
    { ...TYPES, id: "ty-when", seconds: 25 },
    "When does TypeScript check a program's types?",
    "before it runs",
    ["while it runs", "after it runs", "when a test fails"],
    {
      accept: ["before running", "when it is compiled", "at compile time"],
      explanation:
        "The compiler reads the whole program, reports what does not fit and then removes the types. What runs is plain JavaScript, with nothing left to check.",
      hints: ["What is left of a type in the JavaScript?", "The compiler needs only the text of the program."],
    },
  ),
  term(
    { ...TYPES, id: "ty-array", seconds: 25 },
    "How does TypeScript write Python's `list[int]`?",
    "number[]",
    ["int[]", "list<number>", "[number]"],
    {
      accept: ["Array<number>"],
      explanation:
        "number[], or the same thing written `Array<number>`. There is no int, since JavaScript has one kind of number, and `[number]` is an array of exactly one number.",
      hints: ["What is JavaScript's one numeric type called?", "The brackets come after the type of the items."],
    },
  ),
  term(
    { ...TYPES, id: "ty-optional", seconds: 35 },
    "In `type Kite = { name: string; colour?: string }`, what is the type of `kite.colour`?",
    "string | undefined",
    ["string", "string | null", "string?"],
    {
      accept: ["undefined | string"],
      explanation:
        "The question mark says that the property may be missing, and reading a missing property gives `undefined`. `null` would have to be put there by someone.",
      hints: ["What does JavaScript give for a property that is not there?", "It may be there as well."],
    },
  ),
  term(
    { ...SHAPE, id: "ty-fits", seconds: 35 },
    "What decides whether an object fits an object type: the name it was declared with, the class that made it or the properties it has?",
    "its properties",
    ["its declared name", "its class", "the order of its properties"],
    {
      accept: ["the properties it has", "the properties", "properties", "its shape"],
      explanation:
        "TypeScript is structural: an object with the properties asked for, of the right types, fits. More properties than were asked for do no harm.",
      hints: ["Python's Protocols work the same way.", "It asks what the object can do, not what it is called."],
    },
  ),
  term(
    { ...SHAPE, id: "ty-let", seconds: 35 },
    '`let mode = "dark";` stands above a function that takes `"dark" | "light"`. What type does TypeScript work out for `mode`?',
    "string",
    ['"dark"', '"dark" | "light"', "any"],
    {
      explanation:
        "A `let` may be given another text later, so its type is the wider string, and passing it is an error. `const` would keep the literal type.",
      hints: ["May a let be given another value?", "The checker does not look ahead at how it is used."],
    },
  ),
  typedNumber(
    { ...TYPES, id: "ty-error-line", seconds: 75, difficulty: 0.25 },
    "TypeScript reports one error in this program. On which line?",
    7,
    {
      code: lines([
        "type Order = { item: string; count: number };",
        "",
        "function total(orders: Order[]): number {",
        "  return orders.reduce((sum, order) => sum + order.count, 0);",
        "}",
        "",
        'const label: string = total([{ item: "kite", count: 2 }]);',
        "console.log(label);",
      ]),
      lang: "ts",
      run: { typecheck: "line" },
      explanation:
        "total gives a number, and line 7 puts it in a name that must hold a string. Line 8 is fine: label is a string as far as its type goes.",
      hints: ["What does total give back?", "Compare it with what the annotation on the left asks for."],
    },
  ),
  typedNumber(
    { ...SHAPE, id: "ty-shape-count", seconds: 90 },
    "How many errors does TypeScript report in this program?",
    1,
    {
      code: lines([
        "type Point = { x: number; y: number };",
        "const show = (p: Point) => console.log(p.x, p.y);",
        "",
        'const place = { x: 1, y: 2, name: "home" };',
        "show(place);",
        "show({ x: 3, y: 4 });",
        'show({ x: 5, y: 6, name: "away" });',
      ]),
      lang: "ts",
      run: { typecheck: "count" },
      explanation:
        "place has everything a Point needs, and its name does no harm. Only line 7 is refused, because there the object is written out on the spot with a property that nobody could read.",
      hints: [
        "Having more than was asked for is usually fine.",
        "One of the three objects is written out where a Point is wanted, with something extra.",
      ],
    },
  ),
  typedOutput(
    { ...TYPES, id: "ty-as", seconds: 70 },
    lines([
      "type Sale = { price: number };",
      "",
      'const sale = JSON.parse(\'{"price": "40"}\') as Sale;',
      "console.log(sale.price + 2, sale.price * 2);",
    ]),
    "402 80",
    {
      lang: "ts",
      explanation:
        '`as` claims that the price is a number, and nothing checks the claim. It is the text "40", so + joins it to 2, while * turns it into a number.',
      hints: ["Does `as` convert anything?", "What is the price in the JSON text, a number or text?"],
    },
  ),
  writes(
    { ...TYPES, id: "ty-invoice", difficulty: 0.5 },
    "TypeScript refuses this program. Write the type `Line` and the function `invoice(lines)` so that it fits: each line has a `name` (text), a `price` (a number) and a `count` that may be left out, in which case it is 1. `invoice` returns an object with `items`, the total count, and `due`, the sum of price times count.",
    {
      fileName: "invoice.ts",
      starterCode: `type Line = { name: string };

function invoice(lines: Line[]) {
  let items = 0;
  let due = 0;
  for (const line of lines) {
    items += line.count;
    due += line.price * line.count;
  }
  return { items, due };
}
`,
      tests: `test("one line with a count", () => {
  expectEqual(invoice([{ name: "kite", price: 250, count: 2 }]), { items: 2, due: 500 });
});

test("a line without a count is one", () => {
  expectEqual(invoice([{ name: "reel", price: 40 }]), { items: 1, due: 40 });
});

test("a count of 0 is none", () => {
  expectEqual(invoice([{ name: "tail", price: 9, count: 0 }, { name: "reel", price: 40 }]), { items: 1, due: 40 });
});

test("no lines", () => {
  expectEqual(invoice([]), { items: 0, due: 0 });
});

test("the types refuse a price that is text", () => {
  // @ts-expect-error: a price is a number
  const wrong: Line = { name: "kite", price: "250" };
  expectEqual(wrong.name, "kite");
});

test("the types refuse a line without a price", () => {
  // @ts-expect-error: a price is needed
  const wrong: Line = { name: "kite" };
  expectEqual(wrong.name, "kite");
});
`,
      solution: `type Line = { name: string; price: number; count?: number };

function invoice(lines: Line[]): { items: number; due: number } {
  let items = 0;
  let due = 0;
  for (const { price, count = 1 } of lines) {
    items += count;
    due += price * count;
  }
  return { items, due };
}
`,
      hints: [
        "A question mark after a property's name says that it may be missing.",
        "A count that may be missing is number | `undefined`, which + will not take. Give it a default first.",
        "`??` or a default in the destructuring keeps a count of 0, where `||` would not.",
      ],
    },
  ),

  // Narrowing.
  term(
    { ...NARROW, id: "na-both", seconds: 35 },
    "`x` is `string | number`, and nothing has been checked yet. Which of these does TypeScript allow?",
    "String(x)",
    ["x.length", "x * 2", "x.toUpperCase()"],
    {
      explanation:
        "Only what both a string and a number allow. String takes anything, while length and toUpperCase need text and * needs a number. Check with typeof first, and the rest open up.",
      hints: ["It must work whichever of the two x turns out to be.", "Which of them takes any value at all?"],
    },
  ),
  term(
    { ...NARROW, id: "na-typeof-null", seconds: 25 },
    "What does `typeof null` give?",
    '"object"',
    ['"null"', '"undefined"', '"nothing"'],
    {
      accept: ["object"],
      explanation:
        '"object", a mistake in the first JavaScript that too many pages came to rely on. So a check that something is an object must also ask that it is not `null`.',
      hints: ["It is a famous slip.", "`null` passes for one of the things you want it told apart from."],
    },
  ),
  term(
    { ...UNIONS, id: "na-never", seconds: 30 },
    "Every case of a union has been dealt with and returned. What type does TypeScript give the value on the line after?",
    "never",
    ["unknown", "undefined", "any"],
    {
      explanation:
        "never, the type with no values, since nothing can reach that line. Assigning the value to a name of type never makes the compiler complain as soon as some case can.",
      hints: ["What is left when every member has been taken away?", "It is the type nothing fits."],
    },
  ),
  term(
    { ...UNIONS, id: "na-unknown", seconds: 30 },
    "Which type should the JSON from another company's server be given, so that the checker insists on it being checked before use?",
    "unknown",
    ["any", "object", "never"],
    {
      explanation:
        "Anything fits unknown, and nothing may be done with it until it has been narrowed. any also takes everything, but then allows everything, which switches the checker off.",
      hints: ["Two types accept any value at all.", "One of the two then lets you do whatever you like with it."],
    },
  ),
  reads(
    { ...NARROW, id: "na-truthy", seconds: 50 },
    lines([
      "function left(count?: number): string {",
      "  if (count) return `${count} left`;",
      '  return "ask us";',
      "}",
      "",
      "console.log(left(2), left(0), left());",
    ]),
    "2 left ask us ask us",
    ["2 left 0 left ask us", "2 left 0 left undefined left", "2 left ask us undefined left"],
    {
      lang: "ts",
      explanation:
        "`if (count)` takes away `undefined`, as the checker wants, but 0 as well, since 0 counts as false. The types are right and the program is still wrong: `count !== undefined` was meant.",
      hints: ["Which numbers count as false?", "The checker is happy either way."],
    },
  ),
  typedNumber(
    { ...UNIONS, id: "na-missed-case", seconds: 90 },
    "Someone has added a third kind of message. TypeScript reports one error in this program. On which line?",
    9,
    {
      code: lines([
        "type Message =",
        '  | { kind: "text"; body: string }',
        '  | { kind: "photo"; url: string }',
        '  | { kind: "sound"; seconds: number };',
        "",
        "function preview(message: Message): string {",
        '  if (message.kind === "text") return message.body.slice(0, 20);',
        '  if (message.kind === "photo") return "a photo";',
        "  return missed(message);",
        "}",
        "",
        "function missed(message: never): never {",
        "  throw new Error(`no preview of ${JSON.stringify(message)}`);",
        "}",
        "",
        'console.log(preview({ kind: "photo", url: "/kite.png" }));',
      ]),
      lang: "ts",
      run: { typecheck: "line" },
      explanation:
        "The two checks return for text and photos, so on line 9 the message can still be a sound, and missed takes only never. The call on the last line is fine; it is the function that has not heard of the new kind.",
      hints: [
        "What is left of the union past the two returns?",
        "Which line passes it to something that accepts nothing?",
      ],
    },
  ),
  typedWord(
    { ...NARROW, id: "na-after-return", seconds: 75, difficulty: 0.25 },
    "What type does TypeScript give `value` at `^?`?",
    "string | Date",
    {
      accept: ["Date | string"],
      code: lines([
        "function toDate(value: Date | string | number | null): Date {",
        "  if (value === null) return new Date(0);",
        '  if (typeof value === "number") return new Date(value * 1000);',
        "  console.log(value);",
        "  //          ^?",
        "  return new Date(value);",
        "}",
      ]),
      lang: "ts",
      run: { typecheck: "reveal" },
      explanation:
        "Each of the first two lines returns, so what it dealt with is gone: `null`, then number. The other two may still arrive.",
      hints: ["Cross out what each return has dealt with.", "Two of the four are left."],
    },
  ),
  writes(
    { ...UNIONS, id: "na-shapes", difficulty: 0.5 },
    'Write `summary(event)`, which describes one event of a shop. An event is one of three objects: `{ kind: "sold", item, count }`, `{ kind: "refund", amount, reason }` where the reason may be missing, and `{ kind: "closed" }`. Return `"sold 2 of kite"`, `"refunded 40: torn"`, or `"refunded 40"` when there is no reason, and `"closed"`. Write the type `ShopEvent` too, so that a refund without an amount is refused.',
    {
      fileName: "events.ts",
      starterCode: `type ShopEvent = { kind: string; item?: string; count?: number; amount?: number; reason?: string };

function summary(event: ShopEvent): string {
  return \`sold \${event.count} of \${event.item}\`;
}
`,
      tests: `test("sold", () => {
  expectEqual(summary({ kind: "sold", item: "kite", count: 2 }), "sold 2 of kite");
  expectEqual(summary({ kind: "sold", item: "reel", count: 0 }), "sold 0 of reel");
});

test("a refund with a reason", () => {
  expectEqual(summary({ kind: "refund", amount: 40, reason: "torn" }), "refunded 40: torn");
});

test("a refund without a reason", () => {
  expectEqual(summary({ kind: "refund", amount: 12.5 }), "refunded 12.5");
});

test("closed", () => {
  expectEqual(summary({ kind: "closed" }), "closed");
});

test("the types refuse a refund without an amount", () => {
  // @ts-expect-error: a refund has an amount
  const wrong: ShopEvent = { kind: "refund" };
  expectEqual(wrong.kind, "refund");
});

test("the types refuse a kind that does not exist", () => {
  // @ts-expect-error: there is no such kind
  const wrong: ShopEvent = { kind: "stolen" };
  expectEqual(typeof wrong, "object");
});
`,
      solution: `type ShopEvent =
  | { kind: "sold"; item: string; count: number }
  | { kind: "refund"; amount: number; reason?: string }
  | { kind: "closed" };

function summary(event: ShopEvent): string {
  switch (event.kind) {
    case "sold":
      return \`sold \${event.count} of \${event.item}\`;
    case "refund":
      return event.reason ? \`refunded \${event.amount}: \${event.reason}\` : \`refunded \${event.amount}\`;
    case "closed":
      return "closed";
  }
}
`,
      hints: [
        "Give each kind an object type of its own, and join the three with |.",
        "A literal for each kind, not string, is what lets a check of kind narrow the event.",
        "Inside each case only that kind's properties are there.",
      ],
    },
  ),
  writes(
    { ...UNIONS, id: "na-guard", difficulty: 1 },
    "`JSON.parse` says nothing about what came in. Write `readUser(text)`, which returns the user in some JSON text as `{ id, name }`, with nothing else in it, or throws an `Error` when the text is not a user: an object whose `id` is a number and whose `name` is text that is not empty. Text that is not JSON throws too. Do it without `any` or `as`.",
    {
      fileName: "user.ts",
      starterCode: `type User = { id: number; name: string };

function readUser(text: string): User {
  const data: unknown = JSON.parse(text);
  return data as User;
}
`,
      tests: tsCases([
        { call: `readUser('{"id": 7, "name": "Asha"}')`, gives: '{ id: 7, name: "Asha" }', name: "a user" },
        {
          call: `readUser('{"id": 0, "name": "Ravi", "admin": true}')`,
          gives: '{ id: 0, name: "Ravi" }',
          name: "an id of 0, and a property nobody asked for",
        },
        { call: `readUser('{"id": "7", "name": "Asha"}')`, throws: "Error", name: "an id that is text" },
        { call: `readUser('{"id": 7}')`, throws: "Error", name: "no name" },
        { call: `readUser('{"id": 7, "name": ""}')`, throws: "Error", name: "an empty name" },
        { call: `readUser("null")`, throws: "Error", name: "null" },
        { call: `readUser('"Asha"')`, throws: "Error", name: "text alone" },
        { call: `readUser('[7, "Asha"]')`, throws: "Error", name: "an array" },
        { call: `readUser("{id: 7}")`, throws: "Error", name: "text that is not JSON" },
      ]),
      solution: `type User = { id: number; name: string };

function readUser(text: string): User {
  const data: unknown = JSON.parse(text);
  if (typeof data === "object" && data !== null && "id" in data && "name" in data) {
    const { id, name } = data;
    if (typeof id === "number" && typeof name === "string" && name !== "") return { id, name };
  }
  throw new Error("not a user");
}
`,
      hints: [
        'typeof data === "object" is also true of null.',
        '"id" in data tells the checker that the property is there; its type is still unknown.',
        "Build a new object from the two values you have checked, and nothing else can come along.",
      ],
    },
  ),

  // Generics.
  term(
    { ...GENERICS, id: "ge-why", seconds: 40 },
    "`first(items: any[]): any` works on every array. What is lost, compared with `first<T>(items: T[]): T`?",
    "the result's type",
    ["speed", "the array's length", "the check at run time"],
    {
      accept: ["the type of the result", "the type", "types", "type of the result"],
      explanation:
        "With any, whatever comes out may be used in any way, so a misspelt property on the result goes through. With T, the result of a `Kite[]` is a Kite. Nothing differs when the program runs.",
      hints: ["Both run the same JavaScript.", "What does the checker know about what comes out?"],
    },
  ),
  term(
    { ...GENERICS, id: "ge-keyof", seconds: 35 },
    "`type Kite = { name: string; price: number }`. What is `keyof Kite`?",
    '"name" | "price"',
    ["string | number", "string[]", '["name", "price"]'],
    {
      accept: ['"price" | "name"'],
      explanation:
        "The union of the names of its properties, as literal types. `Kite[keyof Kite]` is the union of their types, string | number.",
      hints: ["Names, not values.", "Several possible texts, one of which it must be."],
    },
  ),
  term(
    { ...GENERICS, id: "ge-partial", seconds: 35 },
    "An update to an `Order` may change any of its properties and leave out the rest. Which type says that?",
    "Partial<Order>",
    ["Pick<Order>", "Omit<Order>", "Order | undefined"],
    {
      explanation:
        "`Partial` makes every property one that may be missing. `Pick` and `Omit` choose properties by name, and need to be told which.",
      hints: ["Every property gets a question mark.", "Pick and Omit both need a second argument."],
    },
  ),
  term(
    { ...GENERICS, id: "ge-infer", seconds: 35 },
    "`function pair<T>(a: T, b: T): T[]` is called as `pair(1, 2)`. Where does TypeScript get `T` from?",
    "the arguments",
    ["the result", "the function's body", "nowhere: T is any"],
    {
      accept: ["arguments", "from the arguments", "the arguments' types", "1 and 2"],
      explanation:
        "It works `T` out from the types of what is passed: two numbers, so `T` is number and the result a `number[]`. `pair<number>(1, 2)` says the same in full, and is rarely needed.",
      hints: ["It must be known before the result's type can be.", "What does the checker see at the call?"],
    },
  ),
  typedNumber(
    { ...GENERICS, id: "ge-record", seconds: 90 },
    "TypeScript reports one error in this program. On which line?",
    5,
    {
      code: lines([
        'type Size = "small" | "large";',
        "",
        "const prices: Record<Size, number> = { small: 150, large: 400 };",
        "const some: Partial<Record<Size, number>> = { small: 3 };",
        "const left: Record<Size, number> = { small: 3 };",
        "const extra: Record<string, number> = { small: 3, huge: 1 };",
        "console.log(prices.large, some.large, left.small, extra.huge);",
      ]),
      lang: "ts",
      run: { typecheck: "line" },
      explanation:
        "`Record<Size, number>` wants a number for each of the two sizes, and line 5 gives only one. `Partial` lets sizes be missing, and with string for the keys any names will do.",
      hints: ["Which names must each of the four objects have?", "Partial lets some be missing."],
    },
  ),
  typedWord(
    { ...GENERICS, id: "ge-map-get", seconds: 60, difficulty: 0.25 },
    "What type does TypeScript give `stock` at `^?`?",
    "number | undefined",
    {
      accept: ["undefined | number"],
      code: lines([
        'const left = new Map([["kite", 4], ["reel", 0]]);',
        'const stock = left.get("tail");',
        "//    ^?",
        "console.log(stock);",
      ]),
      lang: "ts",
      run: { typecheck: "reveal" },
      explanation:
        "The Map was made from text and numbers, so it is a `Map<string, number>`. get cannot know whether the key is there, so its type allows for `undefined`, and the checker makes you deal with that.",
      hints: ["What are the Map's keys and values?", "What does get give for a key that is not there?"],
    },
  ),
  typedNumber(
    { ...GENERICS, id: "ge-constraint", seconds: 90, difficulty: 0.75 },
    "TypeScript reports one error in this program. On which line?",
    7,
    {
      code: lines([
        "function longest<T extends { length: number }>(a: T, b: T): T {",
        "  return a.length >= b.length ? a : b;",
        "}",
        "",
        'console.log(longest("kite", "reel"));',
        "console.log(longest([1, 2], [3]));",
        "console.log(longest(10, 9));",
      ]),
      lang: "ts",
      run: { typecheck: "line" },
      explanation:
        "T may be anything with a length that is a number. Text has one and so does an array, but a number does not, so line 7 is refused before it could compare `undefined` with `undefined`.",
      hints: ["What does extends ask of T?", "Which of the values passed has no length?"],
    },
  ),
  writes(
    { ...GENERICS, id: "ge-group", difficulty: 0.5 },
    "Write `groupBy(items, keyOf)`, for an array of anything. `keyOf` is a function that gives a text for an item. Return a `Map` from each text to the array of items it was given for, in the order they came, with the keys in the order they first appear. Its type must keep the type of the items.",
    {
      fileName: "group.ts",
      starterCode: `function groupBy(items: unknown[], keyOf: (item: unknown) => string): Map<string, unknown> {
  const groups = new Map<string, unknown>();
  for (const item of items) groups.set(keyOf(item), item);
  return groups;
}
`,
      tests: `const kites = [
  { name: "Dart", size: "small" },
  { name: "Delta", size: "large" },
  { name: "Wasp", size: "small" },
];

test("groups objects", () => {
  const groups = groupBy(kites, (kite) => kite.size);
  expectEqual([...groups], [
    ["small", [{ name: "Dart", size: "small" }, { name: "Wasp", size: "small" }]],
    ["large", [{ name: "Delta", size: "large" }]],
  ]);
});

test("groups numbers", () => {
  const groups = groupBy([3, 4, 5, 6, 7], (n) => (n % 2 === 0 ? "even" : "odd"));
  expectEqual(groups.get("odd"), [3, 5, 7]);
  expectEqual(groups.get("even"), [4, 6]);
});

test("nothing to group", () => {
  expectEqual(groupBy([] as string[], (s) => s).size, 0);
});

test("the items keep their type", () => {
  const groups = groupBy(kites, (kite) => kite.name);
  expectType<Same<typeof groups, Map<string, { name: string; size: string }[]>>>();
  expectEqual(groups.get("Delta")?.[0]?.size, "large");
});
`,
      solution: `function groupBy<T>(items: T[], keyOf: (item: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = keyOf(item);
    const group = groups.get(key);
    if (group) group.push(item);
    else groups.set(key, [item]);
  }
  return groups;
}
`,
      hints: [
        "The same T belongs in the items, in what keyOf takes and in the Map's arrays.",
        "A key seen before already has an array to push to.",
        "get gives `undefined` for a key that is not there yet, and the checker makes you ask.",
      ],
    },
  ),
];
