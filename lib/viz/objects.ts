/**
 * Python in depth, worked out for the visuals added when the module was
 * written again: functions made in a loop, where an attribute is found,
 * the order Python looks through a class's bases, what a with statement
 * runs, and where an import finds a module. tests/unit/viz-objects.test.ts
 * runs each one in real Python and checks it. Pure, and safe to send to the
 * browser.
 */

// ---------------------------------------------------------------------------
// Functions made in a loop

/** How each function is made in the loop: a lambda that reads i, one that keeps i as a default, or a factory's. */
export const LOOP_MAKERS = ["lambda: i * 10", "lambda i=i: i * 10", "make(i)"] as const;
export type LoopMaker = (typeof LOOP_MAKERS)[number];

/** The value i is given after the loop, when the learner chooses to change it. */
export const LOOP_AFTER = 7;

/** The program the visual runs: n functions made in a loop, i perhaps changed after it, then each called. */
export function loopProgram(maker: LoopMaker, n: number, changeAfter: boolean): string[] {
  return [
    ...(maker === "make(i)" ? ["def make(k):", "    return lambda: k * 10", ""] : []),
    "fs = []",
    `for i in range(${n}):`,
    `    fs.append(${maker})`,
    ...(changeAfter ? [`i = ${LOOP_AFTER}`] : []),
    "print([f() for f in fs])",
  ];
}

/** One function the loop made: the name it reads when called, and what it returns. */
export type LoopFunction = { reads: string; value: number };

/**
 * What each function reads and returns. A plain lambda keeps the loop's
 * own i, one name shared by every function, and reads it when called; a
 * default is worked out as the function is made; a factory's call makes a
 * fresh k for each function.
 */
export function loopRun(
  maker: LoopMaker,
  n: number,
  changeAfter: boolean,
): { functions: LoopFunction[]; printed: string } {
  const last = changeAfter ? LOOP_AFTER : n - 1;
  const functions = Array.from({ length: n }, (_, i): LoopFunction => {
    if (maker === "lambda: i * 10") return { reads: "the loop's i, shared", value: last * 10 };
    if (maker === "lambda i=i: i * 10") return { reads: `its own default i, ${i}`, value: i * 10 };
    return { reads: `its own k, ${i}`, value: i * 10 };
  });
  return { functions, printed: `[${functions.map((f) => f.value).join(", ")}]` };
}

// ---------------------------------------------------------------------------
// Where an attribute is found

/** The class the visual uses, and the two objects it makes before its steps. */
export const LOOKUP_START = ["class Lamp:", "    watts = 60", "", "a = Lamp()", "b = Lamp()"];

/** The lines the visual steps through, one at a time. */
export const LOOKUP_STEPS = ["a.watts = 100", "Lamp.watts = 40", "b.watts += 5", "del a.watts"] as const;

type Holder = "a" | "b" | "Lamp";

/** One attribute read: its value, and where Python found it. */
export type Lookup = { read: string; value: number; found: string };

/** The state after the first `done` steps: each object's own attributes, the class's watts, and three reads. */
export type LookupState = { own: Record<"a" | "b", Record<string, number>>; cls: number; reads: Lookup[] };

/**
 * Runs the first `done` steps. Assigning to an object's attribute gives that
 * object one of its own, and += reads first, from the class if need be, then
 * assigns to the object; del removes the object's own. Reading an object's
 * attribute looks in the object first, then in its class.
 */
export function lookupAfter(done: number): LookupState {
  const own: LookupState["own"] = { a: {}, b: {} };
  let cls = 60;
  const read = (who: Holder) => (who === "Lamp" ? cls : (own[who].watts ?? cls));
  for (const line of LOOKUP_STEPS.slice(0, done)) {
    const del = line.match(/^del (a|b)\.watts$/);
    if (del) {
      delete own[del[1] as "a" | "b"].watts;
      continue;
    }
    const m = line.match(/^(a|b|Lamp)\.watts (\+?=) (\d+)$/);
    if (!m) throw new Error(`Not a step: ${line}`);
    const who = m[1] as Holder;
    const value = m[2] === "+=" ? read(who) + Number(m[3]) : Number(m[3]);
    if (who === "Lamp") cls = value;
    else own[who].watts = value;
  }
  const where = (who: "a" | "b") => ("watts" in own[who] ? `${who}'s own` : "the class, Lamp");
  return {
    own,
    cls,
    reads: [
      { read: "a.watts", value: read("a"), found: where("a") },
      { read: "b.watts", value: read("b"), found: where("b") },
      { read: "Lamp.watts", value: cls, found: "the class, Lamp" },
    ],
  };
}

/** An object's own attributes as Python's vars() prints them. */
export const varsText = (attributes: Record<string, number>) =>
  `{${Object.entries(attributes)
    .map(([k, v]) => `'${k}': ${v}`)
    .join(", ")}}`;

// ---------------------------------------------------------------------------
// The order Python looks through a class's bases

/** The classes below A that may define hello: B(A), C(A) and D(B, C). A always defines it. */
export const MRO_DEFINERS = ["B", "C", "D"] as const;
export type MroDefiner = (typeof MRO_DEFINERS)[number];

/** Which of B, C and D define hello, and whether each hello but A's calls super() first. */
export type MroChoice = { defines: Record<MroDefiner, boolean>; chained: boolean };

const BASES: Record<MroDefiner, string> = { B: "A", C: "A", D: "B, C" };

