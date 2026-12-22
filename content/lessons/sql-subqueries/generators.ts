import "server-only";
import { gapOf, number, quick, retry, short } from "@/content/make";
import { others } from "@/content/networking";
import { CITIES, given, NAMES, type Row, rowsOf, script, table } from "@/content/sql";
import { generated, type Generator } from "@/engine/learn/items";

type Rng = Parameters<Generator["make"]>[0];

const SCENES = [
  { name: "sales", group: "shop", value: "amount", groups: CITIES, by: 10 },
  { name: "trips", group: "driver", value: "km", groups: NAMES, by: 5 },
  { name: "harvests", group: "farm", value: "tonnes", groups: ["Hilltop", "Lakeside", "Orchard", "Valley"], by: 2 },
  { name: "scores", group: "player", value: "points", groups: NAMES, by: 3 },
];

/** Three groups with six or seven rows among them, no value twice. */
function scene(rng: Rng) {
  const words = rng.pick(SCENES);
  const groups = rng
    .shuffle([...words.groups])
    .slice(0, 3)
    .sort();
  const sizes = rng.pick([
    [3, 2, 1],
    [1, 3, 2],
    [2, 2, 2],
    [2, 1, 3],
    [2, 3, 2],
  ]);
  const values = rng.shuffle(Array.from({ length: 14 }, (_, i) => (i + 2) * words.by));
  const rows = rng
    .shuffle(groups.flatMap((group, i) => Array.from({ length: sizes[i] }, () => group)))
    .map((group, i) => ({ id: i + 1, group, value: values[i] }));
  const setup = table(
    words.name,
    ["id INTEGER PRIMARY KEY", `${words.group} TEXT`, `${words.value} INTEGER`],
    rows.map((r): Row => [r.id, r.group, r.value]),
  );
  const of = (group: string) => rows.filter((r) => r.group === group).map((r) => r.value);
  return { ...words, groups, rows, setup, of };
}

const total = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const mean = (xs: number[]) => total(xs) / xs.length;

const PAIRS = [
  { parents: "buyers", children: "orders", link: "buyer_id", value: "amount" },
  { parents: "members", children: "loans", link: "member_id", value: "days" },
  { parents: "farmers", children: "fields", link: "farmer_id", value: "acres" },
  { parents: "singers", children: "songs", link: "singer_id", value: "plays" },
];

/** Four parents: one with several children, some with one and at least one with none, and a child with no parent. */
function pair(rng: Rng) {
  const words = rng.pick(PAIRS);
  const names = rng
    .shuffle([...NAMES])
    .slice(0, 4)
    .sort();
  const [busy, once, maybe] = rng.shuffle([1, 2, 3, 4]);
  const owners = rng.shuffle([busy, busy, once, null, rng.pick([busy, maybe, once])]);
  const values = rng.shuffle([10, 20, 30, 40, 50, 60, 70, 80]);
  const kids = owners.map((owner, i) => ({ id: i + 1, owner, value: values[i] }));
  const setup = [
    table(
      words.parents,
      ["id INTEGER PRIMARY KEY", "name TEXT"],
      names.map((name, i): Row => [i + 1, name]),
    ),
    table(
      words.children,
      ["id INTEGER PRIMARY KEY", `${words.link} INTEGER REFERENCES ${words.parents} (id)`, `${words.value} INTEGER`],
      kids.map((k): Row => [k.id, k.owner, k.value]),
    ),
  ];
  return { ...words, names, kids, setup, of: (at: number) => kids.filter((k) => k.owner === at + 1) };
}

