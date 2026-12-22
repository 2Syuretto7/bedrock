import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { APIS, callApi, KINDS, PAGE, SAYS } from "@/lib/viz/cors";
import { chunksOf, READERS, readStream, STREAM } from "@/lib/viz/event-stream";
import { HANDSHAKES, finished, firstRequest, TRIP, VERSIONS, waterfall } from "@/lib/viz/http";
import {
  inJavaScript,
  inPython,
  OPERATORS,
  PYTHON_OPERATOR,
  trueInJavaScript,
  trueInPython,
  VALUES,
} from "@/lib/viz/javascript";
import { LOST, REQUESTS, sendTwice } from "@/lib/viz/idempotency";
import { type Arrival, ARRIVALS, BACK_AT, bucket, CAPACITY, CLIENTS, POLICIES, retryWaves } from "@/lib/viz/limits";
import { NARROWINGS } from "@/lib/viz/narrowing";
import { CHALLENGE, signIn, STATE, THREATS, VERIFIER } from "@/lib/viz/oauth";
import { CALLS, WAYS, waitFor, WRITTEN } from "@/lib/viz/promises";
import { exchange, LOSSES, PIECES, PROTOCOLS } from "@/lib/viz/transport";
import { hasPython } from "./support/python";
import { runTypeScript } from "./support/typescript";

/**
 * The visuals of Networking and web APIs: what each says a protocol does
 * follows from the protocol's own rules, and whatever it says Python,
 * JavaScript or TypeScript gives, the real one gives too.
 */

/** Runs a Python program with python3, giving it `input` as JSON, and parses the JSON it prints. */
function python<T>(program: string, input: unknown): T {
  const result = spawnSync("python3", ["-I", "-c", program], { input: JSON.stringify(input), encoding: "utf8" });
  if (result.status !== 0) throw new Error(result.stderr || String(result.error));
  return JSON.parse(result.stdout) as T;
}

const hasFastapi = hasPython && spawnSync("python3", ["-c", "import fastapi, httpx"]).status === 0;

describe("three pieces, one of them lost", () => {
  it("gives the program every byte once and in order over TCP, whichever piece is lost", () => {
    for (const loss of LOSSES) {
      const sent = exchange("TCP", loss);
      let read = "";
      for (const m of sent) {
        const now = m.given.join("");
        // What has been read is only ever added to, and is always the message's own start.
        expect(now.startsWith(read)).toBe(true);
        expect(PIECES.join("").startsWith(now)).toBe(true);
        read = now;
      }
      expect(read).toBe(PIECES.join(""));
      expect(sent.at(-1)!.held).toEqual([]);
      // Each acknowledgement names the byte after the last one read, counting from 1.
      for (const m of sent.filter((s) => /^ACK \d+$/.test(s.text)))
        expect(Number(m.text.slice(4))).toBe(m.given.join("").length + 1);
      expect(sent.filter((m) => m.lost)).toHaveLength(loss === "none" ? 0 : 1);
    }
  });

  it("loses the piece for good over UDP, and holds nothing back", () => {
    for (const loss of LOSSES) {
      const sent = exchange("UDP", loss);
      expect(sent).toHaveLength(PIECES.length);
      expect(sent.at(-1)!.given).toEqual(PIECES.filter((_, i) => i !== LOSSES.indexOf(loss) - 1));
      expect(sent.every((m) => m.held.length === 0)).toBe(true);
    }
    expect(PROTOCOLS).toEqual(["TCP", "UDP"]);
  });
});

