import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import { listText } from "@/lib/viz/collections";
import { floatRepr, strRepr } from "@/lib/viz/python";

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
    id: "py.classes.bound",
    concept: "py.classes",
    slot: "cl-objects",
    seconds: 50,
    make(rng) {
      const picks = Array.from({ length: rng.int(3, 4) }, () => rng.pick(["t", "u"]));
      if (!picks.includes("u")) picks[rng.int(0, picks.length - 1)] = "u";
      if (!picks.includes("t")) picks[rng.int(0, picks.length - 1)] = "t";
      const adds = picks.map(() => rng.int(1, 9));
      const sum = (who: string) => picks.reduce((total, p, i) => total + (p === who ? adds[i] : 0), 0);
      const [t, u] = [sum("t"), sum("u")];
      const right = `${t} ${u}`;
      const all = t + u;
      const item = output(
        lines([
          "class Tally:",
          "    def __init__(self):",
          "        self.n = 0",
          "",
          "    def add(self, k):",
          "        self.n += k",
          "",
          "t = Tally()",
          "u = Tally()",
          `steps = [${picks.map((p) => `${p}.add`).join(", ")}]`,
          `for f, k in zip(steps, ${listText(adds)}):`,
          "    f(k)",
          "print(t.n, u.n)",
        ]),
        right,
        {
          explanation: `Each method in the list keeps the object it was taken from, so each call adds to that object's n: t gets ${picks
            .map((p, i) => (p === "t" ? adds[i] : null))
            .filter((x) => x !== null)
            .join(" + ")}, and u gets ${picks
            .map((p, i) => (p === "u" ? adds[i] : null))
            .filter((x) => x !== null)
            .join(" + ")}.`,
          hints: ["t.add is a method with t bound to it.", "Which object does each call change?"],
        },
      );
      return { ...item, wrong: mistakes(right, [`${u} ${t}`, `${all} ${all}`, `${all} 0`, `${adds[0]} ${adds[1]}`]) };
    },
  }),
  quick({
    id: "py.classes.class-attribute",
    concept: "py.class-attributes",
    version: "2",
    slot: "ca-shared",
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
  quick({
    id: "py.class-attributes.override",
    concept: "py.class-attributes",
    slot: "ca-shared",
    seconds: 55,
    make(rng) {
      const start = rng.int(1, 9) * 10;
      const pool = [
        () => `a.size = ${rng.int(1, 9)}`,
        () => `Box.size = ${rng.int(1, 9) * 10 + 5}`,
        () => `b.size += ${rng.int(1, 9)}`,
      ];
      const order = rng.shuffle([0, 1, 2]).slice(0, rng.int(2, 3));
      const steps = order.map((k) => pool[k]());
      // Python: an object's own attribute first, then the class's; += reads, then sets on the object.
      const run = (rule: "python" | "class" | "copied") => {
        let cls = start;
        const own: Record<string, number> = {};
        const made: Record<string, number> = { a: start, b: start, c: start };
        const read = (o: string) => (rule === "copied" ? (own[o] ?? made[o]) : (own[o] ?? cls));
        for (const line of steps) {
          const m = line.match(/^(a|b|Box)\.size (\+?=) (\d+)$/)!;
          const value = m[2] === "+=" ? (m[1] === "Box" ? cls : read(m[1])) + Number(m[3]) : Number(m[3]);
          if (m[1] === "Box" || rule === "class") cls = value;
          else own[m[1]] = value;
        }
        return ["a", "b", "c"].map(read).join(" ");
      };
      const right = run("python");
      const item = output(
        lines([
          "class Box:",
          `    size = ${start}`,
          "",
          "a = Box()",
          "b = Box()",
          "c = Box()",
          ...steps,
          "print(a.size, b.size, c.size)",
        ]),
        right,
        {
          explanation:
            "Reading an object's attribute looks in the object first and then in its class. Assigning to an object's attribute, as = and += do, gives that object one of its own and leaves the class's alone; assigning to Box.size changes what every object without its own reads.",
          hints: [
            "Which objects end with a size of their own?",
            "Does assigning to Box.size reach an object that has its own?",
          ],
        },
      );
      return { ...item, wrong: mistakes(right, [run("class"), run("copied")]) };
    },
  }),
  short({
    id: "py.class-attributes.ids",
    concept: "py.class-attributes",
    slot: "ca-shared",
    seconds: 75,
    make(rng) {
      const k = rng.int(2, 7);
      const start = rng.int(0, 4);
      const onClass = rng.int(0, 1) === 1;
      const numbers = Array.from({ length: k }, (_, i) => (onClass ? start + i + 1 : start + 1));
      const made = onClass ? start + k : start;
      const total = numbers.reduce((a, b) => a + b, 0);
      const value = total + made;
      return number("What number does `n` hold after this runs?", value, {
        code: lines([
          "class Badge:",
          `    made = ${start}`,
          "",
          "    def __init__(self):",
          `        ${onClass ? "Badge" : "self"}.made += 1`,
          `        self.number = ${onClass ? "Badge" : "self"}.made`,
          "",
          `badges = [Badge() for _ in range(${k})]`,
          "n = sum(b.number for b in badges) + Badge.made",
        ]),
        run: { value: "n" },
        explanation: onClass
          ? `Badge.made += 1 changes the class's count, so the badges are numbered ${numbers.join(", ")}, which add to ${total}, and Badge.made ends at ${made}: ${value}.`
          : `self.made += 1 reads the class's ${start} and gives each badge a made of its own, ${start + 1}, so all ${k} badges are number ${start + 1}, adding to ${total}, and the class's made stays ${start}: ${value}.`,
        hints: [
          "Does the += change the class's made, or the object's?",
          "Work out each badge's number, then Badge.made.",
        ],
      });
    },
  }),

  // Properties.
  quick({
    id: "py.properties.computed",
    concept: "py.properties",
    slot: "pr-props",
    seconds: 50,
    make(rng) {
      const w = rng.int(2, 9);
      const h = rng.int(2, 9);
      const w2 = rng.int(2, 9);
      const fresh = rng.int(0, 1) === 1;
      const now = w2 * h;
      const before = w * h;
      const right = String(fresh ? now : before);
      const item = output(
        lines([
          "class Room:",
          "    def __init__(self, width, length):",
          "        self.width = width",
          "        self.length = length",
          ...(fresh
            ? ["", "    @property", "    def floor(self):", "        return self.width * self.length"]
            : ["        self.floor = width * length"]),
          "",
          `r = Room(${w}, ${h})`,
          `r.width = ${w2}`,
          "print(r.floor)",
        ]),
        right,
        {
          explanation: fresh
            ? `floor is a property, worked out each time it is read, from the width as it is then: ${w2} × ${h} = ${now}.`
            : `floor is a plain attribute, worked out once in __init__ as ${w} × ${h} = ${before}. Changing the width later does not change it.`,
          hints: ["Is floor worked out once, or each time it is read?", "What is the width when floor is worked out?"],
        },
      );
      return { ...item, wrong: mistakes(right, [String(fresh ? before : now), String(w2 + h), String(w * w2)]) };
    },
  }),
  quick({
    id: "py.properties.clamp",
    concept: "py.properties",
    slot: "pr-props",
    seconds: 55,
    make(rng) {
      const top = rng.int(5, 12);
      const start = rng.int(1, top - 1);
      const moves = Array.from({ length: 3 }, () => (rng.int(0, 1) === 1 ? rng.int(2, 8) : -rng.int(2, 8)));
      let held = start;
      let free = start;
      for (const m of moves) {
        held = Math.max(0, Math.min(top, held + m));
        free += m;
      }
      const right = String(held);
      const item = output(
        lines([
          "class Dial:",
          "    def __init__(self, level):",
          "        self.level = level",
          "",
          "    @property",
          "    def level(self):",
          "        return self._level",
          "",
          "    @level.setter",
          "    def level(self, value):",
          `        self._level = max(0, min(${top}, value))`,
          "",
          `d = Dial(${start})`,
          ...moves.map((m) => `d.level ${m > 0 ? "+=" : "-="} ${Math.abs(m)}`),
          "print(d.level)",
        ]),
        right,
        {
          explanation: `Each += and -= reads the level and sets it through the setter, which holds it to 0 to ${top} there and then. Step by step the level goes ${[start, ...moves].reduce<number[]>((acc, m, i) => (i === 0 ? [m] : [...acc, Math.max(0, Math.min(top, acc[acc.length - 1] + m))]), []).join(", ")}.`,
          hints: [
            "The setter runs on every assignment, += included.",
            `Hold the level to 0 to ${top} after each step.`,
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [String(Math.max(0, Math.min(top, free))), String(start), String(top)]),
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

  slow({
    id: "py.properties.write",
    concept: "py.properties",
    slot: "cl-write",
    make(rng) {
      const a = rng.int(10, 90);
      const b = rng.int(10, 90);
      const spec = rng.pick([
        {
          name: "Score",
          attr: "percent",
          ask: "holds a mark out of 100 in the property `percent`: setting it to a number below 0 or above 100 raises `ValueError`, in `__init__` as well as later, and a read-only property `passed` is True when the mark is 40 or more",
          use: `s = Score(${a})\ns.percent = ${b}\nprint(s.percent, s.passed)`,
          printed: `${b} ${b >= 40 ? "True" : "False"}`,
          starter: "class Score:\n    def __init__(self, percent):\n        self.percent = percent",
          body: 'class Score:\n    def __init__(self, percent):\n        self.percent = percent\n\n    @property\n    def percent(self):\n        return self._percent\n\n    @percent.setter\n    def percent(self, value):\n        if not 0 <= value <= 100:\n            raise ValueError("out of range")\n        self._percent = value\n\n    @property\n    def passed(self):\n        return self._percent >= 40',
          tests:
            "s = Score(50)\n    expect_equal(s.passed, True)\n    s.percent = 39\n    expect_equal(s.passed, False)\n    with expect_raises(ValueError):\n        s.percent = 101\n    with expect_raises(ValueError):\n        Score(-1)\n    with expect_raises(AttributeError):\n        s.passed = True\n    expect_equal(s.percent, 39)",
        },
        {
          name: "User",
          attr: "name",
          ask: "holds a user name in the property `name`: setting it stores the text stripped of spaces at either end and in small letters, raises `ValueError` if nothing is left, in `__init__` as well as later, and a read-only property `initial` is the name's first letter",
          use: `u = User("  Asha  ")\nu.name = "RAVI ${a}"\nprint(u.name, u.initial)`,
          printed: `ravi ${a} r`,
          starter: "class User:\n    def __init__(self, name):\n        self.name = name",
          body: 'class User:\n    def __init__(self, name):\n        self.name = name\n\n    @property\n    def name(self):\n        return self._name\n\n    @name.setter\n    def name(self, value):\n        cleaned = value.strip().lower()\n        if not cleaned:\n            raise ValueError("empty name")\n        self._name = cleaned\n\n    @property\n    def initial(self):\n        return self._name[0]',
          tests:
            'u = User(" Mira ")\n    expect_equal(u.name, "mira")\n    expect_equal(u.initial, "m")\n    with expect_raises(ValueError):\n        u.name = "   "\n    with expect_raises(ValueError):\n        User("")\n    with expect_raises(AttributeError):\n        u.initial = "x"\n    expect_equal(u.name, "mira")',
        },
        {
          name: "Kelvin",
          attr: "kelvin",
          ask: "holds a temperature in the property `kelvin`: setting it below 0 raises `ValueError`, in `__init__` as well as later, and a property `celsius` reads as the kelvin less 273.15 and, when set, sets the kelvin to the value plus 273.15, with the same check",
          use: `t = Kelvin(${a + 273})\nt.celsius = ${b}\nprint(t.kelvin)`,
          printed: floatRepr(b + 273.15),
          starter: "class Kelvin:\n    def __init__(self, kelvin):\n        self.kelvin = kelvin",
          body: 'class Kelvin:\n    def __init__(self, kelvin):\n        self.kelvin = kelvin\n\n    @property\n    def kelvin(self):\n        return self._kelvin\n\n    @kelvin.setter\n    def kelvin(self, value):\n        if value < 0:\n            raise ValueError("below absolute zero")\n        self._kelvin = value\n\n    @property\n    def celsius(self):\n        return self._kelvin - 273.15\n\n    @celsius.setter\n    def celsius(self, value):\n        self.kelvin = value + 273.15',
          tests:
            "t = Kelvin(300)\n    expect_close(t.celsius, 26.85)\n    t.celsius = 0\n    expect_close(t.kelvin, 273.15)\n    with expect_raises(ValueError):\n        t.celsius = -300\n    with expect_raises(ValueError):\n        Kelvin(-1)\n    expect_close(t.kelvin, 273.15)",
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
          `Store the value under another name, such as self._${spec.attr}, or the setter would call itself.`,
          "Check the value in the setter, before storing it.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
