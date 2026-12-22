import "server-only";
import { lines, reads, term, typedNumber, typedOutput, typedWord, writes } from "@/content/networking";

const PROMISES = { concept: "ts.promises", slot: "pr-promises" };
const FAILURES = { concept: "ts.promises", slot: "pr-errors" };
const SEVERAL = { concept: "ts.concurrency", slot: "co-several" };
const LIMITS = { concept: "ts.concurrency", slot: "co-limits" };
const FETCH = { concept: "ts.fetch", slot: "fe-fetch" };
const ERRORS = { concept: "ts.fetch", slot: "fe-errors" };

/** The questions written for async TypeScript, each served as written. */
export const questions = [
  // Promises.
  term(
    { ...PROMISES, id: "pr-returns", seconds: 25 },
    "`async function count() { return 3; }`. What does `count()` give?",
    "a promise of 3",
    ["3", "undefined", "an unstarted coroutine"],
    {
      accept: ["promise of 3", "a promise", "Promise<number>", "a Promise"],
      explanation:
        "An async function returns a promise whatever its body does, so the caller needs `await count()` to have the 3 itself.",
      hints: ["The word async changes what every call gives back.", "What would await be for otherwise?"],
    },
  ),
  reads(
    { ...PROMISES, id: "pr-order", seconds: 50 },
    lines([
      "async function step() {",
      '  console.log("b");',
      "  await null;",
      '  console.log("d");',
      "}",
      "",
      'console.log("a");',
      "step();",
      'console.log("c");',
    ]),
    "a\nb\nc\nd",
    ["a\nb\nd\nc", "a\nc\nb\nd", "a\nc\nd\nb"],
    {
      lang: "ts",
      explanation:
        "The call runs step at once, as far as its first `await`, so b comes before c. What follows an await waits until the running lines are finished, even when there was nothing to wait for, so d is last.",
      hints: ["Does calling step run any of it?", "What does await do with the rest of the function?"],
    },
  ),
  reads(
    { ...PROMISES, id: "pr-timer", seconds: 50 },
    lines([
      'setTimeout(() => console.log("timer"), 0);',
      'Promise.resolve().then(() => console.log("promise"));',
      'console.log("line");',
    ]),
    "line\npromise\ntimer",
    ["timer\npromise\nline", "line\ntimer\npromise", "promise\nline\ntimer"],
    {
      lang: "ts",
      explanation:
        "The running lines finish first. Then functions whose promises have settled go before any timer, even one of 0 ms.",
      hints: [
        "Nothing interrupts the lines that are running.",
        "Settled promises are dealt with before the loop looks at its timers.",
      ],
    },
  ),
  term(
    { ...FAILURES, id: "pr-catch-type", seconds: 30 },
    "In `catch (error)`, what type does strict TypeScript give `error`?",
    "unknown",
    ["Error", "any", "string"],
    {
      explanation:
        "Anything can be thrown, so TypeScript claims nothing about it. `error instanceof Error` narrows it, and then `error.message` may be read.",
      hints: ["JavaScript lets you throw a number, or text.", "It is the honest type for something not yet checked."],
    },
  ),
  term(
    { ...FAILURES, id: "pr-unhandled", seconds: 40 },
    "`try { save(); } catch { warn(); }`, where `save` is async and its promise is rejected later. What does the `catch` do?",
    "nothing",
    ["it calls warn", "it calls save again", "it ends the program"],
    {
      accept: ["it does nothing", "does nothing", "nothing at all", "it never runs"],
      explanation:
        "`save()` gave a promise and the `try` was left at once, long before the failure. With `await save()` inside, the error is thrown there and caught.",
      hints: [
        "What has happened by the time the try block ends?",
        "Which word makes a promise's error be thrown on a line?",
      ],
    },
  ),
  typedOutput(
    { ...PROMISES, id: "pr-no-await", seconds: 75 },
    lines([
      "async function double(n: number) {",
      "  return n * 2;",
      "}",
      "",
      "const four = double(2);",
      "console.log(four instanceof Promise, typeof four, await four);",
    ]),
    "true object 4",
    {
      lang: "ts",
      explanation:
        "four is the promise, which is an object. Only `await four` gives the number, and by then it is there.",
      hints: ["What does an async function return?", "typeof has no special word for a promise."],
    },
  ),
  typedOutput(
    { ...FAILURES, id: "pr-finally", seconds: 90 },
    lines([
      "async function open(ok: boolean) {",
      '  if (!ok) throw new Error("shut");',
      '  return "open";',
      "}",
      "",
      "const seen: string[] = [];",
      "for (const ok of [true, false]) {",
      "  try {",
      "    seen.push(await open(ok));",
      "  } catch {",
      '    seen.push("caught");',
      "  } finally {",
      '    seen.push("next");',
      "  }",
      "}",
      'console.log(seen.join(" "));',
    ]),
    "open next caught next",
    {
      lang: "ts",
      explanation:
        "The first round pushes open and then what finally has. In the second, `await` throws the error, so nothing is pushed on that line, the catch pushes caught, and finally runs again.",
      hints: ["finally runs in both rounds.", "When await throws, does push get to run?"],
    },
  ),
  writes(
    { ...FAILURES, id: "pr-or-else", difficulty: 0.5 },
    "Write `orElse(work, fallback)`. `work` is a function that returns a promise, and may fail. Return what it gives, or `fallback` when it fails, whether by rejecting or by throwing an error before it has made a promise. A value that counts as false is still a value: only a failure brings the fallback.",
    {
      fileName: "or-else.ts",
      starterCode: `async function orElse<T>(work: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return work() || fallback;
  } catch {
    return fallback;
  }
}
`,
      tests: `test("gives what the work gives", async () => {
  expectEqual(await orElse(async () => 5, 1), 5);
});

test("0 and empty text are values", async () => {
  expectEqual(await orElse(async () => 0, 7), 0);
  expectEqual(await orElse(async () => "", "nobody"), "");
});

test("a rejection brings the fallback", async () => {
  expectEqual(await orElse(async () => Promise.reject(new Error("no")), 7), 7);
});

test("so does one that comes later", async () => {
  const late = () => new Promise<string>((_, reject) => setTimeout(() => reject(new Error("late")), 5));
  expectEqual(await orElse(late, "nobody"), "nobody");
});

test("and an error thrown before there is a promise", async () => {
  const broken = (): Promise<number> => {
    throw new Error("broken");
  };
  expectEqual(await orElse(broken, 3), 3);
});

test("calls the work once", async () => {
  let calls = 0;
  await orElse(async () => {
    calls += 1;
    throw new Error("no");
  }, null);
  expectEqual(calls, 1);
});
`,
      solution: `async function orElse<T>(work: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await work();
  } catch {
    return fallback;
  }
}
`,
      hints: [
        "A promise is an object, so it always counts as true.",
        "The try catches a rejection only if the await is inside it.",
      ],
    },
  ),

  // Several at once.
  term(
    { ...SEVERAL, id: "co-each", seconds: 35 },
    "Five calls may each fail, and you want to know how every one went. Which of `Promise.all`, `allSettled`, `race` and `any` do you use?",
    "allSettled",
    ["all", "race", "any"],
    {
      accept: ["Promise.allSettled"],
      explanation:
        "allSettled waits for all of them and gives, for each, its value or its reason, and never throws. all would throw the first error and say nothing of the others.",
      hints: ["It must not throw when one fails.", "It has to wait for the last of them."],
    },
  ),
  term(
    { ...SEVERAL, id: "co-after-failure", seconds: 40 },
    "One of the calls in a `Promise.all` fails, and it throws. What becomes of the other calls?",
    "they go on running",
    ["they are cancelled", "they are made again", "they fail as well"],
    {
      accept: ["they keep running", "they continue", "nothing, they go on", "they run on"],
      explanation:
        "A promise cannot be cancelled. They run to the end, and their results are thrown away. To stop a fetch you must hand it a signal and abort it.",
      hints: [
        "Python's TaskGroup does something here that JavaScript cannot.",
        "A promise only tells you about work; it does not control it.",
      ],
    },
  ),
  reads(
    { ...SEVERAL, id: "co-in-order", seconds: 55 },
    lines([
      "const after = (ms: number, value: string) =>",
      "  new Promise<string>((resolve) => setTimeout(() => resolve(value), ms));",
      "",
      'const got = await Promise.all([after(30, "a"), after(10, "b"), after(20, "c")]);',
      'console.log(got.join(""));',
    ]),
    "abc",
    ["bca", "b", "cab"],
    {
      lang: "ts",
      explanation:
        "The values come in the order the promises were given, not the order they arrived. b was there first, but its place is second.",
      hints: ["The result has a place for each promise.", "Is it the clock or the array that decides?"],
    },
  ),
  term(
    { ...LIMITS, id: "co-map", seconds: 35 },
    "`fetchPrice` is async and gives a number. What type does `items.map(fetchPrice)` have?",
    "Promise<number>[]",
    ["number[]", "Promise<number[]>", "Promise<number>"],
    {
      accept: ["Array<Promise<number>>"],
      explanation:
        "map calls it for each item and keeps what each call gives, a promise. `Promise.all` turns that array of promises into one promise of an array.",
      hints: ["map does not know about promises.", "How many promises were made?"],
    },
  ),
  typedNumber(
    { ...SEVERAL, id: "co-time", seconds: 90 },
    '`a` takes 100 ms, `b` 250 ms and `c` 80 ms, and nothing else takes any time. After how many milliseconds does this program print `done`?\n\n```\nconst first = await Promise.all([a(), b()]);\nconst second = await c();\nconsole.log("done");\n```',
    330,
    {
      check: "max(100, 250) + 80",
      explanation:
        "a and b run together and take as long as the slower, 250 ms. Only then is c called, for 80 ms more.",
      hints: ["Which two overlap?", "When is c called?"],
    },
  ),
  typedOutput(
    { ...LIMITS, id: "co-foreach", seconds: 90 },
    lines([
      "const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));",
      "let total = 0;",
      "[1, 2, 3].forEach(async (n) => {",
      "  await wait(5);",
      "  total += n;",
      "});",
      "console.log(total);",
      "await wait(50);",
      "console.log(total);",
    ]),
    "0\n6",
    {
      lang: "ts",
      explanation:
        "forEach ignores the three promises, so the first line is printed before any of them has finished: 0. By the second, all three have added theirs.",
      hints: ["Does forEach wait for what its function returns?", "50 ms later everything has finished."],
    },
  ),
  writes(
    { ...LIMITS, id: "co-limited", difficulty: 1 },
    "Write `mapLimit(items, limit, work)`, which calls the async function `work` on every item, never with more than `limit` calls running at once, and returns the results in the order of the items. Start the next call as soon as one finishes, rather than waiting for a whole group. If a call fails, so does the whole.",
    {
      fileName: "limit.ts",
      starterCode: `async function mapLimit<T, R>(items: T[], limit: number, work: (item: T) => Promise<R>): Promise<R[]> {
  return Promise.all(items.map(work));
}
`,
      tests: `const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

test("gives the results in the order of the items", async () => {
  const got = await mapLimit([30, 5, 15], 2, async (ms) => {
    await wait(ms);
    return ms * 10;
  });
  expectEqual(got, [300, 50, 150]);
});

test("never has more than the limit running, and does reach it", async () => {
  for (const limit of [1, 3]) {
    let running = 0;
    let most = 0;
    await mapLimit([1, 2, 3, 4, 5, 6, 7], limit, async () => {
      running += 1;
      most = Math.max(most, running);
      await wait(4);
      running -= 1;
    });
    expectEqual(most, limit);
  }
});

test("starts the next call as soon as one finishes", async () => {
  const log: string[] = [];
  await mapLimit(["slow", "a", "b", "c"], 2, async (name) => {
    await wait(name === "slow" ? 60 : 5);
    log.push(name);
  });
  expectEqual(log, ["a", "b", "c", "slow"]);
});

test("a limit larger than the list, and an empty list", async () => {
  expectEqual(await mapLimit([1, 2], 10, async (n) => n + 1), [2, 3]);
  expectEqual(await mapLimit([], 3, async () => 1), []);
});

test("fails when a call fails", async () => {
  await expectRejects(mapLimit([1, 2, 3], 2, async (n) => (n === 2 ? Promise.reject(new Error("two")) : n)));
});
`,
      solution: `async function mapLimit<T, R>(items: T[], limit: number, work: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  async function worker(): Promise<void> {
    while (next < items.length) {
      const mine = next++;
      results[mine] = await work(items[mine]);
    }
  }
  await Promise.all(Array.from({ length: limit }, worker));
  return results;
}
`,
      hints: [
        "Think of `limit` workers, each a loop that takes the next item when it has finished its last.",
        "A shared counter says which item is next. Read it and move it on before the await, and no two workers get the same one.",
        "Each worker puts its result at its item's own place, so the order they finish in does not matter.",
      ],
    },
  ),

  // fetch.
  term(
    { ...FETCH, id: "fe-404", seconds: 35 },
    "The server replies 404. What becomes of the promise `fetch` gave?",
    "it is fulfilled",
    ["it is rejected", "it stays pending", "it is cancelled"],
    {
      accept: ["fulfilled", "it resolves", "resolved"],
      explanation:
        "A 404 is a reply like any other, so the promise is fulfilled with a Response whose `ok` is false. It is rejected only when no reply comes at all.",
      hints: ["Did a reply arrive?", "fetch judges the connection, not the answer."],
    },
  ),
  term(
    { ...FETCH, id: "fe-ok", seconds: 25 },
    "Which property of a `Response` is true for the statuses from 200 to 299 alone?",
    "ok",
    ["status", "body", "redirected"],
    {
      accept: ["response.ok", ".ok"],
      explanation: "`response.ok`. Ask it before reading the body as what you hoped for.",
      hints: ["It is two letters long.", "status is the number itself."],
    },
  ),
  term(
    { ...FETCH, id: "fe-body", seconds: 35 },
    '`fetch(url, { method: "POST", body: ____ })`: the server wants the object `order` as JSON. What goes in the gap?',
    "JSON.stringify(order)",
    ["order", "order.json()", "JSON.parse(order)"],
    {
      explanation:
        "A body is text or bytes, so the object must be written out as JSON first. JSON.parse goes the other way, and `.json()` belongs to a Response.",
      hints: ["What travels is text.", "One function writes JSON, and another reads it."],
    },
  ),
  term(
    { ...ERRORS, id: "fe-html", seconds: 40 },
    "A server sends a page of HTML with status 200. What does `await response.json()` throw?",
    "SyntaxError",
    ["TypeError", "TimeoutError", "nothing"],
    {
      accept: ["a SyntaxError"],
      explanation:
        "The text does not begin as JSON can, so the parser throws a SyntaxError. The status said nothing of it, which is why a check of `ok` alone is not enough.",
      hints: ["ok is true here.", "What does JSON.parse throw?"],
    },
  ),
  reads(
    { ...ERRORS, id: "fe-shape", seconds: 60 },
    lines([
      "type Kite = { name: string; price: number };",
      "",
      "async function getKite(): Promise<Kite> {",
      '  const response = Response.json({ title: "Dart", price: "250" });',
      "  return await response.json();",
      "}",
      "",
      "const kite = await getKite();",
      "console.log(kite.name, kite.price + 50);",
    ]),
    "undefined 25050",
    ["Dart 300", "undefined 300", "Dart 25050"],
    {
      lang: "ts",
      explanation:
        "The type says what we hoped for, and nothing compares it with what came. There is no name in the reply, and the price is text, so + joins. No line throws, which is why the shape has to be checked.",
      hints: ["What properties did the reply have?", "Is the price a number or text?"],
    },
  ),
  typedWord(
    { ...ERRORS, id: "fe-slow", seconds: 60, difficulty: 0.25 },
    "A request is made with `signal: AbortSignal.timeout(2000)`, and the server says nothing for a minute. What is the name of the error that `await fetch` throws?",
    "TimeoutError",
    {
      accept: ["a TimeoutError"],
      explanation:
        "After two seconds the signal ends the request, and the promise is rejected with a TimeoutError. `error.name` tells it apart from a connection that failed, which is a TypeError.",
      hints: ["The server never sent a status.", "Its name says why the request was ended."],
    },
  ),
  typedNumber(
    { ...ERRORS, id: "fe-again", seconds: 75 },
    "Six calls went wrong: no connection, a 400, a 503, a 404, a timeout, and a 401. After how many of them is it worth sending the same GET again?",
    3,
    {
      check: "len(['no connection', 503, 'timeout'])",
      explanation:
        "No connection, the 503 and the timeout may all go better in a moment. The 400, 404 and 401 say that the request itself is wrong, or not allowed, and the same request will get the same answer.",
      hints: [
        "Which of them say something about the request rather than the moment?",
        "Statuses from 400 are about what you sent.",
      ],
    },
  ),
  writes(
    { ...FETCH, id: "fe-get-json", difficulty: 0.5 },
    'Write `getKite(id, get)`, where `get` is `fetch` or a stand-in for it. Ask for `/kites/<id>`, with the id made safe for an address by `encodeURIComponent`. Give the kite, `null` when the shop says 404, and throw an `Error` whose message is `"HTTP 500"`, with whatever the status was, for any other status that is not ok. What `get` throws goes on to the caller.',
    {
      fileName: "kites.ts",
      starterCode: `type Kite = { id: string; name: string };

async function getKite(id: string, get: (url: string) => Promise<Response>): Promise<Kite | null> {
  const response = await get("/kites/" + id);
  return await response.json();
}
`,
      tests: `const asked: string[] = [];
const shop = async (url: string): Promise<Response> => {
  asked.push(url);
  if (url === "/kites/7") return Response.json({ id: "7", name: "Dart" });
  if (url === "/kites/a%2Fb") return Response.json({ id: "a/b", name: "Slash" }, { status: 203 });
  if (url === "/kites/down") return Response.json({ detail: "try later" }, { status: 503 });
  if (url === "/kites/mine") return new Response("who are you?", { status: 401 });
  return Response.json({ detail: "no such kite" }, { status: 404 });
};

test("gives the kite", async () => {
  expectEqual(await getKite("7", shop), { id: "7", name: "Dart" });
  expectEqual(asked, ["/kites/7"]);
});

test("makes the id safe for an address", async () => {
  expectEqual(await getKite("a/b", shop), { id: "a/b", name: "Slash" });
});

test("null for a kite that is not there", async () => {
  expectEqual(await getKite("99", shop), null);
});

test("throws for any other status", async () => {
  expectEqual((await expectRejects(getKite("down", shop), Error)).message, "HTTP 503");
  expectEqual((await expectRejects(getKite("mine", shop), Error)).message, "HTTP 401");
});

test("lets a failed connection through", async () => {
  await expectRejects(
    getKite("7", async () => {
      throw new TypeError("fetch failed");
    }),
    TypeError,
  );
});
`,
      solution: `type Kite = { id: string; name: string };

async function getKite(id: string, get: (url: string) => Promise<Response>): Promise<Kite | null> {
  const response = await get(\`/kites/\${encodeURIComponent(id)}\`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(\`HTTP \${response.status}\`);
  return await response.json();
}
`,
      hints: [
        "A 404 has a body too, so nothing stops you from reading it as a kite by mistake.",
        "Ask about 404 before you ask about ok.",
        "Statuses from 200 to 299 are all fine, not only 200.",
      ],
    },
  ),
  writes(
    { ...ERRORS, id: "fe-outcome", difficulty: 1 },
    'A caller wants to know what happened, not to catch four kinds of error. Write `outcome(call)`, where `call` makes a request and gives a promise of a `Response`. Return `{ kind: "ok", data }` with the JSON of an ok reply, `{ kind: "refused", status }` for a status from 400 to 499, `{ kind: "later" }` for a status of 500 or more, for 429 and when `call` itself fails, and `{ kind: "garbled" }` when an ok reply is not JSON.',
    {
      fileName: "outcome.ts",
      starterCode: `type Outcome =
  | { kind: "ok"; data: unknown }
  | { kind: "refused"; status: number }
  | { kind: "later" }
  | { kind: "garbled" };

async function outcome(call: () => Promise<Response>): Promise<Outcome> {
  const response = await call();
  return { kind: "ok", data: await response.json() };
}
`,
      tests: `const reply = (body: string, status = 200) => async () => new Response(body, { status });

test("ok, with the data", async () => {
  expectEqual(await outcome(reply('{"id": 7}')), { kind: "ok", data: { id: 7 } });
  expectEqual(await outcome(reply("[]", 201)), { kind: "ok", data: [] });
});

test("refused, with the status", async () => {
  expectEqual(await outcome(reply("no such kite", 404)), { kind: "refused", status: 404 });
  expectEqual(await outcome(reply('{"detail": "bad"}', 400)), { kind: "refused", status: 400 });
});

test("later, for the server's own trouble", async () => {
  expectEqual(await outcome(reply("oops", 500)), { kind: "later" });
  expectEqual(await outcome(reply("oops", 503)), { kind: "later" });
});

test("later, for too many requests", async () => {
  expectEqual(await outcome(reply("slow down", 429)), { kind: "later" });
});

test("later, when no reply came", async () => {
  expectEqual(await outcome(async () => Promise.reject(new TypeError("fetch failed"))), { kind: "later" });
});

test("garbled, when an ok reply is not JSON", async () => {
  expectEqual(await outcome(reply("<h1>Welcome</h1>")), { kind: "garbled" });
});
`,
      solution: `type Outcome =
  | { kind: "ok"; data: unknown }
  | { kind: "refused"; status: number }
  | { kind: "later" }
  | { kind: "garbled" };

async function outcome(call: () => Promise<Response>): Promise<Outcome> {
  let response: Response;
  try {
    response = await call();
  } catch {
    return { kind: "later" };
  }
  if (response.status === 429 || response.status >= 500) return { kind: "later" };
  if (!response.ok) return { kind: "refused", status: response.status };
  try {
    return { kind: "ok", data: await response.json() };
  } catch {
    return { kind: "garbled" };
  }
}
`,
      hints: [
        "Two things can throw, the call and the reading of the JSON, and they mean different things: give each its own try.",
        "Deal with 429 before the other statuses from 400.",
        "An error reply need not be JSON, so do not read it.",
      ],
    },
  ),
];
