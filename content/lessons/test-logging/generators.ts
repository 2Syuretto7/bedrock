import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, retry, short, word } from "@/content/make";
import { freshRun, pytestWith } from "@/content/tpd";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const LEVEL = { NOTSET: 0, DEBUG: 10, INFO: 20, WARNING: 30, ERROR: 40 } as const;
type Level = keyof typeof LEVEL;
const SENT: Level[] = ["DEBUG", "INFO", "WARNING", "ERROR"];

/** Wrong options for a choice: distinct, never negative, and none equal to the answer. */
const wrongs = (answer: number, candidates: number[]) =>
  mistakes(String(answer), candidates.filter((c) => c >= 0 && c !== answer).map(String)).slice(0, 3);

type Message = { child: boolean; level: Level; text: string };

/**
 * A program with a parent logger and its child, a handler on the parent,
 * and five messages; which of them it writes, and which it would write if a
 * parent's level were checked for a child's message, or the handler's
 * level were forgotten.
 */
function program(rng: Rng, format: string) {
  const parent = rng.pick(["train", "eval", "serve", "data"]);
  const child = `${parent}.${rng.pick(["io", "metrics", "model", "cache"])}`;
  const levels = {
    parent: rng.pick(["DEBUG", "INFO", "WARNING", "ERROR"] as Level[]),
    child: rng.pick(["NOTSET", "DEBUG", "INFO", "WARNING", "ERROR"] as Level[]),
    handler: rng.pick(["NOTSET", "DEBUG", "INFO", "WARNING"] as Level[]),
  };
  const texts = rng.shuffle([
    "step done",
    "shard opened",
    "cache miss",
    "loss is nan",
    "checkpoint saved",
    "retrying",
    "slow batch",
  ]);
  const messages: Message[] = texts
    .slice(0, 5)
    .map((text) => ({ child: rng.int(0, 1) === 1, level: rng.pick(SENT), text }));
  const own = (m: Message) => (m.child && levels.child !== "NOTSET" ? levels.child : levels.parent);
  const keeps = (m: Message, { parentToo = false, handler = true } = {}) =>
    LEVEL[m.level] >= LEVEL[own(m)] &&
    (!parentToo || LEVEL[m.level] >= LEVEL[levels.parent]) &&
    (!handler || LEVEL[m.level] >= LEVEL[levels.handler]);
  const code = lines([
    "import logging",
    "",
    "handler = logging.StreamHandler()",
    ...(levels.handler === "NOTSET" ? [] : [`handler.setLevel(logging.${levels.handler})`]),
    ...(format ? [`handler.setFormatter(logging.Formatter(${JSON.stringify(format)}))`] : []),
    `parent = logging.getLogger(${JSON.stringify(parent)})`,
    `parent.setLevel(logging.${levels.parent})`,
    "parent.addHandler(handler)",
    `child = logging.getLogger(${JSON.stringify(child)})`,
    ...(levels.child === "NOTSET" ? [] : [`child.setLevel(logging.${levels.child})`]),
    "",
    ...messages.map((m) => `${m.child ? "child" : "parent"}.${m.level.toLowerCase()}(${JSON.stringify(m.text)})`),
  ]);
  const line = (m: Message) => `${m.level}:${m.child ? child : parent}`;
  return { code, messages, keeps, line, levels };
}

const TEST_NAMES = ["register", "lookup", "load", "count", "parse", "fetch", "store", "check"];

