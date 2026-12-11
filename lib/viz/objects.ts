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