describe("before the first byte, and many files at once", () => {
  it("takes the round trips each way of connecting needs", () => {
    const trips = [3, 4, 2];
    HANDSHAKES.forEach((kind, i) => {
      for (const trip of [20, 100, 300]) {
        expect(firstRequest(kind, trip, true).at(-1)!.at).toBe(trips[i] * trip);
        expect(firstRequest(kind, trip, false).at(-1)!.at).toBe(trips[i] * trip + 10);
        // Each party answers what it was sent: messages join end to end on the clock.
        const clock = firstRequest(kind, trip, false).map((m) => m.at);
        expect(clock).toEqual(clock.toSorted((a, b) => a - b));
      }
    });
  });

  it("holds up every file behind a loss over HTTP/2, and only its own over HTTP/3", () => {
    for (const files of [2, 7, 10]) {
      const late = VERSIONS.map((v) => {
        const clean = waterfall(v, files, false).fetched;
        return waterfall(v, files, true).fetched.filter((f, i) => f.to > clean[i].to).length;
      });
      expect(late).toEqual([files, files > 6 ? 2 : 1, files, 1]);
      // The later versions are never slower, with nothing lost.
      const [one, six, two, three] = VERSIONS.map((v) => finished(waterfall(v, files, false).fetched));
      expect(one).toBeGreaterThanOrEqual(six);
      expect(six).toBeGreaterThanOrEqual(two);
      expect(two - three).toBe(TRIP);
    }
  });
});

describe.skipIf(!hasPython && !process.env.CI)("the same line, two languages", () => {
  const pairs = VALUES.flatMap((a) => OPERATORS.flatMap((op) => VALUES.map((b) => ({ a, op, b }))));

  it("gives what Python gives", () => {
    const gave = python<string[]>(
      `import json, sys
def run(text):
    try:
        return repr(eval(text))
    except TypeError:
        return "TypeError"
print(json.dumps([run(t) for t in json.load(sys.stdin)]))`,
      [...pairs.map(({ a, op, b }) => `${a.py} ${PYTHON_OPERATOR[op]} ${b.py}`), ...VALUES.map((v) => `bool(${v.py})`)],
    );
    expect(pairs.map(({ a, op, b }) => inPython(a.make(), op, b.make()))).toEqual(gave.slice(0, pairs.length));
    expect(VALUES.map((v) => (trueInPython(v.make()) ? "True" : "False"))).toEqual(gave.slice(pairs.length));
  });

  it("gives what JavaScript gives", async () => {
    const code = [
      "const given: any = {};",
      ...pairs.map(({ a, op, b }) => `console.log([(${a.js} as any) ${op} (${b.js} as any)]);`),
      ...VALUES.map((v) => `console.log([Boolean(${v.js})]);`),
    ].join("\n");
    const [ran] = await runTypeScript([{ code }]);
    expect(ran.compiled).toEqual({ ok: true });
    const lines = ran.printed.trimEnd().split("\n");
    expect([
      ...pairs.map(({ a, op, b }) => `[ ${inJavaScript(a.make(), op, b.make())} ]`),
      ...VALUES.map((v) => `[ ${trueInJavaScript(v.make())} ]`),
    ]).toEqual(lines);
  }, 30_000);
});

describe("a union that every check makes smaller", () => {
  it("gives the type TypeScript works out for the name at each line", async () => {
    const jobs = NARROWINGS.flatMap(({ name, lines, stops }) =>
      stops.map(({ line }) => {
        const at = lines[line - 1].search(new RegExp(`\\b${name}\\b`));
        expect(at, `${name} on line ${line}`).toBeGreaterThanOrEqual(2);
        return { code: [...lines.slice(0, line), "//".padEnd(at) + "^?", ...lines.slice(line)].join("\n") };
      }),
    );
    const ran = await runTypeScript(jobs);
    for (const r of ran) expect(r.compiled).toEqual({ ok: true });
    expect(ran.map((r) => r.types[0])).toEqual(NARROWINGS.flatMap((n) => n.stops.map((s) => s.type)));
  }, 30_000);
});

