import "server-only";
import { number, quick, retry, short, word } from "@/content/make";
import { lines, others } from "@/content/ops";
import { generated, type Generator } from "@/engine/learn/items";

type Rng = Parameters<Generator["make"]>[0];

const LISTS: [string, string[]][] = [
  ["python", ["3.12", "3.13", "3.14"]],
  ["os", ["linux", "mac", "windows"]],
  ["db", ["postgres", "sqlite"]],
  ["shard", ["1", "2", "3", "4"]],
];

/** Two lists of values for a matrix, with at least two values in each. */
const twoLists = (rng: Rng) =>
  rng
    .shuffle(LISTS)
    .slice(0, 2)
    .map(([name, values]) => ({ name, values: values.slice(0, rng.int(2, values.length)) }));

const quoted = (name: string, v: string) => (name === "python" ? `"${v}"` : v);
const entry = (pairs: [string, string][]) => `{ ${pairs.map(([k, v]) => `${k}: ${quoted(k, v)}`).join(", ")} }`;

const workflow = (strategy: string[]) =>
  lines([
    "on: pull_request",
    "jobs:",
    "  test:",
    "    strategy:",
    ...strategy.map((l) => `      ${l}`),
    "    steps: [{ run: ./test.sh }]",
  ]);

const HASHES = ["a1f", "b52", "c07", "d90", "e55", "f31"];
type Saved = { key: string; branch: string };

const savedText = (saved: Saved[]) => lines(saved.map((s) => `${s.key}  on ${s.branch}`));
const restoredOps = (key: string, restore: string[], branch: string) =>
  `restored([tuple(l.split("  on ")) for l in shown.splitlines()], ${JSON.stringify(key)}, ${JSON.stringify(restore)}, ${JSON.stringify(branch)})[0] or "nothing"`;

/** The cache a run gets: its key, then each prefix, on its own branch and then on main. */
const restored = (saved: Saved[], key: string, restore: string[], branch: string) => {
  for (const place of new Set([branch, "main"])) {
    const here = saved
      .filter((s) => s.branch === place)
      .map((s) => s.key)
      .reverse();
    if (here.includes(key)) return key;
    for (const prefix of restore) {
      const found = here.find((k) => k.startsWith(prefix));
      if (found) return found;
    }
  }
  return "nothing";
};

