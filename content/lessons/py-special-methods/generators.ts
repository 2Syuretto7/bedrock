import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import { listText } from "@/lib/viz/collections";
import { strRepr } from "@/lib/viz/python";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** Rules for when two names count as equal, as Python, with the key they compare. */
const SAMENESS = [
  {
    python: "self.text.lower()",
    other: "other.text.lower()",
    words: "ignoring case",
    key: (w: string) => w.toLowerCase(),
  },
  {
    python: "self.text[0]",
    other: "other.text[0]",
    words: "when they start with the same character, a capital and a small letter counting as different",
    key: (w: string) => w[0],
  },
  {
    python: "len(self.text)",
    other: "len(other.text)",
    words: "when they are the same length",
    key: (w: string) => String(w.length),
  },
  {
    python: '"".join(sorted(self.text))',
    other: '"".join(sorted(other.text))',
    words: "when they have the same characters, as anagrams do, a capital and a small letter counting as different",
    key: (w: string) => [...w].sort().join(""),
  },
] as const;

const WORDS = [
  "Tab",
  "tab",
  "Esc",
  "esc",
  "TAB",
  "Enter",
  "act",
  "cat",
  "tac",
  "dog",
  "god",
  "Dog",
  "pen",
  "Pen",
  "nep",
];

const templates: Generator[] = [
  // Special methods.
  quick({
    id: "py.special-methods.sorting",
    concept: "py.special-methods",
    slot: "sm-compare",
    seconds: 55,
    make(rng) {
      const pool = rng.shuffle(Array.from({ length: 20 }, (_, i) => i + 1));
      const values = pool.slice(0, 4);
      const longestFirst = rng.int(0, 1) === 1;
      const up = [...values].sort((a, b) => a - b);
      const order = longestFirst ? [...up].reverse() : up;
      const show = (xs: number[]) => `[${xs.map((v) => `J${v}`).join(", ")}]`;
      const right = `${show(order)} J${order[0]}`;
      const item = output(
        lines([
          "class Job:",
          "    def __init__(self, priority):",
          "        self.priority = priority",
          "",
          "    def __lt__(self, other):",
          `        return self.priority ${longestFirst ? ">" : "<"} other.priority`,
          "",
          "    def __repr__(self):",
          '        return f"J{self.priority}"',
          "",
          `jobs = [Job(p) for p in ${listText(values)}]`,
          "print(sorted(jobs), min(jobs))",
        ]),
        right,
        {
          explanation: longestFirst
            ? `This __lt__ says a job is less when its priority is greater, so sorted puts the highest priority first, and min, the least by <, is J${order[0]}.`
            : `__lt__ compares priorities, so sorted puts the lowest first, and min is J${order[0]}.`,
          hints: ["When is one Job less than another here?", "sorted and min both go by <."],
        },
      );
      const other = [...order].reverse();
      return {
        ...item,
        wrong: mistakes(right, [
          `${show(other)} J${other[0]}`,
          `${show(order)} J${other[0]}`,
          `${show(values)} J${order[0]}`,
        ]),
      };
    },
  }),
  quick({
    id: "py.special-methods.operators",
    concept: "py.special-methods",
    slot: "sm-print",
    seconds: 55,
    make(rng) {
      const [a, b, c] = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 9)];
      const form = rng.pick([
        { code: `Num(${a}) + Num(${b}) * Num(${c})`, value: a + b * c, slip: (a + b) * c },
        { code: `Num(${a}) * Num(${b}) + Num(${c})`, value: a * b + c, slip: a * (b + c) },
        { code: `(Num(${a}) + Num(${b})) * Num(${c})`, value: (a + b) * c, slip: a + b * c },
      ]);
      const right = `Num(${form.value})`;
      const item = output(
        lines([
          "class Num:",
          "    def __init__(self, v):",
          "        self.v = v",
          "",
          "    def __add__(self, other):",
          "        return Num(self.v + other.v)",
          "",
          "    def __mul__(self, other):",
          "        return Num(self.v * other.v)",
          "",
          "    def __repr__(self):",
          '        return f"Num({self.v})"',
          "",
          `print(${form.code})`,
        ]),
        right,
        {
          explanation: `+ calls __add__ and * calls __mul__, but the order is Python's own: * before +, unless brackets say otherwise. That gives ${form.value}, and print shows the Num by its __repr__.`,
          hints: ["Which operation does Python do first?", "Each operation returns a new Num."],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [`Num(${form.slip})`, String(form.value), `Num(${a + b + c})`]),
      };
    },
  }),
  short({
    id: "py.special-methods.set-size",
    concept: "py.special-methods",
    slot: "sm-compare",
    seconds: 80,
    make(rng) {
      const rule = rng.pick(SAMENESS);
      const words = rng.shuffle(WORDS).slice(0, rng.int(5, 7));
      const value = new Set(words.map(rule.key)).size;
      return number("What number does `n` hold after this runs?", value, {
        code: lines([
          "class Name:",
          "    def __init__(self, text):",
          "        self.text = text",
          "",
          "    def __eq__(self, other):",
          `        return ${rule.python} == ${rule.other}`,
          "",
          "    def __hash__(self):",
          `        return hash(${rule.python})`,
          "",
          `names = {Name(w) for w in ${listText(words)}}`,
          "n = len(names)",
        ]),
        run: { value: "n" },
        explanation: `Two Names are equal, and hash alike, ${rule.words}. The set keeps one of each group of equal names, and the words fall into ${value} groups.`,
        hints: ["When are two Names equal here?", "Group the words that are equal; the set keeps one of each group."],
      });
    },
  }),
  slow({
    id: "py.special-methods.write",
    concept: "py.special-methods",
    slot: "sm-write",
    make(rng) {
      const [p, q, r, s] = [rng.int(1, 6), rng.int(2, 9), rng.int(1, 6), rng.int(2, 9)];
      const k = rng.int(2, 5);
      const people = rng.shuffle(["Asha", "Ravi", "Meera", "Kabir", "Zoya"]).slice(0, 3);
      const points = rng.shuffle([3, 5, 8, 10, 12, 15]).slice(0, 3);
      const firstBag = rng.shuffle(["a", "b", "c", "d"]).slice(0, rng.int(1, 3));
      const secondBag = rng.shuffle(["a", "b", "c", "d"]).slice(0, rng.int(1, 3));
      const ranked = people.map((name, i) => ({ name, points: points[i] })).sort((x, y) => x.points - y.points);
      const spec = rng.pick([
        {
          name: "Ratio",
          ask: "a ratio `top/bottom` of whole numbers, kept as given, so that `*` multiplies two Ratios, tops together and bottoms together, `==` is true when the two are the same number, as `1/2` and `2/4` are, and `repr` gives text such as `1/2`",
          use: `print(Ratio(${p}, ${q}) * Ratio(${r}, ${s}), Ratio(1, 2) == Ratio(${k}, ${2 * k}))`,
          printed: `${p * r}/${q * s} True`,
          starter:
            "class Ratio:\n    def __init__(self, top, bottom):\n        self.top = top\n        self.bottom = bottom\n\n    def __mul__(self, other):\n        return self\n\n    def __eq__(self, other):\n        return False\n\n    def __repr__(self):\n        return '?'",
          body: 'class Ratio:\n    def __init__(self, top, bottom):\n        self.top = top\n        self.bottom = bottom\n\n    def __mul__(self, other):\n        return Ratio(self.top * other.top, self.bottom * other.bottom)\n\n    def __eq__(self, other):\n        return self.top * other.bottom == other.top * self.bottom\n\n    def __repr__(self):\n        return f"{self.top}/{self.bottom}"',
          tests:
            'expect_equal(repr(Ratio(2, 3) * Ratio(5, 7)), "10/21")\n    expect_equal(Ratio(3, 9) == Ratio(1, 3), True)\n    expect_equal(Ratio(1, 3) == Ratio(1, 2), False)\n    expect_equal(Ratio(1, 3) != Ratio(2, 6), False)',
        },
        {
          name: "Player",
          ask: "a player with a `name` and `points`, so that `<` compares points, and `repr` gives text such as `Asha:12`",
          use: `team = [${people.map((name, i) => `Player(${strRepr(name)}, ${points[i]})`).join(", ")}]\nprint(sorted(team), max(team))`,
          printed: `[${ranked.map((x) => `${x.name}:${x.points}`).join(", ")}] ${ranked[2].name}:${ranked[2].points}`,
          starter:
            "class Player:\n    def __init__(self, name, points):\n        self.name = name\n        self.points = points\n\n    def __lt__(self, other):\n        return False\n\n    def __repr__(self):\n        return '?'",
          body: 'class Player:\n    def __init__(self, name, points):\n        self.name = name\n        self.points = points\n\n    def __lt__(self, other):\n        return self.points < other.points\n\n    def __repr__(self):\n        return f"{self.name}:{self.points}"',
          tests:
            'a = Player("a", 3)\n    b = Player("b", 7)\n    expect_equal(a < b, True)\n    expect_equal(b < a, False)\n    expect_equal(repr(sorted([b, a])), "[a:3, b:7]")',
        },
        {
          name: "Bag",
          ask: "a bag of items, kept as a list, so that `len` gives how many items it holds, `+` gives a new Bag with the items of both, and `==` is true when two Bags hold the same items, each as many times, in any order",
          use: `both = Bag(${listText(firstBag)}) + Bag(${listText(secondBag)})\nprint(len(both), Bag(["x", "y", "x"]) == Bag(["x", "x", "y"]), Bag(["x"]) == Bag(["x", "x"]))`,
          printed: `${firstBag.length + secondBag.length} True False`,
          starter:
            "class Bag:\n    def __init__(self, items):\n        self.items = list(items)\n\n    def __len__(self):\n        return 0\n\n    def __add__(self, other):\n        return self\n\n    def __eq__(self, other):\n        return False",
          body: "class Bag:\n    def __init__(self, items):\n        self.items = list(items)\n\n    def __len__(self):\n        return len(self.items)\n\n    def __add__(self, other):\n        return Bag(self.items + other.items)\n\n    def __eq__(self, other):\n        return sorted(self.items) == sorted(other.items)",
          tests:
            "expect_equal(len(Bag([1, 2]) + Bag([3])), 3)\n    expect_equal(Bag([1, 2]) == Bag([2, 1]), True)\n    expect_equal(Bag([1, 1]) == Bag([1]), False)\n    first = Bag([1])\n    first + Bag([2])\n    expect_equal(len(first), 1)",
        },
      ]);
      return program(
        `Complete the class \`${spec.name}\`, ${spec.ask}. Then run:\n\n\`\`\`python\n${spec.use}\n\`\`\``,
        {
          fileName: `${spec.name.toLowerCase()}.py`,
          starterCode: `${spec.starter}\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `${spec.body}\n\n\n${spec.use}\n`,
        [
          "Each special method answers for one operator or built-in: work out what it should return.",
          "+ and * return a new object; == and < return True or False.",
        ],
      );
    },
  }),

  // Containers.
  quick({
    id: "py.container-protocol.ring",
    concept: "py.container-protocol",
    slot: "cp-container",
    seconds: 55,
    make(rng) {
      const items = rng.shuffle(["red", "green", "blue", "gold", "grey", "pink"]).slice(0, rng.int(3, 5));
      const asks = Array.from({ length: 2 }, () => rng.int(0, 12));
      const wrap = (i: number) => items[i % items.length];
      const right = `${asks.map(wrap).join(" ")} ${items.length}`;
      const item = output(
        lines([
          "class Ring:",
          "    def __init__(self, items):",
          "        self.items = items",
          "",
          "    def __getitem__(self, i):",
          "        return self.items[i % len(self.items)]",
          "",
          "    def __len__(self):",
          "        return len(self.items)",
          "",
          `r = Ring(${listText(items)})`,
          `print(${asks.map((i) => `r[${i}]`).join(", ")}, len(r))`,
        ]),
        right,
        {
          explanation: `r[i] calls __getitem__, which takes i modulo the ${items.length} items, so the indexes wrap round: ${asks.map((i) => `${i} % ${items.length} is ${i % items.length}`).join(", and ")}. len(r) calls __len__.`,
          hints: ["Which method does r[i] call?", `What is each index modulo ${items.length}?`],
        },
      );
      const near = (i: number) => items[Math.min(i, items.length - 1)];
      return {
        ...item,
        wrong: mistakes(right, [
          `${asks.map((i) => items[(i + 1) % items.length]).join(" ")} ${items.length}`,
          `${asks.map(near).join(" ")} ${items.length}`,
          `${asks.map(wrap).join(" ")} ${asks[0]}`,
        ]),
      };
    },
  }),
  quick({
    id: "py.container-protocol.truth",
    concept: "py.container-protocol",
    slot: "cp-container",
    seconds: 50,
    make(rng) {
      const sizes = Array.from({ length: 3 }, () => (rng.int(0, 2) === 0 ? 0 : rng.int(1, 6)));
      const shown = sizes.map((n) => (n > 0 ? "full" : "empty"));
      const kept = sizes.filter((n) => n > 0).length;
      const right = `${shown.join(" ")} ${kept}`;
      const item = output(
        lines([
          "class Queue:",
          "    def __init__(self, n):",
          "        self.waiting = list(range(n))",
          "",
          "    def __len__(self):",
          "        return len(self.waiting)",
          "",
          `queues = [${sizes.map((n) => `Queue(${n})`).join(", ")}]`,
          'shown = ["full" if q else "empty" for q in queues]',
          "kept = [q for q in queues if q]",
          'print(" ".join(shown), len(kept))',
        ]),
        right,
        {
          explanation: `With no __bool__, Python treats an object as true when its __len__ is not 0, so queues of ${sizes.join(", ")} are ${shown.join(", ")}, and ${kept} pass the filter.`,
          hints: ["How does Python decide whether a Queue is true?", "Which queues have a length of 0?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          `full full full 3`,
          `${shown.map((w) => (w === "full" ? "empty" : "full")).join(" ")} ${3 - kept}`,
          `${shown.join(" ")} 3`,
          `${shown.join(" ")} ${sizes.reduce((a, b) => a + b, 0)}`,
        ]),
      };
    },
  }),
  slow({
    id: "py.container-protocol.write",
    concept: "py.container-protocol",
    slot: "sm-write",
    make(rng) {
      const words = rng.shuffle(["Tea", "milk", "Sugar", "ginger", "Cardamom", "water"]).slice(0, rng.int(3, 5));
      const probe = rng.pick(words);
      const k = rng.int(1, 9);
      const spec = rng.pick([
        {
          name: "Sentence",
          ask: "holds a sentence's words, from `Sentence(text)`, split on spaces. `len(s)` is its number of words, `s[i]` is word `i`, `word in s` is True when the sentence has that word whatever the case of its letters, and looping over it gives its words in order",
          use: `s = Sentence(${strRepr(words.join(" "))})\nprint(len(s), s[-1], ${strRepr(probe.toUpperCase())} in s, [w[0] for w in s])`,
          printed: `${words.length} ${words[words.length - 1]} True ${listText(words.map((w) => w[0]))}`,
          starter:
            "class Sentence:\n    def __init__(self, text):\n        self.words = text.split()\n\n    def __len__(self):\n        return 0\n\n    def __getitem__(self, i):\n        return None\n\n    def __contains__(self, word):\n        return False\n\n    def __iter__(self):\n        return iter([])",
          body: "class Sentence:\n    def __init__(self, text):\n        self.words = text.split()\n\n    def __len__(self):\n        return len(self.words)\n\n    def __getitem__(self, i):\n        return self.words[i]\n\n    def __contains__(self, word):\n        return word.lower() in [w.lower() for w in self.words]\n\n    def __iter__(self):\n        return iter(self.words)",
          tests:
            's = Sentence("To be or not")\n    expect_equal(len(s), 4)\n    expect_equal(s[0], "To")\n    expect_equal("to" in s, True)\n    expect_equal("bee" in s, False)\n    expect_equal(list(s), ["To", "be", "or", "not"])\n    expect_equal(len(Sentence("")), 0)',
        },
        {
          name: "Countdown",
          ask: "counts down from a number: `Countdown(n)` holds n, n − 1 and so on down to 1. `len(c)` is n, `c[i]` is the number at place `i`, counting from 0, raising `IndexError` for a place outside 0 to n − 1, `x in c` is True for a whole number from 1 to n, and looping over it gives the numbers in order",
          use: `c = Countdown(${k + 2})\nprint(len(c), c[0], c[${k}], ${k} in c, list(c)[-2:])`,
          printed: `${k + 2} ${k + 2} ${2} True [2, 1]`,
          starter:
            "class Countdown:\n    def __init__(self, n):\n        self.n = n\n\n    def __len__(self):\n        return 0\n\n    def __getitem__(self, i):\n        return None\n\n    def __contains__(self, x):\n        return False\n\n    def __iter__(self):\n        return iter([])",
          body: "class Countdown:\n    def __init__(self, n):\n        self.n = n\n\n    def __len__(self):\n        return self.n\n\n    def __getitem__(self, i):\n        if not 0 <= i < self.n:\n            raise IndexError(i)\n        return self.n - i\n\n    def __contains__(self, x):\n        return 1 <= x <= self.n\n\n    def __iter__(self):\n        return iter(range(self.n, 0, -1))",
          tests:
            "c = Countdown(3)\n    expect_equal(len(c), 3)\n    expect_equal([c[0], c[1], c[2]], [3, 2, 1])\n    with expect_raises(IndexError):\n        c[3]\n    expect_equal(2 in c, True)\n    expect_equal(4 in c, False)\n    expect_equal(0 in c, False)\n    expect_equal(list(c), [3, 2, 1])\n    expect_equal(list(Countdown(0)), [])",
        },
      ]);
      return program(
        `Complete the class \`${spec.name}\`, which ${spec.ask}. Then run:\n\n\`\`\`python\n${spec.use}\n\`\`\``,
        {
          fileName: `${spec.name.toLowerCase()}.py`,
          starterCode: `${spec.starter}\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `${spec.body}\n\n\n${spec.use}\n`,
        [
          "Each of len, [], in and the loop calls one special method.",
          "__iter__ must return an iterator, such as iter of a list.",
        ],
      );
    },
  }),

  // Dataclasses.
  quick({
    id: "py.dataclasses.order",
    concept: "py.dataclasses",
    slot: "dc-dataclass",
    seconds: 55,
    make(rng) {
      const names = rng.shuffle(["asha", "ravi", "mira", "dev", "kiran", "zoya"]).slice(0, 4);
      const scores = names.map(() => rng.int(1, 4));
      const scoreFirst = rng.int(0, 1) === 1;
      const people = names.map((name, i) => ({ name, score: scores[i] }));
      const cmp = (a: (typeof people)[0], b: (typeof people)[0], byScore: boolean) =>
        byScore
          ? a.score - b.score || (a.name < b.name ? -1 : 1)
          : a.name < b.name
            ? -1
            : a.name > b.name
              ? 1
              : a.score - b.score;
      const sortedBy = (byScore: boolean) => [...people].sort((a, b) => cmp(a, b, byScore)).map((p) => p.name);
      const right = listText(sortedBy(scoreFirst));
      const fields = scoreFirst ? ["    score: int", "    name: str"] : ["    name: str", "    score: int"];
      const item = output(
        lines([
          "from dataclasses import dataclass",
          "",
          "@dataclass(order=True)",
          "class Entry:",
          ...fields,
          "",
          `entries = [${people.map((p) => (scoreFirst ? `Entry(${p.score}, ${strRepr(p.name)})` : `Entry(${strRepr(p.name)}, ${p.score})`)).join(", ")}]`,
          "print([e.name for e in sorted(entries)])",
        ]),
        right,
        {
          explanation: scoreFirst
            ? "order=True compares entries as tuples of their fields in the order listed: score first, and the name only when the scores tie."
            : "order=True compares entries as tuples of their fields in the order listed: name first, so the scores never matter here, as no two names are the same.",
          hints: ["Which field is listed first?", "The fields are compared as a tuple."],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          listText(sortedBy(!scoreFirst)),
          listText(names),
          listText([...sortedBy(scoreFirst)].reverse()),
        ]),
      };
    },
  }),
  quick({
    id: "py.dataclasses.equal",
    concept: "py.dataclasses",
    slot: "dc-dataclass",
    seconds: 50,
    make(rng) {
      const dc = rng.int(0, 1) === 1;
      const x = rng.int(1, 9);
      const y = rng.int(1, 9);
      const changed = rng.int(0, 1) === 1;
      const z = changed ? y + rng.int(1, 3) : y;
      // A dataclass's == compares fields; a plain class's == is is.
      const pq = dc ? z === y : false;
      const pr = true;
      const right = `${pq ? "True" : "False"} ${pr ? "True" : "False"} False`;
      const item = output(
        lines([
          ...(dc
            ? ["from dataclasses import dataclass", "", "@dataclass", "class Pair:", "    a: int", "    b: int"]
            : ["class Pair:", "    def __init__(self, a, b):", "        self.a = a", "        self.b = b"]),
          "",
          `p = Pair(${x}, ${y})`,
          `q = Pair(${x}, ${z})`,
          "r = p",
          "print(p == q, p == r, p is q)",
        ]),
        right,
        {
          explanation: dc
            ? `The __eq__ that dataclass writes compares the fields in order, so p == q is ${pq ? "True: both are" : "False: they differ in b,"} (${x}, ${y})${pq ? "" : ` and (${x}, ${z})`}. r is p itself, and p and q are two objects, so p is q is False.`
            : "A plain class has no __eq__, so == is the same as is: p == q is False even with the same fields. r is a second name for p, so p == r is True.",
          hints: ["Does the class have an __eq__ that compares fields?", "Which names are for the same object?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          `${pq ? "False" : "True"} True False`,
          "True True True",
          `${pq ? "True" : "False"} False False`,
        ]),
      };
    },
  }),
  slow({
    id: "py.dataclasses.write",
    concept: "py.dataclasses",
    slot: "sm-write",
    make(rng) {
      const a = rng.int(2, 9);
      const b = rng.int(10, 20);
      const spec = rng.pick([
        {
          name: "Interval",
          ask: "a frozen dataclass with fields `lo` and `hi`, both numbers, ordered by `lo` and then `hi`, whose `__post_init__` raises `ValueError` when `lo` is more than `hi`, with a property `length`, `hi - lo`, and a method `overlaps(other)` that is True when the two share at least one number",
          use: `spans = sorted({Interval(${a}, ${b}), Interval(1, ${a}), Interval(${a}, ${b})})\nprint(len(spans), spans[0].length, spans[0].overlaps(spans[1]))`,
          printed: `2 ${a - 1} True`,
          starter: "from dataclasses import dataclass\n\n\nclass Interval:\n    pass",
          body: 'from dataclasses import dataclass\n\n\n@dataclass(frozen=True, order=True)\nclass Interval:\n    lo: float\n    hi: float\n\n    def __post_init__(self):\n        if self.lo > self.hi:\n            raise ValueError("lo is more than hi")\n\n    @property\n    def length(self):\n        return self.hi - self.lo\n\n    def overlaps(self, other):\n        return self.lo <= other.hi and other.lo <= self.hi',
          tests:
            "expect_equal(Interval(1, 2), Interval(1, 2))\n    expect_equal(len({Interval(1, 2), Interval(1, 2)}), 1)\n    expect_equal(sorted([Interval(2, 3), Interval(1, 5), Interval(1, 4)])[0], Interval(1, 4))\n    with expect_raises(ValueError):\n        Interval(3, 1)\n    expect_equal(Interval(0, 2).overlaps(Interval(3, 4)), False)\n    expect_equal(Interval(0, 3).overlaps(Interval(3, 4)), True)\n    import dataclasses\n    with expect_raises(dataclasses.FrozenInstanceError):\n        Interval(1, 2).lo = 0",
        },
        {
          name: "Playlist",
          ask: "a dataclass with a field `name` and a field `songs`, a list that starts empty for each playlist unless one is given, with a method `add(song)` that appends a song and a property `size`, how many songs it holds",
          use: `a = Playlist("road")\nb = Playlist("rain")\nfor i in range(${a}):\n    a.add(f"song {i}")\nprint(a.size, b.size, b == Playlist("rain", []))`,
          printed: `${a} 0 True`,
          starter: "from dataclasses import dataclass, field\n\n\nclass Playlist:\n    pass",
          body: "from dataclasses import dataclass, field\n\n\n@dataclass\nclass Playlist:\n    name: str\n    songs: list = field(default_factory=list)\n\n    def add(self, song):\n        self.songs.append(song)\n\n    @property\n    def size(self):\n        return len(self.songs)",
          tests:
            'x = Playlist("x")\n    y = Playlist("y")\n    x.add("a")\n    expect_equal(x.songs, ["a"])\n    expect_equal(y.songs, [])\n    expect_equal(x.size, 1)\n    expect_equal(Playlist("z", ["b"]).size, 1)\n    expect_equal(repr(Playlist("q")), "Playlist(name=\'q\', songs=[])")',
        },
      ]);
      return program(
        `Write \`${spec.name}\`: ${spec.ask}. Use \`@dataclass\`. Then run:\n\n\`\`\`python\n${spec.use}\n\`\`\``,
        {
          fileName: `${spec.name.toLowerCase()}.py`,
          starterCode: `${spec.starter}\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `${spec.body}\n\n\n${spec.use}\n`,
        [
          "List the fields with their types in the class body.",
          "dataclass's arguments, such as frozen and order, go in brackets after it.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