describe("three calls, waited for in five ways", () => {
  afterEach(() => void vi.useRealTimers());

  it("starts, settles and goes on when real promises do, with what they give", async () => {
    vi.useFakeTimers();
    for (const way of WAYS)
      for (const failing of [null, ...CALLS.map((c) => c.name)]) {
        const zero = Date.now();
        const now = () => Date.now() - zero;
        const calls: { name: string; from: number; to: number; fails: boolean }[] = [];
        const [user, orders, prices] = CALLS.map(({ name, ms }) => () => {
          const call = { name, from: now(), to: -1, fails: name === failing };
          calls.push(call);
          return new Promise<string>((resolve, reject) =>
            setTimeout(() => {
              call.to = now();
              if (call.fails) reject(new Error(name));
              else resolve(name);
            }, ms),
          );
        });
        // The line the learner is shown is the one that runs.
        const line = new Function("user", "orders", "prices", `return (async () => ${WRITTEN[way]})()`) as (
          ...fns: (() => Promise<string>)[]
        ) => Promise<unknown>;
        const caller = line(user, orders, prices).then(
          (got) => ({ at: now(), outcome: { got } as { got: unknown } | { threw: string } }),
          (error: Error) => ({ at: now(), outcome: { threw: error.message } }),
        );
        await vi.runAllTimersAsync();
        const { at, outcome } = await caller;
        const text = (one: unknown): string =>
          typeof one === "string"
            ? one
            : (one as PromiseSettledResult<string>).status === "fulfilled"
              ? (one as PromiseFulfilledResult<string>).value
              : `${(one as PromiseRejectedResult).reason.message} rejected`;
        const said =
          "threw" in outcome
            ? outcome
            : { got: Array.isArray(outcome.got) ? `[${outcome.got.map(text).join(", ")}]` : text(outcome.got) };
        expect({ calls, at, outcome: said }, `${way}, ${failing} failing`).toEqual(waitFor(way, failing));
      }
  });
});

/** A shop's API as the lesson describes it: PUT and DELETE at an address, POST to the collection, with or without a key. */
const SHOP = `
import json, sys
from fastapi import FastAPI, Header, HTTPException, Response
from fastapi.testclient import TestClient

def shop(held):
    app = FastAPI()
    orders = {o: {} for o in held}
    replies = {}

    @app.get("/orders/{order}")
    def read(order: str):
        if order not in orders:
            raise HTTPException(404)
        return orders[order]

    @app.put("/orders/{order}")
    def put(order: str, response: Response):
        response.status_code = 200 if order in orders else 201
        orders[order] = {}

    @app.delete("/orders/{order}", status_code=204)
    def delete(order: str):
        if orders.pop(order, None) is None:
            raise HTTPException(404)

    @app.post("/orders", status_code=201)
    def post(idempotency_key: str | None = Header(None)):
        if idempotency_key in replies:
            return replies[idempotency_key]
        new = str(8 + len(orders))
        orders[new] = {}
        if idempotency_key is not None:
            replies[idempotency_key] = new
        return new

    return TestClient(app), orders

runs = []
for held, first_line, times in json.load(sys.stdin):
    client, orders = shop(held)
    line, _, key = first_line.partition(", key ")
    method, path = line.split()
    after = []
    for _ in range(times):
        r = client.request(method, path, headers={"Idempotency-Key": key} if key else {})
        made = f", {r.json()}" if method == "POST" else ""
        after.append([f"{r.status_code} {r.reason_phrase}{made}", list(orders)])
    runs.append(after)
print(json.dumps(runs))
`;

describe.skipIf(!hasFastapi && !process.env.CI)("a request sent twice", () => {
  it("does and answers what a FastAPI server does", () => {
    const asked = REQUESTS.flatMap((request) => LOST.map((lost) => sendTwice(request, lost)));
    const runs = python<[string, string[]][][]>(
      SHOP,
      asked.map(({ before, messages }) => {
        const sent = messages.filter((m) => m.from === 0 && m.to === 1);
        return [before, sent[0].text, sent.filter((m) => !m.lost).length];
      }),
    );
    expect(
      asked.map(({ messages }) => messages.filter((m) => m.from === 1 && m.to === 0).map((m) => [m.text, m.orders])),
    ).toEqual(runs);
  });

  it("does the work twice only for a POST without a key whose reply was lost", () => {
    const twice = REQUESTS.flatMap((request) =>
      LOST.filter((lost) => {
        const once = sendTwice(request, "nothing").messages.at(-1)!.orders;
        return sendTwice(request, lost).messages.at(-1)!.orders.length !== once.length;
      }).map((lost) => [request, lost]),
    );
    expect(twice).toEqual([["POST", "the reply"]]);
  });
});