/** The program the visual shows: the four classes, then D's method resolution order and what D().hello() returns. */
export function mroProgram({ defines, chained }: MroChoice): string[] {
  const body = (name: MroDefiner) =>
    defines[name]
      ? [
          "    def hello(self):",
          chained ? `        return ["${name}"] + super().hello()` : `        return ["${name}"]`,
        ]
      : ["    pass"];
  return [
    "class A:",
    "    def hello(self):",
    '        return ["A"]',
    "",
    ...MRO_DEFINERS.flatMap((name) => [`class ${name}(${BASES[name]}):`, ...body(name), ""]),
    "print([k.__name__ for k in D.__mro__])",
    "print(D().hello())",
  ];
}

/**
 * D's method resolution order is D, B, C, A, object: each class before its
 * bases, and B before C as D lists them. D().hello() runs the first class's
 * hello in that order; each super().hello() goes on to the next class in
 * D's order that defines one, so B's super() reaches C, not A.
 */
export function mroRun({ defines, chained }: MroChoice): { mro: string[]; ran: string[]; printed: string } {
  const mro = ["D", "B", "C", "A", "object"];
  const definers = mro.filter((k) => k === "A" || (k !== "object" && defines[k as MroDefiner]));
  const ran = chained ? definers : definers.slice(0, 1);
  const list = (xs: string[]) => `[${xs.map((x) => `'${x}'`).join(", ")}]`;
  return { mro, ran, printed: `${list(mro)}\n${list(ran)}` };
}

// ---------------------------------------------------------------------------
// What a with statement runs

/** The choices the visual offers: two managers or one, an error in the body, and whether __exit__ swallows it. */
export type WithChoice = { nested: boolean; raises: boolean; swallows: boolean };

/** The program the visual shows. */
export function withProgram({ nested, raises, swallows }: WithChoice): string[] {
  return [
    "class Tag:",
    "    def __init__(self, name):",
    "        self.name = name",
    "",
    "    def __enter__(self):",
    '        print("enter", self.name)',
    "        return self.name.upper()",
    "",
    "    def __exit__(self, kind, value, tb):",
    '        print("exit", self.name, kind.__name__ if kind else None)',
    `        return ${swallows ? "True" : "False"}`,
    "",
    "try:",
    nested ? '    with Tag("a") as x, Tag("b") as y:' : '    with Tag("a") as x:',
    nested ? '        print("body", x, y)' : '        print("body", x)',
    ...(raises ? ['        raise ValueError("bad")'] : []),
    '    print("after with")',
    "except ValueError:",
    '    print("caught ValueError")',
  ];
}

/**
 * What it prints. Managers are entered in order and exited in reverse,
 * whatever happens in the body. An error goes to each __exit__ in turn,
 * innermost first, until one returns True, which swallows it: the managers
 * further out then see no error, and the program carries on after the with.
 */
export function withRun({ nested, raises, swallows }: WithChoice): string[] {
  const names = nested ? ["a", "b"] : ["a"];
  const out = names.map((n) => `enter ${n}`);
  out.push(nested ? "body A B" : "body A");
  let error = raises;
  for (const n of [...names].reverse()) {
    out.push(`exit ${n} ${error ? "ValueError" : "None"}`);
    if (error && swallows) error = false;
  }
  out.push(error ? "caught ValueError" : "after with");
  return out;
}

// ---------------------------------------------------------------------------
// What a type checker says, and what Python does

/** One call of the hinted function: what mypy reports on it, and what running it prints. */
export type TypedCall = {
  call: string;
  mypy: { message: string; code: string } | null;
  python: string;
  why: string;
};

/** Calls of area(w: float, h: float) -> float, each checked by mypy and run by Python. */
export const TYPED_CALLS: readonly TypedCall[] = [
  {
    call: "area(2, 3)",
    mypy: null,
    python: "6",
    why: "Both are ints, and an int is accepted where a float is asked for, so mypy is content. Python multiplies them.",
  },
  {
    call: "area(2.5, 4)",
    mypy: null,
    python: "10.0",
    why: "Both fit the hints. The hints change nothing about how Python runs the call.",
  },
  {
    call: 'area("2", 3)',
    mypy: { message: 'Argument 1 to "area" has incompatible type "str"; expected "float"', code: "arg-type" },
    python: "222",
    why: "mypy catches the string. Python does not check hints at all: it runs the body, and a string times 3 is the string three times, a wrong answer with no error.",
  },
  {
    call: "area(None, 3)",
    mypy: { message: 'Argument 1 to "area" has incompatible type "None"; expected "float"', code: "arg-type" },
    python: "TypeError: unsupported operand type(s) for *: 'NoneType' and 'int'",
    why: "mypy catches the None before the program runs. Python only fails when the multiplication is reached.",
  },
  {
    call: "area(2)",
    mypy: { message: 'Missing positional argument "h" in call to "area"', code: "call-arg" },
    python: "TypeError: area() missing 1 required positional argument: 'h'",
    why: "Both catch a missing argument, but mypy does so without running anything, in code that might run only once a month.",
  },
];

/** The file mypy checks and Python runs for a call; its call is on line 4. */
export const typedProgram = (call: string) => [
  "def area(w: float, h: float) -> float:",
  "    return w * h",
  "",
  `print(${call})`,
];

/** mypy's report on the file, as it prints it, with the file named main.py. */
export const typedReport = (c: TypedCall) =>
  c.mypy ? `main.py:4: error: ${c.mypy.message}  [${c.mypy.code}]` : "Success: no issues found in 1 source file";
