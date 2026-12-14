import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { FIRST_WAITS, loopProgram, loopRun, STYLES } from "@/lib/viz/event-loop";
import { type Action, MACHINES, outcomes, play } from "@/lib/viz/litmus";
import { deadlocked, ORDERS, playLocks, type Who } from "@/lib/viz/locks";
import { LIMITS, schedule, semaphoreProgram } from "@/lib/viz/semaphore";
import { INCREMENT, presets, run, schedules, TIMES } from "@/lib/viz/races";
import { ceiling, efficiency, LAWS, speedup, timings, WORKERS } from "@/lib/viz/speedup";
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
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.status !== 0) throw new Error(result.stderr || String(result.error));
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

/** The lock visual's steps played with real threading.Lock objects: an acquire that would block is one acquire(blocking=False) refuses. */
const REAL_LOCKS = String.raw`
import json, sys, threading


def play(picks, order):
    locks = {"lock_a": threading.Lock(), "lock_b": threading.Lock()}
    holder = {"lock_a": None, "lock_b": None}
    done, waiting, transfers = {1: 0, 2: 0}, {1: None, 2: None}, 0
    for who in picks:
        if done[who] == 5:
            continue
        first, second = ("lock_b", "lock_a") if who == 2 and order == "opposite order" else ("lock_a", "lock_b")
        at = done[who]
        if at in (0, 1):
            name = first if at == 0 else second
            if not locks[name].acquire(blocking=False):
                waiting[who] = name
                continue
            holder[name], waiting[who] = who, None
        elif at == 2:
            transfers += 1
        else:
            name = second if at == 3 else first
            locks[name].release()
            holder[name] = None
        done[who] = at + 1
    return {"holder": holder, "done": {"1": done[1], "2": done[2]}, "waiting": {"1": waiting[1], "2": waiting[2]}, "transfers": transfers}


def threads(order):
    """Two real threads, each holding its first lock before either tries its second: do both give up waiting?"""
    a, b = threading.Lock(), threading.Lock()
    both = threading.Barrier(2)
    got = {}

    def work(who, first, second):
        with first:
            both.wait()
            got[who] = second.acquire(timeout=0.5)
            if got[who]:
                second.release()
            # Neither lets go of its first lock until both have stopped waiting, so one giving up cannot free the other.
            both.wait()

    pairs = [(a, b), (b, a) if order == "opposite order" else (a, b)]
    if order == "same order":
        # Both would need lock_a first, so the barrier could never be passed: run them plainly instead.
        def plain(who, first, second):
            with first:
                with second:
                    got[who] = True
        target = plain
    else:
        target = work
    ts = [threading.Thread(target=target, args=(i + 1, *pairs[i])) for i in range(2)]
    for t in ts:
        t.start()
    for t in ts:
        t.join(timeout=5)
    return [got.get(1, False), got.get(2, False)]


data = json.load(sys.stdin)
print(json.dumps({
    "played": [play(p, o) for p, o in data],
    "threads": {o: threads(o) for o in ["same order", "opposite order"]},
}))
`;