describe("a stream of events, cut into chunks", () => {
  const all = [
    { event: "message", data: "Kites" },
    { event: "message", data: " fly" },
    { event: "message", data: " high" },
    { event: "done", data: "3" },
  ];

  it("gives the same events however it is cut, each when its blank line has come", () => {
    for (let size = 1; size <= STREAM.length; size++) {
      const steps = readStream(size, READERS[0]);
      expect(steps.map((s) => s.chunk).join("")).toBe(STREAM);
      expect(steps.at(-1)).toMatchObject({ held: "", events: all });
      let come = "";
      for (const step of steps) {
        come += step.chunk;
        expect(step.events).toEqual(all.slice(0, come.split("\n\n").length - 1));
        expect(come.endsWith(step.held)).toBe(true);
      }
    }
  });

  it("goes wrong at most sizes for a client that takes each chunk for an event", () => {
    const right = Array.from({ length: 35 }, (_, i) => i + 6).filter(
      (size) => JSON.stringify(readStream(size, READERS[1]).at(-1)!.events) === JSON.stringify(all),
    );
    expect(right).toEqual([]);
    expect(chunksOf(16)).toHaveLength(Math.ceil(STREAM.length / 16));
  });
});

const API = `
import json, sys
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.testclient import TestClient

def answers(page, allowed):
    app = FastAPI()
    if allowed:
        app.add_middleware(CORSMiddleware, allow_origins=[page], allow_methods=["POST"], allow_headers=["Content-Type"])

    @app.get("/")
    @app.post("/")
    def work():
        return "done"

    client = TestClient(app)
    asked = {"Origin": page, "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "content-type"}
    replies = {
        "preflight": client.options("/", headers=asked),
        "GET": client.get("/", headers={"Origin": page}),
        "POST": client.post("/", headers={"Origin": page}),
    }
    return {k: [r.status_code, r.headers.get("access-control-allow-origin") == page] for k, r in replies.items()}

page = json.load(sys.stdin)
print(json.dumps([answers(page, False), answers(page, True)]))
`;

describe.skipIf(!hasFastapi && !process.env.CI)("a page that calls an API on another origin", () => {
  it("is answered as FastAPI answers, with its CORS middleware and without", () => {
    const real = python<Record<string, [number, boolean]>[]>(API, PAGE);
    KINDS.forEach((kind) =>
      SAYS.forEach((says, i) => {
        const { messages, read } = callApi(APIS[1], kind, says);
        const replies = messages.filter((m) => m.from === 2).map((m) => m.text);
        const asked = messages
          .filter((m) => m.to === 2)
          .map((m) => (m.text.startsWith("OPTIONS") ? "preflight" : m.text.split(",")[0]));
        expect(replies).toEqual(
          asked.map((a) => {
            const [status, allowed] = real[i][a];
            return `${status}${allowed ? ", Allow-Origin" : status === 405 ? ", no headers" : ""}`;
          }),
        );
        expect(read).toBe(asked.every((a) => real[i][a][1]));
      }),
    );
  });

  it("asks first only for a POST of JSON, and withholds a reply only from another origin", () => {
    // Checked against Chromium by hand, with two servers on two ports.
    const outcome = (api: (typeof APIS)[number]) =>
      KINDS.map((kind) => SAYS.map((says) => callApi(api, kind, says)).map(({ done, read }) => [done, read]));
    expect(outcome(APIS[0])).toEqual(KINDS.map(() => SAYS.map(() => [true, true])));
    expect(outcome(APIS[1])).toEqual([
      [
        [true, false],
        [true, true],
      ],
      [
        [true, false],
        [true, true],
      ],
      [
        [false, false],
        [true, true],
      ],
    ]);
    for (const { messages } of KINDS.map((kind) => callApi(APIS[0], kind, SAYS[0])))
      expect(messages.some((m) => m.text.startsWith("OPTIONS"))).toBe(false);
  });
});

