import "server-only";
import { gapOf, number, quick, retry, short } from "@/content/make";
import { others } from "@/content/networking";
import { CITIES, given, NAMES, type Row, rowsOf, script, table } from "@/content/sql";
import { generated, type Generator } from "@/engine/learn/items";

type Rng = Parameters<Generator["make"]>[0];

type Item = { id: number; group: string; kind: string; value: number | null };

/** What a table of many rows for each of a few groups may be about. */
const SCENES = [
  { name: "sales", group: "shop", kind: "item", value: "amount", groups: CITIES, kinds: ["fan", "lamp", "clock"] },
  { name: "trips", group: "driver", kind: "vehicle", value: "km", groups: NAMES, kinds: ["bus", "van", "taxi"] },
  {
    name: "harvests",
    group: "farm",
    kind: "crop",
    value: "tonnes",
    groups: ["Hilltop", "Lakeside", "Orchard", "Valley"],
    kinds: ["rice", "wheat", "maize"],
  },
  {
    name: "calls",
    group: "agent",
    kind: "topic",
    value: "minutes",
    groups: NAMES,
    kinds: ["billing", "delivery", "refunds"],
  },
];

const sum = (values: (number | null)[]) => values.reduce<number>((a, b) => a + (b ?? 0), 0);
const known = (items: Item[]) => items.map((i) => i.value).filter((v) => v !== null);

function scene(rng: Rng, missing = 0) {
  const words = rng.pick(SCENES);
  const groups = rng
    .shuffle([...words.groups])
    .slice(0, 3)
    .sort();
  const sizes = rng.pick([
    [3, 2, 1],
    [1, 3, 2],
    [2, 1, 3],
    [2, 3, 2],
    [3, 1, 2],
  ]);
  const values = rng.shuffle(Array.from({ length: 16 }, (_, i) => (i + 2) * 5));
  const rows: Item[] = rng
    .shuffle(groups.flatMap((group, i) => Array.from({ length: sizes[i] }, () => group)))
    .map((group, i) => ({ id: i + 1, group, kind: rng.pick(words.kinds), value: values[i] }));
  const crowded = groups[sizes.indexOf(3)];
  for (const row of rng.shuffle(rows.filter((r) => r.group === crowded)).slice(0, missing)) row.value = null;
  const setup = table(
    words.name,
    ["id INTEGER PRIMARY KEY", `${words.group} TEXT`, `${words.kind} TEXT`, `${words.value} INTEGER`],
    rows.map((r): Row => [r.id, r.group, r.kind, r.value]),
  );
  const of = (group: string, keep: (item: Item) => boolean = () => true) =>
    rows.filter((r) => r.group === group && keep(r));
  return { ...words, groups, rows, setup, of };
}

/** Parents, each with two lists of children, whose lengths differ. */
const FAMILIES = [
  { parent: "teams", a: "players", b: "matches", value: "runs", names: ["Kites", "Mynas", "Owls"] },
  { parent: "clubs", a: "members", b: "events", value: "cost", names: ["Chess", "Drama", "Hiking"] },
  { parent: "wards", a: "nurses", b: "visits", value: "minutes", names: ["East", "North", "West"] },
  { parent: "buses", a: "seats", b: "tickets", value: "fare", names: ["Kaveri", "Narmada", "Tapti"] },
];
function family(rng: Rng) {
  const words = rng.pick(FAMILIES);
  const link = `${words.parent === "buses" ? "bus" : words.parent.slice(0, -1)}_id`;
  const counts = words.names.map(() => [rng.int(1, 3), rng.int(1, 3)]);
  const values: number[][] = counts.map(([, n]) => Array.from({ length: n }, () => rng.int(2, 12) * 10));
  let next = 0;
  const as = counts.flatMap(([n], p) => Array.from({ length: n }, (): Row => [++next, p + 1]));
  next = 0;
  const bs = values.flatMap((mine, p) => mine.map((v): Row => [++next, p + 1, v]));
  const setup = [
    table(
      words.parent,
      ["id INTEGER PRIMARY KEY", "name TEXT"],
      words.names.map((name, i): Row => [i + 1, name]),
    ),
    table(words.a, ["id INTEGER PRIMARY KEY", `${link} INTEGER REFERENCES ${words.parent} (id)`], as),
    table(
      words.b,
      ["id INTEGER PRIMARY KEY", `${link} INTEGER REFERENCES ${words.parent} (id)`, `${words.value} INTEGER`],
      bs,
    ),
  ];
  const joins = `FROM ${words.parent} AS p\nJOIN ${words.a} AS a ON a.${link} = p.id\nJOIN ${words.b} AS b ON b.${link} = p.id`;
  return { ...words, link, counts, values, setup, joins };
}

