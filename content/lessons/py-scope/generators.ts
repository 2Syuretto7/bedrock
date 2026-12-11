import "server-only";
import { mistakes } from "@/content/algebra";
import { output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const templates: Generator[] = [
  // Local and global names.
  quick({
    id: "py.scope.shadow",
    concept: "py.scope",
    slot: "sc-shadow",
    seconds: 45,
    make(rng) {
      const name = rng.pick(["n", "x", "score", "level"]);
      const start = rng.int(1, 20);
      const arg = rng.int(2, 9);
      const k = rng.int(2, 5);
      const returned = arg * k;
      const item = output(
        lines([
          `${name} = ${start}`,
          "",
          `def scale(${name}):`,
          `    ${name} = ${name} * ${k}`,
          `    return ${name}`,
          "",
          `result = scale(${arg})`,
          `print(${name}, result)`,
        ]),
        `${start} ${returned}`,
        {
          explanation: `Inside the call, ${name} is the parameter, a local name that starts as ${arg} and becomes ${returned}, which is returned. The global ${name} is a different name, never assigned again, so it is still ${start}.`,
          hints: [`Which ${name} does the call work on?`, `Is the global ${name} ever assigned again?`],
        },
      );
      return {
        ...item,
        wrong: mistakes(`${start} ${returned}`, [
          `${returned} ${returned}`,
          `${arg} ${returned}`,
          `${start} ${start * k}`,
        ]),
      };
    },
  }),
  quick({
    id: "py.scope.global-read",
    concept: "py.scope",
    slot: "sc-global",
    seconds: 45,
    make(rng) {
      const name = rng.pick(["rate", "fee", "bonus", "step"]);
      const first = rng.int(2, 9);
      const second = first + rng.int(1, 6);
      const arg = rng.int(2, 9);
      const op = rng.pick(["+", "*"] as const);
      const f = (v: number) => (op === "+" ? arg + v : arg * v);
      return output(
        lines([
          `${name} = ${first}`,
          "",
          "def apply(n):",
          `    return n ${op} ${name}`,
          "",
          `print(apply(${arg}))`,
          `${name} = ${second}`,
          `print(apply(${arg}))`,
        ]),
        `${f(first)}\n${f(second)}`,
        {
          explanation: `apply reads the global ${name} at the moment it is called: ${first} for the first call, giving ${f(first)}, and ${second} for the second, giving ${f(second)}.`,
          hints: [`When does apply look up ${name}?`, `What is ${name} at each call?`],
        },
      );
    },
  }),
  short({
    id: "py.scope.trace",
    concept: "py.scope",
    slot: "sc-global",
    seconds: 90,
    make(rng) {
      const a = rng.int(1, 9);
      const b = rng.int(2, 9);
      const d = rng.int(1, 4);
      const passB = rng.next() < 0.5;
      const local = passB ? b : a;
      const inner = local + d;
      const c = local * inner;
      return output(
        lines([
          `a = ${a}`,
          `b = ${b}`,
          "",
          "def f(a):",
          `    b = a + ${d}`,
          "    return a * b",
          "",
          `c = f(${passB ? "b" : "a"})`,
          "print(a, b, c)",
        ]),
        `${a} ${b} ${c}`,
        {
          explanation: `The call gives the local a the value ${local}. Inside, the local b is ${inner}, so the call returns ${local} × ${inner} = ${c}. The global a and b are never assigned again: they are still ${a} and ${b}.`,
          hints: ["What value does the local a take?", "Which b does the assignment inside f make?"],
        },
      );
    },
  }),
  slow({
    id: "py.scope.write-local",
    concept: "py.scope",
    slot: "sc-write",
    make(rng) {
      const spec = rng.pick([
        {
          name: "after_discount",
          params: "price, percent",
          local: "saving",
          what: "the price after taking off `percent` per cent, with the amount saved, `price * percent // 100`, kept in a local name `saving`",
          body: ["saving = price * percent // 100", "return price - saving"],
          f: (a: number, b: number) => a - Math.floor((a * b) / 100),
          args: [
            [500, 10],
            [999, 15],
          ],
        },
        {
          name: "with_gst",
          params: "price, percent",
          local: "tax",
          what: "the price with `percent` per cent added, with the tax, `price * percent // 100`, kept in a local name `tax`",
          body: ["tax = price * percent // 100", "return price + tax"],
          f: (a: number, b: number) => a + Math.floor((a * b) / 100),
          args: [
            [500, 18],
            [250, 5],
          ],
        },
        {
          name: "box_volume",
          params: "side, height",
          local: "base",
          what: "the volume of a box with a square base, with the base area, `side * side`, kept in a local name `base`",
          body: ["base = side * side", "return base * height"],
          f: (a: number, b: number) => a * a * b,
          args: [
            [3, 4],
            [10, 2],
          ],
        },
      ]);
      const a = rng.int(10, 90) * (spec.name === "box_volume" ? 1 : 10);
      const b = spec.name === "box_volume" ? rng.int(2, 9) : rng.pick([5, 10, 12, 18, 20, 25]);
      const shownA = spec.name === "box_volume" ? Math.floor(a / 10) + 1 : a;
      const value = spec.f(shownA, b);
      return program(
        `Define \`${spec.name}(${spec.params})\` that returns ${spec.what}. Then print \`${spec.name}(${shownA}, ${b})\`. The name \`${spec.local}\` must not exist outside the function.`,
        {
          fileName: "local.py",
          starterCode: `def ${spec.name}(${spec.params}):\n    pass\n`,
          tests: `def test_values():\n    expect_equal(${spec.name}(${spec.args[0].join(", ")}), ${spec.f(spec.args[0][0], spec.args[0][1])})\n    expect_equal(${spec.name}(${spec.args[1].join(", ")}), ${spec.f(spec.args[1][0], spec.args[1][1])})\n\n\ndef test_local_name_stays_inside():\n    expect_equal("${spec.local}" in globals(), False)\n\n\ndef test_program():\n    expect_equal(output(), "${value}\\n")\n`,
        },
        `def ${spec.name}(${spec.params}):\n    ${spec.body[0]}\n    ${spec.body[1]}\n\n\nprint(${spec.name}(${shownA}, ${b}))\n`,
        [
          `Assign ${spec.local} inside the function, then return the answer worked out from it.`,
          "Print the call outside the function.",
        ],
      );
    },
  }),

  // Functions that call functions.
  quick({
    id: "py.composition.combine",
    concept: "py.composition",
    slot: "co-calls",
    seconds: 45,
    make(rng) {
      const helper = rng.pick([
        { name: "square", body: "n * n", f: (n: number) => n * n },
        { name: "double", body: "n * 2", f: (n: number) => n * 2 },
        { name: "next_odd", body: "2 * n + 1", f: (n: number) => 2 * n + 1 },
      ]);
      const op = rng.pick(["+", "-"] as const);
      const a = rng.int(1, 9);
      const b = rng.int(1, 9);
      const value = op === "+" ? helper.f(a) + helper.f(b) : helper.f(a) - helper.f(b);
      return output(
        lines([
          `def ${helper.name}(n):`,
          `    return ${helper.body}`,
          "",
          "def combine(a, b):",
          `    return ${helper.name}(a) ${op} ${helper.name}(b)`,
          "",
          `print(combine(${a}, ${b}))`,
        ]),
        String(value),
        {
          explanation: `combine calls ${helper.name} twice: ${helper.name}(${a}) is ${helper.f(a)} and ${helper.name}(${b}) is ${helper.f(b)}, so it returns ${helper.f(a)} ${op} ${helper.f(b)} = ${value}.`,
          hints: [`What does each call of ${helper.name} return?`, "Then combine the two results."],
        },
      );
    },
  }),
  quick({
    id: "py.composition.order",
    concept: "py.composition",
    slot: "co-build",
    seconds: 60,
    make(rng) {
      const [outerName, innerName] = rng.pick([
        ["report", "measure"],
        ["plan", "estimate"],
        ["serve", "prepare"],
        ["send", "pack"],
      ]);
      const v = rng.int(1, 9);
      const k = rng.int(2, 5);
      const printFirst = rng.next() < 0.5;
      const out = printFirst
        ? [`${outerName} starts`, innerName, `${outerName} ends`, String(v * k)]
        : [innerName, `${outerName} ends`, String(v * k)];
      return output(
        lines([
          `def ${innerName}():`,
          `    print("${innerName}")`,
          `    return ${v}`,
          "",
          `def ${outerName}():`,
          ...(printFirst ? [`    print("${outerName} starts")`] : []),
          `    value = ${innerName}()`,
          `    print("${outerName} ends")`,
          `    return value * ${k}`,
          "",
          `print(${outerName}())`,
        ]),
        out.join("\n"),
        {
          explanation: `${outerName} runs first${printFirst ? ` and prints ${outerName} starts` : ""}. It pauses while ${innerName} prints ${innerName} and returns ${v}, then carries on, prints ${outerName} ends and returns ${v * k}, which the last line prints.`,
          hints: [
            `${outerName} waits for ${innerName} to return before going on.`,
            "The returned value is printed last.",
          ],
        },
      );
    },
  }),
  short({
    id: "py.composition.bill",
    concept: "py.composition",
    slot: "co-build",
    seconds: 90,
    make(rng) {
      const pct = rng.pick([5, 12, 18, 28]);
      const p1 = rng.int(2, 9) * 10;
      const q1 = rng.int(1, 5);
      const p2 = rng.int(11, 49);
      const q2 = rng.int(1, 4);
      const tax = (amount: number) => Math.floor((amount * pct) / 100);
      const total = (p: number, q: number) => p * q + tax(p * q);
      return output(
        lines([
          "def tax(amount):",
          `    return amount * ${pct} // 100`,
          "",
          "def total(price, qty):",
          "    subtotal = price * qty",
          "    return subtotal + tax(subtotal)",
          "",
          `print(total(${p1}, ${q1}), total(${p2}, ${q2}))`,
        ]),
        `${total(p1, q1)} ${total(p2, q2)}`,
        {
          explanation: `total(${p1}, ${q1}): the subtotal is ${p1 * q1} and tax(${p1 * q1}) is ${tax(p1 * q1)}, so ${total(p1, q1)}. total(${p2}, ${q2}): the subtotal is ${p2 * q2} and tax(${p2 * q2}) is ${tax(p2 * q2)}, so ${total(p2, q2)}.`,
          hints: ["Work out each subtotal first.", "tax uses floor division, which drops any fraction."],
        },
      );
    },
  }),
  slow({
    id: "py.composition.write-fence",
    concept: "py.composition",
    slot: "sc-write",
    make(rng) {
      const rate = rng.pick([120, 150, 200, 250]);
      const gate = rng.pick([500, 800, 1000]);
      const w = rng.int(5, 30);
      const h = rng.int(5, 30);
      const cost = (a: number, b: number) => 2 * (a + b) * rate + gate;
      return program(
        `A fence costs Rs ${rate} a metre, plus Rs ${gate} for the gate. Define \`perimeter(width, length)\` returning the distance round a rectangular plot, then \`fence_cost(width, length)\` returning the cost of fencing it, using \`perimeter\`. Then print \`fence_cost(${w}, ${h})\`.`,
        {
          fileName: "fence.py",
          starterCode: "def perimeter(width, length):\n    pass\n",
          tests: `def test_perimeter():\n    expect_equal((perimeter(3, 4), perimeter(10, 10)), (14, 40))\n\n\ndef test_cost():\n    expect_equal((fence_cost(3, 4), fence_cost(10, 10)), (${cost(3, 4)}, ${cost(10, 10)}))\n\n\ndef test_program():\n    expect_equal(output(), "${cost(w, h)}\\n")\n`,
        },
        `def perimeter(width, length):\n    return 2 * (width + length)\n\n\ndef fence_cost(width, length):\n    return perimeter(width, length) * ${rate} + ${gate}\n\n\nprint(fence_cost(${w}, ${h}))\n`,
        [
          "perimeter is twice the sum of the width and the length.",
          `fence_cost multiplies the perimeter by ${rate} and adds the gate.`,
        ],
      );
    },
  }),
  // Default values.
  quick({
    id: "py.default-args.calls",
    concept: "py.default-args",
    slot: "ar-default",
    seconds: 45,
    make(rng) {
      const spec = rng.pick([
        { name: "add", param: "extra", op: "+", f: (a: number, b: number) => a + b },
        { name: "times", param: "factor", op: "*", f: (a: number, b: number) => a * b },
        { name: "less", param: "amount", op: "-", f: (a: number, b: number) => a - b },
      ]);
      const d = rng.int(2, 9);
      const x = rng.int(2, 20);
      const y = rng.int(2, 9);
      const out = `${spec.f(x, d)} ${spec.f(x, y)}`;
      return output(
        lines([
          `def ${spec.name}(n, ${spec.param}=${d}):`,
          `    return n ${spec.op} ${spec.param}`,
          "",
          `print(${spec.name}(${x}), ${spec.name}(${x}, ${y}))`,
        ]),
        out,
        {
          explanation: `The first call leaves ${spec.param} out, so it takes its default, ${d}, and returns ${spec.f(x, d)}. The second gives ${y}, which overrides the default, and returns ${spec.f(x, y)}.`,
          hints: [`Which call leaves ${spec.param} out?`, "A given argument overrides the default."],
        },
      );
    },
  }),
  quick({
    id: "py.default-args.greeting",
    concept: "py.default-args",
    slot: "ar-default",
    seconds: 45,
    make(rng) {
      const [first, second] = rng.shuffle(["Asha", "Ravi", "Meera", "Kabir", "Zoya", "Arjun"]).slice(0, 2);
      const [usual, other] = rng.shuffle(["Hello", "Namaste", "Welcome", "Hi", "Vanakkam"]).slice(0, 2);
      const mark = rng.pick(["!", ".", "?"]);
      const order = rng.next() < 0.5;
      const calls = order
        ? [`greet("${first}")`, `greet("${second}", "${other}")`]
        : [`greet("${second}", "${other}")`, `greet("${first}")`];
      const out = order
        ? [`${usual}, ${first}${mark}`, `${other}, ${second}${mark}`]
        : [`${other}, ${second}${mark}`, `${usual}, ${first}${mark}`];
      const both = order
        ? [`${usual}, ${first}${mark}`, `${usual}, ${second}${mark}`]
        : [`${usual}, ${second}${mark}`, `${usual}, ${first}${mark}`];
      const swapped = order
        ? [`${usual}, ${first}${mark}`, `${second}, ${other}${mark}`]
        : [`${second}, ${other}${mark}`, `${usual}, ${first}${mark}`];
      const stuck = order ? out : [`${other}, ${second}${mark}`, `${other}, ${first}${mark}`];
      const item = output(
        lines([`def greet(name, greeting="${usual}"):`, `    print(f"{greeting}, {name}${mark}")`, "", ...calls]),
        out.join("\n"),
        {
          explanation: `A call that gives only the name uses the default greeting, ${usual}. A call that gives a second argument uses it instead, for that call only.`,
          hints: ["Which call gives only one argument?", "The default applies only when the argument is left out."],
        },
      );
      return {
        ...item,
        wrong: mistakes(out.join("\n"), [both.join("\n"), swapped.join("\n"), stuck.join("\n")]),
      };
    },
  }),
  short({
    id: "py.default-args.range-sum",
    concept: "py.default-args",
    slot: "ar-default",
    seconds: 90,
    make(rng) {
      const stop1 = rng.int(4, 7);
      const stop2 = rng.int(8, 12);
      const start2 = rng.int(2, 5);
      const step3 = rng.int(2, 4);
      const start3 = rng.int(1, 3);
      const stop3 = start3 + step3 * rng.int(2, 4) + 1;
      const sum = (start: number, stop: number, step: number) => {
        let t = 0;
        for (let n = start; n < stop; n += step) t += n;
        return t;
      };
      const values = [sum(0, stop1, 1), sum(start2, stop2, 1), sum(start3, stop3, step3)];
      return output(
        lines([
          "def count_up(stop, start=0, step=1):",
          "    total = 0",
          "    for n in range(start, stop, step):",
          "        total = total + n",
          "    return total",
          "",
          `print(count_up(${stop1}), count_up(${stop2}, ${start2}), count_up(${stop3}, ${start3}, ${step3}))`,
        ]),
        values.join(" "),
        {
          explanation: `Arguments fill stop, start and step from the left, and the rest take their defaults. So the calls add range(0, ${stop1}), range(${start2}, ${stop2}) and range(${start3}, ${stop3}, ${step3}): ${values.join(", ")}.`,
          hints: ["Which parameters does each call fill?", "Write out each range, then add its numbers."],
        },
      );
    },
  }),
  slow({
    id: "py.default-args.write-line",
    concept: "py.default-args",
    slot: "ar-write",
    make(rng) {
      const mark = rng.pick(["-", "=", "~", "*"]);
      const other = rng.pick(["#", "+", "."]);
      const n = rng.int(3, 15);
      const width = rng.int(4, 12);
      return program(
        `Define \`rule(width, mark="${mark}")\` that returns a string of \`width\` copies of \`mark\`. Then print \`rule(${n})\`, then \`rule(${width}, "${other}")\`, one per line.`,
        {
          fileName: "rule.py",
          starterCode: "def rule(width, mark):\n    return mark * width\n",
          tests: `def test_default():\n    expect_equal(rule(3), "${mark.repeat(3)}")\n\n\ndef test_given():\n    expect_equal(rule(2, "ab"), "abab")\n\n\ndef test_program():\n    expect_equal(output(), "${mark.repeat(n)}\\n${other.repeat(width)}\\n")\n`,
        },
        `def rule(width, mark="${mark}"):\n    return mark * width\n\n\nprint(rule(${n}))\nprint(rule(${width}, "${other}"))\n`,
        ["Give mark its default in the def line.", "Print what each call returns."],
      );
    },
  }),

  // Keyword arguments.
  quick({
    id: "py.keyword-args.order",
    concept: "py.keyword-args",
    slot: "ar-keyword",
    seconds: 45,
    make(rng) {
      const a = rng.int(10, 40);
      const b = rng.int(2, a - 1);
      const op = rng.pick(["-", "//", "%"] as const);
      const f = (x: number, y: number) => (op === "-" ? x - y : op === "//" ? Math.floor(x / y) : x % y);
      const [first, second] = rng.pick([
        ["big", "small"],
        ["top", "bottom"],
        ["total", "part"],
      ]);
      const item = output(
        lines([
          `def apply(${first}, ${second}):`,
          `    return ${first} ${op} ${second}`,
          "",
          `print(apply(${second}=${b}, ${first}=${a}))`,
        ]),
        String(f(a, b)),
        {
          explanation: `Keyword arguments go to the parameters they name, whatever their order in the call: ${first} is ${a} and ${second} is ${b}, so the call returns ${a} ${op} ${b} = ${f(a, b)}.`,
          hints: ["Which parameter does each keyword name?", "The body uses the parameters in its own order."],
        },
      );
      return { ...item, wrong: mistakes(String(f(a, b)), [String(f(b, a))]) };
    },
  }),
  quick({
    id: "py.keyword-args.print",
    concept: "py.keyword-args",
    slot: "ar-keyword",
    seconds: 45,
    make(rng) {
      const words = rng.shuffle(["red", "amber", "green", "blue", "gold"]).slice(0, rng.int(2, 3));
      const sep = rng.pick(["-", ", ", "/", " | "]);
      const end = rng.pick(["!", ".", " "]);
      const last = rng.pick(["done", "go", "end"]);
      return output(
        lines([`print(${words.map((w) => `"${w}"`).join(", ")}, sep="${sep}", end="${end}")`, `print("${last}")`]),
        `${words.join(sep)}${end}${last}`,
        {
          explanation: `sep goes between the values, giving ${words.join(sep)}, and end replaces the usual new line, so the next print carries on straight after "${end}" on the same line.`,
          hints: ["What does sep put between the values?", "end replaces the new line at the end."],
        },
      );
    },
  }),
  short({
    id: "py.keyword-args.mixed",
    concept: "py.keyword-args",
    slot: "ar-mixed",
    seconds: 90,
    make(rng) {
      const l = rng.int(2, 9);
      const w = rng.int(2, 5);
      const h = rng.int(2, 5);
      const dw = rng.int(1, 3);
      const dh = rng.int(1, 3);
      const calls = rng
        .shuffle([
          { text: `volume(${l})`, v: l * dw * dh },
          { text: `volume(${l}, height=${h})`, v: l * dw * h },
          { text: `volume(width=${w}, length=${l})`, v: l * w * dh },
          { text: `volume(${l}, ${w})`, v: l * w * dh },
        ])
        .slice(0, 3);
      return output(
        lines([
          `def volume(length, width=${dw}, height=${dh}):`,
          "    return length * width * height",
          "",
          `print(${calls.map((c) => c.text).join(", ")})`,
        ]),
        calls.map((c) => c.v).join(" "),
        {
          explanation: `Positions fill from the left, keywords fill the parameters they name, and whatever is left takes its default, ${dw} for width and ${dh} for height. So the calls return ${calls.map((c) => c.v).join(", ")}.`,
          hints: ["For each call, find the value of each parameter.", "Parameters left out take their defaults."],
        },
      );
    },
  }),
  slow({
    id: "py.keyword-args.write-calls",
    concept: "py.keyword-args",
    slot: "ar-write",
    make(rng) {
      const name = rng.pick(["Asha", "Ravi", "Meera", "Kabir"]);
      const nights = rng.int(2, 6);
      const room = rng.pick(["deluxe", "family"]);
      const other = rng.pick(["Zoya", "Arjun", "Dev"]);
      const line = (who: string, n: number, r: string, b: boolean) =>
        `${who}: ${n} night${n === 1 ? "" : "s"}, ${r} room${b ? ", breakfast" : ""}`;
      return program(
        `\`booking\` is written for you. Without changing it, print two bookings using keyword arguments: ${name} for ${nights} nights in a ${room} room with breakfast, and ${other} for 1 night with everything else left at its default.`,
        {
          fileName: "booking.py",
          starterCode: `def booking(name, nights=1, room="standard", breakfast=False):\n    text = f"{name}: {nights} night"\n    if nights > 1:\n        text = text + "s"\n    text = text + f", {room} room"\n    if breakfast:\n        text = text + ", breakfast"\n    return text\n`,
          tests: `def test_booking_unchanged():\n    expect_equal(booking("X"), "X: 1 night, standard room")\n\n\ndef test_program():\n    expect_equal(output(), "${line(name, nights, room, true)}\\n${line(other, 1, "standard", false)}\\n")\n`,
        },
        `def booking(name, nights=1, room="standard", breakfast=False):\n    text = f"{name}: {nights} night"\n    if nights > 1:\n        text = text + "s"\n    text = text + f", {room} room"\n    if breakfast:\n        text = text + ", breakfast"\n    return text\n\n\nprint(booking("${name}", nights=${nights}, room="${room}", breakfast=True))\nprint(booking("${other}"))\n`,
        ["Name each argument you change, such as breakfast=True.", "Leave out whatever should stay at its default."],
      );
    },
  }),
];

export const generators = generated(templates);
