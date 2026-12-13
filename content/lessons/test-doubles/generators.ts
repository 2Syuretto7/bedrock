import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, quick, retry, short, word } from "@/content/make";
import { MODULE_HELPER, pytestWith, sourceLiteral } from "@/content/tpd";
import { generated, type Generator } from "@/engine/learn/items";
import { listText } from "@/lib/viz/collections";

const lines = (xs: string[]) => xs.join("\n") + "\n";
const pyBool = (b: boolean) => (b ? "True" : "False");

type Marker = "slow" | "gpu" | "network";
const MARKERS: Marker[] = ["slow", "gpu", "network"];
const TEST_NAMES = ["parse", "shapes", "train_step", "kernel", "download", "loss", "tokens", "export", "resume"];

/** Marker expressions pytest -m takes, each with how it decides. */
const EXPRESSIONS: { text: string; keeps: (m: Set<Marker>) => boolean }[] = [
  { text: "not slow", keeps: (m) => !m.has("slow") },
  { text: "slow", keeps: (m) => m.has("slow") },
  { text: "not slow and not gpu", keeps: (m) => !m.has("slow") && !m.has("gpu") },
  { text: "slow or gpu", keeps: (m) => m.has("slow") || m.has("gpu") },
  { text: "gpu and not slow", keeps: (m) => m.has("gpu") && !m.has("slow") },
  { text: "not network", keeps: (m) => !m.has("network") },
  { text: "slow and not network", keeps: (m) => m.has("slow") && !m.has("network") },
];

type MarkedTest = { name: string; markers: Set<Marker>; passes: boolean };

function markedFile(tests: MarkedTest[]): string {
  const out = ["import pytest"];
  tests.forEach((t, k) => {
    out.push("", "");
    for (const m of MARKERS) if (t.markers.has(m)) out.push(`@pytest.mark.${m}`);
    out.push(`def test_${t.name}():`);
    out.push(`    assert ${k + 2} * ${k + 3} == ${(k + 2) * (k + 3) + (t.passes ? 0 : 1)}`);
  });
  return lines(out);
}

function markedTests(rng: Parameters<Generator["make"]>[0], failing: boolean): MarkedTest[] {
  const names = rng.shuffle(TEST_NAMES).slice(0, rng.int(5, 6));
  return names.map((name) => {
    const markers = new Set<Marker>(MARKERS.filter(() => rng.int(0, 2) === 0));
    return { name, markers, passes: failing ? rng.int(0, 3) > 0 : true };
  });
}

const SEPARATORS = [",", ";", "|", ":"];
const PAIRS: { thing: string; field: string; value: number }[] = [
  { thing: "score", field: "asha", value: 7 },
  { thing: "price", field: "tea", value: 40 },
  { thing: "count", field: "cats", value: 3 },
  { thing: "height", field: "ravi", value: 162 },
];

/** Module names for a patch: the module under test, the module it imports from, and the function. */
const PATCHES = [
  {
    user: "billing",
    dep: "payments",
    fn: "charge",
    arg: "total",
    also: "refund",
    runs: ["settle", "bill", "close_day"],
  },
  { user: "report", dep: "api", fn: "fetch", arg: "city", also: "login", runs: ["report", "summary", "weekly"] },
  { user: "invoices", dep: "mailer", fn: "send_mail", arg: "to", also: "templates", runs: ["close_month", "remind"] },
  { user: "trainer", dep: "storage", fn: "upload", arg: "path", also: "download", runs: ["save_checkpoint", "finish"] },
  { user: "alerts", dep: "sms", fn: "send_text", arg: "number", also: "verify", runs: ["page_on_call", "escalate"] },
];

