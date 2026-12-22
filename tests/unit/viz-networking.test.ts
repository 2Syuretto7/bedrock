import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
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
import { NARROWINGS } from "@/lib/viz/narrowing";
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
