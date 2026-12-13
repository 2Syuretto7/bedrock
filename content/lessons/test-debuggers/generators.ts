import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, retry, short, word } from "@/content/make";
import { crashFrames, pdbOutput, postMortem } from "@/content/tpd";
import { generated, type Generator } from "@/engine/learn/items";
import { listText } from "@/lib/viz/collections";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/**
 * What a pdb command is for, the command, three that do something else, and
 * how real pdb shows it did it: commands typed at the first line of CHECKED,
 * and text that its answer to the last of them holds.
 */
const PDB_GOALS: {
  goal: (n: number) => string;
  answer: (n: number) => string;
  wrong: (n: number) => string[];
  range: [number, number];
  shows: (n: number) => { commands: string[]; text: string };
}[] = [
  {
    goal: (n) => `stop whenever line ${n} of the current file is about to run`,
    answer: (n) => `b ${n}`,
    wrong: (n) => [`c ${n}`, `s ${n}`, `l ${n}`],
    range: [5, 140],
    shows: (n) => ({ commands: [`b ${n}`], text: `Breakpoint 1 at prog.py:${n}` }),
  },
  {
    goal: (n) => `stop whenever line ${n} of model.py is about to run`,
    answer: (n) => `b model.py:${n}`,
    wrong: (n) => [`b ${n}`, `l model.py:${n}`, `s model.py:${n}`],
    range: [5, 140],
    shows: (n) => ({ commands: [`b model.py:${n}`], text: `Breakpoint 1 at model.py:${n}` }),
  },
  {
    goal: (n) => `run on until line ${n}, further down the current function, is reached`,
    answer: (n) => `until ${n}`,
    wrong: (n) => [`n ${n}`, `s ${n}`, `d ${n}`],
    range: [5, 140],
    shows: (n) => ({ commands: [`until ${n}`], text: `prog.py(${n})<module>()` }),
  },
  {
    goal: (n) => `delete breakpoint number ${n}, of the ${n} set so far`,
    answer: (n) => `cl ${n}`,
    wrong: (n) => [`b ${n}`, `d ${n}`, `c ${n}`],
    range: [2, 9],
    shows: (n) => ({
      commands: [...Array.from({ length: n }, (_, k) => `b ${10 + k}`), `cl ${n}`],
      text: `Deleted breakpoint ${n} at prog.py:${9 + n}`,
    }),
  },
  {
    goal: (n) => `print the item at index ${n} of the list batch`,
    answer: (n) => `p batch[${n}]`,
    wrong: (n) => [`l batch[${n}]`, `b batch[${n}]`, `s batch[${n}]`],
    range: [2, 140],
    shows: (n) => ({ commands: ["n", `p batch[${n}]`], text: `${1000 + n}` }),
  },
];

/** The program the commands are checked on: a list called batch, then a statement on every line to 160. */
const CHECKED = lines([
  "batch = list(range(1000, 1200))",
  ...Array.from({ length: 159 }, (_, k) => `v${k + 2} = ${k + 2}`),
]);
const MODEL = lines(Array.from({ length: 160 }, (_, k) => `w${k + 1} = ${k + 1}`));

const FUNCTION_NAMES = ["main", "train", "run_epoch", "step", "load", "parse", "collate", "score", "report", "export"];