describe.runIf(hasPython)("the lock order visual", () => {
  it("takes and waits for locks as real threading.Lock objects do, on every choice of up to ten steps", () => {
    const cases: [Who[], string][] = [];
    const grow = (picks: Who[]) => {
      if (picks.length > 0) for (const order of ORDERS) cases.push([picks, order]);
      if (picks.length < 10) for (const who of [1, 2] as Who[]) grow([...picks, who]);
    };
    grow([]);
    const real = python<{ played: unknown[]; threads: Record<string, boolean[]> }>(REAL_LOCKS, cases);
    cases.forEach(([picks, order], i) => {
      const s = playLocks(picks, order as (typeof ORDERS)[number]);
      expect(
        {
          holder: s.holder,
          done: { 1: s.done[1], 2: s.done[2] },
          waiting: { 1: s.waiting[1], 2: s.waiting[2] },
          transfers: s.transfers,
        },
        `${order}: ${picks.join("")}`,
      ).toEqual(JSON.parse(JSON.stringify(real.played[i])));
    });
    // Real threads that each hold their first lock deadlock in the opposite order, and finish in the same order.
    expect(real.threads["opposite order"]).toEqual([false, false]);
    expect(real.threads["same order"]).toEqual([true, true]);
  });

  it("finds a deadlock only when the second thread takes the locks in the opposite order", () => {
    const all: Who[][] = [];
    const grow = (picks: Who[]) => {
      all.push(picks);
      if (picks.length < 10) for (const who of [1, 2] as Who[]) grow([...picks, who]);
    };
    grow([]);
    expect(all.some((p) => deadlocked(playLocks(p, "same order")))).toBe(false);
    expect(deadlocked(playLocks([1, 2, 1, 2], "opposite order"))).toBe(true);
  });
});

/** Amdahl's and Gustafson's laws worked in exact fractions, for every serial share and worker count the visual offers. */
const LAWS_IN_PYTHON = String.raw`
import json, sys
from fractions import Fraction

out = []
workers = json.load(sys.stdin)
for percent in range(0, 51):
    s = Fraction(percent, 100)
    for n in workers:
        amdahl = 1 / (s + (1 - s) / n)
        gustafson = s + (1 - s) * n
        out.append({
            "percent": percent,
            "n": n,
            "amdahl": float(amdahl),
            "gustafson": float(gustafson),
            "amdahl_time": float(s + (1 - s) / n),
            "one_worker_grown": float(s + (1 - s) * n),
            "ceiling": float(1 / s) if s else None,
        })
print(json.dumps(out))
`;

describe.runIf(hasPython)("the speed-up visual", () => {
  it("gives the speed-ups, times and ceilings Python works out exactly", () => {
    const rows = python<
      {
        percent: number;
        n: number;
        amdahl: number;
        gustafson: number;
        amdahl_time: number;
        one_worker_grown: number;
        ceiling: number | null;
      }[]
    >(LAWS_IN_PYTHON, WORKERS);
    expect(rows).toHaveLength(51 * WORKERS.length);
    for (const row of rows) {
      const serial = row.percent / 100;
      const at = `${row.percent}% on ${row.n}`;
      expect(speedup(LAWS[0], serial, row.n), at).toBeCloseTo(row.amdahl, 9);
      expect(speedup(LAWS[1], serial, row.n), at).toBeCloseTo(row.gustafson, 9);
      expect(efficiency(LAWS[0], serial, row.n), at).toBeCloseTo(row.amdahl / row.n, 9);
      const [one, many] = timings(LAWS[0], serial, row.n);
      expect(one.serial + one.parallel, at).toBeCloseTo(1, 9);
      expect(many.serial + many.parallel, at).toBeCloseTo(row.amdahl_time, 9);
      const [alone, grown] = timings(LAWS[1], serial, row.n);
      expect(alone.serial + alone.parallel, at).toBeCloseTo(row.one_worker_grown, 9);
      expect(grown.serial + grown.parallel, at).toBeCloseTo(1, 9);
      if (row.ceiling === null) expect(ceiling(LAWS[0], serial)).toBeNull();
      else {
        expect(ceiling(LAWS[0], serial), at).toBeCloseTo(row.ceiling, 9);
        expect(row.amdahl, at).toBeLessThan(row.ceiling);
      }
      expect(ceiling(LAWS[1], serial)).toBeNull();
    }
  });
});

/**
 * Runs each program the event loop visual shows with real asyncio, on an
 * event loop whose clock jumps to the next timer instead of waiting, and
 * with time.sleep moving that clock on while it holds the thread, so the
 * times are exact. Records each print and the clock when it happened.
 */