/** A tree of six, each but the first under an earlier one. */
const TREES = [
  { name: "folders", link: "inside", things: ["home", "work", "photos", "music", "reports", "drafts"], word: "inside" },
  { name: "staff", link: "boss_id", things: ["Lata", "Omar", "Bina", "Zoya", "Kabir", "Ravi"], word: "under" },
  { name: "tasks", link: "part_of", things: ["launch", "design", "build", "tests", "docs", "review"], word: "part of" },
  { name: "places", link: "part_of", things: ["world", "Asia", "India", "Kerala", "Goa", "Kochi"], word: "part of" },
];
function tree(rng: Rng) {
  const words = rng.pick(TREES);
  const things = words.name === "places" ? words.things : [words.things[0], ...rng.shuffle(words.things.slice(1))];
  const parents =
    words.name === "places" ? [null, 1, 2, 3, 3, 4] : [null, 1, ...[2, 3, 4, 5].map((n) => rng.int(1, n))];
  const nodes = things.map((name, i) => ({ id: i + 1, parent: parents[i], name }));
  const setup = table(
    words.name,
    ["id INTEGER PRIMARY KEY", `${words.link} INTEGER REFERENCES ${words.name} (id)`, "name TEXT"],
    nodes.map((n): Row => [n.id, n.parent, n.name]),
  );
  /** A node and all below it, with depths, in the order the rounds find them. */
  const below = (id: number) => {
    const found = [{ ...nodes[id - 1], depth: 0 }];
    for (let i = 0; i < found.length; i++)
      for (const n of nodes) if (n.parent === found[i].id) found.push({ ...n, depth: found[i].depth + 1 });
    return found;
  };
  const above = (id: number) => {
    const found = [{ ...nodes[id - 1], depth: 0 }];
    while (found.at(-1)!.parent !== null)
      found.push({ ...nodes[found.at(-1)!.parent! - 1], depth: found.at(-1)!.depth + 1 });
    return found;
  };
  const query = (start: string, up: boolean, end: string) =>
    script(
      setup,
      `WITH RECURSIVE found AS (\n  SELECT id, ${words.link}, name, 0 AS depth\n  FROM ${words.name} WHERE name = '${start}'\n  UNION ALL\n  SELECT t.id, t.${words.link}, t.name, f.depth + 1\n  FROM found AS f\n  JOIN ${words.name} AS t ON ${up ? `t.id = f.${words.link}` : `t.${words.link} = f.id`}\n)\n${end}`,
    );
  return { ...words, nodes, below, above, query };
}

