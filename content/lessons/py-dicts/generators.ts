import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { countsText, listText } from "@/lib/viz/collections";
import { strRepr } from "@/lib/viz/python";
import { reading } from "./reading";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const KEYS = ["tea", "jam", "bun", "egg", "rice", "milk", "salt", "dal", "oil", "nuts", "figs", "lime"];

/** n different whole numbers from lo to hi, in a random order. */
function distinct(rng: Rng, n: number, lo: number, hi: number): number[] {
  const pool = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  return rng.shuffle(pool).slice(0, n);
}

/** A dictionary of string keys and whole-number values, as pairs in order. */
type Pairs = [string, number][];

function pairs(rng: Rng, n: number): Pairs {
  const keys = rng.shuffle(KEYS).slice(0, n);
  const values = distinct(rng, n, 1, 40);
  return keys.map((k, i) => [k, values[i]]);
}

/** A dictionary of string keys as code: {"tea": 4, "jam": 9}. */
const dictCode = (ps: Pairs) => `{${ps.map(([k, v]) => `"${k}": ${v}`).join(", ")}}`;

const templates: Generator[] = [
  // Keys and values.
  quick({
    id: "py.dicts.lookup",
    concept: "py.dicts",
    slot: "dc-lookup",
    difficulty: -0.5,
    seconds: 35,
    make(rng) {
      const ps = pairs(rng, rng.int(3, 4));
      const [i, j] = rng.shuffle(ps.map((_, k) => k)).slice(0, 2);
      const right = `${ps[i][1]} ${ps[j][1]}`;
      const item = output(lines([`d = ${dictCode(ps)}`, `print(d["${ps[i][0]}"], d["${ps[j][0]}"])`]), right, {
        explanation: `Each lookup gives the value paired with its key: d["${ps[i][0]}"] is ${ps[i][1]} and d["${ps[j][0]}"] is ${ps[j][1]}.`,
        hints: ["Find each key in the dictionary.", "Which value is paired with it?"],
      });
      return {
        ...item,
        wrong: mistakes(right, [
          `${ps[j][1]} ${ps[i][1]}`,
          `${ps[i][0]} ${ps[j][0]}`,
          `${ps[i][1]} ${ps[(j + 1) % ps.length][1]}`,
          `${ps[(i + 1) % ps.length][1]} ${ps[j][1]}`,
        ]),
      };
    },
  }),
  quick({
    id: "py.dicts.update",
    concept: "py.dicts",
    slot: "dc-get",
    seconds: 45,
    make(rng) {
      const ps = pairs(rng, 3);
      const fresh = KEYS.find((k) => !ps.some(([p]) => p === k)) as string;
      const kind = rng.pick(["add-change", "change-add", "del-add"] as const);
      // A key taken out and put back moves to the end, which shows only when it was not already last.
      const changed = kind === "del-add" ? rng.int(0, 1) : rng.int(0, 2);
      const v = rng.int(41, 60);
      const w = rng.int(61, 90);
      const after: Pairs = ps.map(([k, x]) => [k, x]);
      const code = [`d = ${dictCode(ps)}`];
      if (kind === "del-add") {
        code.push(`del d["${ps[changed][0]}"]`, `d["${ps[changed][0]}"] = ${v}`);
        after.splice(changed, 1);
        after.push([ps[changed][0], v]);
      } else {
        const add = `d["${fresh}"] = ${w}`;
        const change = `d["${ps[changed][0]}"] = ${v}`;
        code.push(...(kind === "add-change" ? [add, change] : [change, add]));
        after[changed] = [ps[changed][0], v];
        after.push([fresh, w]);
      }
      code.push("print(d)");
      const right = countsText(after);
      const item = output(lines(code), right, {
        explanation:
          kind === "del-add"
            ? `del takes the pair for "${ps[changed][0]}" out, so assigning to it again adds it as a new key, at the end: ${right}.`
            : `"${ps[changed][0]}" is already a key, so its value is replaced and it keeps its place; "${fresh}" is new, so it is added at the end: ${right}.`,
        hints: ["Is each key already there, or new?", "Where does a new key go?"],
      });
      const doubled: Pairs = [...ps, [ps[changed][0], v], ...(kind === "del-add" ? [] : ([[fresh, w]] as Pairs))];
      const inPlace: Pairs = ps.map(([k, x], i) => [k, i === changed ? v : x]);
      if (kind !== "del-add") inPlace.push([fresh, w]);
      return {
        ...item,
        wrong: mistakes(right, [
          countsText(doubled),
          countsText(inPlace),
          countsText(kind === "del-add" ? ps : ps.concat([[fresh, w]])),
          countsText([...after].reverse()),
        ]),
      };
    },
  }),
  short({
    id: "py.dicts.get",
    concept: "py.dicts",
    slot: "dc-get",
    seconds: 60,
    make(rng) {
      const ps = pairs(rng, 3);
      const missing = KEYS.find((k) => !ps.some(([p]) => p === k)) as string;
      const [present] = rng.pick(ps);
      const value = ps.find(([k]) => k === present)?.[1] as number;
      const a = rng.int(0, 9);
      const b = rng.int(10, 20);
      const kind = rng.pick(["get", "in"] as const);
      if (kind === "get") {
        const total = value + a;
        return number("What number does `n` hold after this runs?", total, {
          code: lines([`d = ${dictCode(ps)}`, `n = d.get("${present}", ${b}) + d.get("${missing}", ${a})`]),
          run: { value: "n" },
          explanation: `"${present}" is a key, so its get gives its value, ${value}, and ignores the default. "${missing}" is not, so its get gives the default, ${a}. n = ${value} + ${a} = ${total}.`,
          hints: ["Which of the two keys is in the dictionary?", "When does get use its default?"],
        });
      }
      const total = 10 + value;
      return number("What number does `n` hold after this runs?", total, {
        code: lines([
          `d = ${dictCode(ps)}`,
          "n = 0",
          `if "${missing}" in d:`,
          "    n = n + 1",
          `if ${value} in d:`,
          "    n = n + 100",
          `if "${present}" in d:`,
          `    n = n + 10 + d["${present}"]`,
        ]),
        run: { value: "n" },
        explanation: `"${missing}" is not a key, and ${value} is a value but not a key, so neither of the first two adds anything. "${present}" is a key, so n = 0 + 10 + ${value} = ${total}.`,
        hints: ["in looks at the keys only.", "Check each of the three tests in turn."],
      });
    },
  }),
  slow({
    id: "py.dicts.write",
    concept: "py.dicts",
    slot: "dc-write",
    make(rng) {
      const ps = pairs(rng, 3);
      const [name] = rng.pick(ps);
      const fresh = KEYS.find((k) => !ps.some(([p]) => p === k)) as string;
      const points = rng.int(2, 9);
      const spec = rng.pick([
        {
          name: "add_points",
          params: "scores, name, points",
          ask: "adds `points` to the score of `name` in the dictionary `scores`, starting from 0 for a name not in it yet, and returns nothing",
          calls: [`add_points(scores, "${name}", ${points})`, `add_points(scores, "${fresh}", ${points})`],
          after: [
            ...ps.map(([k, v]): [string, number] => [k, k === name ? v + points : v]),
            [fresh, points] as [string, number],
          ],
          tests: `scores = {"a": 1}\n    expect_equal(add_points(scores, "a", 5), None)\n    expect_equal(scores, {"a": 6})\n    add_points(scores, "b", 2)\n    expect_equal(scores, {"a": 6, "b": 2})`,
          body: "scores[name] = scores.get(name, 0) + points",
          start: "pass",
        },
        {
          name: "rename",
          params: "d, old, new",
          ask: "changes the key `old` of the dictionary `d` to `new`, keeping its value, and returns nothing, so the renamed pair goes on the end, as a new key does. If `old` is not a key, `d` is left as it is",
          calls: [`rename(d, "${name}", "${fresh}")`, `rename(d, "zzz", "yyy")`],
          after: [
            ...ps.filter(([k]) => k !== name),
            [fresh, ps.find(([k]) => k === name)?.[1] as number] as [string, number],
          ],
          tests: `d = {"a": 1, "b": 2}\n    expect_equal(rename(d, "a", "c"), None)\n    expect_equal(d, {"b": 2, "c": 1})\n    rename(d, "q", "r")\n    expect_equal(d, {"b": 2, "c": 1})`,
          body: "if old in d:\n        d[new] = d[old]\n        del d[old]",
          start: "pass",
        },
      ]);
      const variable = spec.name === "add_points" ? "scores" : "d";
      return program(
        `Define \`${spec.name}(${spec.params})\` that ${spec.ask}. Then set \`${variable} = ${dictCode(ps)}\`, call \`${spec.calls[0]}\` and then \`${spec.calls[1]}\`, and print \`${variable}\`.`,
        {
          fileName: `${spec.name}.py`,
          starterCode: `def ${spec.name}(${spec.params}):\n    ${spec.start}\n`,
          tests: `def test_changes_the_dictionary():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(countsText(spec.after) + "\n")})\n`,
        },
        `def ${spec.name}(${spec.params}):\n    ${spec.body}\n\n\n${variable} = ${dictCode(ps)}\n${spec.calls[0]}\n${spec.calls[1]}\nprint(${variable})\n`,
        [
          "The function changes the dictionary it is given, so it needs no return.",
          "Check whether the key is there before you use it, or use get with a default.",
        ],
      );
    },
  }),

  // Looping over a dictionary.
  quick({
    id: "py.dict-loops.count",
    concept: "py.dict-loops",
    slot: "dl-count",
    seconds: 50,
    make(rng) {
      const letters = rng.shuffle([..."abdegkmnoprst"]).slice(0, 3);
      const word = Array.from({ length: rng.int(5, 7) }, (_, i) => (i < 3 ? letters[i] : rng.pick(letters))).join("");
      const counts: Pairs = [];
      for (const c of word) {
        const at = counts.findIndex(([k]) => k === c);
        if (at === -1) counts.push([c, 1]);
        else counts[at][1] += 1;
      }
      const right = countsText(counts);
      const item = output(
        lines(["counts = {}", `for c in "${word}":`, "    counts[c] = counts.get(c, 0) + 1", "print(counts)"]),
        right,
        {
          explanation: `Each letter's count starts from get's default 0 and goes up by 1 each time the letter comes, and each key keeps the place where its letter first came: ${right}.`,
          hints: ["How many times does each letter come?", "In what order are the keys added?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          countsText(counts.map(([k]) => [k, 1])),
          countsText([...counts].sort(([a], [b]) => (a < b ? -1 : 1))),
          countsText([...word].map((c) => [c, counts.find(([k]) => k === c)?.[1] as number])),
          listText(counts.map(([, v]) => v)),
          countsText(counts.map(([k, v]) => [k, v + 1])),
        ]),
      };
    },
  }),
  quick({
    id: "py.dict-loops.items",
    concept: "py.dict-loops",
    slot: "dl-count",
    seconds: 45,
    make(rng) {
      const ps = pairs(rng, rng.int(3, 4));
      const limit = rng.pick(
        ps
          .map(([, v]) => v)
          .sort((a, b) => a - b)
          .slice(1, -1),
      );
      const kept = ps.filter(([, v]) => v > limit);
      const right = kept.map(([k]) => k).join("\n");
      const item = output(
        lines([`d = ${dictCode(ps)}`, "for k, v in d.items():", `    if v > ${limit}:`, "        print(k)"]),
        right,
        {
          explanation: `The loop goes over the pairs in order and prints the key of each pair whose value is more than ${limit}: ${kept.map(([k]) => k).join(", ")}.`,
          hints: ["Which values are more than the limit?", "Is it the key or the value that is printed?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          kept.map(([, v]) => String(v)).join("\n"),
          ps
            .filter(([, v]) => v >= limit)
            .map(([k]) => k)
            .join("\n"),
          ps
            .filter(([, v]) => v <= limit)
            .map(([k]) => k)
            .join("\n"),
          [...kept]
            .reverse()
            .map(([k]) => k)
            .join("\n"),
          kept.map(([k, v]) => `${k} ${v}`).join("\n"),
        ]),
      };
    },
  }),
  short({
    id: "py.dict-loops.total",
    concept: "py.dict-loops",
    slot: "dl-count",
    seconds: 75,
    make(rng) {
      const ps = pairs(rng, rng.int(3, 5));
      // Every key has three or four letters, so only 4 makes the test on length leave some out.
      const n = 4;
      const kind = rng.pick(["long-keys", "small-values"] as const);
      const limit = rng.int(10, 30);
      const kept = kind === "long-keys" ? ps.filter(([k]) => k.length >= n) : ps.filter(([, v]) => v < limit);
      const total = kept.reduce((s, [, v]) => s + v, 0);
      return number("What number does `n` hold after this runs?", total, {
        code: lines([
          `d = ${dictCode(ps)}`,
          "n = 0",
          "for k, v in d.items():",
          kind === "long-keys" ? `    if len(k) >= ${n}:` : `    if v < ${limit}:`,
          "        n = n + v",
        ]),
        run: { value: "n" },
        explanation:
          kept.length === 0
            ? "No pair passes the test, so nothing is added and n stays 0."
            : `The pairs that pass the test are ${kept.map(([k, v]) => `${k}: ${v}`).join(", ")}, and their values add up to ${total}.`,
        hints: [
          "Go through the pairs one at a time.",
          kind === "long-keys" ? "The test is on the key's length." : "The test is on the value.",
        ],
      });
    },
  }),
  slow({
    id: "py.dict-loops.write",
    concept: "py.dict-loops",
    slot: "dc-write",
    make(rng) {
      const ps = pairs(rng, 4);
      const k = rng.int(2, 5);
      const limit = rng.pick(
        ps
          .map(([, v]) => v)
          .sort((a, b) => a - b)
          .slice(1, 3),
      );
      const words = rng.shuffle(KEYS).slice(0, 5);
      const lengths: Pairs = [];
      for (const w of words) {
        const at = lengths.findIndex(([key]) => key === String(w.length));
        if (at === -1) lengths.push([String(w.length), 1]);
        else lengths[at][1] += 1;
      }
      const spec = rng.pick([
        {
          name: "scaled",
          params: "d, k",
          ask: "returns a new dictionary with the same keys as `d` and each value multiplied by `k`, leaving `d` unchanged",
          call: `scaled(${dictCode(ps)}, ${k})`,
          printed: countsText(ps.map(([key, v]) => [key, v * k])),
          tests: `expect_equal(scaled({"a": 1, "b": 2}, 3), {"a": 3, "b": 6})\n    expect_equal(scaled({}, 5), {})\n    d = {"x": 4}\n    scaled(d, 2)\n    expect_equal(d, {"x": 4})`,
          body: "out = {}\n    for key, value in d.items():\n        out[key] = value * k\n    return out",
          start: "return d",
        },
        {
          name: "keys_above",
          params: "d, limit",
          ask: "returns a list of the keys of `d` whose values are more than `limit`, in the order of the dictionary",
          call: `keys_above(${dictCode(ps)}, ${limit})`,
          printed: listText(ps.filter(([, v]) => v > limit).map(([key]) => key)),
          tests: `expect_equal(keys_above({"a": 5, "b": 1, "c": 9}, 4), ["a", "c"])\n    expect_equal(keys_above({"a": 1}, 1), [])\n    expect_equal(keys_above({}, 0), [])`,
          body: "out = []\n    for key in d:\n        if d[key] > limit:\n            out.append(key)\n    return out",
          start: "return []",
        },
        {
          name: "count_lengths",
          params: "words",
          ask: "returns a dictionary from each length of word in the list `words` to how many of the words have that length",
          call: `count_lengths(${listText(words)})`,
          printed: `{${lengths.map(([key, v]) => `${key}: ${v}`).join(", ")}}`,
          tests: `expect_equal(count_lengths(["ab", "cd", "efg"]), {2: 2, 3: 1})\n    expect_equal(count_lengths([]), {})`,
          body: "out = {}\n    for w in words:\n        out[len(w)] = out.get(len(w), 0) + 1\n    return out",
          start: "return {}",
        },
      ]);
      return program(
        `Define \`${spec.name}(${spec.params})\` that ${spec.ask}. Then print \`${spec.call}\`.`,
        {
          fileName: `${spec.name}.py`,
          starterCode: `def ${spec.name}(${spec.params}):\n    ${spec.start}\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `def ${spec.name}(${spec.params}):\n    ${spec.body}\n\n\nprint(${spec.call})\n`,
        [
          "Start with an empty dictionary or list to return.",
          "Loop over the dictionary or list, and add to what you return on each pass.",
        ],
      );
    },
  }),
];

export const generators = generated([...templates, ...reading]);