const VIRTUAL_LOOP_CLASS = String.raw`
import asyncio, json, sys, time


class VirtualLoop(asyncio.BaseEventLoop):
    def __init__(self):
        super().__init__()
        self.now = 0.0
        loop = self

        class Skip:
            def select(self, timeout=None):
                if timeout is None:
                    raise RuntimeError("nothing could ever wake the loop")
                loop.now += timeout
                return []

        self._selector = Skip()

    def time(self):
        return self.now

    def _process_events(self, events):
        pass

    def _write_to_self(self):
        pass
`;

const VIRTUAL_LOOP =
  VIRTUAL_LOOP_CLASS +
  String.raw`

def blocking_sleep(seconds):
    asyncio.get_running_loop().now += seconds


def run(program):
    prints = []

    def record(*args):
        prints.append({"at": round(asyncio.get_running_loop().time(), 9), "line": " ".join(map(str, args))})

    real_run, real_sleep = asyncio.run, time.sleep
    asyncio.run = lambda main: asyncio.Runner(loop_factory=VirtualLoop).run(main)
    time.sleep = blocking_sleep
    try:
        exec(program, {"__name__": "__main__", "print": record})
    finally:
        asyncio.run, time.sleep = real_run, real_sleep
    return prints


print(json.dumps([run(p) for p in json.load(sys.stdin)]))
`;

describe.runIf(hasPython)("the event loop visual", () => {
  it("prints what real asyncio prints, when it prints it, for every choice", () => {
    const cases = STYLES.flatMap((style) => FIRST_WAITS.map((wait) => ({ style, wait })));
    const real = python<{ at: number; line: string }[][]>(
      VIRTUAL_LOOP,
      cases.map(({ style, wait }) => loopProgram(style, wait).join("\n")),
    );
    cases.forEach(({ style, wait }, i) => {
      expect(loopRun(style, wait), `${style}, a waits ${wait}`).toEqual(real[i]);
    });
  });
});

/** Runs the semaphore visual's program on the virtual loop, recording when each task got in and left. */
const SEMAPHORE_RUN =
  VIRTUAL_LOOP_CLASS +
  String.raw`

def run(program):
    slots = []
    real_run, real_sleep = asyncio.run, asyncio.sleep

    async def recorded(seconds):
        loop = asyncio.get_running_loop()
        start = loop.time()
        await real_sleep(seconds)
        slots.append((int(asyncio.current_task().get_name().split("-")[1]), start, loop.time()))

    asyncio.run = lambda main: asyncio.Runner(loop_factory=VirtualLoop).run(main)
    asyncio.sleep = recorded
    try:
        exec(program, {"__name__": "__main__"})
    finally:
        asyncio.run, asyncio.sleep = real_run, real_sleep
    slots.sort()
    return [{"task": i + 1, "from": round(a, 9), "to": round(b, 9)} for i, (_, a, b) in enumerate(slots)]


print(json.dumps([run(p) for p in json.load(sys.stdin)]))
`;

describe.runIf(hasPython)("the semaphore visual", () => {
  it("lets tasks in when real asyncio.Semaphore does, for every limit", () => {
    const real = python<{ task: number; from: number; to: number }[][]>(
      SEMAPHORE_RUN,
      LIMITS.map((limit) => semaphoreProgram(limit).join("\n")),
    );
    LIMITS.forEach((limit, i) => expect(schedule(limit), `a semaphore of ${limit}`).toEqual(real[i]));
  });
});

/**
 * The store-buffering test. With one memory, real threads made to take
 * turns run every order of the four steps. With store buffers, a second
 * model, written in Python, plays every list of up to six actions and finds
 * every result the machine allows.
 */
