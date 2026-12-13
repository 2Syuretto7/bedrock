import "server-only";
import { mistakes } from "@/content/algebra";
import {
  asModule,
  dependentsCount,
  dependsCount,
  importsCode,
  onCycleCount,
  reach,
  starCount,
  type Imports,
} from "@/content/design";
import { counted, number, quick, retry, short, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** Names a module might define: public ones, and ones marked as implementation. */
const FUNCTIONS = ["load", "save", "tokenize", "score", "resize", "encode", "decode", "split_batch"];
const CONSTANTS = ["VERSION", "MAX_LEN", "PAD", "SEED"];
const CLASSES = ["Batch", "Vocab", "Reader", "Writer"];
const MODULE_NAMES = ["textkit", "imaging", "batching", "vocab", "metrics"];

type Defined = { name: string; lines: string[] };

function definition(name: string, kind: "function" | "constant" | "class", k: number): Defined {
  if (kind === "function") return { name, lines: [`def ${name}(x):`, `    return x * ${k + 2}`] };
  if (kind === "class") return { name, lines: [`class ${name}:`, "    pass"] };
  return { name, lines: [`${name} = ${k + 3}`] };
}

/** Module names for a project's graph of imports. */
const MODULES = [
  "train",
  "models",
  "layers",
  "data",
  "tokenizer",
  "config",
  "optim",
  "metrics",
  "report",
  "checkpoints",
];

/** A graph with no cycle: modules in an order, each importing only modules after it. */
function acyclic(rng: Rng, size: number): Imports {
  const names = rng.shuffle(MODULES).slice(0, size);
  const graph: Imports = {};
  names.forEach((m, i) => {
    const later = names.slice(i + 1);
    const count = later.length === 0 ? 0 : rng.int(i === 0 ? 1 : 0, Math.min(2, later.length));
    graph[m] = rng
      .shuffle(later)
      .slice(0, count)
      .sort((a, b) => names.indexOf(a) - names.indexOf(b));
  });
  return graph;
}

const words = ["to", "be", "or", "not", "and", "the", "a", "of"];

const templates: Generator[] = [
  // Abstraction.
  quick({
    id: "design.abstraction.star",
    concept: "design.abstraction",
    slot: "ab-python",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const lib = rng.pick(MODULE_NAMES);
        const fns = rng.shuffle(FUNCTIONS).slice(0, 3);
        const defs: Defined[] = [
          definition(rng.pick(CONSTANTS), "constant", 0),
          definition(`_${rng.pick(["cache", "scale", "lookup"])}`, "constant", 1),
          definition(fns[0], "function", 2),
          definition(`_${fns[1]}`, "function", 3),
          definition(fns[2], "function", 4),
          definition(rng.pick(CLASSES), "class", 5),
        ];
        const publicNames = defs.filter((d) => !d.name.startsWith("_")).map((d) => d.name);
        const withAll = rng.int(0, 2) > 0;
        const listed = withAll ? rng.shuffle(defs.map((d) => d.name)).slice(0, rng.int(2, 4)) : null;
        const answer = listed ? listed.length : publicNames.length;
        const source = [
          ...(listed ? [`__all__ = [${listed.map((n) => `"${n}"`).join(", ")}]`, ""] : []),
          ...defs.flatMap((d, i) => (i === 0 ? d.lines : ["", "", ...d.lines])),
        ];
        const code = asModule(lib, source, [`from ${lib} import *`]);
        const wrong = mistakes(String(answer), [
          String(publicNames.length),
          String(defs.length),
          String(listed ? listed.filter((n) => !n.startsWith("_")).length : publicNames.length - 1),
          String(answer + 1),
        ]).filter((w) => Number(w) > 0);
        if (wrong.length < 3) return null;
        return {
          ...number(`How many names does the last line, \`from ${lib} import *\`, bring into the program?`, answer, {
            code,
            run: { value: starCount(lib) },
            explanation: listed
              ? `${lib} defines __all__, so a star import brings in exactly the names it lists, whether or not they start with an underscore: ${listed.join(", ")}. That is ${answer}.`
              : `${lib} has no __all__, so a star import brings in every top-level name that does not start with an underscore: ${publicNames.join(", ")}. That is ${answer}.`,
            hints: ["Does the module define __all__?", "Without __all__, which names does a star import skip?"],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "design.abstraction.mangled",
    concept: "design.abstraction",
    slot: "ab-python",
    seconds: 40,
    make(rng) {
      const cls = rng.pick(["Client", "Wallet", "Session", "Trainer", "Cache"]);
      const secret = rng.pick(["token", "key", "state", "seed", "total"]);
      const plain = rng.pick(["name", "owner", "size", "url"]);
      const single = rng.pick(["count", "hits", "steps"]);
      const code = lines([
        `class ${cls}:`,
        `    def __init__(self, ${plain}):`,
        `        self.${plain} = ${plain}`,
        `        self._${single} = 0`,
        `        self.__${secret} = None`,
        "",
        "",
        `obj = ${cls}("x")`,
        `hidden = [n for n in vars(obj) if n.endswith("${secret}")][0]`,
      ]);
      return {
        ...word(
          `\`hidden\` holds the name under which \`obj\` keeps \`__${secret}\`. What is it?`,
          `_${cls}__${secret}`,
          {
            code,
            run: { value: "hidden" },
            explanation: `Inside a class, a name starting with two underscores, and not ending with two, is renamed with the class's name in front: __${secret} becomes _${cls}__${secret}. _${single}, with one underscore, is kept as it is.`,
            hints: [
              "Two leading underscores inside a class trigger a renaming.",
              "The new name starts with one underscore and the class's name.",
            ],
          },
        ),
        wrong: [`__${secret}`, `_${secret}`, `${cls}__${secret}`],
      };
    },
  }),
  short({
    id: "design.abstraction.ties",
    concept: "design.abstraction",
    slot: "ab-python",
    seconds: 90,
    make(rng) {
      return retry(() => {
        const pool = rng.shuffle(words).slice(0, 4);
        const list = rng.shuffle([...pool, ...pool.slice(0, rng.int(2, 3)), ...pool.slice(0, rng.int(0, 1))]);
        const counts = new Map<string, number>();
        for (const w of list) counts.set(w, (counts.get(w) ?? 0) + 1);
        const firstSeen = [...counts.keys()];
        const v1 = [...firstSeen].sort((a, b) => counts.get(b)! - counts.get(a)!);
        const v2 = [...firstSeen].sort().sort((a, b) => counts.get(b)! - counts.get(a)!);
        const callers: { code: string; of: (top: string[]) => string }[] = [
          { code: "top[0]", of: (t) => t[0] },
          { code: "len(top)", of: (t) => String(t.length) },
          { code: "top[:2]", of: (t) => t.slice(0, 2).join() },
          { code: "sorted(top)", of: (t) => [...t].sort().join() },
          { code: "top[-1]", of: (t) => t[t.length - 1] },
          { code: "top[1]", of: (t) => t[1] },
          { code: "set(top[:3])", of: (t) => [...t.slice(0, 3)].sort().join() },
        ];
        const chosen = rng.shuffle(callers).slice(0, 5);
        const answer = chosen.filter((c) => c.of(v1) !== c.of(v2)).length;
        if (answer === 0 || answer === 5) return null;
        const code = lines([
          "def top_words_v1(words):",
          "    counts = {}",
          "    for w in words:",
          "        counts[w] = counts.get(w, 0) + 1",
          "    return sorted(counts, key=lambda w: -counts[w])",
          "",
          "",
          "def top_words_v2(words):",
          "    counts = {}",
          "    for w in words:",
          "        counts[w] = counts.get(w, 0) + 1",
          "    return sorted(sorted(counts), key=lambda w: -counts[w])",
          "",
          "",
          `words = [${list.map((w) => `"${w}"`).join(", ")}]`,
          "callers = [",
          ...chosen.map((c) => `    lambda top: ${c.code},`),
          "]",
          "changed = sum(c(top_words_v1(words)) != c(top_words_v2(words)) for c in callers)",
        ]);
        return number(
          "Version 1 of `top_words` returns ties in the order words were first seen; version 2 in alphabetical order. Neither promised an order for ties. How many of the five callers get a different answer from version 2, so `changed` holds that number?",
          answer,
          {
            code,
            run: { value: "changed" },
            explanation: `Version 1 returns ${v1.join(", ")}; version 2 returns ${v2.join(", ")}. ${counted(answer, "caller")} of the five ${answer === 1 ? "looks" : "look"} at a position the two orders disagree on, so ${answer === 1 ? "it changes" : "they change"}, though no promise was broken.`,
            hints: [
              "Write out both orders, ties included.",
              "A caller that ignores order, such as len or sorted, never changes.",
            ],
          },
        );
      });
    },
  }),

  // Coupling.
  quick({
    id: "design.coupling.reach",
    concept: "design.coupling",
    slot: "ab-coupling",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const graph = acyclic(rng, rng.int(6, 7));
        const names = Object.keys(graph);
        const start = names[rng.int(0, 1)];
        const answer = reach(graph, start).size;
        const direct = graph[start].length;
        if (answer < 2 || answer === direct) return null;
        const wrong = mistakes(String(answer), [
          String(direct),
          String(answer + 1),
          String(names.length - 1),
          String(answer - 1),
        ]).filter((w) => Number(w) > 0);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `\`imports\` says which modules each module of a project imports. How many other modules does \`${start}\` depend on, directly or through the modules it imports?`,
            answer,
            {
              code: importsCode(graph),
              run: { value: dependsCount(start) },
              explanation: `${start} imports ${graph[start].join(" and ")} directly, and following their imports in turn reaches ${[...reach(graph, start)].sort().join(", ")}: ${answer} modules, each counted once.`,
              hints: [
                `Start from ${start}'s own list, then follow each module's list.`,
                "Count each module once, however many paths reach it.",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "design.coupling.cycles",
    concept: "design.coupling",
    slot: "ab-coupling",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const graph = acyclic(rng, 6);
        const names = Object.keys(graph);
        // One import back up the order closes a cycle.
        const lo = rng.int(0, 2);
        const hi = rng.int(lo + 2, 5);
        const from = names[hi];
        const to = names[lo];
        graph[from] = [...graph[from], to];
        const on = names.filter((m) => reach(graph, m).has(m));
        const answer = on.length;
        if (answer < 2) return null;
        const wrong = mistakes(String(answer), [
          "2",
          String(answer + 1),
          String(names.length),
          String(answer - 1),
        ]).filter((w) => Number(w) > 0);
        if (wrong.length < 3) return null;
        return {
          ...number(
            "`imports` says which modules each module of a project imports. How many modules lie on a cycle of imports, so that each depends, through others, on itself?",
            answer,
            {
              code: importsCode(graph),
              run: { value: onCycleCount() },
              explanation: `${from} imports ${to}, which leads back to ${from}. Every module on such a path from ${to} to ${from} lies on a cycle: ${on.join(", ")}, ${answer} in all.`,
              hints: [
                "Find an import that points back to a module that leads to it.",
                "A module is on a cycle when following imports from it comes back to it.",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "design.coupling.dependents",
    concept: "design.coupling",
    slot: "ab-coupling",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const graph = acyclic(rng, 7);
        const names = Object.keys(graph);
        const target = names[rng.int(3, 5)];
        const dependents = names.filter((m) => m !== target && reach(graph, m).has(target));
        const answer = dependents.length;
        const direct = names.filter((m) => graph[m].includes(target)).length;
        if (answer < 2 || answer === direct) return null;
        return number(
          `\`${target}\` changes its interface. How many other modules depend on it, directly or through others, and so may be affected?`,
          answer,
          {
            code: importsCode(graph),
            run: { value: dependentsCount(target) },
            explanation: `${counted(direct, "module")} ${direct === 1 ? "imports" : "import"} ${target} directly, and others reach it through them: ${dependents.join(", ")}, ${answer} in all. A change to an interface can reach every module above it in the graph.`,
            hints: [
              `For each module, ask whether following its imports reaches ${target}.`,
              "Count a module once however many paths it has.",
            ],
          },
        );
      });
    },
  }),
];

export const generators = generated(templates);
