import "server-only";
import { mistakes } from "@/content/algebra";
import { counted, number, output, quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** Wrong whole-number answers that are not the answer, none of them below zero. */
function near(answer: number, tries: number[]) {
  return mistakes(String(answer), tries.map(String)).filter((w) => Number(w) >= 0);
}

/** A list of whole numbers or strings as Python prints it. */
function repr(value: number | string | (number | string)[]): string {
  if (Array.isArray(value)) return `[${value.map((v) => repr(v)).join(", ")}]`;
  return typeof value === "number" ? String(value) : `'${value}'`;
}

/** Ways of changing a list, each written in place and written pure, with what each returns. */
type Change = {
  mutating: string[];
  pure: string[];
  result: (xs: number[]) => number | number[];
  after: (xs: number[]) => number[];
};
const CHANGES: Change[] = [
  {
    mutating: ["xs.sort()", "return xs[:2]"],
    pure: ["ys = sorted(xs)", "return ys[:2]"],
    result: (xs) => [...xs].sort((a, b) => a - b).slice(0, 2),
    after: (xs) => [...xs].sort((a, b) => a - b),
  },
  {
    mutating: ["xs.reverse()", "return xs[0]"],
    pure: ["ys = xs[::-1]", "return ys[0]"],
    result: (xs) => xs[xs.length - 1],
    after: (xs) => [...xs].reverse(),
  },
  {
    mutating: ["last = xs.pop()", "return last"],
    pure: ["last = xs[-1]", "return last"],
    result: (xs) => xs[xs.length - 1],
    after: (xs) => xs.slice(0, -1),
  },
  {
    mutating: ["xs.append(max(xs) + 1)", "return len(xs)"],
    pure: ["ys = xs + [max(xs) + 1]", "return len(ys)"],
    result: (xs) => xs.length + 1,
    after: (xs) => [...xs, Math.max(...xs) + 1],
  },
];

const templates: Generator[] = [
  // Patterns.
  quick({
    id: "design.patterns.strategy",
    concept: "design.patterns",
    slot: "pt-strategy",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const base = rng.pick([16, 32]);
        const period = rng.pick([50, 100]);
        const cap = rng.pick([128, 256]);
        const schedules = {
          constant: (_: number) => base,
          doubling: (s: number) => base * 2 ** Math.floor(s / period),
          ramp: (s: number) => Math.min(cap, base + s),
        };
        const chosen = rng.pick(["doubling", "ramp", "doubling", "ramp", "constant"] as const);
        const steps = rng
          .shuffle([0, 40, 60, 120, 150, 250, 300, 400])
          .slice(0, 4)
          .sort((a, b) => a - b);
        const index = rng.int(1, 3);
        const answer = schedules[chosen](steps[index]);
        const others = (["constant", "doubling", "ramp"] as const)
          .filter((s) => s !== chosen)
          .map((s) => schedules[s](steps[index]));
        const wrong = near(answer, [
          ...others,
          schedules[chosen](steps[index - 1]),
          schedules[chosen](steps[Math.min(3, index + 1)]),
          answer * 2,
        ]).filter((w) => Number(w) > 0);
        if (wrong.length < 3) return null;
        const code = lines([
          "def constant(step):",
          `    return ${base}`,
          "",
          "",
          "def doubling(step):",
          `    return ${base} * 2 ** (step // ${period})`,
          "",
          "",
          "def ramp(step):",
          `    return min(${cap}, ${base} + step)`,
          "",
          "",
          "def batch_sizes(steps, schedule):",
          "    return [schedule(step) for step in steps]",
          "",
          "",
          `sizes = batch_sizes([${steps.join(", ")}], ${chosen})`,
        ]);
        return {
          ...number(`What is \`sizes[${index}]\`?`, answer, {
            code,
            run: { value: `sizes[${index}]` },
            explanation: `batch_sizes calls whichever schedule it was handed, here ${chosen}, at each step. sizes[${index}] is ${chosen}(${steps[index]}): ${answer}.`,
            hints: ["Which function was passed in?", `Which step is at index ${index}?`],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "design.patterns.observers",
    concept: "design.patterns",
    slot: "pt-registry",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const subscribed = new Set<string>();
        const ops: string[] = [];
        let answer = 0;
        let emits = 0;
        for (let i = 0; i < 7; i++) {
          const name = rng.pick(["logger", "saver"]);
          const roll = rng.int(0, 2);
          if (roll === 0 && !subscribed.has(name)) {
            subscribed.add(name);
            ops.push(`events.subscribe(${name})`);
          } else if (roll === 1 && subscribed.has(name)) {
            subscribed.delete(name);
            ops.push(`events.unsubscribe(${name})`);
          } else {
            emits += 1;
            answer += subscribed.size;
            ops.push(`events.emit(${emits})`);
          }
        }
        if (emits < 2 || answer === 0) return null;
        const wrong = near(answer, [emits, emits * 2, answer + 1, answer - 1]).filter((w) => Number(w) > 0);
        if (wrong.length < 3) return null;
        const code = lines([
          "class Events:",
          "    def __init__(self):",
          "        self._subscribers = []",
          "",
          "    def subscribe(self, fn):",
          "        self._subscribers.append(fn)",
          "",
          "    def unsubscribe(self, fn):",
          "        self._subscribers.remove(fn)",
          "",
          "    def emit(self, value):",
          "        for fn in self._subscribers:",
          "            fn(value)",
          "",
          "",
          "log = []",
          "",
          "",
          "def logger(value):",
          '    log.append(("log", value))',
          "",
          "",
          "def saver(value):",
          '    log.append(("save", value))',
          "",
          "",
          "events = Events()",
          ...ops,
        ]);
        return {
          ...number("How many entries does `log` hold at the end?", answer, {
            code,
            run: { value: "len(log)" },
            explanation: `Each emit adds one entry for each subscriber at that moment. Across the ${counted(emits, "emit")}, that comes to ${answer}.`,
            hints: ["Keep a list of who is subscribed, line by line.", "An emit with no subscribers adds nothing."],
          }),
          wrong,
        };
      });
    },
  }),
  short({
    id: "design.patterns.factory",
    concept: "design.patterns",
    slot: "pt-registry",
    seconds: 90,
    difficulty: 0.5,
    make(rng) {
      const defaultVocab = rng.pick([10, 20]);
      const defaultSize = rng.pick([2, 4]);
      const specs = rng.shuffle([
        { text: `{"kind": "embed", "vocab": ${rng.pick([50, 100])}}`, kind: "embed" },
        { text: `{"kind": "linear", "size": ${rng.pick([3, 5, 8])}}`, kind: "linear" },
        { text: '{"kind": "linear"}', kind: "linear" },
        { text: `{"kind": "embed", "size": ${rng.pick([3, 6])}}`, kind: "embed" },
      ]);
      const chosen = specs.slice(0, 3);
      const params = chosen.map(({ text, kind }) => {
        const vocab = Number(/"vocab": (\d+)/.exec(text)?.[1] ?? defaultVocab);
        const size = Number(/"size": (\d+)/.exec(text)?.[1] ?? defaultSize);
        return kind === "embed" ? vocab * size : size * size + size;
      });
      const answer = params.reduce((a, b) => a + b, 0);
      const code = lines([
        "REGISTRY = {}",
        "",
        "",
        "def register(name):",
        "    def add(cls):",
        "        REGISTRY[name] = cls",
        "        return cls",
        "",
        "    return add",
        "",
        "",
        '@register("linear")',
        "class Linear:",
        `    def __init__(self, size=${defaultSize}):`,
        "        self.params = size * size + size",
        "",
        "",
        '@register("embed")',
        "class Embed:",
        `    def __init__(self, vocab=${defaultVocab}, size=${defaultSize}):`,
        "        self.params = vocab * size",
        "",
        "",
        "def build(specs):",
        '    return [REGISTRY[spec.pop("kind")](**spec) for spec in specs]',
        "",
        "",
        `layers = build([${chosen.map((s) => s.text).join(", ")}])`,
        "total = sum(layer.params for layer in layers)",
      ]);
      return number("What is `total`?", answer, {
        code,
        run: { value: "total" },
        explanation: `build looks each kind up in the registry and passes the rest of the spec as keyword arguments, so any setting left out takes its default. The layers have ${params.join(", ")} parameters: ${answer}.`,
        hints: [
          "pop removes kind, so only the settings are passed on.",
          "A setting not in the spec takes its default.",
        ],
      });
    },
  }),

  // Dependency injection.
  quick({
    id: "design.dependency-injection.limiter",
    concept: "design.dependency-injection",
    slot: "pt-injection",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const gap = rng.pick([2, 3, 5]);
        const times: number[] = [];
        let t = 0;
        for (let i = 0; i < 6; i++) {
          times.push(t);
          t += rng.int(1, gap + 1);
        }
        let last: number | null = null;
        const allowed = times.map((now) => {
          if (last !== null && now - last < gap) return false;
          last = now;
          return true;
        });
        const answer = allowed.filter(Boolean).length;
        if (answer === times.length) return null;
        // Counting the gaps from the call before, rather than from the last call allowed, is the likely slip.
        const fromPrevious = times.filter((now, i) => i === 0 || now - times[i - 1] >= gap).length;
        const wrong = near(answer, [fromPrevious, answer + 1, answer - 1, times.length]).filter((w) => Number(w) > 0);
        if (wrong.length < 3) return null;
        const code = lines([
          "class Limiter:",
          "    def __init__(self, gap, clock):",
          "        self._gap = gap",
          "        self._clock = clock",
          "        self._last = None",
          "",
          "    def allow(self):",
          "        now = self._clock()",
          "        if self._last is not None and now - self._last < self._gap:",
          "            return False",
          "        self._last = now",
          "        return True",
          "",
          "",
          `ticks = iter([${times.join(", ")}])`,
          `limiter = Limiter(${gap}, clock=lambda: next(ticks))`,
          `allowed = [limiter.allow() for _ in range(${times.length})]`,
        ]);
        return {
          ...number("The test hands the limiter a fake clock. How many of the calls are allowed?", answer, {
            code,
            run: { value: "sum(allowed)" },
            explanation: `Each call reads the next time from the fake clock, and is allowed when at least ${gap} has passed since the last call that was allowed: at ${times.filter((_, i) => allowed[i]).join(", ")}. That is ${answer}.`,
            hints: [
              "Measure from the last call that was allowed, not the last call.",
              "A refused call does not move _last.",
            ],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "design.dependency-injection.fake-send",
    concept: "design.dependency-injection",
    slot: "pt-injection",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const today = rng.int(10, 20);
        const names = rng.shuffle(["asha", "ben", "chen", "dina", "eli", "farah"]).slice(0, 5);
        const users = names.map((name) => ({ name, due: today + rng.int(-4, 3), paid: rng.int(0, 2) === 0 }));
        const answer = users.filter((u) => u.due <= today && !u.paid).length;
        const due = users.filter((u) => u.due <= today).length;
        const unpaid = users.filter((u) => !u.paid).length;
        if (answer === 0) return null;
        const wrong = near(answer, [due, unpaid, answer + 1, answer - 1]).filter((w) => Number(w) > 0);
        if (wrong.length < 3) return null;
        const code = lines([
          "def remind(users, today, send):",
          "    for user in users:",
          '        if user["due"] <= today and not user["paid"]:',
          '            send(user["name"], f"Payment due on day {user[\'due\']}")',
          "",
          "",
          "users = [",
          ...users.map((u) => `    {"name": "${u.name}", "due": ${u.due}, "paid": ${u.paid ? "True" : "False"}},`),
          "]",
          "sent = []",
          `remind(users, today=${today}, send=lambda to, text: sent.append(to))`,
        ]);
        return {
          ...number("The test hands `remind` a fake `send`. How many messages does it record?", answer, {
            code,
            run: { value: "len(sent)" },
            explanation: `A reminder goes to each user due on or before day ${today} who has not paid: ${users
              .filter((u) => u.due <= today && !u.paid)
              .map((u) => u.name)
              .join(", ")}. The fake records each instead of sending it: ${answer}.`,
            hints: ["Both conditions must hold.", `A user due on day ${today} itself counts.`],
          }),
          wrong,
        };
      });
    },
  }),
  short({
    id: "design.dependency-injection.ttl",
    concept: "design.dependency-injection",
    slot: "pt-injection",
    seconds: 90,
    difficulty: 0.5,
    make(rng) {
      const ttl = rng.pick([4, 5, 6]);
      const times: number[] = [];
      let t = 0;
      for (let i = 0; i < 6; i++) {
        times.push(t);
        t += rng.int(1, 4);
      }
      const keys = Array.from({ length: 6 }, () => rng.pick(["a", "a", "b"]));
      const items = new Map<string, number>();
      let answer = 0;
      times.forEach((now, i) => {
        const saved = items.get(keys[i]);
        if (saved !== undefined && now - saved < ttl) return;
        answer += 1;
        items.set(keys[i], now);
      });
      const code = lines([
        "class Cache:",
        "    def __init__(self, ttl, clock):",
        "        self._ttl = ttl",
        "        self._clock = clock",
        "        self._items = {}",
        "",
        "    def get(self, key, load):",
        "        now = self._clock()",
        "        if key in self._items:",
        "            value, saved = self._items[key]",
        "            if now - saved < self._ttl:",
        "                return value",
        "        value = load(key)",
        "        self._items[key] = (value, now)",
        "        return value",
        "",
        "",
        "loads = []",
        "",
        "",
        "def load(key):",
        "    loads.append(key)",
        "    return key.upper()",
        "",
        "",
        `ticks = iter([${times.join(", ")}])`,
        `cache = Cache(ttl=${ttl}, clock=lambda: next(ticks))`,
        `for key in [${keys.map((k) => `"${k}"`).join(", ")}]:`,
        "    cache.get(key, load)",
      ]);
      return number("How many times is `load` called?", answer, {
        code,
        run: { value: "len(loads)" },
        explanation: `The fake clock gives ${times.join(", ")}. A key is loaded the first time it is asked for, and again once ${ttl} or more has passed since it was last loaded: ${answer} loads in all.`,
        hints: ["Keep, for each key, the time it was last loaded.", "A hit does not refresh the saved time."],
      });
    },
  }),

  // Pure functions.
  quick({
    id: "design.pure-functions.mutation",
    concept: "design.pure-functions",
    slot: "pt-pure",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const change = rng.pick(CHANGES);
        const pure = rng.int(0, 1) === 1;
        const data = rng.shuffle([1, 2, 4, 5, 7, 9]).slice(0, 4);
        if (JSON.stringify([...data].sort((a, b) => a - b)) === JSON.stringify(data)) return null;
        const result = change.result(data);
        const after = pure ? data : change.after(data);
        const other = pure ? change.after(data) : data;
        const code = lines([
          "def tidy(xs):",
          ...(pure ? change.pure : change.mutating).map((l) => `    ${l}`),
          "",
          "",
          `data = [${data.join(", ")}]`,
          "result = tidy(data)",
          "print(result, data)",
        ]);
        const expected = `${repr(result)} ${repr(after)}`;
        const wrong = [`${repr(result)} ${repr(other)}`, `None ${repr(after)}`, `${repr(data)} ${repr(after)}`].filter(
          (w) => w !== expected,
        );
        if (new Set(wrong).size < 3) return null;
        return {
          ...output(code, expected, {
            explanation: pure
              ? `tidy builds what it returns without touching xs, so data is printed as it was: ${repr(after)}.`
              : `${change.mutating[0]} changes the list tidy was given, which is data itself, so data is printed changed: ${repr(after)}.`,
            hints: ["Is xs the same list as data?", "Which of the two lines changes xs, if either?"],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "design.pure-functions.cache",
    concept: "design.pure-functions",
    slot: "pt-pure",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const [r1, r2] = rng.shuffle([2, 3, 5, 10]).slice(0, 2);
        const [n1, n2] = rng.shuffle([3, 4, 6, 7]).slice(0, 2);
        const answer = n1 * r1 + n1 * r1 + n2 * r2;
        const fresh = n1 * r1 + n1 * r2 + n2 * r2;
        const wrong = near(answer, [fresh, n1 * r1 + n1 * r1 + n2 * r1, n1 * r2 * 2 + n2 * r2, answer + n1]).filter(
          (w) => Number(w) > 0,
        );
        if (wrong.length < 3) return null;
        const code = lines([
          "import functools",
          "",
          `rate = ${r1}`,
          "",
          "",
          "@functools.cache",
          "def cost(n):",
          "    return n * rate",
          "",
          "",
          `a = cost(${n1})`,
          `rate = ${r2}`,
          `b = cost(${n1})`,
          `c = cost(${n2})`,
        ]);
        return {
          ...number("What is `a + b + c`?", answer, {
            code,
            run: { value: "a + b + c" },
            explanation: `cost reads the global rate, so it is not pure, and caching it is wrong. b repeats a call already made, so the cache hands back ${n1 * r1}, worked out at the old rate, while c is a new call at the new rate: ${n1 * r1} + ${n1 * r1} + ${n2 * r2} = ${answer}.`,
            hints: ["Which calls does the cache answer without running cost?", "c has an argument not seen before."],
          }),
          wrong,
        };
      });
    },
  }),
  short({
    id: "design.pure-functions.hidden-state",
    concept: "design.pure-functions",
    slot: "pt-shell",
    seconds: 75,
    difficulty: 0.5,
    make(rng) {
      const pool = ["loss", "grad", "step", "lr", "seed"];
      const first = Array.from({ length: 5 }, () => rng.pick(pool));
      const later = Array.from({ length: 4 }, () => rng.pick(pool));
      const seen = new Set<string>();
      const fresh = (w: string) => {
        if (seen.has(w)) return false;
        seen.add(w);
        return true;
      };
      const a = first.filter(fresh).length;
      const b = later.filter(fresh).length;
      const answer = a + b;
      const code = lines([
        "seen = set()",
        "",
        "",
        "def first_time(word):",
        "    if word in seen:",
        "        return False",
        "    seen.add(word)",
        "    return True",
        "",
        "",
        `firsts = [w for w in [${first.map((w) => `"${w}"`).join(", ")}] if first_time(w)]`,
        `later = [w for w in [${later.map((w) => `"${w}"`).join(", ")}] if first_time(w)]`,
      ]);
      return number("What is `len(firsts) + len(later)`?", answer, {
        code,
        run: { value: "len(firsts) + len(later)" },
        explanation: `first_time keeps what it has seen in a global, so its answer for a word depends on every call before it. firsts keeps ${counted(a, "word")} seen for the first time; later keeps ${counted(b, "word")} that the first list never had: ${answer}.`,
        hints: ["seen is not emptied between the two lists.", "A word in both lists counts once, in firsts."],
      });
    },
  }),
];

export const generators = generated(templates);
