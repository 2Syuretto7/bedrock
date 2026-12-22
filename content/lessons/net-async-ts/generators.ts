import "server-only";
import { mistakes } from "@/content/algebra";
import { gapOf, number, quick, retry, short, tsProgram, tsType } from "@/content/make";
import { lines, others } from "@/content/networking";
import { generated, type Generator } from "@/engine/learn/items";

const wrongOnes = (right: string, all: string[]) => {
  const wrong = mistakes(right, all);
  return wrong.length < 3 ? null : wrong;
};

const DRINKS = ["tea", "milk", "soup", "rice", "dal", "chai", "roti", "kheer"];
const LETTERS = "pqrstuvwxyz".split("");

/** A call that settles after some milliseconds, with its name or an error of that name. */
type Call = { name: string; ms: number; fails: boolean };
const HELPERS = [
  "const after = (ms: number, value: string) =>",
  "  new Promise<string>((resolve) => setTimeout(() => resolve(value), ms));",
  "const fail = (ms: number, why: string) =>",
  "  new Promise<string>((_, reject) => setTimeout(() => reject(new Error(why)), ms));",
];
const written = (c: Call) => `${c.fails ? "fail" : "after"}(${c.ms}, "${c.name}")`;
const sooner = (calls: Call[]) => calls.toSorted((a, b) => a.ms - b.ms);

/** What `Promise.<way>` gives for these calls, as the program prints it. */
const outcomeOf: Record<string, (calls: Call[]) => string> = {
  all: (calls) => {
    const failed = sooner(calls).find((c) => c.fails);
    return failed ? `caught ${failed.name}` : calls.map((c) => c.name).join(" ");
  },
  allSettled: (calls) => calls.map((c) => (c.fails ? "rejected" : "fulfilled")).join(" "),
  race: (calls) => (sooner(calls)[0].fails ? "caught " : "") + sooner(calls)[0].name,
  any: (calls) => sooner(calls).find((c) => !c.fails)?.name ?? "caught",
};
const WHY: Record<string, string> = {
  all: "`Promise.all` gives every value in order, unless one fails, and then throws the first error",
  allSettled: "`Promise.allSettled` waits for each and says how it went, in order, and never throws",
  race: "`Promise.race` goes with the first to settle, whether it worked or failed",
  any: "`Promise.any` goes with the first to work and passes over those that failed before it",
};

/** Two or three calls that settle at different times, some of which fail. */
const callsFrom = (rng: Parameters<Generator["make"]>[0]): Call[] => {
  const names = rng.shuffle(DRINKS);
  const times = rng.shuffle([10, 25, 40]);
  return [0, 1, 2].map((i) => ({ name: names[i], ms: times[i], fails: rng.int(0, 2) === 0 }));
};

