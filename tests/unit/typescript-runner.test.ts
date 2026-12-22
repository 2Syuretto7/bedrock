import { format as nodeFormat, inspect as nodeInspect } from "node:util";
import { beforeAll, describe, expect, it } from "vitest";
import { runProgram } from "@/runners/typescript/harness";
import { format, inspect } from "@/runners/typescript/inspect";
import { runTypeScript, type TypeScriptResult } from "./support/typescript";

/**
 * The editor's TypeScript runner: the compiler, the harness and the way it
 * prints, all as the browser uses them, run in Node.js. What it prints must
 * be what Node.js prints.
 */

class Point {
  x = 1;
  #secret = 2;
  constructor(readonly y: number) {}
  get sum() {
    return this.x + this.y + this.#secret;
  }
}
class Empty {}
class Bad extends Error {
  code = 7;
}

const loop: Record<string, unknown> = { name: "loop" };
loop.self = loop;

const VALUES: [string, unknown][] = [
  ["text", "hello"],
  ["text in a list", ["it's", 'a "b"', "a\nb", ""]],
  ["numbers", [1, -0, 0.1 + 0.2, 1e21, NaN, Infinity]],
  ["a big integer", [BigInt(10), BigInt(-3)]],
  ["nothing", [null, undefined, true]],
  ["an object", { a: 1, "b-c": "x", 3: [], d: { e: { f: { g: 1 } } } }],
  ["an empty object", {}],
  ["a long list", Array.from({ length: 130 }, (_, k) => k * 7)],
  ["words in a list", "the quick brown fox jumps over the lazy dog again and again".split(" ")],
  ["records in a list", [1, 2, 3].map((id) => ({ id, name: `user ${id}`, tags: ["a", "b"], active: id > 1 }))],
  [
    "a map",
    new Map<unknown, unknown>([
      ["a", 1],
      [{ k: 1 }, [2]],
    ]),
  ],
  ["a set", new Set([1, "two", { three: 3 }])],
  ["a function", function add() {}],
  ["an arrow", { run: () => 1 }],
  ["a class", Point],
  ["an instance", new Point(4)],
  ["an instance with nothing in it", new Empty()],
  ["a date", new Date(Date.UTC(2026, 0, 2, 3, 4, 5))],
  ["a pattern", /ab+/gi],
  ["a promise that waits", new Promise(() => {})],
  ["bytes", new Uint8Array([1, 2, 255])],
  ["a symbol", { [Symbol("s")]: 1 }],
  [
    "an accessor",
    {
      get a() {
        return 1;
      },
      set b(v: number) {},
    },
  ],
  ["a gap in a list", [1, , 3]],
  ["itself", loop],
  ["nested lists", [[[[1]]], [[2, [3, [4]]]]]],
];

describe("what the editor prints for a value", () => {
  for (const [name, value] of VALUES)
    it(`is what Node.js prints: ${name}`, () => {
      expect(inspect(value)).toBe(nodeInspect(value));
    });

  it("follows a format, and joins the rest with spaces", () => {
    const calls: unknown[][] = [
      ["a", 1, { b: 2 }],
      ["%s is %d", "x", 4, "more"],
      ["%i %f %j %O %%", "42.9px", "1.5", { a: 1 }, { b: 2 }],
      ["100%", 5],
      [{ a: 1 }, "text", null],
      [],
    ];
    for (const args of calls) expect(format(args)).toBe(nodeFormat(...args));
  });

  it("shows an error's name and message", () => {
    expect(inspect(new Bad("no")).split("\n")[0]).toContain("no");
  });
});

const JOBS = {
  waits: {
    code: `const start = Date.now();
await new Promise((resolve) => setTimeout(resolve, 5000));
console.log(Math.round((Date.now() - start) / 1000));
setTimeout(() => console.log("an hour later"), 3_600_000);
console.log("first");
`,
  },
  refused: { code: `const n: number = "x";\nconst user = { name: "Asha" };\nconsole.log(user.nam);\n` },
  unclosed: { code: `function f() {\n  return 1;\n`, tests: `test("f", () => {\n  expectEqual(1, 1);\n});\n` },
  stuck: { code: `console.log("before");\nawait new Promise(() => {});\n` },
  throws: {
    code: `function half(n: number): number {
  if (n % 2 === 1) throw new RangeError(\`\${n} is odd\`);
  return n / 2;
}

console.log(half(4));
half(3);
`,
  },
  rejects: { code: `async function late() {\n  throw new Error("no one waits");\n}\nvoid late();\n` },
  types: {
    code: `const names = ["a", "b"];
const first = names.find((n) => n > "a");
//    ^?
const pair = [1, "x"] as const;
//    ^?
`,
  },
  alone: { code: `const name = 1;\nconst status = "mine";\nconsole.log(name, status);\n` },
  tested: {
    code: `function greet(name: string): string {
  return "Hello, " + name;
}
async function slow(): Promise<number> {
  await new Promise((resolve) => setTimeout(resolve, 60_000));
  throw new RangeError("too late");
}
console.log("ready");
`,
    tests: `test("greets", () => {
  expectEqual(greet("Asha"), "Hello, Asha");
});
test("greets wrongly", () => {
  expectEqual(greet("Asha"), "Hi, Asha");
});
test("takes only text", () => {
  // @ts-expect-error a number is not a name
  greet(4);
});
test("rejects text", () => {
  // @ts-expect-error
  greet("4");
});
test("is called wrongly", () => {
  greet(4);
});
test("fails late", async () => {
  const error = await expectRejects(slow(), RangeError);
  expectEqual(error.message, "too late");
});
test("fails", async () => {
  await slow();
});
test("gives text", () => {
  expectType<Same<ReturnType<typeof greet>, string>>();
  expectEqual(output(), "ready\\n");
  expectEqual([{ a: 1 }], [{ a: 1 }]);
  expectClose(0.1 + 0.2, 0.3);
});
test("throws", () => {
  const error = expectThrows(() => JSON.parse("{"), SyntaxError);
  expectEqual(error.name, "SyntaxError");
});
`,
  },
};

