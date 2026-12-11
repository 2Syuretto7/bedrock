import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import { listText } from "@/lib/viz/collections";
import { strRepr } from "@/lib/viz/python";
import { reading } from "./reading";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** Shapes for duck typing: some with an area method, some without. */
const SHAPES = [
  { name: "Square", arg: (n: number) => n, area: (n: number) => n * n, body: "return self.n * self.n" },
  { name: "Strip", arg: (n: number) => n, area: (n: number) => 2 * n, body: "return 2 * self.n" },
  { name: "Label", arg: (n: number) => n, area: null, body: null },
] as const;

const templates: Generator[] = [
  // Inheritance.
  quick({
    id: "py.inheritance.which-method",
    concept: "py.inheritance",
    slot: "ih-inherit",
    seconds: 55,
    make(rng) {
      const names = ["Base", "Mid", "Leaf"];
      const defines = [true, rng.int(0, 1) === 1, rng.int(0, 1) === 1];
      if (!defines[1] && !defines[2]) defines[rng.int(1, 2)] = true;
      const words = [
        rng.pick(["plain", "base", "root"]),
        rng.pick(["middle", "mid", "centre"]),
        rng.pick(["leafy", "leaf", "tip"]),
      ];
      const order = rng.shuffle([0, 1, 2]);
      // An object of class i finds the nearest definer at or above it.
      const found = (i: number) => {
        for (let k = i; k >= 0; k--) if (defines[k]) return words[k];
        return words[0];
      };
      const right = order.map(found).join(" ");
      const item = output(
        lines([
          ...names.flatMap((name, i) => [
            i === 0 ? `class ${name}:` : `class ${name}(${names[i - 1]}):`,
            ...(defines[i] ? ["    def tag(self):", `        return ${strRepr(words[i])}`] : ["    pass"]),
            "",
          ]),
          `print(${order.map((i) => `${names[i]}().tag()`).join(", ")})`,
        ]),
        right,
        {
          explanation: `Each object looks for tag in its own class first, then up the chain Leaf, Mid, Base. ${names
            .filter((_, i) => defines[i])
            .join(
              " and ",
            )} define${defines.filter(Boolean).length === 1 ? "s" : ""} one, so ${order.map((i) => `${names[i]} finds ${found(i)}`).join(", ")}.`,
          hints: ["Which classes define tag?", "Where does a Leaf look after its own class?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          order.map((i) => words[i]).join(" "),
          order.map(() => words[0]).join(" "),
          order.map((i) => (defines[i] ? words[i] : words[0])).join(" "),
        ]),
      };
    },
  }),
  quick({
    id: "py.inheritance.super-chain",
    concept: "py.inheritance",
    slot: "ih-order",
    seconds: 60,
    make(rng) {
      const defines = { B: rng.int(0, 1) === 1, C: rng.int(0, 1) === 1, D: rng.int(0, 1) === 1 };
      if (!defines.B && !defines.C) defines[rng.pick(["B", "C"] as const)] = true;
      const call = rng.pick(["D", "B", "C"] as const);
      const method = rng.pick(["hello", "greet", "trace", "path"]);
      const bFirst = rng.int(0, 1) === 1;
      // D's order puts each class before its bases, B and C as D lists them, then A.
      const order = bFirst ? (["D", "B", "C"] as const) : (["D", "C", "B"] as const);
      const ran = call === "D" ? [...order.filter((k) => defines[k]), "A"] : [...(defines[call] ? [call] : []), "A"];
      const right = listText(ran);
      const body = (name: "B" | "C" | "D") =>
        defines[name]
          ? [`    def ${method}(self):`, `        return [${strRepr(name)}] + super().${method}()`]
          : ["    pass"];
      const item = output(
        lines([
          "class A:",
          `    def ${method}(self):`,
          '        return ["A"]',
          "",
          "class B(A):",
          ...body("B"),
          "",
          "class C(A):",
          ...body("C"),
          "",
          `class D(${bFirst ? "B, C" : "C, B"}):`,
          ...body("D"),
          "",
          `print(${call}().${method}())`,
        ]),
        right,
        {
          explanation:
            call === "D"
              ? `A D looks through ${order.join(", ")}, A in that order. Each ${method} runs and its super() goes on to the next class in that order with a ${method}, so the calls run ${ran.join(", then ")}.`
              : `A ${call} looks only through ${call} and A, its own order, so ${defines[call] ? `${call}'s super() reaches A` : `${call} has no ${method} and A's runs`}.`,
          hints: [
            `Write out the order Python looks through for a ${call}.`,
            "super() goes to the next class in that order.",
          ],
        },
      );
      const skipC = ran.filter((k) => k !== "C");
      return {
        ...item,
        wrong: mistakes(right, [
          listText(skipC),
          listText([ran[0], "A"]),
          listText([...ran].reverse()),
          listText(["D", "B", "C", "A"]),
        ]),
      };
    },
  }),
  slow({
    id: "py.inheritance.write",
    concept: "py.inheritance",
    slot: "ih-write",
    make(rng) {
      const limit = rng.int(2, 4);
      const pushes = Array.from({ length: limit + rng.int(1, 3) }, () => rng.int(1, 9));
      const kept = pushes.slice(0, limit);
      const words = rng.shuffle(["start", "load", "train", "save", "stop"]).slice(0, 3);
      const spec = rng.pick([
        {
          given:
            "class Stack:\n    def __init__(self):\n        self.items = []\n\n    def push(self, x):\n        self.items.append(x)\n        return True\n\n    def pop(self):\n        return self.items.pop()",
          name: "LimitedStack",
          ask: "`LimitedStack(limit)`, a Stack that holds at most `limit` items: it calls Stack's `__init__` with `super()`, keeps the limit, and overrides `push(x)` to return False and change nothing when full, and otherwise to do what Stack's does",
          use: `s = LimitedStack(${limit})\nresults = [s.push(x) for x in ${listText(pushes)}]\nprint(results.count(True), s.items)`,
          printed: `${limit} ${listText(kept)}`,
          body: "class LimitedStack(Stack):\n    def __init__(self, limit):\n        super().__init__()\n        self.limit = limit\n\n    def push(self, x):\n        if len(self.items) >= self.limit:\n            return False\n        return super().push(x)",
          tests:
            "s = LimitedStack(1)\n    expect_equal(isinstance(s, Stack), True)\n    expect_equal(s.push(5), True)\n    expect_equal(s.push(6), False)\n    expect_equal(s.pop(), 5)\n    expect_equal(s.push(7), True)\n    expect_equal(s.items, [7])",
        },
        {
          given:
            "class Logger:\n    def __init__(self):\n        self.lines = []\n\n    def log(self, message):\n        self.lines.append(message)",
          name: "NumberedLogger",
          ask: "`NumberedLogger()`, a Logger that numbers its messages: it calls Logger's `__init__` with `super()`, and overrides `log(message)` to pass on the message with its number, counting from 1, and a colon and a space in front, as in `1: start`, to Logger's `log` with `super()`",
          use: `log = NumberedLogger()\nfor word in ${listText(words)}:\n    log.log(word)\nprint(log.lines)`,
          printed: listText(words.map((w, i) => `${i + 1}: ${w}`)),
          body: 'class NumberedLogger(Logger):\n    def __init__(self):\n        super().__init__()\n        self.count = 0\n\n    def log(self, message):\n        self.count += 1\n        super().log(f"{self.count}: {message}")',
          tests:
            'a = NumberedLogger()\n    b = NumberedLogger()\n    a.log("x")\n    a.log("y")\n    b.log("z")\n    expect_equal(a.lines, ["1: x", "2: y"])\n    expect_equal(b.lines, ["1: z"])\n    expect_equal(isinstance(a, Logger), True)',
        },
      ]);
      return program(
        `This class is written for you:\n\n\`\`\`python\n${spec.given}\n\`\`\`\n\nWrite a subclass ${spec.ask}. Then run:\n\n\`\`\`python\n${spec.use}\n\`\`\``,
        {
          fileName: `${spec.name.toLowerCase()}.py`,
          starterCode: `${spec.given}\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `${spec.given}\n\n\n${spec.body}\n\n\n${spec.use}\n`,
        [
          "Name the parent in brackets after the subclass's name, and start its __init__ with super().__init__().",
          "In the overriding method, do the new part, and let super() do the rest.",
        ],
      );
    },
  }),

  // Protocols.
  quick({
    id: "py.protocols.duck",
    concept: "py.protocols",
    slot: "pt-protocols",
    seconds: 55,
    make(rng) {
      const picks = Array.from({ length: rng.int(3, 5) }, () => ({ s: rng.pick(SHAPES), n: rng.int(1, 6) }));
      if (!picks.some((p) => p.s.area)) picks[0] = { s: SHAPES[0], n: rng.int(1, 6) };
      const value = picks.reduce((total, p) => total + (p.s.area ? p.s.area(p.n) : 0), 0);
      const used = [...new Set(picks.map((p) => p.s.name))];
      const item = number("What number does `n` hold after this runs?", value, {
        code: lines([
          ...SHAPES.filter((s) => used.includes(s.name)).flatMap((s) => [
            `class ${s.name}:`,
            "    def __init__(self, n):",
            "        self.n = n",
            ...(s.body ? ["", "    def area(self):", `        ${s.body}`] : []),
            "",
          ]),
          `things = [${picks.map((p) => `${p.s.name}(${p.s.arg(p.n)})`).join(", ")}]`,
          'n = sum(t.area() for t in things if hasattr(t, "area"))',
        ]),
        run: { value: "n" },
        explanation: `Only things with an area method are counted, whatever their class: ${picks
          .filter((p) => p.s.area)
          .map((p) => `${p.s.name}(${p.n}) gives ${p.s.area!(p.n)}`)
          .join(", ")}. The total is ${value}.`,
        hints: ["Which classes have an area method?", "What does hasattr leave out?"],
      });
      const all = picks.reduce((total, p) => total + p.n, 0);
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(all),
          String(value + picks.filter((p) => !p.s.area).reduce((t, p) => t + p.n, 0)),
          String(picks.filter((p) => p.s.area).length),
        ]),
      };
    },
  }),
  quick({
    id: "py.protocols.checkable",
    concept: "py.protocols",
    slot: "pt-protocols",
    seconds: 55,
    make(rng) {
      const classes = ["Door", "Tap", "Book", "Valve"].slice(0, rng.int(3, 4)).map((name) => ({
        name,
        open: rng.int(0, 1) === 1,
        close: rng.int(0, 1) === 1,
      }));
      const fits = classes.filter((c) => c.open && c.close).length;
      const halves = classes.filter((c) => c.open || c.close).length;
      const item = number("What number does `n` hold after this runs?", fits, {
        code: lines([
          "from typing import Protocol, runtime_checkable",
          "",
          "@runtime_checkable",
          "class Valved(Protocol):",
          "    def open(self): ...",
          "    def close(self): ...",
          "",
          ...classes.flatMap((c) => [
            `class ${c.name}:`,
            ...(c.open ? ["    def open(self):", "        return 1"] : []),
            ...(c.close ? ["    def close(self):", "        return 0"] : []),
            ...(!c.open && !c.close ? ["    pass"] : []),
            "",
          ]),
          `n = sum(isinstance(k(), Valved) for k in [${classes.map((c) => c.name).join(", ")}])`,
        ]),
        run: { value: "n" },
        explanation: `isinstance against a runtime-checkable Protocol asks whether the object has every one of its methods, open and close, whatever its class. ${
          classes
            .filter((c) => c.open && c.close)
            .map((c) => c.name)
            .join(" and ") || "None of the classes"
        } ${fits === 1 ? "has" : "have"} both, so n = ${fits}.`,
        hints: ["Does a class need to inherit from Valved to count?", "Which classes have both methods?"],
      });
      return { ...item, wrong: mistakes(String(fits), [String(halves), "0", String(classes.length)]) };
    },
  }),
  slow({
    id: "py.protocols.write",
    concept: "py.protocols",
    slot: "ih-write",
    make(rng) {
      const texts = rng.shuffle(["hi", "tea at four", "done", "see you", "ok"]).slice(0, rng.int(2, 4));
      const spec = rng.pick([
        {
          name: "Notifier",
          sub: "ListNotifier",
          ask: "an abstract class `Notifier`, using `abc`, with an abstract method `send(text)`, marked `@abstractmethod`, and a method `send_all(texts)` that sends each text in turn and returns how many it sent; and `ListNotifier(Notifier)`, which keeps every text sent in a list `sent` of its own",
          use: `n = ListNotifier()\ncount = n.send_all(${listText(texts)})\nprint(count, n.sent[-1])`,
          printed: `${texts.length} ${texts[texts.length - 1]}`,
          body: "from abc import ABC, abstractmethod\n\n\nclass Notifier(ABC):\n    @abstractmethod\n    def send(self, text):\n        pass\n\n    def send_all(self, texts):\n        for text in texts:\n            self.send(text)\n        return len(texts)\n\n\nclass ListNotifier(Notifier):\n    def __init__(self):\n        self.sent = []\n\n    def send(self, text):\n        self.sent.append(text)",
          tests:
            'with expect_raises(TypeError):\n        Notifier()\n    a = ListNotifier()\n    b = ListNotifier()\n    expect_equal(a.send_all(["x", "y"]), 2)\n    expect_equal(a.sent, ["x", "y"])\n    expect_equal(b.sent, [])\n    expect_equal(isinstance(a, Notifier), True)',
        },
        {
          name: "Scorer",
          sub: "LengthScorer",
          ask: "an abstract class `Scorer`, using `abc`, with an abstract method `score(text)`, marked `@abstractmethod`, and a method `best(texts)` that returns the text with the highest score, the first of them on a tie; and `LengthScorer(Scorer)`, whose score is the number of characters in the text",
          use: `s = LengthScorer()\nprint(s.best(${listText(texts)}), s.score("four"))`,
          printed: `${texts.reduce((a, b) => (b.length > a.length ? b : a))} 4`,
          body: "from abc import ABC, abstractmethod\n\n\nclass Scorer(ABC):\n    @abstractmethod\n    def score(self, text):\n        pass\n\n    def best(self, texts):\n        return max(texts, key=self.score)\n\n\nclass LengthScorer(Scorer):\n    def score(self, text):\n        return len(text)",
          tests:
            'with expect_raises(TypeError):\n        Scorer()\n    s = LengthScorer()\n    expect_equal(s.best(["ab", "cd", "e"]), "ab")\n    expect_equal(s.score(""), 0)\n    expect_equal(isinstance(s, Scorer), True)',
        },
      ]);
      return program(
        `Write ${spec.ask}. Then run:\n\n\`\`\`python\n${spec.use}\n\`\`\``,
        {
          fileName: `${spec.name.toLowerCase()}.py`,
          starterCode: "from abc import ABC, abstractmethod\n",
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `${spec.body}\n\n\n${spec.use}\n`,
        [
          `${spec.name} inherits from ABC, and its abstract method has @abstractmethod above it.`,
          `${spec.sub} inherits from ${spec.name} and defines the abstract method.`,
        ],
      );
    },
  }),
];

export const generators = generated([...templates, ...reading]);