const templates: Generator[] = [
  // Promises.
  quick({
    id: "ts.promises.order",
    concept: "ts.promises",
    slot: "pr-promises",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const names = rng.shuffle(LETTERS).slice(0, 3);
        const kinds = names.map(() => rng.pick(["now", "then", "timer"]));
        if (new Set(kinds).size < 2) return null;
        const code: Record<string, (n: string) => string> = {
          now: (n) => `console.log("${n}");`,
          then: (n) => `Promise.resolve().then(() => console.log("${n}"));`,
          timer: (n) => `setTimeout(() => console.log("${n}"), 0);`,
        };
        const by = (order: string[]) => order.flatMap((k) => names.filter((_, i) => kinds[i] === k)).join("\n");
        const right = by(["now", "then", "timer"]);
        const wrong = wrongOnes(right, [
          names.join("\n"),
          by(["now", "timer", "then"]),
          by(["then", "now", "timer"]),
          by(["timer", "then", "now"]),
          names.toReversed().join("\n"),
          [names[1], names[0], names[2]].join("\n"),
          [names[0], names[2], names[1]].join("\n"),
        ]);
        if (!wrong) return null;
        return {
          ...tsProgram(lines(names.map((n, i) => code[kinds[i]](n))), right, {
            explanation: `The running lines finish first, then come settled promises, and timers last, each in the order written: ${right.replaceAll("\n", ", ")}.`,
            hints: [
              "Which lines print at once, and which only leave something for later?",
              "Settled promises go before timers.",
            ],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ts.promises.two-halves",
    concept: "ts.promises",
    slot: "pr-promises",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const [a, b, c] = rng.shuffle(DRINKS).slice(0, 3);
        const waits = rng.int(0, 2);
        const first = waits === 1 ? `await make("${a}");` : `make("${a}");`;
        const second = waits === 2 ? `await make("${b}");` : `make("${b}");`;
        const right =
          waits === 0
            ? [`${a} 1`, `${b} 1`, c, `${a} 2`, `${b} 2`]
            : waits === 1
              ? [`${a} 1`, `${a} 2`, `${b} 1`, c, `${b} 2`]
              : [`${a} 1`, `${b} 1`, `${a} 2`, `${b} 2`, c];
        const wrong = wrongOnes(right.join("\n"), [
          [`${a} 1`, `${a} 2`, `${b} 1`, `${b} 2`, c].join("\n"),
          [`${a} 1`, `${b} 1`, c, `${a} 2`, `${b} 2`].join("\n"),
          [`${a} 1`, `${b} 1`, `${a} 2`, `${b} 2`, c].join("\n"),
          [c, `${a} 1`, `${a} 2`, `${b} 1`, `${b} 2`].join("\n"),
          [`${a} 1`, `${a} 2`, `${b} 1`, c, `${b} 2`].join("\n"),
        ]);
        if (!wrong) return null;
        return {
          ...tsProgram(
            lines([
              "async function make(dish: string) {",
              "  console.log(dish, 1);",
              "  await null;",
              "  console.log(dish, 2);",
              "}",
              "",
              first,
              second,
              `console.log("${c}");`,
            ]),
            right.join("\n"),
            {
              explanation:
                waits === 0
                  ? "Each call runs as far as its await and comes back, so both first halves are printed, and then the last line. The second halves follow, in the order they were left."
                  : waits === 1
                    ? `The first call is awaited, so ${a} is finished before ${b} begins. Nothing waits for the second call, so the last line comes before its second half.`
                    : `Only the second call is awaited. Both first halves are printed, and the program is put aside; both second halves follow, and then the last line.`,
              hints: [
                "A call runs at once, up to its first await.",
                "Which of the two calls does the program wait for?",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "ts.promises.caught",
    concept: "ts.promises",
    slot: "pr-errors",
    seconds: 80,
    make(rng) {
      const k = rng.int(3, 5);
      const xs = rng.shuffle([...Array(9).keys()].map((i) => i + 1)).slice(0, 4);
      if (!xs.some((x) => x % k === 0)) xs[rng.int(0, 3)] = k;
      const fine = 10 * rng.int(1, 9);
      const inside = rng.int(0, 1) === 1;
      // Inside the loop each failure is caught on its own; outside, the first one ends the loop.
      let total = 0;
      for (const x of xs) {
        if (x % k === 0) {
          total += fine;
          if (!inside) break;
        } else total += x;
      }
      const loop = `for (const n of [${xs.join(", ")}])`;
      return tsProgram(
        lines([
          "async function check(n: number): Promise<number> {",
          `  if (n % ${k} === 0) throw new Error("no");`,
          "  return n;",
          "}",
          "",
          "let total = 0;",
          ...(inside
            ? [
                `${loop} {`,
                "  try {",
                "    total += await check(n);",
                "  } catch {",
                `    total += ${fine};`,
                "  }",
                "}",
              ]
            : ["try {", `  ${loop} total += await check(n);`, "} catch {", `  total += ${fine};`, "}"]),
          "console.log(total);",
        ]),
        String(total),
        {
          explanation: inside
            ? `The try is inside the loop, so each failure costs ${fine} and the loop goes on: ${xs.map((x) => (x % k === 0 ? fine : x)).join(" + ")} = ${total}.`
            : `The try is round the loop, so the first failure, at ${xs.find((x) => x % k === 0)}, ends it: ${[
                ...xs.slice(
                  0,
                  xs.findIndex((x) => x % k === 0),
                ),
                fine,
              ].join(" + ")} = ${total}.`,
          hints: ["For which numbers does check throw?", "Is the try inside the loop, or round it?"],
        },
      );
    },
  }),
  short({
    id: "ts.promises.type",
    concept: "ts.promises",
    slot: "pr-promises",
    seconds: 60,
    make(rng) {
      const type = rng.pick(["string", "number", "boolean"]);
      const value = {
        string: `"${rng.pick(DRINKS)}"`,
        number: String(rng.int(1, 99)),
        boolean: rng.pick(["true", "false"]),
      }[type]!;
      const name = rng.pick(["load", "read", "find", "ask"]);
      const [got, right, why] = rng.pick([
        [`${name}()`, `Promise<${type}>`, "Without await you have the promise itself"],
        [`await ${name}()`, type, "await gives what the promise is fulfilled with"],
        [`[${name}(), ${name}()]`, `Promise<${type}>[]`, "Two calls make two promises, in an array"],
        [
          `await Promise.all([${name}(), ${name}()])`,
          `[${type}, ${type}]`,
          "Promise.all makes one promise of both values, in order, and await gives them",
        ],
      ]);
      return tsType(
        "What type does TypeScript give `got` at `^?`?",
        lines([
          `async function ${name}() {`,
          `  return ${value} as ${type};`,
          "}",
          "",
          `const got = ${got};`,
          "//    ^?",
          "console.log(typeof got);",
        ]),
        right,
        {
          ...(right === `Promise<${type}>[]` ? { accept: [`Array<Promise<${type}>>`] } : {}),
          ...(right.startsWith("[") ? { accept: [`${type}[]`] } : {}),
          explanation: `An async function that returns a ${type} gives a promise of one. ${why}, so got is \`${right}\`.`,
          hints: [`What does one call of ${name} give?`, "Is there an await, and what is it in front of?"],
        },
      );
    },
  }),

  // Several at once.
  quick({
    id: "ts.concurrency.how-long",
    concept: "ts.concurrency",
    slot: "co-several",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const [a, b, c] = [0, 0, 0].map(() => rng.int(3, 40) * 10);
        const plan = rng.pick([
          {
            code: ["await a();", "await b();", "await c();"],
            ms: a + b + c,
            check: `${a} + ${b} + ${c}`,
            why: "Each waits for the one before, so the times add up",
          },
          {
            code: ["await Promise.all([a(), b(), c()]);"],
            ms: Math.max(a, b, c),
            check: `max(${a}, ${b}, ${c})`,
            why: "All three start at once, and it takes as long as the slowest",
          },
          {
            code: ["await Promise.all([a(), b()]);", "await c();"],
            ms: Math.max(a, b) + c,
            check: `max(${a}, ${b}) + ${c}`,
            why: "The first two overlap, and only then does c start",
          },
          {
            code: ["await a();", "await Promise.all([b(), c()]);"],
            ms: a + Math.max(b, c),
            check: `${a} + max(${b}, ${c})`,
            why: "The other two start together once a is done",
          },
          {
            code: ["const later = a();", "await b();", "await c();", "await later;"],
            ms: Math.max(a, b + c),
            check: `max(${a}, ${b} + ${c})`,
            why: "a is under way while b and c follow each other",
          },
        ]);
        const wrong = others(plan.ms, [
          a + b + c,
          Math.max(a, b, c),
          Math.max(a, b) + c,
          a + Math.max(b, c),
          Math.max(a, b + c),
          Math.min(a, b, c),
        ]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `The async functions \`a\`, \`b\` and \`c\` take ${a}, ${b} and ${c} ms. After how many milliseconds does this program print \`done\`?\n\n\`\`\`\n${[...plan.code, 'console.log("done");'].join("\n")}\n\`\`\``,
            plan.ms,
            {
              check: plan.check,
              explanation: `${plan.why}: ${plan.ms} ms.`,
              hints: ["A call starts its work when it is made, not when it is awaited.", "Which of them overlap?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ts.concurrency.which-way",
    concept: "ts.concurrency",
    slot: "co-several",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const calls = callsFrom(rng);
        const way = rng.pick(["all", "race", "any"]);
        const right = outcomeOf[way](calls);
        if (way === "any" && calls.every((c) => c.fails)) return null;
        const wrong = wrongOnes(
          right,
          [
            ...["all", "race", "any"].map((w) => outcomeOf[w](calls)),
            sooner(calls)
              .map((c) => c.name)
              .join(" "),
            `caught ${calls[0].name}`,
            calls[0].name,
            calls[1].name,
          ].filter((o) => o !== "caught"),
        );
        if (!wrong) return null;
        return {
          ...tsProgram(
            lines([
              ...HELPERS,
              "",
              "try {",
              `  const got = await Promise.${way}([${calls.map(written).join(", ")}]);`,
              way === "all" ? '  console.log(got.join(" "));' : "  console.log(got);",
              "} catch (error) {",
              '  console.log("caught", (error as Error).message);',
              "}",
            ]),
            right,
            {
              explanation: `${WHY[way]}. Here they settle in the order ${sooner(calls)
                .map((c) => `${c.name}${c.fails ? ", which fails" : ""}`)
                .join("; ")}. So it prints ${right}.`,
              hints: [
                "Put the three in the order they settle.",
                "Which of them fail, and does this way of waiting mind?",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ts.concurrency.gap",
    concept: "ts.concurrency",
    slot: "co-several",
    seconds: 70,
    make(rng) {
      return retry(() => {
        const calls = callsFrom(rng);
        if (!calls.some((c) => c.fails) || calls.every((c) => c.fails)) return null;
        const print = (way: string) => {
          if (way === "allSettled") return `${calls.length} results`;
          const got = outcomeOf[way](calls);
          return got.startsWith("caught") ? got : way === "all" ? `${calls.length} results` : got;
        };
        const right = rng.pick(["all", "race", "any", "allSettled"]);
        const program = lines([
          ...HELPERS,
          "",
          "try {",
          `  const got = await Promise.____([${calls.map(written).join(", ")}]);`,
          "  console.log(Array.isArray(got) ? `${got.length} results` : got);",
          "} catch (error) {",
          '  console.log("caught", (error as Error).message);',
          "}",
        ]);
        return gapOf(
          rng,
          program,
          { fill: right, prints: print(right) },
          Object.keys(WHY).map((fill) => ({ fill, prints: print(fill) })),
          {
            lang: "ts",
            explanation: `${WHY[right]}, so it prints ${print(right)}.`,
            hints: [
              "Is what is printed one result, all of them, or an error?",
              "Which call settles first, and does it work?",
            ],
          },
        );
      });
    },
  }),
  short({
    id: "ts.concurrency.workers",
    concept: "ts.concurrency",
    slot: "co-limits",
    seconds: 90,
    difficulty: 0.75,
    make(rng) {
      const [a, b] = rng.shuffle([10, 20, 30, 40, 50, 60, 70, 80, 90]).slice(0, 2);
      const c = rng.int(1, 9) * 10;
      const total = Math.max(a, b, Math.min(a, b) + c);
      return number(
        `Two workers share a list of three calls that take ${a}, ${b} and ${c} ms, in that order. Each takes the next call as soon as it has finished its last. After how many milliseconds are all three done?`,
        total,
        {
          check: `max(${a}, ${b}, min(${a}, ${b}) + ${c})`,
          explanation: `The workers begin with ${a} and ${b}. The first to finish, at ${Math.min(a, b)} ms, takes the third and is done at ${Math.min(a, b) + c}; the other is done at ${Math.max(a, b)}. The later of the two is ${total} ms.`,
          hints: ["Which worker is free first, and when?", "Both workers have to be done."],
        },
      );
    },
  }),
  short({
    id: "ts.concurrency.dependent",
    concept: "ts.concurrency",
    slot: "co-limits",
    seconds: 90,
    difficulty: 0.75,
    make(rng) {
      const [user, orders, prices, news] = [0, 0, 0, 0].map(() => rng.int(2, 30) * 10);
      const best = Math.max(user + orders, prices, news);
      return number(
        `A page needs a user (${user} ms), that user's orders (${orders} ms), which cannot be asked for without the user, today's prices (${prices} ms) and the news (${news} ms). Written as well as it can be, after how many milliseconds does it have everything?`,
        best,
        {
          check: `max(${user} + ${orders}, ${prices}, ${news})`,
          explanation: `Only the orders depend on something, so they follow the user: ${user} + ${orders} = ${user + orders} ms. The prices and the news start at once beside them. The longest of the three is ${best} ms.`,
          hints: ["What has to wait for what?", "Everything that depends on nothing starts at once."],
        },
      );
    },
  }),

  // fetch.
  quick({
    id: "ts.fetch.ok",
    concept: "ts.fetch",
    slot: "fe-fetch",
    seconds: 45,
    make(rng) {
      const status = rng.pick([
        200, 201, 202, 203, 206, 300, 301, 302, 307, 308, 400, 401, 403, 404, 405, 409, 410, 415, 418, 422, 429, 500,
        501, 502, 503, 504,
      ]);
      const from = rng.pick([400, 500]);
      const ok = status >= 200 && status < 300;
      const right = `${ok} ${status >= from}`;
      const all = ["true true", "true false", "false true", "false false"];
      const kind =
        status < 300
          ? "the request worked"
          : status < 400
            ? "the thing is elsewhere"
            : status < 500
              ? "the request is at fault"
              : "the server is at fault";
      return {
        ...tsProgram(
          lines([
            `const response = new Response("", { status: ${status} });`,
            `console.log(response.ok, response.status >= ${from});`,
          ]),
          right,
          {
            explanation: `ok is true for the statuses from 200 to 299 alone, and ${status} ${ok ? "is" : "is not"} one of them: ${kind}. It is ${status >= from ? `${from} or more` : `less than ${from}`}.`,
            hints: ["ok covers one hundred of the statuses.", "Which hundred is this one in?"],
          },
        ),
        wrong: all.filter((o) => o !== right),
      };
    },
  }),
  quick({
    id: "ts.fetch.path",
    concept: "ts.fetch",
    slot: "fe-errors",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const name = rng.pick(["Dart", "Delta", "Wasp", "Comet", "Swift", "Robin"]);
        const status = rng.pick([200, 201, 400, 403, 404, 500, 503]);
        const json = rng.int(0, 3) > 0;
        const body = json ? `{"name": "${name}"}` : name;
        const outcome = status === 404 ? "nobody" : status >= 300 ? `HTTP ${status}` : json ? name : "SyntaxError";
        const wrong = wrongOnes(outcome, [name, `HTTP ${status}`, "nobody", "SyntaxError", "undefined"]);
        if (!wrong) return null;
        return {
          ...tsProgram(
            lines([
              "async function nameOf(response: Response): Promise<string> {",
              '  if (response.status === 404) return "nobody";',
              "  if (!response.ok) return `HTTP ${response.status}`;",
              "  const data = await response.json();",
              "  return data.name;",
              "}",
              "",
              "try {",
              `  console.log(await nameOf(new Response('${body}', { status: ${status} })));`,
              "} catch (error) {",
              "  console.log((error as Error).name);",
              "}",
            ]),
            outcome,
            {
              explanation:
                status === 404
                  ? "The status is 404, which the first line answers, whatever the body holds."
                  : status >= 300
                    ? `${status} is not ok, so the second line returns and the body is never read.`
                    : json
                      ? `${status} is ok and the body is JSON, so the name comes out of it.`
                      : `${status} is ok, but ${name} without quotes is not JSON, so reading it throws a SyntaxError.`,
              hints: ["Take the lines in order, with this status.", "If the body is read, is it JSON?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "ts.fetch.sorted-out",
    concept: "ts.fetch",
    slot: "fe-errors",
    seconds: 90,
    make(rng) {
      const statuses = rng.shuffle([200, 201, 204, 400, 401, 404, 429, 500, 502, 503]).slice(0, 6);
      const again = statuses.filter((s) => s === 429 || s >= 500);
      const ok = statuses.filter((s) => s < 300);
      return tsProgram(
        lines([
          "const counts = { ok: 0, again: 0, wrong: 0 };",
          `for (const status of [${statuses.join(", ")}]) {`,
          "  const response = new Response(null, { status });",
          "  if (response.ok) counts.ok += 1;",
          "  else if (status === 429 || status >= 500) counts.again += 1;",
          "  else counts.wrong += 1;",
          "}",
          "console.log(counts.ok, counts.again, counts.wrong);",
        ]),
        `${ok.length} ${again.length} ${statuses.length - ok.length - again.length}`,
        {
          explanation: `Ok: ${ok.join(", ") || "none"}. Worth trying again, since the trouble is the server's or passes with time: ${again.join(", ") || "none"}. The rest say that the request itself is wrong.`,
          hints: ["ok is for the two hundreds.", "429 begins with a 4 and is still worth another try."],
        },
      );
    },
  }),
  short({
    id: "ts.fetch.how-long",
    concept: "ts.fetch",
    slot: "fe-fetch",
    seconds: 90,
    difficulty: 0.75,
    make(rng) {
      return retry(() => {
        const head = rng.int(2, 30) * 10;
        const body = rng.int(2, 60) * 10;
        const limit = rng.pick([100, 200, 300, 500]);
        if (head === limit || head + body === limit) return null;
        const all = rng.int(0, 1) === 1;
        const right = all ? Math.min(limit, head + body) : Math.min(limit, head);
        return number(
          `A server's status and headers take ${head} ms to come and the body another ${body} ms. The request is made with \`signal: AbortSignal.timeout(${limit})\`. After how many milliseconds does \`${all ? "await response.json()" : "await fetch(url, { signal })"}\` ${all ? "give the data or throw" : "go on or throw"}, counted from the request?`,
          right,
          {
            check: `min(${limit}, ${all ? `${head} + ${body}` : head})`,
            explanation: all
              ? `The body is all there at ${head} + ${body} = ${head + body} ms. The signal covers the body as well as the headers, and goes off at ${limit}, so ${right === limit ? "it throws a TimeoutError then" : "the data comes first"}: ${right} ms.`
              : `fetch is fulfilled as soon as the status and headers are there, at ${head} ms, whatever the body does. The signal goes off at ${limit}, so ${right === limit ? "it throws a TimeoutError then" : "the reply comes first"}: ${right} ms.`,
            hints: [
              all ? "The body comes after the headers." : "Does fetch wait for the body?",
              "The signal may go off first.",
            ],
          },
        );
      });
    },
  }),
];

export const generators = generated(templates);