describe("signing in with another service", () => {
  it("shows the hash of the verifier, and the state it began with", () => {
    expect(createHash("sha256").update(VERIFIER).digest("base64url")).toBe(CHALLENGE);
    const { messages } = signIn(THREATS[0]);
    expect(messages.filter((m) => m.text.includes(`state=${STATE}`)).map((m) => [m.from, m.to])).toEqual([
      [1, 0],
      [0, 1],
    ]);
    expect(messages.some((m) => m.note.includes(CHALLENGE.slice(0, 8)))).toBe(true);
  });

  it("signs in only when nobody interferes", () => {
    expect(THREATS.map((t) => signIn(t).signedIn)).toEqual([true, false, false]);
    for (const threat of THREATS)
      for (const m of signIn(threat).messages) {
        expect(m.from).toBeLessThan(3);
        expect(m.to).toBeLessThan(3);
      }
  });
});

describe("a token bucket", () => {
  it("lets through what a bucket kept in whole parts of a token does", () => {
    const cases = (Object.keys(ARRIVALS) as Arrival[]).flatMap((arrival) =>
      [1, 5, 12].flatMap((size) => [1, 2, 3, 6].map((rate) => ({ arrival, size, rate }))),
    );
    const real = python<number[][]>(
      `import json, sys
def through(arrivals, size, rate):
    # Counted in quarters of a token, so nothing is rounded.
    quarters, out = size * 4, []
    for tick, asked in enumerate(arrivals):
        quarters = min(size * 4, quarters + (rate if tick else 0))
        let = 0
        for _ in range(asked):
            if quarters >= 4:
                quarters -= 4
                let += 1
        out.append(let)
    return out
print(json.dumps([through(*case) for case in json.load(sys.stdin)]))`,
      cases.map((c) => [ARRIVALS[c.arrival], c.size, c.rate]),
    );
    cases.forEach(({ arrival, size, rate }, i) => {
      const ticks = bucket(size, rate, arrival);
      expect(ticks.map((t) => t.let)).toEqual(real[i]);
      expect(ticks.map((t) => t.let + t.refused)).toEqual(ARRIVALS[arrival]);
      for (const t of ticks) expect(t.tokens).toBeGreaterThanOrEqual(0);
    });
  });
});

describe("a crowd that tries again", () => {
  const [fixed, doubling, random] = POLICIES.map((p) => retryWaves(p));
  const asked = (waves: { asked: number }[]) => waves.reduce((sum, w) => sum + w.asked, 0);
  const busiest = (waves: { asked: number }[]) => Math.max(...waves.slice(BACK_AT).map((w) => w.asked));

  it("serves everyone once, never more than the server can and never while it is down", () => {
    for (const waves of [fixed, doubling, random]) {
      expect(waves.reduce((sum, w) => sum + w.served, 0)).toBe(CLIENTS);
      waves.forEach((w, second) => {
        expect(w.served).toBeLessThanOrEqual(second < BACK_AT ? 0 : CAPACITY);
        expect(w.served).toBeLessThanOrEqual(w.asked);
      });
    }
  });

  it("comes in step without a random part, at the seconds the pauses add up to", () => {
    const seconds = (waves: { asked: number }[]) => waves.flatMap((w, i) => (w.asked ? [i] : []));
    expect(seconds(fixed)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(seconds(doubling)).toEqual([0, 1, 3, 7, 15, 23, 31, 39]);
  });

  it("wastes less with growing pauses, and is spread out by a random part, as the visual says", () => {
    expect(asked(doubling)).toBeLessThan(asked(fixed));
    expect(asked(random)).toBeLessThan(asked(fixed));
    expect(busiest(fixed)).toBe(CLIENTS);
    expect(busiest(doubling)).toBe(CLIENTS);
    expect(busiest(random)).toBeLessThan(CLIENTS / 2);
    expect(random.length).toBeLessThan(doubling.length / 2);
  });
});
