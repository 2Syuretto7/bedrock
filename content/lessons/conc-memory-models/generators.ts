import "server-only";
import { mistakes } from "@/content/algebra";
import { counted, number, quick, retry, short, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** Wrong answers that are not the answer, none of them below zero. */
function others(answer: number, tries: number[]) {
  return mistakes(String(answer), tries.filter((t) => Number.isFinite(t) && t >= 0).map(String));
}

type Step = ["w", string, number] | ["r", string, string];

/** In Python: the one candidate result no interleaving of the two threads gives, as "r1 = p, r2 = q". */
const IMPOSSIBLE = `def _impossible(first, second, candidates):
    def runs(a, b):
        if not a:
            yield list(b)
            return
        if not b:
            yield list(a)
            return
        for rest in runs(a[1:], b):
            yield [a[0]] + rest
        for rest in runs(a, b[1:]):
            yield [b[0]] + rest

    seen = set()
    for order in runs(first, second):
        memory, registers = {}, {}
        for kind, name, x in order:
            if kind == "w":
                memory[name] = x
            else:
                registers[x] = memory.get(name, 0)
        seen.add((registers["r1"], registers["r2"]))
    missing = [c for c in candidates if tuple(c) not in seen]
    assert len(missing) == 1, missing
    return f"({missing[0][0]}, {missing[0][1]})"
`;

const py = (steps: Step[]) => `[${steps.map((s) => `("${s[0]}", "${s[1]}", ${JSON.stringify(s[2])})`).join(", ")}]`;
const said = (s: Step) => (s[0] === "w" ? `\`${s[1]} = ${s[2]}\`` : `\`${s[2]} = ${s[1]}\``);
const result = (p: number, q: number) => `(${p}, ${q})`;

const templates: Generator[] = [
  // Memory models.
  quick({
    id: "conc.memory-model.impossible",
    concept: "conc.memory-model",
    slot: "mm-reorder",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const [x, y] = rng.pick([
          ["x", "y"],
          ["a", "b"],
          ["data", "flag"],
          ["left", "right"],
        ]);
        const a = rng.int(1, 9);
        const b = rng.int(1, 9);
        const shape = rng.pick(["buffering", "passing", "loads"] as const);
        let first: Step[];
        let second: Step[];
        let impossible: [number, number];
        let r1Values: number[];
        let r2Values: number[];
        if (shape === "buffering") {
          first = [
            ["w", x, a],
            ["r", y, "r1"],
          ];
          second = [
            ["w", y, b],
            ["r", x, "r2"],
          ];
          impossible = [0, 0];
          r1Values = [0, b];
          r2Values = [0, a];
        } else if (shape === "passing") {
          first = [
            ["w", x, a],
            ["w", y, b],
          ];
          second = [
            ["r", y, "r1"],
            ["r", x, "r2"],
          ];
          impossible = [b, 0];
          r1Values = [0, b];
          r2Values = [0, a];
        } else {
          first = [
            ["r", x, "r1"],
            ["w", y, a],
          ];
          second = [
            ["r", y, "r2"],
            ["w", x, b],
          ];
          impossible = [b, a];
          r1Values = [0, b];
          r2Values = [0, a];
        }
        const candidates = r1Values.flatMap((p) => r2Values.map((q) => [p, q] as [number, number]));
        const answer = result(...impossible);
        const wrong = mistakes(
          answer,
          candidates.map(([p, q]) => result(p, q)),
        );
        if (wrong.length !== 3) return null;
        return {
          ...word(
            `Thread 1 runs ${first.map(said).join(" then ")}; thread 2 runs ${second.map(said).join(" then ")}. Every variable starts at 0. Which result, as \`(r1, r2)\`, can no interleaving of the four steps give, though a processor that reorders them might?`,
            answer,
            {
              check: `[exec(${JSON.stringify(IMPOSSIBLE)}, globals()), _impossible(${py(first)}, ${py(second)}, ${JSON.stringify(candidates)})][1]`,
              explanation:
                shape === "buffering"
                  ? `For both reads to see 0, each must come before the other thread's write, but each thread writes before it reads, so whichever write is first is seen by the other read. Only store buffers, letting a read pass its own thread's earlier write, give ${answer}.`
                  : shape === "passing"
                    ? `Seeing ${y} = ${b} means thread 1's second write has happened, and its first, ${x} = ${a}, before it, so the read of ${x} after must see ${a}. ${answer} needs the writes or the reads reordered, as ARM allows.`
                    : `For r1 to be ${b}, thread 2's write to ${x} must come before thread 1's read, so thread 2's read of ${y} came earlier still, before thread 1 wrote ${y}: r2 must be 0. ${answer} needs each read to happen after the other thread's later write.`,
              hints: ["Try to build each result from an order of the four steps.", "Each thread keeps its own order."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "conc.memory-model.padding",
    concept: "conc.memory-model",
    slot: "mm-python",
    seconds: 40,
    make(rng) {
      return retry(() => {
        const size = rng.pick([4, 8, 16]);
        const line = rng.pick([64, 128]);
        const n = rng.int(2, 12);
        const ask = rng.int(0, 2);
        const [prompt, answer, check] =
          ask === 0
            ? [
                `Counters of ${size} bytes each are packed side by side in an array, on a machine with ${line}-byte cache lines, the array starting on a line. How many counters share each line?`,
                line / size,
                `${line} // ${size}`,
              ]
            : ask === 1
              ? [
                  `To stop false sharing, each ${size}-byte counter is padded so the next starts on a fresh ${line}-byte cache line. How many bytes of padding follow each counter?`,
                  line - size,
                  `${line} - ${size}`,
                ]
              : [
                  `${n} workers each get a ${size}-byte counter, padded so that each has a ${line}-byte cache line to itself. How many bytes do the counters take in all, padding included?`,
                  n * line,
                  `${n} * ${line}`,
                ];
        const wrong = others(answer, [n * size, line, size, line / size, line - size, line + size, answer * 2]);
        if (wrong.length < 3) return null;
        return {
          ...number(prompt, answer, {
            check,
            explanation:
              ask === 0
                ? `${line} / ${size} = ${answer} counters to a line, so ${answer} workers writing their own counters all fight over one line.`
                : ask === 1
                  ? `${line} - ${size} = ${answer} bytes of padding fill the rest of the line, so no other counter shares it.`
                  : `Each counter takes a whole ${line}-byte line: ${n} x ${line} = ${answer} bytes, where packed they would take ${n * size}.`,
            hints: ["Lines are the unit caches move.", `A line is ${line} bytes.`],
          }),
          wrong,
        };
      });
    },
  }),
  short({
    id: "conc.memory-model.chain",
    concept: "conc.memory-model",
    slot: "mm-happens",
    seconds: 75,
    difficulty: 1,
    make(rng) {
      const hops = rng.int(2, 3);
      const names = ["A", "B", "C", "D"];
      const kinds = Array.from({ length: hops }, () => rng.pick(["lock", "queue", "future"] as const));
      const sound = kinds.map(() => rng.int(0, 2) > 0);
      if (rng.int(0, 1) === 1) sound[rng.int(0, hops - 1)] = false;
      const ends: [string, string][] = kinds.map((kind, i) => {
        const to = names[i + 1];
        if (kind === "lock")
          return sound[i]
            ? [`releases lock L${i + 1}`, `thread ${to} acquires lock L${i + 1}`]
            : [`releases lock L${i + 1}`, `thread ${to} acquires a different lock, M${i + 1}`];
        if (kind === "queue")
          return sound[i]
            ? [`puts a token on queue q${i + 1}`, `thread ${to} gets that token from q${i + 1}`]
            : [`sets a plain global, done${i + 1} = True`, `thread ${to} sees done${i + 1} is True`];
        return sound[i]
          ? [`sets the result of future f${i + 1}`, `thread ${to} gets f${i + 1}.result()`]
          : [`sets a plain attribute, box.ready${i + 1} = True`, `thread ${to} sees box.ready${i + 1} is True`];
      });
      const steps = [`Thread A writes \`x = 1\`, then ${ends[0][0]}.`];
      for (let i = 1; i < hops; i++) steps.push(`Then ${ends[i - 1][1]}, and ${ends[i][0]}.`);
      steps.push(`Then ${ends[hops - 1][1]}, and reads \`x\`.`);
      const ok = sound.every(Boolean);
      const broken = sound.indexOf(false);
      return word(
        `${steps.join(" ")} Each thread's steps come in the order given. Is thread ${names[hops]} guaranteed to see \`x = 1\`? Answer yes or no.`,
        ok ? "yes" : "no",
        {
          accept: ok ? ["yes, it is", "it is guaranteed"] : ["no, it is not", "not guaranteed"],
          check: `"yes" if all([${sound.map((s) => (s ? "True" : "False")).join(", ")}]) else "no"`,
          explanation: ok
            ? `Yes: every hand-over is a release and an acquire of the same thing, so the write happens before each step after it, along the chain, and the read sees it.`
            : `No: the hand-over from ${names[broken]} to ${names[broken + 1]} ${kinds[broken] === "lock" ? "uses two different locks, which order nothing between them" : "goes through a plain variable, which is a data race and orders nothing"}, so the chain of happens-before is broken there.`,
          hints: [
            "Follow each hand-over: is it a release and an acquire of one lock, queue or future?",
            "One broken link breaks the chain.",
          ],
        },
      );
    },
  }),

  // Atomic operations.
  quick({
    id: "conc.atomics.retries",
    concept: "conc.atomics",
    slot: "at-cas",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const k = rng.int(2, 12);
        const ask = rng.pick(["fail", "tried", "last"] as const);
        const answer = ask === "fail" ? (k * (k - 1)) / 2 : ask === "tried" ? (k * (k + 1)) / 2 : k;
        const wrong = others(answer, [k - 1, k, k * k, (k * (k + 1)) / 2, (k * (k - 1)) / 2, answer + 1]);
        if (wrong.length < 3) return null;
        const asked =
          ask === "fail"
            ? "How many swaps fail in all?"
            : ask === "tried"
              ? "How many swaps are tried in all?"
              : "How many swaps does the thread that finishes last try?";
        return {
          ...number(
            `${k} threads each increment a counter once with a compare-and-swap loop. All ${k} read it at the same moment, then try their swaps one after another; each that fails reads again, and they all try again in turn, and so on. ${asked}`,
            answer,
            {
              check: ask === "fail" ? `${k} * (${k} - 1) // 2` : ask === "tried" ? `${k} * (${k} + 1) // 2` : `${k}`,
              explanation: `In each round the first swap succeeds and every other fails, since the value has moved: ${k - 1}, then ${k - 2}, and so on down to 0 fail, ${(k * (k - 1)) / 2} in all, among ${(k * (k + 1)) / 2} tries, and the last thread to finish tries in every one of the ${k} rounds. Every thread finishes, but contention costs retries.`,
              hints: ["How many succeed in each round?", "Add up the rounds."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "conc.atomics.trace",
    concept: "conc.atomics",
    slot: "at-cas",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const startAt = rng.int(1, 9);
        let value = startAt;
        let wins = 0;
        const calls: [number, number][] = [];
        for (let i = 0; i < rng.int(3, 5); i++) {
          const expected = rng.int(0, 2) > 0 ? value : rng.pick([value - 1, value + 1, startAt]);
          const next = rng.int(1, 20);
          calls.push([expected, next]);
          if (expected === value) {
            value = next;
            wins += 1;
          }
        }
        const ask = rng.int(0, 1);
        const answer = ask === 0 ? wins : value;
        if (answer < 0) return null;
        const wrong = others(
          answer,
          ask === 0
            ? [calls.length, wins + 1, wins - 1, calls.length - wins]
            : [startAt, calls[calls.length - 1][1], ...calls.map(([, n]) => n)],
        );
        if (wrong.length < 3) return null;
        const code = lines([
          "class Cell:",
          "    def __init__(self, value):",
          "        self.value = value",
          "",
          "    def compare_and_swap(self, expected, new):",
          "        if self.value != expected:",
          "            return False",
          "        self.value = new",
          "        return True",
          "",
          "",
          `cell = Cell(${startAt})`,
          "won = 0",
          ...calls.map(([e, n]) => `won += cell.compare_and_swap(${e}, ${n})`),
        ]);
        return {
          ...number(
            ask === 0 ? "How many of the swaps succeed? `won` counts them." : "What is `cell.value` at the end?",
            answer,
            {
              code,
              run: { value: ask === 0 ? "won" : "cell.value" },
              explanation: `Each swap succeeds only if the cell holds what it expects at that moment, and a failed one changes nothing. Following them in turn, ${counted(wins, "swap succeeds", "swaps succeed")} and the cell ends at ${value}.`,
              hints: ["Track the value after each call.", "A failed swap leaves it alone."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "conc.atomics.aba",
    concept: "conc.atomics",
    slot: "at-orders",
    seconds: 90,
    difficulty: 1,
    make(rng) {
      return retry(() => {
        const [top, below, fresh] = rng.shuffle(["A", "B", "C", "D", "E"]).slice(0, 3);
        const bottom = "Z";
        const scenario = rng.int(0, 2);
        // What the other thread does while thread 1 is paused, and the stack it leaves, top first.
        const story =
          scenario === 0
            ? { words: `pops ${top}, pops ${below}, and pushes ${top} back`, after: [top, bottom] }
            : scenario === 1
              ? { words: `pops ${top} and pushes ${fresh}`, after: [fresh, below, bottom] }
              : { words: `pushes ${fresh}, then pops it`, after: [top, below, bottom] };
        const succeeds = story.after[0] === top;
        const answer = succeeds ? below : story.after[0];
        const wrong = mistakes(answer, [top, below, fresh, bottom]);
        if (wrong.length < 3) return null;
        return word(
          `A lock-free stack holds ${top}, ${below}, ${bottom}, top first. Thread 1 starts a pop: it reads the top, ${top}, and the node under it, ${below}, then pauses. Meanwhile thread 2 ${story.words}. Thread 1 then runs \`compare_and_swap(top, ${top}, ${below})\`. What is the top of the stack afterwards?`,
          answer,
          {
            check: `(lambda after: ${JSON.stringify(below)} if after[0] == ${JSON.stringify(top)} else after[0])(${JSON.stringify(story.after)})`,
            explanation: succeeds
              ? scenario === 0
                ? `The top is ${top} again, so the swap succeeds and makes ${below} the top, though thread 2 popped ${below}: the stack now starts with a node it no longer holds. That is the ABA problem; a version number beside the top would have made the swap fail.`
                : `Thread 2 left the stack as it was, so the swap succeeds and pops ${top}, leaving ${below} on top, which is right.`
              : `The top is now ${story.after[0]}, not ${top}, so the swap fails and changes nothing: ${story.after[0]} stays on top, and thread 1 retries.`,
            hints: ["What is on top when thread 1's swap runs?", "A swap compares only the value, not what happened."],
          },
        );
      });
    },
  }),
];

export const generators = generated(templates);