const templates: Generator[] = [
  // Logging.
  quick({
    id: "test.logging.kept",
    concept: "test.logging",
    slot: "lg-logging",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const p = program(rng, "");
        const count = (f: (m: Message) => boolean) => p.messages.filter(f).length;
        const answer = count((m) => p.keeps(m));
        const wrong = wrongs(answer, [
          count((m) => p.keeps(m, { parentToo: true })),
          count((m) => p.keeps(m, { handler: false })),
          count((m) => LEVEL[m.level] >= LEVEL[p.levels.handler]),
          5,
          answer + 1,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...number("How many lines does this program write?", answer, {
            code: p.code,
            run: { value: `len(${freshRun(p.code)}.splitlines())` },
            explanation: `A message is kept if it reaches the level of the logger it was logged on${p.levels.child === "NOTSET" ? ", the child's being NOTSET and so its parent's" : ""}, and then the handler's${p.levels.handler === "NOTSET" ? ", which has none" : ""}. The parent's own level is never checked for the child's messages. ${answer} of the 5 get through.`,
            hints: ["Check each message against the logger it was logged on.", "Then against the handler's level."],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "test.logging.first",
    concept: "test.logging",
    slot: "lg-logging",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const p = program(rng, "%(levelname)s:%(name)s");
        const kept = p.messages.filter((m) => p.keeps(m));
        if (kept.length === 0) return null;
        const answer = p.line(kept[0]);
        const misread = p.messages.find((m) => p.keeps(m, { parentToo: true }));
        const candidates = [
          p.line(p.messages[0]),
          ...(misread ? [p.line(misread)] : []),
          ...p.messages.map(p.line),
          p.line({ ...kept[0], child: !kept[0].child }),
        ];
        const wrong = mistakes(answer, candidates).slice(0, 3);
        if (wrong.length < 3) return null;
        return {
          ...word("What is the first line this program writes?", answer, {
            code: p.code,
            run: { value: `${freshRun(p.code)}.splitlines()[0]` },
            explanation: `${p.messages[0] === kept[0] ? "The first message is kept" : `Messages before it are dropped, by their logger's level or the handler's; the first kept is ${kept[0].child ? "the child's" : "the parent's"} ${kept[0].level.toLowerCase()}`}, written as level:logger name, ${answer}.`,
            hints: [
              "Go through the messages in order.",
              "A child's message is checked against the child's level, or its parent's if the child's is NOTSET.",
            ],
          }),
          wrong,
        };
      });
    },
  }),
  short({
    id: "test.logging.handlers",
    concept: "test.logging",
    slot: "lg-logging",
    seconds: 75,
    make(rng) {
      const name = rng.pick(["worker", "loader", "trainer", "server"]);
      const jobs = rng.int(2, 6);
      const kept = rng.int(1, 2);
      const dropped = rng.int(0, 1);
      const code = lines([
        "import logging",
        "",
        "",
        "def get_logger():",
        `    log = logging.getLogger(${JSON.stringify(name)})`,
        "    log.setLevel(logging.INFO)",
        "    log.addHandler(logging.StreamHandler())",
        "    return log",
        "",
        "",
        `for job in range(${jobs}):`,
        "    log = get_logger()",
        '    log.info("job %d started", job)',
        ...(kept === 2 ? ['    log.warning("job %d is slow", job)'] : []),
        ...(dropped ? ['    log.debug("job %d details", job)'] : []),
      ]);
      const answer = (kept * jobs * (jobs + 1)) / 2;
      return number("How many lines does this program write?", answer, {
        code,
        run: { value: `len(${freshRun(code)}.splitlines())` },
        explanation: `getLogger returns the same logger each time, and each call adds a handler: job k is written by k + 1 handlers. ${kept === 2 ? "Two messages a job are kept" : "One message a job is kept"}${dropped ? ", the debug one being below INFO" : ""}: ${kept} × (1 + … + ${jobs}) = ${answer}.`,
        hints: ["How many handlers does the logger have during each job?", "Which of each job's messages reach INFO?"],
      });
    },
  }),

  // Flaky tests.
  quick({
    id: "test.flaky.reruns",
    concept: "test.flaky",
    slot: "lg-flaky",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const k = rng.pick([4, 5, 8, 10, 20, 25, 50]);
        const more = rng.int(1, 3);
        const test = `test_${rng.pick(TEST_NAMES)}`;
        const answer = k ** (more + 1);
        const wrong = wrongs(answer, [k * (more + 1), k ** more, k + more, k ** (more + 2)]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A flaky test, ${test}, fails once in ${k} runs. A rerun plugin runs a failed test up to ${more === 1 ? "once" : `${more} times`} more, and reports it failing only if every run fails. It is reported failing once in how many runs?`,
            answer,
            {
              check: `${k} ** ${more + 1}`,
              explanation: `All ${more + 1} runs must fail, each with chance 1/${k}: (1/${k})^${more + 1} = 1/${answer}. The flakiness is hidden, not fixed.`,
              hints: [`Each run fails with chance 1/${k}.`, `All ${more + 1} have to fail.`],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "test.flaky.alone",
    concept: "test.flaky",
    slot: "lg-flaky",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const [setter, reader, other] = rng
          .shuffle(TEST_NAMES)
          .slice(0, 3)
          .map((n) => `test_${n}`);
        const key = rng.pick(["model", "vocab", "config", "device"]);
        const value = rng.pick(["small", "base", "cuda", "en"]);
        const store = rng.pick([
          {
            name: "_cache",
            make: "_cache = {}",
            set: `_cache[${JSON.stringify(key)}] = ${JSON.stringify(value)}`,
            get: `_cache.get(${JSON.stringify(key)})`,
          },
          {
            name: "_seen",
            make: "_seen = []",
            set: `_seen.append(${JSON.stringify(value)})`,
            get: "(_seen or [None])[-1]",
          },
        ]);
        const word_ = rng.pick(["attention", "embedding", "tokeniser", "gradient"]);
        const tests = [
          { name: setter, body: [`    ${store.set}`, `    assert ${store.get} == ${JSON.stringify(value)}`] },
          { name: other, body: [`    assert len(${JSON.stringify(word_)}) == ${word_.length}`] },
          { name: reader, body: [`    assert ${store.get} == ${JSON.stringify(value)}`] },
        ];
        // The setter always runs before the reader in the file; the other test goes anywhere.
        const at = rng.int(0, 2);
        const ordered = [tests[0], tests[2]];
        ordered.splice(at, 0, tests[1]);
        const code = lines([store.make, ...ordered.flatMap((t) => ["", "", `def ${t.name}():`, ...t.body])]);
        const names = ordered.map((t) => t.name);
        // A name that contains another would select both with -k.
        if (names.some((a) => names.some((b) => a !== b && b.includes(a)))) return null;
        return {
          ...word(
            "Every test passes when pytest runs the whole file. Which one fails when it is run on its own?",
            reader,
            {
              code,
              run: {
                value: `[n for n, f in [${names.map((n) => `(${JSON.stringify(n)}, ${pytestWith(code, ["-k", n], "failing")})`).join(", ")}] if f][0]`,
              },
              explanation: `${reader} reads ${store.name}, which only ${setter} fills. In file order it runs after ${setter} and passes; on its own, ${store.name} is empty.`,
              hints: [
                "Which test reads state another test writes?",
                `What is in ${store.name} when nothing else has run?`,
              ],
            },
          ),
          wrong: [setter, other, "none of them"],
        };
      });
    },
  }),
  short({
    id: "test.flaky.suite",
    concept: "test.flaky",
    slot: "lg-flaky",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const n = rng.pick([20, 50, 100, 150, 200, 300, 500]);
        const k = rng.pick([50, 100, 200, 500, 1000]);
        const percent = 100 * (1 - (1 - 1 / k) ** n);
        // Never close to a half, where rounding could go either way.
        if (Math.abs((percent % 1) - 0.5) < 0.02) return null;
        const answer = Math.round(percent);
        return number(
          `A suite has ${n} tests, each of which fails by chance once in ${k} runs, independently. To the nearest whole per cent, how likely is a run of the whole suite to fail?`,
          answer,
          {
            check: `round(100 * (1 - (1 - 1 / ${k}) ** ${n}))`,
            explanation: `The suite passes only if all ${n} pass: (1 - 1/${k})^${n} ≈ ${(1 - percent / 100).toFixed(3)}. So it fails about ${answer} per cent of the time.`,
            hints: ["Work out the chance that every test passes.", "Then take it from 1."],
          },
        );
      });
    },
  }),
];

export const generators = generated(templates);