const LITMUS = String.raw`
import itertools, json, sys, threading

WRITES, READS = {1: "x", 2: "y"}, {1: "y", 2: "x"}


def real(schedule):
    shared, regs = {"x": 0, "y": 0}, {}
    turn, at = threading.Condition(), [0]

    def step(me, work):
        with turn:
            turn.wait_for(lambda: schedule[at[0]] == me)
            work()
            at[0] += 1
            turn.notify_all()

    def thread(me):
        step(me, lambda: shared.__setitem__(WRITES[me], 1))
        step(me, lambda: regs.__setitem__(me, shared[READS[me]]))

    threads = [threading.Thread(target=thread, args=(me,)) for me in (1, 2)]
    for t in threads:
        t.start()
    for t in threads:
        t.join()
    return [regs[1], regs[2]]


def model(actions, machine):
    memory, buffers, regs, done = {"x": 0, "y": 0}, {1: [], 2: []}, {1: None, 2: None}, {1: 0, 2: 0}
    buffered, fenced = machine != "one memory", machine == "store buffers and a fence"
    for action in actions:
        if action.startswith("flush"):
            me = int(action[-1])
            if buffered and buffers[me]:
                memory[buffers[me].pop(0)] = 1
            continue
        me = int(action)
        if done[me] == 0:
            if buffered:
                buffers[me].append(WRITES[me])
            else:
                memory[WRITES[me]] = 1
            done[me] = 1
        elif done[me] == 1 and not (fenced and buffers[me]):
            regs[me] = 1 if READS[me] in buffers[me] else memory[READS[me]]
            done[me] = 2
    return {"memory": memory, "buffer": {"1": buffers[1], "2": buffers[2]}, "r1": regs[1], "r2": regs[2], "done": {"1": done[1], "2": done[2]}}


ACTIONS = ["1", "2", "flush 1", "flush 2"]


def allowed_results(machine):
    found = set()
    for n in range(0, 9):
        for actions in itertools.product(ACTIONS, repeat=n):
            end = model(actions, machine)
            if end["done"] == {"1": 2, "2": 2} and not end["buffer"]["1"] and not end["buffer"]["2"]:
                found.add(f"{end['r1']} {end['r2']}")
    return sorted(found)


data = json.load(sys.stdin)
print(json.dumps({
    "real": [real(s) for s in data["schedules"]],
    "played": [model(a, m) for a, m in data["plays"]],
    "allowed": {m: allowed_results(m) for m in data["machines"]},
}))
`;

describe.runIf(hasPython)("the memory model visual", () => {
  it("agrees with real threads on one memory, and with a model in Python on store buffers", () => {
    const schedules = [
      [1, 1, 2, 2],
      [1, 2, 1, 2],
      [1, 2, 2, 1],
      [2, 1, 1, 2],
      [2, 1, 2, 1],
      [2, 2, 1, 1],
    ];
    const ACTIONS: Action[] = ["1", "2", "flush 1", "flush 2"];
    const plays: [Action[], string][] = [];
    const grow = (actions: Action[]) => {
      for (const machine of MACHINES.slice(1)) plays.push([actions, machine]);
      if (actions.length < 6) for (const a of ACTIONS) grow([...actions, a]);
    };
    grow([]);
    const result = python<{
      real: [number, number][];
      played: unknown[];
      allowed: Record<string, string[]>;
    }>(LITMUS, { schedules, plays, machines: MACHINES });
    schedules.forEach((schedule, i) => {
      const end = play(
        schedule.map((who) => String(who) as Action),
        "one memory",
      );
      expect([end.r1, end.r2], schedule.join("")).toEqual(result.real[i]);
    });
    plays.forEach(([actions, machine], i) => {
      expect(
        JSON.parse(JSON.stringify(play(actions, machine as (typeof MACHINES)[number]))),
        `${machine}: ${actions.join(", ")}`,
      ).toEqual(result.played[i]);
    });
    for (const machine of MACHINES) expect(outcomes(machine), machine).toEqual(result.allowed[machine]);
    expect(outcomes("one memory")).not.toContain("0 0");
    expect(outcomes("store buffers")).toContain("0 0");
    expect(outcomes("store buffers and a fence")).not.toContain("0 0");
  });
});