describe("a TypeScript program in the editor", () => {
  let ran: Record<keyof typeof JOBS, TypeScriptResult>;
  beforeAll(async () => {
    const results = await runTypeScript(Object.values(JOBS));
    ran = Object.fromEntries(Object.keys(JOBS).map((name, index) => [name, results[index]])) as typeof ran;
  }, 60_000);

  it("skips its waits, and its clock moves with them", () => {
    expect(ran.waits.report?.status).toBe("ok");
    expect(ran.waits.printed).toBe("5\nfirst\nan hour later\n");
  });

  it("is not run while TypeScript finds an error in it, and names every one", () => {
    const { compiled, report } = ran.refused;
    expect(report).toBeNull();
    expect(compiled.ok ? [] : compiled.diagnostics.map(({ line, code }) => [line, code])).toEqual([
      [1, "TS2322"],
      [3, "TS2551"],
    ]);
  });

  it("blames an unclosed bracket on the program, not on its tests", () => {
    const { compiled } = ran.unclosed;
    expect(compiled.ok ? [] : compiled.diagnostics.map((d) => d.code)).toEqual(["TS1005"]);
    expect(compiled.ok || compiled.diagnostics[0].line).toBeLessThanOrEqual(3);
  });

  it("says when it waits for something that can never happen", () => {
    expect(ran.stuck.printed).toBe("before\n");
    expect(ran.stuck.report?.error?.message).toContain("wait forever");
  });

  it("names an error, its line and the calls that led to it", () => {
    const error = ran.throws.report?.error;
    expect(ran.throws.printed).toBe("2\n");
    expect(error).toMatchObject({ type: "RangeError", message: "3 is odd", line: 2 });
    expect(error?.traceback).toBe("RangeError: 3 is odd\n    at half (main.ts:2)\n    at main.ts:7");
  });

  it("stops at a rejection nothing handles", () => {
    expect(ran.rejects.report).toMatchObject({ status: "error", error: { type: "Error", line: 2 } });
  });

  it("says the types its comments point at", () => {
    expect(ran.types.types).toEqual(["string | undefined", 'readonly [1, "x"]']);
  });

  it("may use names the web's globals use, as each file is a module", () => {
    expect(ran.alone.printed).toBe("1 mine\n");
  });

  it("passes and fails each test on its own, types as well as values", () => {
    const tests = ran.tested.report?.tests ?? [];
    expect(tests.map((t) => [t.name, t.status])).toEqual([
      ["greets", "passed"],
      ["greets wrongly", "failed"],
      ["takes only text", "passed"],
      ["rejects text", "failed"],
      ["is called wrongly", "failed"],
      ["fails late", "passed"],
      ["fails", "error"],
      ["gives text", "passed"],
      ["throws", "passed"],
    ]);
    expect(tests[1]).toMatchObject({ expected: "'Hi, Asha'", actual: "'Hello, Asha'" });
    expect(tests[3].message).toBe('TypeScript should reject this, and does not: greet("4");');
    expect(tests[4].message).toContain("TS2345");
    expect(tests[6].error).toMatchObject({ type: "RangeError", line: 6 });
    expect(ran.tested.printed).toBe("ready\n");
  });

  it("leaves the page's own clock and console as they were", async () => {
    const before = [globalThis.setTimeout, globalThis.Date, console.log, globalThis.fetch];
    const lines: string[] = [];
    await runProgram(
      { js: 'console.log("x", Date.now() > 0);', lines: [1], file: "main.ts", own: 1, hasTests: false, testErrors: {} },
      (_, text) => lines.push(text),
    );
    expect(lines).toEqual(["x true"]);
    expect([globalThis.setTimeout, globalThis.Date, console.log, globalThis.fetch]).toEqual(before);
  });
});