const templates: Generator[] = [
  // Matrices.
  quick({
    id: "ops.ci-matrices.excluded",
    concept: "ops.ci-matrices",
    slot: "mx-product",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const [a, b] = twoLists(rng);
        const whole = rng.pick([true, false]);
        const out: [string, string][] = whole
          ? [[a.name, rng.pick(a.values)]]
          : [
              [a.name, rng.pick(a.values)],
              [b.name, rng.pick(b.values)],
            ];
        const all = a.values.length * b.values.length;
        const gone = whole ? b.values.length : 1;
        const right = all - gone;
        const wrong = others(right, [
          all,
          all - (whole ? 1 : b.values.length),
          a.values.length + b.values.length,
          right + 2,
          right - 2,
        ]);
        if (wrong.length < 3 || right < 2) return null;
        return {
          ...number("How many times does this job run?", right, {
            code: workflow([
              "matrix:",
              ...[a, b].map((l) => `  ${l.name}: [${l.values.map((v) => quoted(l.name, v)).join(", ")}]`),
              "  exclude:",
              `    - ${entry(out)}`,
            ]),
            lang: "yaml",
            run: { ops: "len(jobs(shown))" },
            explanation: `${a.values.length} × ${b.values.length} = ${all} combinations. The exclude line names ${whole ? `only ${out[0][0]}, so it takes out all ${gone} that have ${out[0][1]}` : "one value of each list, so it takes out a single one"}. That leaves ${right}.`,
            hints: [
              "How many combinations do the lists make?",
              "How many of them agree with the exclude line in all it names?",
            ],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ops.ci-matrices.included",
    concept: "ops.ci-matrices",
    slot: "mx-product",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const [a, b] = twoLists(rng);
        const all = a.values.length * b.values.length;
        const extra = { python: "3.15", os: "freebsd", db: "mysql", shard: "9" }[a.name]!;
        const joins = rng.shuffle([
          `{ ${a.name}: ${quoted(a.name, rng.pick(a.values))}, slow: "yes" }`,
          `{ ${b.name}: ${quoted(b.name, rng.pick(b.values))}, quiet: "yes" }`,
          `{ cover: "no" }`,
        ]);
        const adds = rng.shuffle(b.values).map((v) =>
          entry([
            [a.name, extra],
            [b.name, v],
          ]),
        );
        const nJoins = rng.int(1, 2);
        const nAdds = rng.int(1, Math.min(2, adds.length));
        const include = rng.shuffle([...joins.slice(0, nJoins), ...adds.slice(0, nAdds)]);
        const right = all + nAdds;
        const wrong = others(right, [all + include.length, all, all + nJoins, right + 2, right - 2]);
        if (wrong.length < 3) return null;
        return {
          ...number("How many times does this job run?", right, {
            code: workflow([
              "matrix:",
              ...[a, b].map((l) => `  ${l.name}: [${l.values.map((v) => quoted(l.name, v)).join(", ")}]`),
              "  include:",
              ...include.map((e) => `    - ${e}`),
            ]),
            lang: "yaml",
            run: { ops: "len(jobs(shown))" },
            explanation: `The lists make ${a.values.length} × ${b.values.length} = ${all}. An include line that fits some of those only gives them a value more. ${nAdds === 1 ? "One line has" : `${nAdds} lines have`} ${a.name} ${extra}, which is in no combination, so ${nAdds === 1 ? "it is one of its own" : "each is one of its own"}: ${all} + ${nAdds} = ${right}.`,
            hints: ["How many combinations do the lists make?", "Which include lines contradict every one of them?"],
          }),
          wrong,
        };
      });
    },
  }),
  short({
    id: "ops.ci-matrices.minutes",
    concept: "ops.ci-matrices",
    slot: "mx-product",
    seconds: 110,
    make(rng) {
      return retry(() => {
        const [a, b] = twoLists(rng);
        const parallel = rng.int(2, 4);
        const minutes = rng.int(3, 12);
        const gone = rng.int(0, 1);
        const runs = a.values.length * b.values.length - gone;
        if (runs <= parallel) return null;
        const rounds = Math.ceil(runs / parallel);
        return number(
          `Each run takes ${minutes} minutes. After how many minutes is the whole matrix done?`,
          rounds * minutes,
          {
            code: workflow([
              `max-parallel: ${parallel}`,
              "matrix:",
              ...[a, b].map((l) => `  ${l.name}: [${l.values.map((v) => quoted(l.name, v)).join(", ")}]`),
              ...(gone
                ? [
                    "  exclude:",
                    `    - ${entry([
                      [a.name, a.values[0]],
                      [b.name, b.values[0]],
                    ])}`,
                  ]
                : []),
            ]),
            lang: "yaml",
            run: { ops: `max(finish(shown, {"test": ${minutes}}, ${parallel}).values())` },
            explanation: `There are ${runs} runs, and at most ${parallel} at a time, so they take ${rounds} rounds of ${minutes} minutes: ${rounds * minutes}.`,
            hints: ["How many runs are there?", "How many rounds do they need, the last of which may not be full?"],
          },
        );
      });
    },
  }),

  // Caches.
  quick({
    id: "ops.ci-caching.which-cache",
    concept: "ops.ci-caching",
    slot: "cc-key",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const tool = rng.pick(["uv", "npm", "pip", "cargo"]);
        const [h1, h2, h3, h4] = rng.shuffle(HASHES);
        const [one, two] = rng.shuffle(["3.13", "3.14"]);
        const saved = rng.shuffle([
          { key: `${tool}-${one}-${h1}`, branch: "main" },
          { key: `${tool}-${one}-${h2}`, branch: "main" },
          { key: `${tool}-${two}-${h1}`, branch: "main" },
          { key: `${tool}-${one}-${h3}`, branch: "plots" },
        ]);
        const hash = rng.pick([h1, h3, h4]);
        const key = `${tool}-${one}-${hash}`;
        const restore = [`${tool}-${one}-`];
        const right = restored(saved, key, restore, "trial");
        const wrong = [...saved.map((s) => s.key), "nothing"].filter((k) => k !== right);
        return {
          ...word(
            `A run on the branch \`trial\` wants the key \`${key}\`, with the restore key \`${restore[0]}\`. These caches are saved, the oldest first. Which one does it get?`,
            right,
            {
              code: savedText(saved),
              lang: "text",
              run: { ops: restoredOps(key, restore, "trial") },
              explanation:
                right === key
                  ? `trial has none of its own. On main there is one with exactly this key, and that comes before anything a restore key would find.`
                  : `trial has none of its own, and none on main has this key. Of those on main that begin with ${restore[0]}, the newest is ${right}. A cache on plots is out of sight.`,
              hints: [
                "Which branches does this run look on?",
                "Is there one with the whole key? If not, which is the newest that begins with the restore key?",
              ],
            },
          ),
          wrong: rng.shuffle(wrong).slice(0, 3),
        };
      });
    },
  }),
  quick({
    id: "ops.ci-caching.average",
    concept: "ops.ci-caching",
    slot: "cc-key",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const hits = rng.pick([50, 60, 70, 75, 80, 90, 95]);
        const slow = rng.int(4, 20) * 20;
        const fast = rng.int(1, 6) * 5;
        const right = (hits * fast + (100 - hits) * slow) / 100;
        if (!Number.isInteger(right)) return null;
        const wrong = others(right, [
          (hits * slow + (100 - hits) * fast) / 100,
          (slow + fast) / 2,
          (slow * (100 - hits)) / 100,
          slow - fast,
          right + fast,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `Installing takes ${slow} seconds on a cache miss and ${fast} on a hit. ${hits} runs in 100 have a hit. How many seconds does it take on average?`,
            right,
            {
              check: `(${hits} * ${fast} + ${100 - hits} * ${slow}) / 100`,
              explanation: `Of 100 runs, ${hits} take ${fast} seconds and ${100 - hits} take ${slow}: (${hits * fast} + ${(100 - hits) * slow}) / 100 = ${right}.`,
              hints: ["Think of 100 runs.", "How many seconds do the hits take together, and how many the misses?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "ops.ci-caching.wide-net",
    concept: "ops.ci-caching",
    slot: "cc-key",
    seconds: 120,
    make(rng) {
      return retry(() => {
        const tool = rng.pick(["uv", "npm", "pip", "cargo"]);
        const [h1, h2, h3, h4] = rng.shuffle(HASHES);
        const [one, two] = rng.shuffle(["3.12", "3.13", "3.14"]);
        const saved = rng.shuffle([
          { key: `${tool}-${one}-${h1}`, branch: rng.pick(["main", "trial"]) },
          { key: `${tool}-${two}-${h2}`, branch: "trial" },
          { key: `${tool}-${one}-${h2}`, branch: "main" },
          { key: `${tool}-${two}-${h3}`, branch: rng.pick(["main", "plots"]) },
          { key: `${tool}-${one}-${h3}`, branch: "plots" },
        ]);
        const key = `${tool}-${one}-${rng.pick([h4, h2, h3])}`;
        const wide = rng.pick([true, false]);
        const restore = [`${tool}-${one}-`, ...(wide ? [`${tool}-`] : [])];
        const right = restored(saved, key, restore, "trial");
        return word(
          `A run on the branch \`trial\` wants the key \`${key}\`, with the restore ${wide ? `keys \`${restore[0]}\` and then \`${restore[1]}\`` : `key \`${restore[0]}\``}. These caches are saved, the oldest first. Which one does it get? Type its whole key, or \`nothing\`.`,
          right,
          {
            code: savedText(saved),
            lang: "text",
            run: { ops: restoredOps(key, restore, "trial") },
            explanation: `The whole search is made on trial first: ${key} itself, then ${restore.join(", then ")}. ${saved.find((s) => s.key === right && s.branch === "trial") ? `There ${right} is found, and main is not looked at.` : `Nothing fits there, so the same is tried on main, where it finds ${right}.`} Those on plots are out of sight.`,
            hints: [
              "Cross out the caches of any branch but trial and main.",
              "On trial, try the key and then each restore key, before you look at main.",
              "Where several begin with the same prefix, the newest is taken.",
            ],
          },
        );
      });
    },
  }),

  // Speed.
  quick({
    id: "ops.ci-speed.shard-wait",
    concept: "ops.ci-speed",
    slot: "sp-shards",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const n = rng.int(2, 8);
        const each = rng.int(3, 12);
        const setup = rng.int(2, 5);
        const total = n * each;
        const wait = rng.pick([true, false]);
        const right = wait ? setup + each : total + n * setup;
        const wrong = others(right, [
          wait ? total + n * setup : setup + each,
          each,
          total + setup,
          total,
          (total + setup) / n,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `Setting up a machine takes ${setup} minutes and the tests take ${total}. They are split evenly over ${n} machines. ${wait ? "After how many minutes are the checks done?" : "How many minutes of machine time do they use in all?"}`,
            right,
            {
              check: wait ? `${setup} + ${total} / ${n}` : `${total} + ${n} * ${setup}`,
              explanation: wait
                ? `Every machine is set up, ${setup}, and runs its share, ${total} / ${n} = ${each}, and they do so at the same time: ${right}.`
                : `The tests take ${total} minutes however they are split, and there are ${n} setups of ${setup}: ${total} + ${n * setup} = ${right}.`,
              hints: ["How long are the tests on one machine?", "Every machine needs its own setup."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ops.ci-speed.saved",
    concept: "ops.ci-speed",
    slot: "sp-shards",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const [a, b, c] = rng.shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20]);
        const jobs = rng.shuffle(["lint", "unit tests", "browser tests", "types", "docs"]).slice(0, 3);
        const times = [a, b, c];
        const which = rng.int(0, 2);
        const to = rng.int(1, times[which] - 1);
        const before = Math.max(...times);
        const after = Math.max(...times.map((t, i) => (i === which ? to : t)));
        const right = before - after;
        const wrong = others(right, [times[which] - to, before - to, right + 1, after, right + 2, 0]);
        if (wrong.length < 3 || right === times[which] - to) return null;
        return {
          ...number(
            `Three jobs run side by side: ${jobs.map((j, i) => `${j}, ${times[i]} minutes`).join("; ")}. You bring ${jobs[which]} down to ${to}. How many minutes sooner are all the checks done?`,
            right,
            {
              check: `max(${times.join(", ")}) - max(${times.map((t, i) => (i === which ? to : t)).join(", ")})`,
              explanation: `The longest of them decides. It was ${before} minutes, and now it is ${after}, so ${right === 0 ? "nothing is won" : `${right} ${right === 1 ? "is" : "are"} won`}, though the job itself is ${times[which] - to} shorter.`,
              hints: ["Which job do the checks wait for before?", "And afterwards?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "ops.ci-speed.by-time",
    concept: "ops.ci-speed",
    slot: "sp-shards",
    seconds: 120,
    make(rng) {
      return retry(() => {
        const n = rng.int(5, 6);
        const count = rng.int(2, 3);
        const times = Array.from({ length: n }, () => rng.int(1, 15)).sort((x, y) => y - x);
        const setup = rng.int(1, 4);
        const totals = Array.from({ length: count }, () => 0);
        const given: number[] = [];
        for (const t of times) {
          const least = totals.indexOf(Math.min(...totals));
          totals[least] += t;
          given.push(least + 1);
        }
        const slowest = Math.max(...totals);
        if (new Set(totals).size < count || slowest === times[0]) return null;
        return number(
          `Test files take ${times.join(", ")} minutes. In that order, each goes to whichever of ${count} machines has least so far, the first of them if they are level. Every machine also needs ${setup} ${setup === 1 ? "minute" : "minutes"} of setup. After how many minutes are all of them done?`,
          setup + slowest,
          {
            check: `${setup} + max(__import__("functools").reduce(lambda h, t: sorted(h)[1:] + [min(h) + t], ${JSON.stringify(times)}, [0] * ${count}))`,
            explanation: `They go to machines ${given.join(", ")}, which then have ${totals.join(", ")} minutes of tests. The slowest has ${slowest}, and with its setup that is ${setup + slowest}.`,
            hints: [
              "Keep a total for each machine, and add to the smallest.",
              "The slowest machine decides, and it had to be set up too.",
            ],
          },
        );
      });
    },
  }),
];

export const generators = generated(templates);
