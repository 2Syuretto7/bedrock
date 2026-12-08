import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import { listText } from "@/lib/viz/collections";
import { strRepr } from "@/lib/viz/python";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** Small classes that hold a number, each with a method that adds to it. */
const HOLDERS = [
  { name: "Account", method: "deposit", field: "balance" },
  { name: "Score", method: "add", field: "points" },
  { name: "Tank", method: "fill", field: "litres" },
  { name: "Meter", method: "record", field: "units" },
] as const;

/** Classes that count the objects made, with the class attribute that counts them. */
const COUNTERS = [
  { name: "Ticket", field: "issued" },
  { name: "Visitor", field: "count" },
  { name: "Order", field: "made" },
] as const;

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
  // Classes.
  quick({
    id: "py.classes.shared",
    concept: "py.classes",
    slot: "cl-objects",
    seconds: 45,
    make(rng) {
      const c = rng.pick(HOLDERS);
      const start = rng.int(0, 20);
      const x = rng.int(1, 15);
      const y = rng.int(1, 15);
      const shared = rng.int(0, 1) === 1;
      const [p, q] = shared ? [start + x + y, start + x + y] : [start + x, start + y];
      const right = `${p} ${q}`;
      const item = output(
        lines([
          `class ${c.name}:`,
          `    def __init__(self, ${c.field}):`,
          `        self.${c.field} = ${c.field}`,
          "",
          `    def ${c.method}(self, amount):`,
          `        self.${c.field} += amount`,
          "",
          `a = ${c.name}(${start})`,
          shared ? "b = a" : `b = ${c.name}(${start})`,
          `a.${c.method}(${x})`,
          `b.${c.method}(${y})`,
          `print(a.${c.field}, b.${c.field})`,
        ]),
        right,
        {
          explanation: shared
            ? `b = a makes a second name for the same object, so both calls add to one ${c.field}: ${start} + ${x} + ${y} = ${p}, whichever name reads it.`
            : `a and b are two objects, each made by calling the class, so each keeps its own ${c.field}: ${start} + ${x} and ${start} + ${y}.`,
          hints: ["How many objects does the program make?", "Which names share an object?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          shared ? `${start + x} ${start + y}` : `${start + x + y} ${start + x + y}`,
          `${start + x} ${start + x + y}`,
          `${start + y} ${start + x}`,
        ]),
      };
    },
  }),
  quick({
    id: "py.classes.class-attribute",
    concept: "py.classes",
    slot: "cl-state",
    seconds: 55,
    make(rng) {
      const c = rng.pick(COUNTERS);
      const start = rng.int(0, 5);
      const step = rng.int(1, 3);
      const made = rng.int(2, 5);
      const onClass = rng.int(0, 1) === 1;
      const total = start + made * step;
      const right = onClass ? `${total} ${total}` : `${start} ${start + step}`;
      const item = output(
        lines([
          `class ${c.name}:`,
          `    ${c.field} = ${start}`,
          "",
          "    def __init__(self):",
          `        ${onClass ? c.name : "self"}.${c.field} += ${step}`,
          "",
          `objects = [${c.name}() for _ in range(${made})]`,
          `print(${c.name}.${c.field}, objects[0].${c.field})`,
        ]),
        right,
        {
          explanation: onClass
            ? `${c.name}.${c.field} += ${step} changes the class's own ${c.field}, once for each of the ${made} objects: ${start} + ${made} × ${step} = ${total}. An object has no ${c.field} of its own, so it reads the class's.`
            : `self.${c.field} += ${step} reads the class's ${c.field}, ${start}, and gives this one object a ${c.field} of its own, ${start + step}. The class's stays ${start}.`,
          hints: [
            "Is the += on the class, or on one object?",
            "Assigning to self.name gives the object a name of its own.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          right,
          onClass
            ? [`${start} ${start + step}`, `${total} ${start + step}`, `${start + step} ${start + step}`]
            : [`${total} ${total}`, `${start} ${start}`, `${total} ${start + step}`],
        ),
      };
    },
  }),
  short({
    id: "py.classes.transfers",
    concept: "py.classes",
    slot: "cl-state",
    seconds: 90,
    make(rng) {
      const names = ["a", "b", "c"];
      const balance: Record<string, number> = { a: rng.int(10, 60), b: rng.int(10, 60), c: rng.int(0, 30) };
      const start = { ...balance };
      const moves: string[] = [];
      const said: string[] = [];
      for (let i = 0; i < 4; i++) {
        const [from, to] = rng.shuffle(names).slice(0, 2);
        const amount = rng.int(5, 40);
        moves.push(`${from}.transfer(${to}, ${amount})`);
        if (amount <= balance[from]) {
          balance[from] -= amount;
          balance[to] += amount;
          said.push(`${from} sends ${amount} to ${to}`);
        } else said.push(`${from} cannot send ${amount}, so nothing moves`);
      }
      const asked = rng.pick(names);
      return number("What number does `n` hold after this runs?", balance[asked], {
        code: lines([
          "class Account:",
          "    def __init__(self, balance):",
          "        self.balance = balance",
          "",
          "    def transfer(self, other, amount):",
          "        if amount <= self.balance:",
          "            self.balance -= amount",
          "            other.balance += amount",
          "",
          ...names.map((n) => `${n} = Account(${start[n]})`),
          ...moves,
          `n = ${asked}.balance`,
        ]),
        run: { value: "n" },
        explanation: `In turn: ${said.join("; ")}. That leaves ${asked} with ${balance[asked]}.`,
        hints: [
          "Keep each account's balance as the transfers happen.",
          "A transfer the sender cannot cover changes nothing.",
        ],
      });
    },
  }),
  slow({
    id: "py.classes.write",
    concept: "py.classes",
    slot: "cl-write",
    make(rng) {
      const values = Array.from({ length: rng.int(3, 5) }, () => rng.int(1, 50));
      const pops = rng.int(1, values.length - 1);
      const words = Array.from({ length: rng.int(4, 6) }, () => rng.pick(["tea", "chai", "coffee", "milk"]));
      const asked = rng.pick(words);
      const cash = rng.int(20, 80);
      const spends = Array.from({ length: 3 }, () => rng.int(10, 40));
      let left = cash;
      for (const s of spends) if (s <= left) left -= s;
      const spec = rng.pick([
        {
          name: "Stack",
          ask: "a stack of values: `push(x)` puts `x` on top, `pop()` takes the top value off and returns it, or returns None when the stack is empty, and `size()` returns how many values it holds",
          use: `s = Stack()\nfor x in ${listText(values)}:\n    s.push(x)\n${Array.from({ length: pops }, () => "s.pop()").join("\n")}\nprint(s.size(), s.pop())`,
          printed: `${values.length - pops} ${values[values.length - pops - 1]}`,
          starter:
            "class Stack:\n    def __init__(self):\n        pass\n\n    def push(self, x):\n        pass\n\n    def pop(self):\n        return None\n\n    def size(self):\n        return 0",
          body: "class Stack:\n    def __init__(self):\n        self.values = []\n\n    def push(self, x):\n        self.values.append(x)\n\n    def pop(self):\n        if not self.values:\n            return None\n        return self.values.pop()\n\n    def size(self):\n        return len(self.values)",
          tests:
            "s = Stack()\n    expect_equal(s.pop(), None)\n    s.push(1)\n    s.push(2)\n    expect_equal(s.size(), 2)\n    expect_equal(s.pop(), 2)\n    expect_equal(s.pop(), 1)\n    expect_equal(s.size(), 0)\n    expect_equal(Stack().size(), 0)",
        },
        {
          name: "Tally",
          ask: "a tally of words: `add(word)` counts one more of `word`, `count(word)` returns how many times it has been added, 0 for a word never added, and `total()` returns how many words have been added in all",
          use: `t = Tally()\nfor word in ${listText(words)}:\n    t.add(word)\nprint(t.count(${strRepr(asked)}), t.total())`,
          printed: `${words.filter((w) => w === asked).length} ${words.length}`,
          starter:
            "class Tally:\n    def __init__(self):\n        pass\n\n    def add(self, word):\n        pass\n\n    def count(self, word):\n        return 0\n\n    def total(self):\n        return 0",
          body: "class Tally:\n    def __init__(self):\n        self.counts = {}\n\n    def add(self, word):\n        self.counts[word] = self.counts.get(word, 0) + 1\n\n    def count(self, word):\n        return self.counts.get(word, 0)\n\n    def total(self):\n        return sum(self.counts.values())",
          tests:
            't = Tally()\n    t.add("a")\n    t.add("b")\n    t.add("a")\n    expect_equal(t.count("a"), 2)\n    expect_equal(t.count("z"), 0)\n    expect_equal(t.total(), 3)\n    expect_equal(Tally().total(), 0)',
        },
        {
          name: "Wallet",
          ask: "a wallet holding an amount of money in an attribute `cash`, which starts at the amount given, or 0: `earn(amount)` adds to it, and `spend(amount)` takes the amount out and returns True when there is enough, or changes nothing and returns False when there is not",
          use: `w = Wallet(${cash})\nfor amount in ${listText(spends)}:\n    w.spend(amount)\nw.earn(5)\nprint(w.cash)`,
          printed: String(left + 5),
          starter:
            "class Wallet:\n    def __init__(self, cash=0):\n        pass\n\n    def earn(self, amount):\n        pass\n\n    def spend(self, amount):\n        return False",
          body: "class Wallet:\n    def __init__(self, cash=0):\n        self.cash = cash\n\n    def earn(self, amount):\n        self.cash += amount\n\n    def spend(self, amount):\n        if amount > self.cash:\n            return False\n        self.cash -= amount\n        return True",
          tests:
            "w = Wallet(10)\n    expect_equal(w.spend(15), False)\n    expect_equal(w.cash, 10)\n    expect_equal(w.spend(4), True)\n    expect_equal(w.cash, 6)\n    w.earn(3)\n    expect_equal(w.cash, 9)\n    expect_equal(Wallet().cash, 0)",
        },
      ]);
      return program(
        `Complete the class \`${spec.name}\`, ${spec.ask}. Each object keeps its own state. Then run:\n\n\`\`\`python\n${spec.use}\n\`\`\``,
        {
          fileName: `${spec.name.toLowerCase()}.py`,
          starterCode: `${spec.starter}\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `${spec.body}\n\n\n${spec.use}\n`,
        [
          "Make the object's state in __init__, as attributes of self.",
          "Each method reads and changes those attributes through self.",
        ],
      );
    },
  }),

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
    slot: "cl-write",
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
];

export const generators = generated(templates);