const templates: Generator[] = [
  // pdb.
  quick({
    id: "test.pdb.command",
    concept: "test.pdb",
    slot: "db-pdb",
    seconds: 35,
    make(rng) {
      const g = rng.pick(PDB_GOALS);
      const n = rng.int(g.range[0], g.range[1]);
      const shows = g.shows(n);
      return {
        ...word(`At the \`(Pdb)\` prompt, which command would you type to ${g.goal(n)}?`, g.answer(n), {
          check: `${JSON.stringify(g.answer(n))} if ${JSON.stringify(shows.text)} in ${pdbOutput(CHECKED, shows.commands, { "model.py": MODEL })}[${shows.commands.length}] else "not done"`,
          explanation: `${g.answer(n)} does it. The others do something else: ${g.wrong(n).join(", ")}.`,
          hints: [
            "Recall what each one-letter command stands for.",
            "b sets breakpoints, p prints, and u and d move between frames.",
          ],
        }),
        wrong: g.wrong(n),
      };
    },
  }),
  quick({
    id: "test.pdb.value",
    concept: "test.pdb",
    slot: "db-pdb",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const xs = Array.from({ length: 5 }, () => rng.int(1, 12));
        const before = rng.int(0, 1) === 1;
        const line = before ? 3 : 4;
        const k = rng.int(2, 4);
        const code = lines(["total = 0", `for x in ${listText(xs)}:`, "    total += x", "    print(total)"]);
        const sum = (n: number) => xs.slice(0, n).reduce((a, b) => a + b, 0);
        const answer = before ? sum(k - 1) : sum(k);
        const commands = [`b ${line}`, ...Array.from({ length: k }, () => "c"), "p total"];
        const wrong = mistakes(String(answer), [
          String(before ? sum(k) : sum(k - 1)),
          String(sum(k + 1)),
          String(xs[k - 1]),
        ]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `Under \`python -m pdb prog.py\`, you type ${commands.map((c) => `\`${c}\``).join(", ")}. What does the last command print?`,
            answer,
            {
              code,
              run: { value: `int(${pdbOutput(code, commands)}[${k + 2}])` },
              explanation: `Each c stops at line ${line} once more, so the last stop is the ${k === 2 ? "second" : k === 3 ? "third" : "fourth"} pass, with x = ${xs[k - 1]}. Line ${line} has not run yet: total ${before ? `holds ${k === 2 ? "the first item" : `the first ${k - 1} items`}, ${answer}, since total += x is line 3` : `has had x added on line 3, so it is ${answer}`}.`,
              hints: ["Which pass of the loop is the last stop?", "pdb stops before the line runs."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "test.pdb.stops",
    concept: "test.pdb",
    slot: "db-pdb",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const end = rng.int(10, 20);
        const m = rng.int(3, 5);
        const r = rng.int(0, m - 1);
        const limit = rng.int(15, 40);
        const byTotal = rng.int(0, 1) === 1;
        const condition = byTotal ? `total > ${limit}` : `n % ${m} == ${r}`;
        // Line 3 runs before total += n, so the condition sees the total of the earlier numbers.
        let total = 0;
        let stops = 0;
        for (let n = 1; n < end; n++) {
          if (byTotal ? total > limit : n % m === r) stops += 1;
          total += n;
          if (total > 50) total -= 50;
        }
        if (stops === 0) return null;
        const code = lines([
          "total = 0",
          `for n in range(1, ${end}):`,
          "    total += n",
          "    if total > 50:",
          "        total -= 50",
          "print(total)",
        ]);
        const commands = [`b 3, ${condition}`, ...Array.from({ length: stops + 2 }, () => "c")];
        return number(
          `Under \`python -m pdb prog.py\`, you type \`b 3, ${condition}\`, then \`c\` until the program ends. How many times does pdb stop at line 3?`,
          stops,
          {
            code,
            run: { value: `sum("prog.py(3)" in piece for piece in ${pdbOutput(code, commands)})` },
            explanation: `The condition is checked each time line 3 is about to run${byTotal ? ", before n is added to the total" : ""}, and pdb stops only when it is true: ${stops} time${stops === 1 ? "" : "s"}.`,
            hints: [
              "List the values n takes.",
              byTotal
                ? "Line 3 has not run yet when the condition is checked."
                : "Which of them leave the right remainder?",
            ],
          },
        );
      });
    },
  }),

  // Post-mortem.
  quick({
    id: "test.post-mortem.up",
    concept: "test.post-mortem",
    slot: "db-post",
    seconds: 60,
    make(rng) {
      const depth = rng.int(3, 4);
      const names = rng.shuffle(FUNCTION_NAMES).slice(0, depth);
      const ups = rng.int(1, depth - 1);
      const bad = rng.pick([
        { call: "int(item)", arg: '"seven"' },
        { call: "1 / item", arg: "0" },
        { call: "item[0]", arg: "[]" },
      ]);
      // names[0] is called first, and names[depth - 1] raises.
      const code: string[] = [];
      for (let k = depth - 1; k >= 0; k--) {
        code.push(`def ${names[k]}(item):`, `    level = "${names[k]}"`);
        code.push(k === depth - 1 ? `    return ${bad.call}` : `    return ${names[k + 1]}(item)`, "", "");
      }
      const source = lines(code.slice(0, -2));
      const call = `${names[0]}(${bad.arg})`;
      const answer = names[depth - 1 - ups];
      return {
        ...word(
          `You run this file with \`python -i\`, call \`${call}\` at the \`>>>\` prompt, and it crashes. In \`pdb.pm()\`, you type ${ups === 1 ? "`u`" : `\`u\` ${ups} times`}, then \`p level\`. Which function's name does it print?`,
          answer,
          {
            code: source,
            run: {
              value: `${postMortem(`${source}${call}\n`, [...Array.from({ length: ups }, () => "u"), "p level"])}[${ups + 1}].strip().strip("'")`,
            },
            explanation: `pdb starts in ${names[depth - 1]}, where ${bad.call} raises. Each u moves to the caller: ${names
              .slice(0, depth - 1)
              .reverse()
              .slice(0, ups)
              .join(", then ")}.`,
            hints: ["Which function raises?", "Follow the calls back towards the first, one u at a time."],
          },
        ),
        wrong: [...names.filter((n) => n !== answer), ...FUNCTION_NAMES.filter((n) => !names.includes(n))].slice(0, 3),
      };
    },
  }),
  quick({
    id: "test.post-mortem.value",
    concept: "test.post-mortem",
    slot: "db-post",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const size = rng.int(4, 6);
        const values = Array.from({ length: size }, () => rng.pick([2, 3, 4, 5, 8, 10]));
        const at = rng.int(1, size - 1);
        values[at] = 0;
        const askIndex = rng.int(0, 1) === 1;
        const top = rng.pick([60, 100, 120]);
        const answer = askIndex ? at : Math.floor(top / values[at - 1]);
        const code = lines([
          "def check(values):",
          "    for i, v in enumerate(values):",
          `        ratio = ${top} // v`,
          "    return ratio",
        ]);
        const call = `check(${listText(values)})`;
        const wrong = mistakes(
          String(answer),
          askIndex
            ? [String(at + 1), String(at - 1), String(size - 1)]
            : [String(Math.floor(top / values[0])), "0", String(top), String(Math.floor(top / values[at - 1]) + 1)],
        ).filter((w) => Number(w) >= 0);
        if (wrong.length < 3) return null;
        const name = askIndex ? "i" : "ratio";
        return {
          ...number(
            `You run this file with \`python -i\`, call \`${call}\` at the \`>>>\` prompt, and it crashes. In \`pdb.pm()\`, you type \`p ${name}\`. What does it print?`,
            answer,
            {
              code,
              run: { value: `int(${postMortem(`${code}${call}\n`, [`p ${name}`])}[1])` },
              explanation: `It crashes dividing by the 0 at index ${at}, and the frame keeps every variable as it was: i is ${at}, and ratio still holds the last value it was given, ${top} // ${values[at - 1]} = ${Math.floor(top / values[at - 1])}.`,
              hints: [
                "At which index does it divide by 0?",
                "A variable keeps its last value until the line that would change it runs.",
              ],
            },
          ),
          wrong: wrong.slice(0, 4),
        };
      });
    },
  }),
  short({
    id: "test.post-mortem.steps",
    concept: "test.post-mortem",
    slot: "db-post",
    seconds: 75,
    make(rng) {
      const depth = rng.int(3, 5);
      const names = rng.shuffle(FUNCTION_NAMES).slice(0, depth);
      const vars = rng.shuffle(["rows", "batch", "config", "path", "shard", "tokens"]).slice(0, depth);
      const target = rng.int(0, depth - 2);
      const code: string[] = [];
      for (let k = depth - 1; k >= 0; k--) {
        code.push(`def ${names[k]}(item):`, `    ${vars[k]} = item`);
        code.push(
          k === depth - 1 ? `    return ${vars[k]}["missing"]` : `    return ${names[k + 1]}(${vars[k]})`,
          "",
          "",
        );
      }
      const source = lines(code.slice(0, -2));
      const call = `${names[0]}({"size": 3})`;
      const answer = depth - 1 - target;
      return number(
        `You run this file with \`python -i\`, call \`${call}\` at the \`>>>\` prompt, and it crashes. After \`pdb.pm()\`, how many times must you type \`u\` to reach the frame in which \`${vars[target]}\` is a variable?`,
        answer,
        {
          code: source,
          run: {
            value: `(lambda fs: next(len(fs) - 1 - k for k in range(len(fs) - 1, -1, -1) if ${JSON.stringify(vars[target])} in fs[k]["locals"]))(${crashFrames(`${source}${call}\n`)})`,
          },
          explanation: `The KeyError is raised in ${names[depth - 1]}, where pdb starts. ${vars[target]} belongs to ${names[target]}, which is ${answer} call${answer === 1 ? "" : "s"} further out.`,
          hints: ["In which function is the KeyError raised?", "Count the callers outwards from there."],
        },
      );
    },
  }),

  // Hangs.
  quick({
    id: "test.hangs.frame-line",
    concept: "test.hangs",
    slot: "db-hangs",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const depth = rng.int(3, 4);
        const names = rng.shuffle(FUNCTION_NAMES).slice(0, depth);
        const code = [
          "import faulthandler",
          "",
          "",
          "def snapshot():",
          '    with open("dump.txt", "w") as f:',
          "        faulthandler.dump_traceback(file=f, all_threads=False)",
        ];
        /** The line of each function's call in progress when the dump is taken. */
        const at: Record<string, number> = {};
        const defs: Record<string, number> = {};
        for (let k = depth - 1; k >= 0; k--) {
          code.push("", "", `def ${names[k]}(items):`);
          defs[names[k]] = code.length;
          for (let pad = rng.int(0, 2); pad > 0; pad--)
            code.push(rng.pick(["    items = list(items)", "    size = len(items)", "    items = sorted(items)"]));
          if (k === depth - 1) {
            code.push("    snapshot()");
            at[names[k]] = code.length;
            code.push("    return items");
          } else {
            code.push(`    return ${names[k + 1]}(items)`);
            at[names[k]] = code.length;
          }
        }
        code.push("", "", `${names[0]}([3, 1, 2])`);
        const ask = names[rng.int(0, depth - 1)];
        const answer = at[ask];
        const wrong = mistakes(String(answer), [
          String(defs[ask]),
          String(answer + 1),
          String(at[names[depth - 1]]),
          String(code.length),
        ]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `The innermost function asks faulthandler for a dump of the stack, as a watchdog would while a program waits. Which line number does the dump show for \`${ask}\`?`,
            answer,
            {
              code: lines(code),
              run: {
                value: `int(__import__("re").search(r"line (\\d+) in ${ask}$", open("dump.txt").read(), __import__("re").M).group(1))`,
              },
              explanation: `Each frame shows the line it is on: for ${ask}, ${ask === names[depth - 1] ? "the call of snapshot()" : `the line that called ${names[names.indexOf(ask) + 1]}`}, line ${answer}, which has not finished.`,
              hints: [
                "A caller's frame stands on the line of its call.",
                "The def line is not where the function is now.",
              ],
            },
          ),
          wrong: wrong.slice(0, 4),
        };
      });
    },
  }),
  quick({
    id: "test.hangs.straggler",
    concept: "test.hangs",
    slot: "db-hangs",
    seconds: 45,
    make(rng) {
      const ranks = rng.pick([4, 6, 8]);
      const odd = rng.int(0, ranks - 1);
      const waiting = rng.pick(["all_reduce", "barrier", "all_gather", "broadcast"]);
      const stuck = rng.pick(["load_batch", "read_shard", "save_checkpoint", "decode_image", "fetch_tokens"]);
      const listing = Array.from({ length: ranks }, (_, k) => `rank ${k}: ${k === odd ? stuck : waiting}`).join("; ");
      return {
        ...number(
          `A training job on ${ranks} processes has stopped. \`py-spy dump\` on each shows the function at the top of its main thread: ${listing}. Which rank should you look at first?`,
          odd,
          {
            check: String(odd),
            explanation: `${waiting} finishes only when every rank joins it, so the ranks waiting in it are the symptom. Rank ${odd}, still in ${stuck}, never arrived.`,
            hints: ["Which rank is not like the others?", `What is everyone in ${waiting} waiting for?`],
          },
        ),
        wrong: rng
          .shuffle(Array.from({ length: ranks }, (_, k) => k).filter((k) => k !== odd))
          .slice(0, 3)
          .map(String),
      };
    },
  }),
  short({
    id: "test.hangs.watchdog",
    concept: "test.hangs",
    slot: "db-hangs",
    seconds: 75,
    make(rng) {
      const step = rng.pick([20, 30, 45, 60]);
      const limit = rng.pick([120, 300, 600]);
      const hangs = rng.int(3, 12);
      const answer = (hangs - 1) * step + limit;
      return number(
        `A training loop calls \`faulthandler.dump_traceback_later(${limit})\` at the start of each step, which moves the deadline on to ${limit} seconds from then. Each step takes ${step} seconds, the first starting at 0, and step ${hangs} hangs. How many seconds after the start does the dump print?`,
        answer,
        {
          check: `(${hangs} - 1) * ${step} + ${limit}`,
          explanation: `Step ${hangs} starts at ${hangs - 1} × ${step} = ${(hangs - 1) * step} seconds and sets the last deadline, ${limit} seconds later: ${answer}.`,
          hints: ["When does the hanging step start?", "The last call before the hang sets the deadline."],
        },
      );
    },
  }),
];

export const generators = generated(templates);
