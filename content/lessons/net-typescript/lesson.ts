import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "net-typescript",
  title: "TypeScript",
  dek: "TypeScript is JavaScript with types that are checked before the program runs and then thrown away. Learn to describe the objects a program passes about, to read the checker's errors, to narrow a value that may be one of several things until only one is left, and to write one function that keeps the types of whatever it is given.",
  minutes: 50,
  teaches: [
    {
      id: "ts.types",
      title:
        'Types: a name, a parameter or a result says its type after a colon, and a type left out is worked out from the value; an object type lists properties, with ? on those that may be missing, T[] is an array of T, and (a: A) => B is a function; types fit by shape, not by name, so an object with more properties than asked for is accepted, except when it is written out on the spot; a literal such as "open" is a type of its own; the compiler reports each error with its line and a code and nothing runs until there are none; and types are erased before the program runs, so JSON from outside is whatever it is, and any and as only switch the checker off',
    },
    {
      id: "ts.narrowing",
      title:
        "Unions and narrowing: A | B is a value that may be either, and only what both allow may be done with it; a check, with typeof, ===, in, instanceof or a kind field, narrows the type inside the branch, and after a branch that returns; objects that share a kind field with a literal in each are a discriminated union, which switch takes apart; assigning what is left to never makes the compiler point out a case that was missed; and unknown is the honest type of data from outside, since nothing may be done with it until it is checked",
    },
    {
      id: "ts.generics",
      title:
        "Generics: a type parameter, as in function first<T>(items: T[]): T | undefined, stands for whatever type each call is made with, so the result keeps the type any would lose; extends says what a type parameter must have; keyof T is the union of T's property names and T[K] the type of one; a type may take parameters too, as Array, Map, Promise and Record do; and Partial, Pick and Omit make a new type out of one already written",
    },
  ],
  requires: ["ts.values", "ts.objects", "py.type-hints", "py.static-checking"],
  revisits: ["py.protocols", "py.none"],
  links: [
    {
      type: "contrasts",
      from: "py.static-checking",
      to: "ts.types",
      note: "A team may choose to run mypy, a program apart from Python; TypeScript's checker stands between the source and the JavaScript, so a build fails on a type error.",
    },
    {
      type: "formalises",
      from: "py.protocols",
      to: "ts.types",
      note: "Every object type in TypeScript behaves as a Protocol does in Python: whatever has the right properties fits, without naming the type.",
    },
    {
      type: "applies",
      from: "py.none",
      to: "ts.narrowing",
      note: "A value that may be None must be asked about before it is used, and TypeScript refuses the program until it has been.",
    },
  ],
  tries: [
    {
      id: "nt-try-types",
      fileName: "orders.ts",
      code: 'type Order = { item: string; count: number; note?: string };\n\nconst orders: Order[] = [\n  { item: "kite", count: 2 },\n  { item: "reel", count: 1, note: "gift" },\n];\n\nfunction totalOf(orders: Order[]): number {\n  let total = 0;\n  for (const order of orders) {\n    total += order.count;\n  }\n  return total;\n}\n\nconsole.log(totalOf(orders));\n\nconst sent = JSON.parse(\'{ "item": "tail", "count": "3" }\') as Order;\nconsole.log(totalOf([...orders, sent]));\n',
    },
    {
      id: "nt-try-union",
      fileName: "replies.ts",
      code: 'type Reply = { kind: "ok"; items: string[] } | { kind: "failed"; error: string };\n\nfunction show(reply: Reply): string {\n  switch (reply.kind) {\n    case "ok":\n      return reply.items.join(", ");\n    case "failed":\n      return `failed: ${reply.error}`;\n    default: {\n      const missed: never = reply;\n      return missed;\n    }\n  }\n}\n\nconsole.log(show({ kind: "ok", items: ["kite", "reel"] }));\nconsole.log(show({ kind: "failed", error: "no such shop" }));\n',
    },
    {
      id: "nt-try-generic",
      fileName: "pluck.ts",
      code: 'function last<T>(items: T[]): T | undefined {\n  return items[items.length - 1];\n}\n\nfunction pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {\n  return items.map((item) => item[key]);\n}\n\nconst kites = [\n  { name: "Dart", price: 250 },\n  { name: "Delta", price: 400 },\n];\n\nconsole.log(last(kites)?.name.toUpperCase());\nconsole.log(pluck(kites, "price").reduce((a, b) => a + b, 0));\n',
    },
  ],
});
