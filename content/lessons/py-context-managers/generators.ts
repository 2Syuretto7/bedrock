import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import { listText } from "@/lib/viz/collections";
import { strRepr } from "@/lib/viz/python";
import { reading } from "./reading";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const templates: Generator[] = [
  // Context managers.
  quick({
    id: "py.context-managers.nesting",
    concept: "py.context-managers",
    slot: "cm-with",
    seconds: 60,
    make(rng) {
      const names = rng.shuffle(["a", "b", "c", "d"]).slice(0, rng.int(2, 3));
      const raises = rng.int(0, 1) === 1;
      const swallower = rng.pick([...names, "none"]);
      // Managers are left in reverse; the error goes outwards until a manager swallows it.
      const trace = (exits: string[], swallows: boolean) => {
        const lines = names.map((n) => `in ${n}`);
        lines.push("body");
        let error = raises;
        for (const n of exits) {
          lines.push(`out ${n} ${error ? "error" : "ok"}`);
          if (error && swallows && n === swallower) error = false;
        }
        lines.push(error ? "caught" : "after");
        return lines;
      };
      const out = trace([...names].reverse(), true);
      const right = out.join("\n");
      const item = output(
        lines([
          "class Tag:",
          "    def __init__(self, name):",
          "        self.name = name",
          "",
          "    def __enter__(self):",
          '        print("in", self.name)',
          "",
          "    def __exit__(self, kind, value, tb):",
          '        print("out", self.name, "error" if kind else "ok")',
          `        return self.name == ${strRepr(swallower)}`,
          "",
          "try:",
          `    with ${names.map((n) => `Tag(${strRepr(n)})`).join(", ")}:`,
          '        print("body")',
          ...(raises ? ["        raise KeyError()"] : []),
          '    print("after")',
          "except KeyError:",
          '    print("caught")',
        ]),
        right,
        {
          explanation: raises
            ? `The managers are entered in order and left in reverse. The error goes to each __exit__ from the innermost out${swallower === "none" ? "; none returns True, so it reaches the except" : `, until ${swallower}'s returns True and swallows it; any further out see no error, and the program carries on after the with`}.`
            : "The managers are entered in order and left in reverse, each told there was no error, and the program carries on after the with.",
          hints: ["In what order are the managers left?", "Which __exit__ returns True?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          trace(names, true).join("\n"),
          trace([...names].reverse(), false).join("\n"),
          out.filter((l) => !l.startsWith("out")).join("\n"),
        ]),
      };
    },
  }),
  quick({
    id: "py.context-managers.closes",
    concept: "py.context-managers",
    slot: "cm-with",
    seconds: 55,
    make(rng) {
      const xs = Array.from({ length: rng.int(3, 5) }, () => rng.int(0, 3));
      const guarded = rng.int(0, 1) === 1;
      const zeros = xs.filter((x) => x === 0).length;
      const value = guarded ? xs.length : xs.length - zeros;
      const item = number("What number does `n` hold after this runs?", value, {
        code: lines([
          "from contextlib import contextmanager",
          "",
          "closed = []",
          "",
          "@contextmanager",
          "def step(x):",
          ...(guarded
            ? ["    try:", "        yield", "    finally:", "        closed.append(x)"]
            : ["    yield", "    closed.append(x)"]),
          "",
          `for x in ${listText(xs)}:`,
          "    try:",
          "        with step(x):",
          "            12 // x",
          "    except ZeroDivisionError:",
          "        pass",
          "n = len(closed)",
        ]),
        run: { value: "n" },
        explanation: guarded
          ? `The append is in a finally, so it runs as each with ends, even the ${zeros} where 12 // 0 fails: all ${xs.length}.`
          : `A failing body raises its error at the yield, and with no finally the append after it never runs. ${zeros} of the values are 0, so only ${value} appends happen.`,
        hints: ["Where does the body's error appear inside step?", "Is the append protected by a finally?"],
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(guarded ? xs.length - zeros : xs.length),
          String(zeros),
          String(value + 1),
        ]),
      };
    },
  }),
  slow({
    id: "py.context-managers.write",
    concept: "py.context-managers",
    slot: "cm-write",
    make(rng) {
      const name = rng.pick(["load", "train", "save", "parse", "send"]);
      const kind = rng.pick(["RuntimeError", "KeyError", "ValueError"]);
      const k = rng.int(2, 9);
      const kinds = rng.pick(["KeyError, ZeroDivisionError", "ArithmeticError", "ZeroDivisionError, ValueError"]);
      const spec = rng.pick([
        {
          id: "noting",
          ask: 'a context manager `noting(log, name)`, with `contextlib.contextmanager`, that appends `"begin " + name` to the list `log` as the with starts, and `"end " + name` as it ends, even when the body raises',
          use: `log = []\ntry:\n    with noting(log, ${strRepr(name)}):\n        raise ${kind}()\nexcept ${kind}:\n    pass\nprint(log)`,
          printed: listText([`begin ${name}`, `end ${name}`]),
          starter: "from contextlib import contextmanager\n",
          body: 'from contextlib import contextmanager\n\n\n@contextmanager\ndef noting(log, name):\n    log.append("begin " + name)\n    try:\n        yield\n    finally:\n        log.append("end " + name)',
          tests:
            'log = []\n    with noting(log, "x"):\n        log.append("work")\n    expect_equal(log, ["begin x", "work", "end x"])\n    log = []\n    with expect_raises(KeyError):\n        with noting(log, "y"):\n            {}["k"]\n    expect_equal(log, ["begin y", "end y"])',
        },
        {
          id: "ignoring",
          ask: "a class `Ignoring`, a context manager made as `Ignoring(*kinds)`, which swallows an error raised in its body when it is one of the given kinds, or a subclass of one, adding the error's class name to its list `caught`, and lets any other error go on; `__enter__` returns the manager itself",
          use: `with Ignoring(${kinds}) as quiet:\n    for x in range(${k}, -1, -1):\n        ${k * 6} // x\nprint(quiet.caught)`,
          printed: listText(["ZeroDivisionError"]),
          starter:
            "class Ignoring:\n    def __init__(self, *kinds):\n        pass\n\n    def __enter__(self):\n        pass\n\n    def __exit__(self, kind, value, tb):\n        pass\n",
          body: "class Ignoring:\n    def __init__(self, *kinds):\n        self.kinds = kinds\n        self.caught = []\n\n    def __enter__(self):\n        return self\n\n    def __exit__(self, kind, value, tb):\n        if kind is not None and issubclass(kind, self.kinds):\n            self.caught.append(kind.__name__)\n            return True\n        return False",
          tests:
            'with Ignoring(LookupError) as q:\n        [][1]\n    expect_equal(q.caught, ["IndexError"])\n    with expect_raises(ValueError):\n        with Ignoring(KeyError):\n            int("x")\n    with Ignoring(KeyError) as calm:\n        pass\n    expect_equal(calm.caught, [])',
        },
      ]);
      return program(
        `Write ${spec.ask}. Then run:\n\n\`\`\`python\n${spec.use}\n\`\`\``,
        {
          fileName: `${spec.id}.py`,
          starterCode: spec.starter,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `${spec.body}\n\n\n${spec.use}\n`,
        [
          spec.id === "noting"
            ? "Put the yield inside try, and the second append inside finally."
            : "__exit__ is given the error's class as kind, or None when the body ran cleanly.",
          spec.id === "noting"
            ? "Decorate the generator function with @contextmanager."
            : "Returning True from __exit__ swallows the error.",
        ],
      );
    },
  }),

  // Exceptions of your own.
  quick({
    id: "py.custom-exceptions.handler",
    concept: "py.custom-exceptions",
    slot: "ce-errors",
    seconds: 55,
    make(rng) {
      const family = rng.pick([
        ["StoreError", "StockError", "OutOfStock"],
        ["NetError", "ReplyError", "SlowReply"],
        ["DataError", "RowError", "BadDate"],
      ]);
      const raised = rng.int(0, 2);
      const clauses = rng.shuffle([0, 1, 2]).slice(0, 2);
      // The first clause whose class is the raised one or an ancestor of it runs.
      const hit = clauses.find((c) => c <= raised);
      const right = hit === undefined ? "other" : family[hit];
      const item = output(
        lines([
          `class ${family[0]}(Exception):`,
          "    pass",
          "",
          `class ${family[1]}(${family[0]}):`,
          "    pass",
          "",
          `class ${family[2]}(${family[1]}):`,
          "    pass",
          "",
          "try:",
          `    raise ${family[raised]}()`,
          ...clauses.flatMap((c) => [`except ${family[c]}:`, `    print(${strRepr(family[c])})`]),
          "except Exception:",
          '    print("other")',
        ]),
        right,
        {
          explanation: `Python tries the clauses in order and runs the first whose class is ${family[raised]} or one of its ancestors. ${hit === undefined ? `Neither ${family[clauses[0]]} nor ${family[clauses[1]]} is, so except Exception catches it.` : `${family[hit]} is the first such clause.`}`,
          hints: [`Which classes is ${family[raised]} built on?`, "Which matching clause comes first?"],
        },
      );
      return { ...item, wrong: mistakes(right, [family[raised], "other", ...family]) };
    },
  }),
  short({
    id: "py.custom-exceptions.tally",
    concept: "py.custom-exceptions",
    slot: "ce-errors",
    seconds: 80,
    make(rng) {
      const lo = rng.int(2, 5);
      const hi = rng.int(lo + 3, lo + 8);
      const xs = Array.from({ length: rng.int(4, 6) }, () => rng.int(0, hi + 4));
      const big = xs.filter((x) => x > hi).length;
      const small = xs.filter((x) => x < lo).length;
      const value = big * 10 + small;
      return number("What number does `n` hold after this runs?", value, {
        code: lines([
          "class RangeError(ValueError):",
          "    pass",
          "",
          "class TooSmall(RangeError):",
          "    pass",
          "",
          "class TooBig(RangeError):",
          "    pass",
          "",
          "def check(x):",
          `    if x < ${lo}:`,
          "        raise TooSmall(x)",
          `    if x > ${hi}:`,
          "        raise TooBig(x)",
          "",
          "big = other = 0",
          `for x in ${listText(xs)}:`,
          "    try:",
          "        check(x)",
          "    except TooBig:",
          "        big += 1",
          "    except RangeError:",
          "        other += 1",
          "n = big * 10 + other",
        ]),
        run: { value: "n" },
        explanation: `${big} value${big === 1 ? " is" : "s are"} above ${hi}, caught as TooBig. ${small} ${small === 1 ? "is" : "are"} below ${lo}: TooSmall is not TooBig, but it is a RangeError, so the second clause counts ${small === 1 ? "it" : "them"}. n = ${big} × 10 + ${small} = ${value}.`,
        hints: ["Which values raise which error?", "Which clause catches a TooSmall?"],
      });
    },
  }),
  slow({
    id: "py.custom-exceptions.write",
    concept: "py.custom-exceptions",
    slot: "cm-write",
    make(rng) {
      const have = rng.int(20, 60);
      const want = have + rng.int(5, 30);
      const spec = rng.pick([
        {
          id: "funds",
          ask: "an exception class `InsufficientFunds`, built on `Exception`, made as `InsufficientFunds(needed, available)`, which keeps both as attributes and whose message, as printed, is `need N, have M` with the two numbers; and a function `withdraw(balance, amount)` that returns the new balance, or raises InsufficientFunds when the amount is more than the balance",
          use: `try:\n    withdraw(${have}, ${want})\nexcept InsufficientFunds as e:\n    print(e, e.needed - e.available)`,
          printed: `need ${want}, have ${have} ${want - have}`,
          starter: "class InsufficientFunds(Exception):\n    pass\n",
          body: 'class InsufficientFunds(Exception):\n    def __init__(self, needed, available):\n        super().__init__(f"need {needed}, have {available}")\n        self.needed = needed\n        self.available = available\n\n\ndef withdraw(balance, amount):\n    if amount > balance:\n        raise InsufficientFunds(amount, balance)\n    return balance - amount',
          tests:
            'expect_equal(withdraw(10, 4), 6)\n    expect_equal(withdraw(5, 5), 0)\n    with expect_raises(InsufficientFunds):\n        withdraw(1, 2)\n    try:\n        withdraw(3, 7)\n    except InsufficientFunds as e:\n        expect_equal((e.needed, e.available, str(e)), (7, 3, "need 7, have 3"))',
        },
        {
          id: "lines",
          ask: "an exception class `ParseError`, built on `ValueError`, made as `ParseError(line, text)`, which keeps `line` as an attribute and whose message, as printed, is `line L: T`; and a function `total(rows)` that adds up a list of strings as whole numbers, raising `ParseError(i, row)`, from the ValueError, for the first row that is not a number, counting rows from 1",
          use: `try:\n    total(["${have}", "${want}", "x${have}"])\nexcept ParseError as e:\n    print(e, e.line, type(e.__cause__).__name__)`,
          printed: `line 3: x${have} 3 ValueError`,
          starter: "class ParseError(ValueError):\n    pass\n",
          body: 'class ParseError(ValueError):\n    def __init__(self, line, text):\n        super().__init__(f"line {line}: {text}")\n        self.line = line\n\n\ndef total(rows):\n    result = 0\n    for i, row in enumerate(rows, start=1):\n        try:\n            result += int(row)\n        except ValueError as e:\n            raise ParseError(i, row) from e\n    return result',
          tests:
            'expect_equal(total(["1", "2"]), 3)\n    expect_equal(total([]), 0)\n    with expect_raises(ValueError):\n        total(["a"])\n    try:\n        total(["4", "b", "c"])\n    except ParseError as e:\n        expect_equal((e.line, str(e)), (2, "line 2: b"))\n        expect_equal(type(e.__cause__).__name__, "ValueError")',
        },
      ]);
      return program(
        `Write ${spec.ask}. Then run:\n\n\`\`\`python\n${spec.use}\n\`\`\``,
        {
          fileName: `${spec.id}.py`,
          starterCode: spec.starter,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `${spec.body}\n\n\n${spec.use}\n`,
        [
          "Pass the finished message to the parent's __init__ with super(), then keep the attributes.",
          "Raise the error with raise, giving the values it needs.",
        ],
      );
    },
  }),
];

export const generators = generated([...templates, ...reading]);