const templates: Generator[] = [
  // Subqueries.
  quick({
    id: "sql.subqueries.compare",
    concept: "sql.subqueries",
    slot: "sb-values",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const s = scene(rng);
        const who = rng.pick(s.groups);
        const all = s.rows.map((r) => r.value);
        const [name, of, says] = rng.pick<[string, (xs: number[]) => number, string]>([
          ["AVG", mean, "average"],
          ["MAX", (xs) => Math.max(...xs), "greatest"],
          ["MIN", (xs) => Math.min(...xs), "least"],
        ]);
        const whole = name === "AVG" && rng.int(0, 1) === 1;
        const line = of(whole ? all : s.of(who));
        const over = all.filter((v) => v > line).length;
        if (!Number.isInteger(line * 2) || over === 0) return null;
        const inner = `SELECT ${name}(${s.value}) FROM ${s.name}${whole ? "" : ` WHERE ${s.group} = '${who}'`}`;
        return {
          ...number("How many rows does this query give?", over, {
            code: script(s.setup, `SELECT id\nFROM ${s.name}\nWHERE ${s.value} > (\n  ${inner}\n);`),
            lang: "sql",
            run: "lines",
            explanation: `The brackets give one number, the ${says} ${s.value} ${whole ? "of all" : `for ${who}`}, which is ${line}. Of the ${all.length} rows, ${over} ${over === 1 ? "is" : "are"} over it, whoever they belong to.`,
            hints: [
              "Work out what is in the brackets first. It is one number.",
              "Then compare every row of the table with it.",
            ],
          }),
          wrong: others(over, [
            all.filter((v) => v >= line).length,
            all.length - over,
            s.of(who).filter((v) => v > line).length,
            over + 1,
            over + 2,
            all.length,
          ]).slice(0, 3),
        };
      });
    },
  }),
  quick({
    id: "sql.subqueries.exists-gap",
    concept: "sql.subqueries",
    slot: "sb-exists",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const p = pair(rng);
        const inner = `SELECT 1 FROM ${p.children} AS c WHERE c.${p.link} = p.id`;
        const line = rng.pick([25, 35, 45, 55]);
        const keep = (f: (at: number) => boolean) =>
          given(p.names.filter((_, i) => f(i)).map((n): Row => [n])) || "none";
        const fills = [
          {
            fill: `EXISTS (${inner})`,
            prints: keep((i) => p.of(i).length > 0),
            says: `It keeps those with one of the ${p.children} or more, once each.`,
          },
          {
            fill: `NOT EXISTS (${inner})`,
            prints: keep((i) => p.of(i).length === 0),
            says: `It keeps those with none of the ${p.children}, and the one with no ${p.link} does it no harm.`,
          },
          {
            fill: `EXISTS (${inner} AND c.${p.value} > ${line})`,
            prints: keep((i) => p.of(i).some((k) => k.value > line)),
            says: `It keeps those with at least one of the ${p.children} over ${line}.`,
          },
          {
            fill: `NOT EXISTS (${inner} AND c.${p.value} > ${line})`,
            prints: keep((i) => !p.of(i).some((k) => k.value > line)),
            says: `It keeps those with none of the ${p.children} over ${line}: every one they have is ${line} or less, or they have none.`,
          },
          { fill: `p.id NOT IN (SELECT ${p.link} FROM ${p.children})`, prints: "none", says: "" },
        ];
        const right = rng.pick(fills.slice(0, 4));
        if (right.prints === "none") return null;
        return gapOf(
          rng,
          script(...p.setup, `SELECT name\nFROM ${p.parents} AS p\nWHERE ____\nORDER BY name;`),
          right,
          fills.filter((f) => f !== right),
          {
            lang: "sql",
            explanation: `\`${right.fill}\`. ${right.says}`,
            hints: [
              `Next to each name, write the ${p.children} they have.`,
              "What do the names given share that the others do not?",
            ],
          },
        );
      });
    },
  }),
  short({
    id: "sql.subqueries.best-each",
    concept: "sql.subqueries",
    slot: "sb-values",
    seconds: 100,
    make(rng) {
      const s = scene(rng);
      const max = rng.int(0, 1) === 1;
      const rows = s.groups.map((g): Row => {
        const best = max ? Math.max(...s.of(g)) : Math.min(...s.of(g));
        return [g, s.rows.find((r) => r.value === best)!.id];
      });
      return rowsOf(
        script(
          s.setup,
          `SELECT ${s.group}, id\nFROM ${s.name} AS t\nWHERE ${s.value} = (\n  SELECT ${max ? "MAX" : "MIN"}(${s.value}) FROM ${s.name}\n  WHERE ${s.group} = t.${s.group}\n)\nORDER BY ${s.group};`,
        ),
        given(rows),
        {
          explanation: `The brackets use \`t.${s.group}\`, so they give the ${max ? "greatest" : "least"} ${s.value} of the row's own ${s.group}. The rows that have it are kept: one for each ${s.group}, as no value comes twice.`,
          hints: [
            `For each ${s.group}, find its ${max ? "greatest" : "least"} ${s.value}.`,
            "Which column is asked for beside it?",
          ],
        },
      );
    },
  }),
  short({
    id: "sql.subqueries.join-or-exists",
    concept: "sql.subqueries",
    slot: "sb-exists",
    seconds: 90,
    make(rng) {
      return retry(() => {
        const p = pair(rng);
        const linked = p.kids.filter((k) => k.owner !== null).length;
        const having = p.names.filter((_, i) => p.of(i).length > 0).length;
        const n = linked + having;
        return number("What number does this query give?", n, {
          code: script(
            ...p.setup,
            `SELECT\n  (SELECT COUNT(*) FROM ${p.parents} AS p\n   JOIN ${p.children} AS c ON c.${p.link} = p.id)\n  +\n  (SELECT COUNT(*) FROM ${p.parents} AS p\n   WHERE EXISTS (\n     SELECT 1 FROM ${p.children} AS c WHERE c.${p.link} = p.id\n   ));`,
          ),
          lang: "sql",
          run: "stdout",
          explanation: `The join has a row for each of the ${p.children} that has a ${p.link}: ${linked}. EXISTS keeps each of the ${p.parents} once however many they have: ${having}. Together that is ${n}.`,
          hints: [
            "Work the two pairs of brackets out one at a time.",
            `Someone with two of the ${p.children} comes twice in one of them and once in the other.`,
          ],
        });
      });
    },
  }),

  // Common table expressions.
  quick({
    id: "sql.ctes.counter",
    concept: "sql.ctes",
    slot: "ct-rounds",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const [start, by] = [rng.int(0, 5), rng.int(2, 5)];
        const limit = start + rng.int(9, 24);
        const made = [start];
        while (made.at(-1)! < limit) made.push(made.at(-1)! + by);
        const last = made.at(-1)!;
        const ask = rng.int(0, 1) === 1;
        const n = ask ? last : made.length;
        if (made.length < 4) return null;
        return {
          ...number("What number does this query give?", n, {
            code: script(
              `WITH RECURSIVE steps(n) AS (\n  SELECT ${start}\n  UNION ALL\n  SELECT n + ${by} FROM steps WHERE n < ${limit}\n)\nSELECT ${ask ? "MAX(n)" : "COUNT(*)"} FROM steps;`,
            ),
            lang: "sql",
            run: "stdout",
            explanation: `The rows are ${made.join(", ")}. The condition is on the number going in: ${made.at(-2)} is less than ${limit}, so it makes ${last}, and ${last} makes nothing.`,
            hints: [
              "Write the rows down, a round at a time.",
              `Which is the last number that is let in by \`n < ${limit}\`?`,
            ],
          }),
          wrong: others(
            n,
            ask
              ? [made.at(-2)!, limit, last + by, limit - 1, last - 1]
              : [made.length - 1, made.length + 1, made.length - 2, limit, last],
          ).slice(0, 3),
        };
      });
    },
  }),
  quick({
    id: "sql.ctes.tree-count",
    concept: "sql.ctes",
    slot: "ct-rounds",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const t = tree(rng);
        const up = rng.int(0, 2) === 0;
        const start = up ? rng.int(4, 6) : rng.int(1, 3);
        const found = up ? t.above(start) : t.below(start);
        if (found.length < 3) return null;
        const name = t.nodes[start - 1].name;
        const deepest = found.at(-1)!.depth;
        return {
          ...number("How many rows does this query give?", found.length, {
            code: t.query(name, up, "SELECT name FROM found;"),
            lang: "sql",
            run: "lines",
            explanation: `${up ? `It goes up from ${name}, to what each is ${t.word}` : `It goes down from ${name}, to all that is ${t.word} it at any depth`}: ${found.map((f) => f.name).join(", ")}. That is ${found.length}, ${name} itself among them.`,
            hints: [
              up
                ? "The join looks for the row that the last one points at."
                : "The join looks for rows that point at the last ones found.",
              "Does the first part's own row count?",
            ],
          }),
          wrong: others(found.length, [
            found.length - 1,
            6,
            deepest,
            (up ? t.below(start) : t.above(start)).length,
            5,
            4,
            2,
            7,
          ]).slice(0, 3),
        };
      });
    },
  }),
  quick({
    id: "sql.ctes.steps",
    concept: "sql.ctes",
    slot: "ct-steps",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const s = scene(rng);
        const totals = s.groups.map((g) => total(s.of(g)));
        const counts = s.groups.map((g) => s.of(g).length);
        const least = rng.int(1, 2);
        const kept = totals.filter((_, i) => counts[i] >= least);
        const [name, of] = rng.pick<[string, (xs: number[]) => number]>([
          ["MAX", (xs) => Math.max(...xs)],
          ["MIN", (xs) => Math.min(...xs)],
          ["SUM", total],
        ]);
        const n = of(kept);
        return {
          ...number("What number does this query give?", n, {
            code: script(
              s.setup,
              `WITH totals AS (\n  SELECT ${s.group}, SUM(${s.value}) AS total, COUNT(*) AS n\n  FROM ${s.name}\n  GROUP BY ${s.group}\n),\nkept AS (\n  SELECT total FROM totals WHERE n >= ${least}\n)\nSELECT ${name}(total) FROM kept;`,
            ),
            lang: "sql",
            run: "stdout",
            explanation: `The totals are ${s.groups.map((g, i) => `${g} ${totals[i]}`).join(", ")}. ${kept.length === 3 ? "All three are kept" : `Those of ${least} rows or more are kept: ${kept.join(" and ")}`}, and ${name} of them is ${n}.`,
            hints: ["Write out the rows of `totals`, then those of `kept`.", "The last query sees only `kept`."],
          }),
          wrong: others(n, [
            of(totals),
            of(s.rows.map((r) => r.value)),
            Math.max(...totals),
            Math.min(...totals),
            total(totals),
            kept.length,
            n + s.by,
          ]).slice(0, 3),
        };
      });
    },
  }),
  short({
    id: "sql.ctes.depths",
    concept: "sql.ctes",
    slot: "ct-rounds",
    seconds: 110,
    make(rng) {
      return retry(() => {
        const t = tree(rng);
        const up = rng.int(0, 2) === 0;
        const start = up ? rng.int(4, 6) : rng.int(1, 3);
        const found = up ? t.above(start) : t.below(start);
        if (found.length < 3 || found.length > 5) return null;
        const byDepth = Map.groupBy(found, (f) => f.depth);
        const name = t.nodes[start - 1].name;
        return rowsOf(
          t.query(name, up, "SELECT depth, COUNT(*)\nFROM found\nGROUP BY depth\nORDER BY depth;"),
          given([...byDepth].map(([depth, at]): Row => [depth, at.length])),
          {
            explanation: `${[...byDepth].map(([depth, at]) => `Depth ${depth}: ${at.map((a) => a.name).join(" and ")}.`).join(" ")} The next round finds nothing, so it is the last.`,
            hints: [
              "Depth 0 is the row that the first part gives.",
              up
                ? `Then follow \`${t.link}\` from row to row.`
                : `Then find the rows whose \`${t.link}\` is an id just found.`,
            ],
          },
        );
      });
    },
  }),
];

export const generators = generated(templates);
