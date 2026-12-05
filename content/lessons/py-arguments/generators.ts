import "server-only";
import { mistakes } from "@/content/algebra";
import { output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const templates: Generator[] = [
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