const templates: Generator[] = [
  // GROUP BY.
  quick({
    id: "sql.group-by.how-many",
    concept: "sql.group-by",
    slot: "gb-groups",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const s = scene(rng);
        const kinds = new Set(s.rows.map((r) => r.kind)).size;
        const pairs = new Set(s.rows.map((r) => `${r.group} ${r.kind}`)).size;
        const both = rng.int(0, 2) > 0;
        const n = both ? pairs : rng.int(0, 1) === 1 ? kinds : s.groups.length;
        const by = both ? `${s.group}, ${s.kind}` : n === kinds ? s.kind : s.group;
        if (both && (pairs === s.groups.length || pairs === s.rows.length)) return null;
        return {
          ...number("How many rows does this query give?", n, {
            code: script(s.setup, `SELECT ${by}, COUNT(*)\nFROM ${s.name}\nGROUP BY ${by};`),
            lang: "sql",
            run: "lines",
            explanation: both
              ? `One for each different pair of ${s.group} and ${s.kind} that is in the table: ${n}. Pairs that never occur make no group.`
              : `One for each different ${by}: ${n}, however many rows each has.`,
            hints: [
              "What must two rows agree on to be in one group?",
              "List the different values, or pairs of values.",
            ],
          }),
          wrong: others(n, [s.groups.length * kinds, s.rows.length, s.groups.length, 1, n + 1, n + 2]).slice(0, 3),
        };
      });
    },
  }),
  quick({
    id: "sql.group-by.aggregate-gap",
    concept: "sql.group-by",
    slot: "gb-groups",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const s = scene(rng, 1);
        const show = (f: (items: Item[]) => number | null) => given(s.groups.map((g): Row => [g, f(s.of(g))]));
        const fills = [
          { fill: "COUNT(*)", prints: show((items) => items.length), says: "It counts rows, with or without a value." },
          {
            fill: `COUNT(${s.value})`,
            prints: show((items) => known(items).length),
            says: "It counts the values, and passes over the NULL.",
          },
          {
            fill: `SUM(${s.value})`,
            prints: show((items) => sum(known(items))),
            says: "It adds up the values of each group and passes over the NULL.",
          },
          {
            fill: `MAX(${s.value})`,
            prints: show((items) => Math.max(...known(items))),
            says: "It is the greatest value in each group.",
          },
          {
            fill: `MIN(${s.value})`,
            prints: show((items) => Math.min(...known(items))),
            says: "It is the least value in each group.",
          },
          {
            fill: `COUNT(DISTINCT ${s.kind})`,
            prints: show((items) => new Set(items.map((i) => i.kind)).size),
            says: `It counts the different values of ${s.kind} in each group.`,
          },
        ];
        const right = rng.pick(fills);
        return gapOf(
          rng,
          script(s.setup, `SELECT ${s.group}, ____\nFROM ${s.name}\nGROUP BY ${s.group}\nORDER BY ${s.group};`),
          right,
          fills.filter((f) => f !== right),
          {
            lang: "sql",
            explanation: `\`${right.fill}\`. ${right.says}`,
            hints: [
              "Take one group and find its rows.",
              "Are the numbers small, like counts, or like the values themselves?",
            ],
          },
        );
      });
    },
  }),
  quick({
    id: "sql.group-by.filter",
    concept: "sql.group-by",
    slot: "gb-counts",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const s = scene(rng);
        const least = rng.int(4, 12) * 5;
        const n = s.rows.filter((r) => r.value! > least).length;
        if (n < 1 || n === s.rows.length) return null;
        const form = rng.pick([
          `COUNT(*) FILTER (WHERE ${s.value} > ${least})`,
          `SUM(CASE WHEN ${s.value} > ${least} THEN 1 ELSE 0 END)`,
        ]);
        return {
          ...number("What number does this query give?", n, {
            code: script(s.setup, `SELECT ${form}\nFROM ${s.name};`),
            lang: "sql",
            run: "stdout",
            explanation: `It counts the rows whose ${s.value} is over ${least}: ${n} of ${s.rows.length}. ${
              form.startsWith("SUM")
                ? "CASE gives 1 for each of them and 0 for the rest, and SUM adds them up."
                : "FILTER gives this one count a condition of its own."
            } There is no GROUP BY, so the whole table is one group.`,
            hints: [`How many values of ${s.value} are over ${least}?`, "Does it add the values up, or count rows?"],
          }),
          wrong: others(n, [
            s.rows.length,
            s.rows.length - n,
            sum(s.rows.map((r) => (r.value! > least ? r.value : 0))),
            n + 1,
            n - 1,
          ]).slice(0, 3),
        };
      });
    },
  }),
  short({
    id: "sql.group-by.rows",
    concept: "sql.group-by",
    slot: "gb-groups",
    seconds: 100,
    make(rng) {
      const s = scene(rng, 1);
      const [name, f, says] = rng.pick<[string, (items: Item[]) => number, string]>([
        ["SUM", (items) => sum(known(items)), "added up"],
        ["MAX", (items) => Math.max(...known(items)), "the greatest"],
        ["MIN", (items) => Math.min(...known(items)), "the least"],
      ]);
      const rows = s.groups.map((g): Row => [g, s.of(g).length, f(s.of(g))]);
      return rowsOf(
        script(
          s.setup,
          `SELECT ${s.group}, COUNT(*), ${name}(${s.value})\nFROM ${s.name}\nGROUP BY ${s.group}\nORDER BY ${s.group};`,
        ),
        given(rows),
        {
          explanation: `One row for each ${s.group}. COUNT(*) counts all its rows, the one with NULL too, and ${name} takes the values that are not NULL, ${says}.`,
          hints: [`Sort the rows by ${s.group} first, on paper.`, "Which of the two aggregates passes over the NULL?"],
        },
      );
    },
  }),
  short({
    id: "sql.group-by.distinct",
    concept: "sql.group-by",
    slot: "gb-counts",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const s = scene(rng, rng.int(0, 2));
        const who = rng.pick(s.groups);
        const mine = s.of(who);
        const kinds = new Set(mine.map((r) => r.kind)).size;
        const values = known(mine).length;
        const n = kinds + values;
        if (mine.length < 2 || kinds === mine.length) return null;
        return number("What number does this query give?", n, {
          code: script(
            s.setup,
            `SELECT COUNT(DISTINCT ${s.kind}) + COUNT(${s.value})\nFROM ${s.name}\nWHERE ${s.group} = '${who}';`,
          ),
          lang: "sql",
          run: "stdout",
          explanation: `${who} has ${mine.length} rows, with ${kinds} different ${kinds === 1 ? "value" : "values"} of ${s.kind} and ${values} of ${s.value} that ${values === 1 ? "is" : "are"} not NULL: ${kinds} + ${values} is ${n}.`,
          hints: [
            `Look only at the rows of ${who}.`,
            "One of the two counts different values, and the other passes over NULLs.",
          ],
        });
      });
    },
  }),

  // HAVING.
  quick({
    id: "sql.having.condition-gap",
    concept: "sql.having",
    slot: "hv-order",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const s = scene(rng);
        const line = rng.int(5, 14) * 5;
        const total = rng.int(8, 26) * 5;
        const keep = (f: (items: Item[]) => boolean) =>
          given(s.groups.filter((g) => f(s.of(g))).map((g): Row => [g])) || "none";
        const values = (items: Item[]) => items.map((i) => i.value!);
        const fills = [
          {
            fill: "COUNT(*) > 1",
            prints: keep((items) => items.length > 1),
            says: "It keeps the groups of two rows or more.",
          },
          {
            fill: "COUNT(*) = 1",
            prints: keep((items) => items.length === 1),
            says: "It keeps the groups of a single row.",
          },
          {
            fill: `SUM(${s.value}) > ${total}`,
            prints: keep((items) => sum(values(items)) > total),
            says: `It keeps the groups whose values add up to more than ${total}.`,
          },
          {
            fill: `SUM(${s.value}) < ${total}`,
            prints: keep((items) => sum(values(items)) < total),
            says: `It keeps the groups whose values add up to less than ${total}.`,
          },
          {
            fill: `MIN(${s.value}) > ${line}`,
            prints: keep((items) => Math.min(...values(items)) > line),
            says: `It keeps the groups with every value over ${line}, as even the least is.`,
          },
          {
            fill: `MAX(${s.value}) < ${line}`,
            prints: keep((items) => Math.max(...values(items)) < line),
            says: `It keeps the groups with every value under ${line}, as even the greatest is.`,
          },
        ];
        const right = rng.pick(fills);
        if (right.prints === "none") return null;
        return gapOf(
          rng,
          script(s.setup, `SELECT ${s.group}\nFROM ${s.name}\nGROUP BY ${s.group}\nHAVING ____\nORDER BY ${s.group};`),
          right,
          fills.filter((f) => f !== right),
          {
            lang: "sql",
            explanation: `\`${right.fill}\`. ${right.says}`,
            hints: [
              `Work out the count, the total, the least and the greatest for each ${s.group}.`,
              "The condition must hold for the groups given and fail for the rest.",
            ],
          },
        );
      });
    },
  }),
  quick({
    id: "sql.having.count",
    concept: "sql.having",
    slot: "hv-order",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const s = scene(rng);
        const least = rng.int(4, 12) * 5;
        const first = s.groups.filter((g) => s.of(g, (r) => r.value! > least).length >= 2).length;
        const after = s.groups.filter((g) => s.of(g).length >= 2).length;
        const any = s.groups.filter((g) => s.of(g, (r) => r.value! > least).length >= 1).length;
        if (first === after) return null;
        return {
          ...number("How many rows does this query give?", first, {
            code: script(
              s.setup,
              `SELECT ${s.group}, COUNT(*)\nFROM ${s.name}\nWHERE ${s.value} > ${least}\nGROUP BY ${s.group}\nHAVING COUNT(*) >= 2;`,
            ),
            lang: "sql",
            run: "lines",
            explanation: `WHERE drops every row of ${least} or less first. What is left makes ${any} ${any === 1 ? "group" : "groups"}, of which ${first} ${first === 1 ? "has" : "have"} two rows or more.`,
            hints: ["Cross out the rows that fail WHERE.", "Then count what is left in each group."],
          }),
          wrong: others(first, [after, any, s.rows.length, first + 1, first + 2, 3]).slice(0, 3),
        };
      });
    },
  }),
  short({
    id: "sql.having.rows",
    concept: "sql.having",
    slot: "hv-order",
    seconds: 100,
    make(rng) {
      return retry(() => {
        const s = scene(rng);
        const line = rng.int(5, 13) * 5;
        const inWhere = rng.int(0, 1) === 1;
        const rows = s.groups.flatMap((g): Row[] => {
          const mine = inWhere ? s.of(g, (r) => r.value! > line) : s.of(g);
          return mine.length && (inWhere || Math.max(...mine.map((r) => r.value!)) > line) ? [[g, mine.length]] : [];
        });
        const whole = s.groups.map((g): Row => [g, s.of(g).length]);
        if (rows.length === 0 || given(rows) === given(whole)) return null;
        return rowsOf(
          script(
            s.setup,
            `SELECT ${s.group}, COUNT(*)\nFROM ${s.name}\n${
              inWhere
                ? `WHERE ${s.value} > ${line}\nGROUP BY ${s.group}`
                : `GROUP BY ${s.group}\nHAVING MAX(${s.value}) > ${line}`
            }\nORDER BY ${s.group};`,
          ),
          given(rows),
          {
            explanation: inWhere
              ? `WHERE is asked of each row, so only the rows over ${line} are counted, and a ${s.group} with none of them has no group.`
              : `HAVING is asked of each group: is its greatest ${s.value} over ${line}? A group that stays keeps all its rows, small ones too.`,
            hints: [
              "Is the condition asked of a row or of a group?",
              inWhere ? "Count only the rows that pass." : "Count every row of the groups that pass.",
            ],
          },
        );
      });
    },
  }),
  short({
    id: "sql.having.zeros",
    concept: "sql.having",
    slot: "hv-zero",
    seconds: 100,
    make(rng) {
      const names = rng
        .shuffle([...NAMES])
        .slice(0, 4)
        .sort();
      const busy = rng.shuffle([1, 2, 3, 4]).slice(1);
      const [child, thing] = rng.pick([
        ["orders", "items"],
        ["loans", "books"],
        ["trips", "places"],
        ["bookings", "rooms"],
      ]);
      const words: Record<string, string[]> = {
        items: ["kite", "reel", "drum", "bell"],
        books: ["Emma", "Gora", "Kim", "Emil"],
        places: ["Goa", "Leh", "Agra", "Puri"],
        rooms: ["Neem", "Sal", "Teak", "Peepal"],
      };
      const to = [busy[0], busy[0], busy[1], busy[rng.int(0, 2)]];
      const star = rng.int(0, 1) === 1;
      const count = (id: number) => to.filter((x) => x === id).length;
      const rows = names.map((name, i): Row => [name, star ? Math.max(1, count(i + 1)) : count(i + 1)]);
      const lonely = names.filter((_, i) => count(i + 1) === 0);
      return rowsOf(
        script(
          table(
            "people",
            ["id INTEGER PRIMARY KEY", "name TEXT"],
            names.map((name, i): Row => [i + 1, name]),
          ),
          table(
            child,
            ["id INTEGER PRIMARY KEY", "person_id INTEGER REFERENCES people (id)", `${thing.slice(0, -1)} TEXT`],
            to.map((id, i): Row => [i + 11, id, words[thing][i]]),
          ),
          `SELECT p.name, COUNT(${star ? "*" : "c.id"})\nFROM people AS p\nLEFT JOIN ${child} AS c ON c.person_id = p.id\nGROUP BY p.id, p.name\nORDER BY p.name;`,
        ),
        given(rows),
        {
          explanation: `The LEFT JOIN keeps a row for ${lonely.join(" and ")}, with NULL for \`c.id\`. ${
            star ? "COUNT(*) counts rows, so it says 1, not 0." : "COUNT(c.id) passes over NULLs, so it says 0."
          }`,
          hints: [
            "Everyone has at least one row after the LEFT JOIN.",
            "Does this COUNT count rows, or values that are not NULL?",
          ],
        },
      );
    },
  }),

  // Fan-out.
  quick({
    id: "sql.fan-out.total",
    concept: "sql.fan-out",
    slot: "fo-doubles",
    seconds: 70,
    make(rng) {
      return retry(() => {
        const f = family(rng);
        const at = rng.int(0, 2);
        const real = sum(f.values[at]);
        const times = f.counts[at][0];
        if (times === 1) return null;
        return {
          ...number(`What total does this query give?`, real * times, {
            code: script(...f.setup, `SELECT SUM(b.${f.value})\n${f.joins}\nWHERE p.name = '${f.names[at]}';`),
            lang: "sql",
            run: "stdout",
            explanation: `${f.names[at]} has ${times} ${f.a}, and each of its ${f.b} is paired with every one of them, so its ${f.value}, ${f.values[at].join(" + ")}, which is ${real}, is counted ${times} times: ${real * times}.`,
            hints: [
              `How many ${f.a} has ${f.names[at]}, and which ${f.b}?`,
              `How many rows does each of the ${f.b} come in?`,
            ],
          }),
          wrong: others(real * times, [
            real,
            sum(f.values.flat()),
            real * f.counts[at][1],
            real * (times + 1),
            real + times,
            times * 10,
          ]).slice(0, 3),
        };
      });
    },
  }),
  quick({
    id: "sql.fan-out.count-gap",
    concept: "sql.fan-out",
    slot: "fo-fix",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const f = family(rng);
        const show = (g: (at: number) => number) => given(f.names.map((name, i): Row => [name, g(i)]));
        const countB = rng.int(0, 1) === 1;
        const right = {
          fill: `COUNT(DISTINCT ${countB ? "b" : "a"}.id)`,
          prints: show((i) => f.counts[i][countB ? 1 : 0]),
        };
        const wrong = [
          { fill: "COUNT(*)", prints: show((i) => f.counts[i][0] * f.counts[i][1]) },
          { fill: `COUNT(${countB ? "b" : "a"}.id)`, prints: show((i) => f.counts[i][0] * f.counts[i][1]) },
          { fill: `COUNT(DISTINCT ${countB ? "a" : "b"}.id)`, prints: show((i) => f.counts[i][countB ? 0 : 1]) },
          { fill: "COUNT(DISTINCT p.id)", prints: show(() => 1) },
        ];
        const what = countB ? f.b : f.a;
        return gapOf(
          rng,
          script(...f.setup, `SELECT p.name, ____\n${f.joins}\nGROUP BY p.id, p.name\nORDER BY p.name;`),
          right,
          wrong,
          {
            lang: "sql",
            explanation: `These are the numbers of ${what}. Each of the ${what} is repeated once for every one of the ${countB ? f.a : f.b}, but keeps its own id, so counting the different ids counts each once.`,
            hints: [
              `Count the ${f.a} and the ${f.b} of the first name.`,
              "The two joins have paired every one of the first with every one of the second.",
            ],
          },
        );
      });
    },
  }),
  short({
    id: "sql.fan-out.both",
    concept: "sql.fan-out",
    slot: "fo-doubles",
    seconds: 90,
    make(rng) {
      const f = family(rng);
      const rows = f.counts.reduce((n, [a, b]) => n + a * b, 0);
      return number("How many rows does this query give?", rows, {
        code: script(...f.setup, `SELECT p.name, a.id, b.id\n${f.joins};`),
        lang: "sql",
        run: "lines",
        explanation: `For each name, every one of its ${f.a} with every one of its ${f.b}: ${f.counts.map(([a, b]) => `${a} × ${b}`).join(" + ")} is ${rows}.`,
        hints: [
          `Count the ${f.a} and the ${f.b} of each name.`,
          "Nothing ties one list to the other, so they pair up in every way.",
        ],
      });
    },
  }),
  short({
    id: "sql.fan-out.fixed",
    concept: "sql.fan-out",
    slot: "fo-fix",
    seconds: 110,
    make(rng) {
      const f = family(rng);
      return rowsOf(
        script(
          ...f.setup,
          `SELECT p.name, COUNT(a.id), MAX(t.total)\nFROM ${f.parent} AS p\nJOIN ${f.a} AS a ON a.${f.link} = p.id\nJOIN (\n  SELECT ${f.link}, SUM(${f.value}) AS total\n  FROM ${f.b}\n  GROUP BY ${f.link}\n) AS t ON t.${f.link} = p.id\nGROUP BY p.id, p.name\nORDER BY p.name;`,
        ),
        given(f.names.map((name, i): Row => [name, f.counts[i][0], sum(f.values[i])])),
        {
          explanation: `The query in brackets has one row for each name, with its true total, so joining it repeats nothing. The ${f.a} are counted once each, and \`t.total\` is the same in every row of a group, so MAX just reads it.`,
          hints: [
            "Work the query in brackets out first. How many rows has it for each name?",
            `Then how many rows does each name have after joining its ${f.a}?`,
          ],
        },
      );
    },
  }),
];

export const generators = generated(templates);
