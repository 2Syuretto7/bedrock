import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { INCREMENT, presets, run, schedules, TIMES } from "@/lib/viz/races";
import { hasPython } from "./support/python";

/**
 * The visuals of Concurrency against real Python: whatever a visual says
 * CPython compiles, prints or ends with, CPython does too. Threads are made
 * to take turns by tracing them instruction by instruction, so a schedule
 * the race visual plays is run for real, by real threads on real bytecode.
 */

/** Runs a Python program with python3, giving it `input` as JSON, and parses the JSON it prints. */
function python<T>(program: string, input: unknown): T {
  const result = spawnSync("python3", ["-I", "-c", program], {
    input: JSON.stringify(input),
    encoding: "utf8",
    timeout: 120_000,
  });
  if (result.status !== 0) throw new Error(result.stderr);
  return JSON.parse(result.stdout) as T;
}

/**
 * Two real threads run `count += 1` `times` times each, made by a tracer
 * to run their instructions in the order a schedule gives: a thread waits
 * at each instruction of the four until it is its turn, and its turn ends
 * only when the instruction has run, at the next event the tracer sees.
 */
const TRACED_RACE = String.raw`
import dis, json, sys, threading

GATED = {"LOAD_GLOBAL", "LOAD_SMALL_INT", "BINARY_OP", "STORE_GLOBAL"}


def race(schedule, times):
    space = {"count": 0}
    exec("def work():\n    global count\n" + "    count += 1\n" * times, space)
    work = space["work"]
    ops = {i.offset: i.opname for i in dis.get_instructions(work)}
    state = {"at": 0, "owed": set()}
    turn = threading.Condition()

    def local(frame, event, arg):
        frame.f_trace_opcodes = True
        me = threading.current_thread().name
        if event in ("opcode", "return"):
            with turn:
                if me in state["owed"]:
                    state["owed"].discard(me)
                    state["at"] += 1
                    turn.notify_all()
                if event == "opcode" and ops.get(frame.f_lasti) in GATED:
                    turn.wait_for(lambda: state["at"] < len(schedule) and schedule[state["at"]] == me)
                    state["owed"].add(me)
        return local

    def tracer(frame, event, arg):
        return local if frame.f_code is work.__code__ else None

    def body():
        sys.settrace(tracer)
        work()
        sys.settrace(None)

    threads = [threading.Thread(target=body, name=name) for name in "AB"]
    for t in threads:
        t.start()
    for t in threads:
        t.join()
    return space["count"]


data = json.load(sys.stdin)
code = compile("def work():\n    global count\n    count += 1\n", "race.py", "exec")
work = next(c for c in code.co_consts if hasattr(c, "co_code"))
shown = [
    f"{i.opname} {i.argval}" if i.opname != "BINARY_OP" else f"{i.opname} {i.argrepr}"
    for i in dis.get_instructions(work)
    if i.opname in GATED
]
print(json.dumps({"bytecode": shown, "finals": [race(s, t) for s, t in data]}))
`;

describe.runIf(hasPython)("the race visual", () => {
  it("shows the bytecode CPython 3.14 compiles count += 1 to, and the count real threads end with", () => {
    const cases: [string, number][] = [];
    for (const times of TIMES) {
      const all = schedules(times);
      // Every schedule of one addition each; of two each, the presets and every 97th of the 12,870.
      const chosen = times === 1 ? all : [...Object.values(presets(times)), ...all.filter((_, i) => i % 97 === 0)];
      for (const s of chosen) cases.push([s.join(""), times]);
    }
    const real = python<{ bytecode: string[]; finals: number[] }>(TRACED_RACE, cases);
    expect(real.bytecode).toEqual([...INCREMENT]);
    cases.forEach(([s, times], i) => {
      expect(run([...s] as ("A" | "B")[]).count, `${s} (${times})`).toBe(real.finals[i]);
    });
  });

  it("finds a lost addition in every schedule but the two that run one thread after the other, once each", () => {
    const finals = schedules(1).map((s) => run(s).count);
    expect(finals.filter((c) => c === 2)).toHaveLength(2);
    expect(new Set(schedules(2).map((s) => run(s).count))).toEqual(new Set([2, 3, 4]));
  });
});
