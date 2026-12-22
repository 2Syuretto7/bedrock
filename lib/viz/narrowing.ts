/**
 * What TypeScript knows of one name as control passes through a function,
 * line by line. Each stop's type is the one TypeScript's own checker gives
 * for the name on that line; the tests ask it.
 */
export type Stop = { line: number; type: string; note: string };
export type Narrowing = { title: string; name: string; lines: string[]; stops: Stop[] };

export const NARROWINGS: Narrowing[] = [
  {
    title: "typeof",
    name: "size",
    lines: [
      "function pixels(size: number | string | null): number {",
      "  if (size === null) {",
      "    return 0;",
      "  }",
      '  if (typeof size === "string") {',
      '    return Number(size.replace(/px$/, ""));',
      "  }",
      "  return size;",
      "}",
    ],
    stops: [
      { line: 2, type: "string | number | null", note: "Nothing has been asked yet, so it may be any of the three." },
      { line: 5, type: "string | number", note: "The null case returned, so past the block it is gone from the type." },
      { line: 6, type: "string", note: "Inside the block typeof has settled it, so a string's methods are allowed." },
      { line: 8, type: "number", note: "Both other cases have returned. Only a number can reach this line." },
    ],
  },
  {
    title: "a kind field",
    name: "reply",
    lines: [
      "type Reply =",
      '  | { kind: "ok"; body: string }',
      '  | { kind: "moved"; to: string }',
      '  | { kind: "failed"; status: number };',
      "",
      "function show(reply: Reply): string {",
      "  switch (reply.kind) {",
      '    case "ok":',
      "      return reply.body;",
      '    case "moved":',
      "      return `see ${reply.to}`;",
      "    default:",
      "      return `error ${reply.status}`;",
      "  }",
      "}",
    ],
    stops: [
      { line: 7, type: "Reply", note: "It may be any of the three, but every one of them has a kind to ask about." },
      {
        line: 9,
        type: '{ kind: "ok"; body: string; }',
        note: "Only the first has this kind, so body is known to be there.",
      },
      {
        line: 11,
        type: '{ kind: "moved"; to: string; }',
        note: "In this case it has a to, and reading body here would be an error.",
      },
      {
        line: 13,
        type: '{ kind: "failed"; status: number; }',
        note: "Two kinds are used up, so by default it is the third.",
      },
    ],
  },
  {
    title: "unknown JSON",
    name: "data",
    lines: [
      "function nameIn(text: string): string {",
      "  const data: unknown = JSON.parse(text);",
      '  if (typeof data !== "object" || data === null) {',
      '    throw new Error("not an object");',
      "  }",
      '  if ("name" in data && typeof data.name === "string") {',
      "    return data.name;",
      "  }",
      '  return "nobody";',
      "}",
    ],
    stops: [
      {
        line: 3,
        type: "unknown",
        note: "It came from outside, so nothing may be done with it until it has been asked what it is.",
      },
      {
        line: 6,
        type: "object",
        note: "It is an object, and not null, which typeof also calls an object. Its properties are still unknown.",
      },
      {
        line: 7,
        type: 'object & Record<"name", unknown>',
        note: "in has shown that it has a name. typeof was asked of data.name, so it is that property, not data, which is now known to be text.",
      },
    ],
  },
];