const templates: Generator[] = [
  // Test levels.
  quick({
    id: "test.levels.timing",
    concept: "test.levels",
    slot: "dl-levels",
    seconds: 50,
    make(rng) {
      const units = rng.pick([500, 1000, 1500, 2000]);
      const ms = rng.pick([2, 4, 6, 8]);
      const integration = rng.int(2, 6) * 10;
      const each = rng.int(1, 3);
      const e2e = rng.int(2, 6);
      const e2eEach = rng.int(4, 12) * 5;
      const unitSeconds = (units * ms) / 1000;
      const slowSeconds = integration * each + e2e * e2eEach;
      const fast = rng.int(0, 1) === 1;
      const answer = fast ? unitSeconds : slowSeconds;
      const wrong = mistakes(String(answer), [
        String(unitSeconds + slowSeconds),
        String(fast ? slowSeconds : unitSeconds),
        String(fast ? units * ms : integration * each),
        String(fast ? unitSeconds + integration * each : e2e * e2eEach),
      ]);
      return {
        ...number(
          `A suite has ${units} unit tests taking ${ms} ms each, ${integration} integration tests taking ${each} s each, and ${e2e} end-to-end tests taking ${e2eEach} s each. The integration and end-to-end tests are marked slow. About how many seconds does \`pytest -m "${fast ? "not slow" : "slow"}"\` take to run its tests?`,
          answer,
          {
            explanation: fast
              ? `"not slow" runs the unit tests only: ${units} × ${ms} ms = ${units * ms} ms, which is ${unitSeconds} s.`
              : `"slow" runs the integration and end-to-end tests: ${integration} × ${each} s + ${e2e} × ${e2eEach} s = ${slowSeconds} s.`,
            hints: ["Which tests carry the slow marker?", "Convert milliseconds to seconds by dividing by 1000."],
            check: fast ? `${units} * ${ms} / 1000` : `${integration} * ${each} + ${e2e} * ${e2eEach}`,
          },
        ),
        wrong,
      };
    },
  }),
  quick({
    id: "test.levels.selected",
    concept: "test.levels",
    slot: "dl-levels",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const tests = markedTests(rng, false);
        const expression = rng.pick(EXPRESSIONS);
        const code = markedFile(tests);
        const kept = tests.filter((t) => expression.keeps(t.markers));
        const answer = kept.length;
        if (answer === 0 || answer === tests.length) return null;
        const wrong = mistakes(String(answer), [
          String(tests.length - answer),
          String(tests.length),
          String(answer + 1),
          String(answer - 1),
        ]).filter((w) => Number(w) > 0);
        if (wrong.length < 3) return null;
        return {
          ...number(`This file is run with \`pytest -m "${expression.text}"\`. How many of its tests run?`, answer, {
            code,
            run: { value: pytestWith(code, ["-m", expression.text], "selected") },
            explanation: `-m keeps a test whose markers make "${expression.text}" true, a marker it lacks counting as false. ${kept.length === 1 ? "One test is" : `${kept.length} tests are`} kept: ${kept.map((t) => `test_${t.name}`).join(", ")}.`,
            hints: ["List each test's markers.", "A marker a test does not carry counts as false."],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "test.levels.disagree",
    concept: "test.levels",
    slot: "dl-levels",
    seconds: 60,
    make(rng) {
      const pair = rng.pick(PAIRS);
      const [writes, reads] = rng.shuffle(SEPARATORS).slice(0, 2);
      const round = rng.pick(["test_round_trip", "test_save_then_load", "test_both_together"]);
      const save = rng.pick([`test_save_${pair.thing}`, `test_write_${pair.thing}`]);
      const load = rng.pick([`test_load_${pair.thing}`, `test_read_${pair.thing}`]);
      const order = rng.shuffle([save, load, round]);
      const other = rng.pick(["meena", "jam", "dogs", "anil"]);
      const tests: Record<string, string[]> = {
        [save]: [
          `def ${save}():`,
          `    assert save("${pair.field}", ${pair.value}) == "${pair.field}${writes}${pair.value}"`,
        ],
        [load]: [
          `def ${load}():`,
          `    assert load("${other}${reads}${pair.value + 5}") == ("${other}", ${pair.value + 5})`,
        ],
        [round]: [
          `def ${round}():`,
          `    assert load(save("${pair.field}", ${pair.value})) == ("${pair.field}", ${pair.value})`,
        ],
      };
      const code = lines([
        `def save(name, ${pair.thing}):`,
        `    return f"{name}${writes}{${pair.thing}}"`,
        "",
        "",
        "def load(line):",
        `    name, ${pair.thing} = line.split("${reads}")`,
        `    return name, int(${pair.thing})`,
        ...order.flatMap((name) => ["", "", ...tests[name]]),
      ]);
      return {
        ...word("pytest runs this file. Which test fails?", round, {
          code,
          run: { pytest: "failing" },
          explanation: `Each unit test checks one function against its own idea of the format, so ${save} and ${load} pass. ${round} puts them together: save writes "${writes}" between the fields but load splits on "${reads}", so the line does not split in two and unpacking it raises ValueError.`,
          hints: [
            "Which separator does save write, and which does load split on?",
            "Only one test uses both functions.",
          ],
        }),
        wrong: [save, load, "none"],
      };
    },
  }),
  short({
    id: "test.levels.outcome",
    concept: "test.levels",
    slot: "dl-levels",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const tests = markedTests(rng, true);
        const expression = rng.pick(EXPRESSIONS);
        const code = markedFile(tests);
        const kept = tests.filter((t) => expression.keeps(t.markers));
        const passing = kept.filter((t) => t.passes);
        if (kept.length < 2 || passing.length === kept.length || passing.length === 0) return null;
        return number(
          `This file is run with \`pytest -m "${expression.text}"\`. How many tests pass?`,
          passing.length,
          {
            code,
            run: { value: pytestWith(code, ["-m", expression.text], "passed") },
            explanation: `"${expression.text}" keeps ${kept.map((t) => `test_${t.name}`).join(", ")}. Of those, ${passing.map((t) => `test_${t.name}`).join(", ")} ${passing.length === 1 ? "has a true assert" : "have true asserts"}, so ${passing.length} ${passing.length === 1 ? "passes" : "pass"}; the tests left out neither pass nor fail.`,
            hints: ["First find which tests the expression keeps.", "Then check each kept test's assert."],
          },
        );
      });
    },
  }),

  // Fakes and stubs.
  quick({
    id: "test.doubles.limiter",
    concept: "test.doubles",
    slot: "dl-doubles",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const gap = rng.int(2, 4);
        const times: number[] = [0];
        for (let k = 0; k < 4; k++) times.push(times.at(-1)! + rng.int(1, gap));
        const inclusive = rng.int(0, 1) === 1;
        const run = (atLeast: boolean, movesOnRefusal: boolean) => {
          let last: number | null = null;
          return times.map((t) => {
            const tooSoon = last !== null && (atLeast ? t - last <= gap : t - last < gap);
            if (tooSoon) {
              if (movesOnRefusal) last = t;
              return false;
            }
            last = t;
            return true;
          });
        };
        const right = run(inclusive, false);
        const text = (xs: boolean[]) => `[${xs.map(pyBool).join(", ")}]`;
        const wrong = mistakes(text(right), [
          text(run(!inclusive, false)),
          text(run(inclusive, true)),
          text(times.map(() => true)),
          text(right.map((x, k) => (k === 0 ? x : !x))),
        ]);
        if (wrong.length < 3) return null;
        return {
          ...output(
            lines([
              "class FakeClock:",
              "    def __init__(self):",
              "        self.now = 0",
              "",
              "    def __call__(self):",
              "        return self.now",
              "",
              "",
              "class Limiter:",
              "    def __init__(self, gap, clock):",
              "        self.gap = gap",
              "        self.clock = clock",
              "        self.last = None",
              "",
              "    def allow(self):",
              "        now = self.clock()",
              `        if self.last is not None and now - self.last ${inclusive ? "<=" : "<"} self.gap:`,
              "            return False",
              "        self.last = now",
              "        return True",
              "",
              "",
              "clock = FakeClock()",
              `limiter = Limiter(${gap}, clock)`,
              "results = []",
              `for t in ${listText(times)}:`,
              "    clock.now = t",
              "    results.append(limiter.allow())",
              "print(results)",
            ]),
            text(right),
            {
              explanation: `A call is refused when the time since the last allowed call is ${inclusive ? "at most" : "less than"} ${gap}; a refused call leaves last where it was. Stepping through ${times.join(", ")} gives ${text(right)}.`,
              hints: ["Keep track of last, the time of the last allowed call.", "Does a refused call change last?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "test.doubles.stub-rolls",
    concept: "test.doubles",
    slot: "dl-doubles",
    seconds: 55,
    make(rng) {
      const rounds = rng.int(2, 3);
      const rolls: number[] = [];
      for (let k = 0; k < rounds; k++) {
        const a = rng.int(1, 6);
        rolls.push(a, rng.int(0, 2) === 0 ? a : rng.int(1, 6));
      }
      const bonus = rng.int(2, 5);
      let score = 0;
      let plain = 0;
      let everyBonus = 0;
      for (let k = 0; k < rounds; k++) {
        const [a, b] = [rolls[2 * k], rolls[2 * k + 1]];
        score += a === b ? bonus * (a + b) : Math.max(a, b);
        plain += a + b;
        everyBonus += a === b ? a + b : Math.max(a, b);
      }
      const answer = score;
      return {
        ...number("What number does `score` hold after this runs?", answer, {
          code: lines([
            "def play(roll, rounds):",
            "    total = 0",
            "    for _ in range(rounds):",
            "        a, b = roll(), roll()",
            "        if a == b:",
            `            total += ${bonus} * (a + b)`,
            "        else:",
            "            total += max(a, b)",
            "    return total",
            "",
            "",
            `rolls = iter(${listText(rolls)})`,
            `score = play(lambda: next(rolls), ${rounds})`,
          ]),
          run: { value: "score" },
          explanation: `The stub hands out ${rolls.join(", ")} in turn, two a round. A double scores ${bonus} times its sum and anything else the larger die, so the total is ${answer}.`,
          hints: ["Pair the rolls off two at a time.", "Which pairs are doubles?"],
        }),
        wrong: mistakes(String(answer), [String(plain), String(everyBonus), String(answer + bonus)]),
      };
    },
  }),
  short({
    id: "test.doubles.cache",
    concept: "test.doubles",
    slot: "dl-doubles",
    seconds: 80,
    make(rng) {
      const ttl = rng.int(5, 10);
      const keys = rng.shuffle(["a", "b", "c"]).slice(0, 2);
      const visits: [number, string][] = [];
      let t = 0;
      for (let k = 0; k < 6; k++) {
        visits.push([t, rng.pick(keys)]);
        t += rng.int(2, ttl);
      }
      const saved = new Map<string, number>();
      let fetches = 0;
      for (const [at, key] of visits) {
        const when = saved.get(key);
        if (when !== undefined && at - when < ttl) continue;
        fetches += 1;
        saved.set(key, at);
      }
      return number("How many items does `calls` hold after this runs?", fetches, {
        code: lines([
          "class FakeClock:",
          "    def __init__(self):",
          "        self.now = 0",
          "",
          "    def __call__(self):",
          "        return self.now",
          "",
          "",
          "class Cache:",
          "    def __init__(self, fetch, ttl, clock):",
          "        self.fetch = fetch",
          "        self.ttl = ttl",
          "        self.clock = clock",
          "        self.saved = {}",
          "",
          "    def get(self, key):",
          "        if key in self.saved:",
          "            value, at = self.saved[key]",
          "            if self.clock() - at < self.ttl:",
          "                return value",
          "        value = self.fetch(key)",
          "        self.saved[key] = (value, self.clock())",
          "        return value",
          "",
          "",
          "calls = []",
          "",
          "",
          "def fetch(key):",
          "    calls.append(key)",
          "    return key.upper()",
          "",
          "",
          "clock = FakeClock()",
          `cache = Cache(fetch, ttl=${ttl}, clock=clock)`,
          `for t, key in [${visits.map(([at, key]) => `(${at}, "${key}")`).join(", ")}]:`,
          "    clock.now = t",
          "    cache.get(key)",
        ]),
        run: { value: "len(calls)" },
        explanation: `A key is fetched again when it was never fetched or its saved copy is ${ttl} or more seconds old, timed from when it was fetched. Going through the visits, fetch runs ${fetches} times.`,
        hints: [
          "Keep a note of when each key was last fetched.",
          `A saved copy is still good when less than ${ttl} seconds have passed.`,
        ],
      });
    },
  }),

  // Mocks and patching.
  quick({
    id: "test.mocks.side-effects",
    concept: "test.mocks",
    slot: "dl-mocks",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const pool = [
          { code: "7", ok: "7" },
          { code: '"ok"', ok: "ok" },
          { code: "None", ok: "None" },
          { code: "2.5", ok: "2.5" },
          { code: 'TimeoutError("slow")', error: "TimeoutError" },
          { code: 'KeyError("id")', error: "KeyError" },
          { code: "ConnectionError()", error: "ConnectionError" },
        ];
        const items = Array.from({ length: rng.int(3, 4) }, () => rng.pick(pool));
        if (!items.some((i) => "error" in i) || items.every((i) => "error" in i)) return null;
        const line = (i: (typeof pool)[number], k: number, asValue: boolean) =>
          "error" in i && !asValue
            ? `${k} failed ${i.error}`
            : `${k} got ${"error" in i ? i.code.split("(")[0] : i.ok}`;
        const right = items.map((i, k) => line(i, k, false)).join("\n");
        const wrong = mistakes(right, [
          items.map((i, k) => line(i, k, true)).join("\n"),
          items
            .filter((i) => !("error" in i))
            .map((i, k) => line(i, k, false))
            .join("\n"),
          items.map((i, k) => line(items[0], k, false)).join("\n"),
          items.map((i, k) => line(i, k + 1, false)).join("\n"),
        ]);
        if (wrong.length < 3) return null;
        return {
          ...output(
            lines([
              "from unittest import mock",
              "",
              `fetch = mock.Mock(side_effect=[${items.map((i) => i.code).join(", ")}])`,
              `for k in range(${items.length}):`,
              "    try:",
              '        print(k, "got", fetch(k))',
              "    except Exception as error:",
              '        print(k, "failed", type(error).__name__)',
            ]),
            right,
            {
              explanation:
                "With a list as side_effect, each call uses the next item: an exception is raised, and anything else is returned. So the calls give the items in order, the errors caught by the except.",
              hints: ["Each call takes the next item of the list.", "What happens when the item is an exception?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "test.mocks.patch-target",
    concept: "test.mocks",
    slot: "dl-patch",
    seconds: 45,
    make(rng) {
      const p = rng.pick(PATCHES);
      const run = rng.pick(p.runs);
      const imported = rng.pick([p.fn, `${p.fn}, ${p.also}`, `${p.also}, ${p.fn}`]);
      const right = `${p.user}.${p.fn}`;
      const options = [right, `${p.dep}.${p.fn}`, `${p.user}.${p.dep}.${p.fn}`, p.fn];
      // Each option is tried for real: only the right one makes the code under test call the mock.
      const snippet = lines([
        ...MODULE_HELPER,
        "",
        "",
        "from unittest import mock",
        "",
        `module("${p.dep}", ${sourceLiteral([`def ${p.fn}(${p.arg}):`, '    raise ConnectionError("real call")', "", "", `def ${p.also}():`, "    pass"])})`,
        `module("${p.user}", ${sourceLiteral([`from ${p.dep} import ${imported}`, "", "", `def ${run}():`, `    return ${p.fn}("x")`])})`,
        "_works = []",
        `for _target in ${JSON.stringify(options)}:`,
        "    try:",
        "        with mock.patch(_target, return_value=31):",
        `            if sys.modules["${p.user}"].${run}() == 31:`,
        "                _works.append(_target)",
        "    except Exception:",
        "        pass",
        "_tpd_patch = _works[0] if len(_works) == 1 else 'ambiguous'",
      ]);
      return {
        ...word(
          `\`${p.user}.py\` begins \`from ${p.dep} import ${imported}\`, and its function \`${run}()\` calls \`${p.fn}(...)\`. Which string should a test pass to \`mock.patch\` so that \`${run}()\` calls the mock instead of the real ${p.fn}?`,
          right,
          {
            check: `[exec(${JSON.stringify(snippet)}, globals()), _tpd_patch][1]`,
            explanation: `from ${p.dep} import ${p.fn} copies the name into ${p.user}, and ${p.user}'s code looks it up there when it runs, so the patch goes on ${right}. Patching ${p.dep}.${p.fn} leaves the copy pointing at the real function, and ${p.user} has no attribute ${p.dep} at all.`,
            hints: [
              `Which module does ${p.user}'s code look ${p.fn} up in?`,
              "A patch target is a module, a dot, then a name.",
            ],
          },
        ),
        wrong: options.slice(1),
      };
    },
  }),
  short({
    id: "test.mocks.retry-calls",
    concept: "test.mocks",
    slot: "dl-mocks",
    seconds: 75,
    make(rng) {
      const attempts = rng.int(2, 3);
      const gets = rng.int(2, 3);
      const effects: string[] = [];
      let calls = 0;
      for (let g = 0; g < gets; g++) {
        const failures = rng.int(0, attempts);
        for (let k = 0; k < failures; k++) effects.push("TimeoutError()");
        calls += Math.min(failures + 1, attempts);
        if (failures < attempts) effects.push('"ok"');
      }
      effects.push('"spare"');
      return number("What number does `fetch.call_count` hold after this runs?", calls, {
        code: lines([
          "from unittest import mock",
          "",
          `fetch = mock.Mock(side_effect=[${effects.join(", ")}])`,
          "",
          "",
          "def get(attempts):",
          "    for _ in range(attempts):",
          "        try:",
          "            return fetch()",
          "        except TimeoutError:",
          "            pass",
          "    return None",
          "",
          "",
          `results = [get(${attempts}) for _ in range(${gets})]`,
        ]),
        run: { value: "fetch.call_count" },
        explanation: `Each get calls fetch until a call returns or ${attempts} tries have failed, and each call takes the next item of side_effect. Following the list through the ${gets} gets, fetch is called ${calls} times.`,
        hints: [
          "Walk through the side_effect list one call at a time.",
          `A get stops at the first item that is not an error, or after ${attempts} errors.`,
        ],
      });
    },
  }),
];

export const generators = generated(templates);
