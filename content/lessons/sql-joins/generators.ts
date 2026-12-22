import "server-only";
import { bug, gapOf, number, quick, retry, short } from "@/content/make";
import { others } from "@/content/networking";
import { CITIES, given, NAMES, type Row, rowsOf, script, table } from "@/content/sql";
import { generated, type Generator } from "@/engine/learn/items";

type Rng = Parameters<Generator["make"]>[0];

type Parent = { id: number; name: string };
type Child = { id: number; parent: number | null; thing: string; size: number };

/** A parent table and a child table that points at it, with a parent that has no child and a child that has no parent. */
const SCENES = [
  {
    parents: "customers",
    children: "orders",
    link: "customer_id",
    thing: "item",
    size: "price",
    things: ["kite", "reel", "drum", "bell", "lamp", "fan"],
  },
  {
    parents: "farmers",
    children: "fields",
    link: "farmer_id",
    thing: "crop",
    size: "acres",
    things: ["rice", "wheat", "maize", "millet", "cotton", "jute"],
  },
  {
    parents: "singers",
    children: "songs",
    link: "singer_id",
    thing: "title",
    size: "plays",
    things: ["Dawn", "Rain", "Home", "Road", "Light", "River"],
  },
  {
    parents: "owners",
    children: "pets",
    link: "owner_id",
    thing: "kind",
    size: "age",
    things: ["cat", "dog", "parrot", "rabbit", "tortoise", "goat"],
  },
];

function scene(rng: Rng) {
  const words = rng.pick(SCENES);
  const names = rng
    .shuffle([...NAMES])
    .slice(0, 4)
    .sort();
  const start = rng.int(1, 3);
  const parents: Parent[] = names.map((name, i) => ({ id: start + i, name }));
  const lonely = rng.pick(parents);
  const busy = parents.filter((p) => p !== lonely);
  const sizes = rng.shuffle(Array.from({ length: 18 }, (_, i) => i + 2));
  const things = rng.shuffle([...words.things]).slice(0, 5);
  const children: Child[] = things.map((thing, i) => ({
    id: 21 + i,
    parent: i === 4 ? null : i < 3 ? busy[i % 2].id : rng.pick(busy).id,
    thing,
    size: sizes[i],
  }));
  const setup = [
    table(
      words.parents,
      ["id INTEGER PRIMARY KEY", "name TEXT"],
      parents.map((p): Row => [p.id, p.name]),
    ),
    table(
      words.children,
      [
        "id INTEGER PRIMARY KEY",
        `${words.link} INTEGER REFERENCES ${words.parents} (id)`,
        `${words.thing} TEXT`,
        `${words.size} INTEGER`,
      ],
      rng.shuffle([...children]).map((c): Row => [c.id, c.parent, c.thing, c.size]),
    ),
  ];
  const nameOf = (id: number | null) => parents.find((p) => p.id === id)?.name ?? null;
  const of = (p: Parent) => children.filter((c) => c.parent === p.id);
  return { ...words, rows: parents, kids: children, setup, nameOf, of, lonely };
}

const text = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

const templates: Generator[] = [
  // Inner joins.
  quick({
    id: "sql.inner-joins.on-gap",
    concept: "sql.inner-joins",
    slot: "ij-pairs",
    seconds: 60,
    make(rng) {
      const s = scene(rng);
      const right = given(
        s.kids
          .filter((c) => c.parent !== null)
          .sort((a, b) => text(a.thing, b.thing))
          .map((c): Row => [c.thing, s.nameOf(c.parent)]),
      );
      const link = `c.${s.link}`;
      return gapOf(
        rng,
        script(
          ...s.setup,
          `SELECT c.${s.thing}, p.name\nFROM ${s.children} AS c\nJOIN ${s.parents} AS p ON ____\nORDER BY c.${s.thing};`,
        ),
        { fill: `p.id = ${link}`, prints: right },
        [`p.id = c.id`, `p.name = c.${s.thing}`, `p.id = p.id AND ${link} IS NULL`, `p.id <> ${link}`].map((fill) => ({
          fill,
          prints: "other rows",
        })),
        {
          lang: "sql",
          explanation: `\`${s.link}\` holds the id of a row of \`${s.parents}\`, so the two meet at \`p.id = ${link}\`. Each of the ${s.children} is then beside its own row of ${s.parents}, and the one with no ${s.link} is left out.`,
          hints: [
            `Which column of \`${s.children}\` points at \`${s.parents}\`?`,
            "A foreign key is joined to the key it points at.",
          ],
        },
      )!;
    },
  }),
  quick({
    id: "sql.inner-joins.count",
    concept: "sql.inner-joins",
    slot: "ij-pairs",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const s = scene(rng);
        const size = rng.int(6, 14);
        const pairs = s.kids.filter((c) => c.parent !== null);
        const over = pairs.filter((c) => c.size > size);
        const filtered = rng.int(0, 1) === 1;
        const n = filtered ? over.length : pairs.length;
        if (n === 0) return null;
        return {
          ...number("How many rows does this query give?", n, {
            code: script(
              ...s.setup,
              `SELECT p.name, c.${s.thing}\nFROM ${s.parents} AS p\nJOIN ${s.children} AS c ON c.${s.link} = p.id${filtered ? `\nWHERE c.${s.size} > ${size}` : ""};`,
            ),
            lang: "sql",
            run: "lines",
            explanation: `One row for each of the ${s.children} that has a partner: ${pairs.length}, as one has no ${s.link}.${
              filtered ? ` WHERE then keeps those over ${size}, which is ${n}.` : ""
            } ${s.lonely.name} has none and is not in the result.`,
            hints: [
              `Each of the ${s.children} is in one pair at most.`,
              filtered ? "Do the join first, and then the WHERE." : `Which ${s.children} find no partner?`,
            ],
          }),
          wrong: others(n, [5, 4, 6, n + 1, n - 1, 20, n + 2]).slice(0, 3),
        };
      });
    },
  }),
  quick({
    id: "sql.inner-joins.bug",
    concept: "sql.inner-joins",
    slot: "ij-pairs",
    seconds: 70,
    make(rng) {
      return retry(() => {
        const s = scene(rng);
        // Ids that overlap, so that the wrong join finds pairs too.
        const kids = s.kids.map((c, i) => ({ ...c, id: s.rows[0].id + i }));
        const query = (on: string) => [
          `SELECT c.${s.thing}, p.name`,
          `FROM ${s.children} AS c`,
          `JOIN ${s.parents} AS p`,
          `  ON p.id = c.${on}`,
          `ORDER BY c.${s.thing};`,
        ];
        const rows = (key: (c: Child) => number | null) =>
          given(
            [...kids]
              .sort((a, b) => text(a.thing, b.thing))
              .filter((c) => s.nameOf(key(c)) !== null)
              .map((c): Row => [c.thing, s.nameOf(key(c))]),
          );
        const should = rows((c) => c.parent);
        const does = rows((c) => c.id);
        if (should === does || does === "") return null;
        const setup = [
          s.setup[0],
          table(
            s.children,
            ["id INTEGER PRIMARY KEY", `${s.link} INTEGER REFERENCES ${s.parents} (id)`, `${s.thing} TEXT`],
            kids.map((c): Row => [c.id, c.parent, c.thing]),
          ),
        ];
        const code = script(...setup, query("id").join("\n"));
        const at = (line: string) => code.split("\n").lastIndexOf(line) + 1;
        const lines = query("id");
        return bug(
          rng,
          code,
          {
            line: at(lines[3]),
            to: `ON p.id = c.${s.link}`,
            others: [at(lines[0]), at(lines[1]), at(lines[2]), at(lines[4])],
          },
          should,
          does,
          {
            lang: "sql",
            explanation: `\`ON p.id = c.id\` pairs rows whose ids happen to be the same number. The column that points at \`${s.parents}\` is \`${s.link}\`. The database cannot tell, as both are whole numbers.`,
            hints: [
              "Every name and every word is real, but the pairs are wrong.",
              "Which line decides who is paired with whom?",
            ],
          },
        );
      });
    },
  }),
  short({
    id: "sql.inner-joins.multiply",
    concept: "sql.inner-joins",
    slot: "ij-pairs",
    seconds: 80,
    make(rng) {
      const [a, b] = rng.shuffle([...CITIES]).slice(0, 2);
      const [left, right] = rng.pick([
        ["cooks", "waiters"],
        ["bowlers", "batters"],
        ["trains", "buses"],
        ["doctors", "nurses"],
      ]);
      const counts = [rng.int(1, 3), rng.int(1, 2), rng.int(2, 3), rng.int(1, 3)];
      const rows = (n: number, m: number, from: number) =>
        rng.shuffle([...Array(n).fill(a), ...Array(m).fill(b)]).map((city, i): Row => [from + i, city]);
      const pairs = counts[0] * counts[2] + counts[1] * counts[3];
      return number("How many rows does this query give?", pairs, {
        code: script(
          table(left, ["id INTEGER PRIMARY KEY", "city TEXT"], rows(counts[0], counts[1], 1)),
          table(right, ["id INTEGER PRIMARY KEY", "city TEXT"], rows(counts[2], counts[3], 1)),
          `SELECT x.id, y.id\nFROM ${left} AS x\nJOIN ${right} AS y ON y.city = x.city;`,
        ),
        lang: "sql",
        run: "lines",
        explanation: `In ${a} ${counts[0]} meet ${counts[2]}, and in ${b} ${counts[1]} meet ${counts[3]}: ${counts[0]} × ${counts[2]} + ${counts[1]} × ${counts[3]} is ${pairs}. The city is a key on neither side, so the pairs multiply.`,
        hints: ["Take one city at a time.", "Every row of one table meets every row of the other from the same city."],
      });
    },
  }),
  short({
    id: "sql.inner-joins.rows",
    concept: "sql.inner-joins",
    slot: "ij-chains",
    seconds: 90,
    make(rng) {
      return retry(() => {
        const s = scene(rng);
        const who = rng.pick(s.rows.filter((p) => s.of(p).length > 0));
        const equal = rng.int(0, 1) === 1;
        const kept = s.kids
          .filter((c) => c.parent !== null && (equal ? c.parent === who.id : c.parent !== who.id))
          .sort((a, b) => b.size - a.size);
        if (kept.length < 2) return null;
        return rowsOf(
          script(
            ...s.setup,
            `SELECT p.name, c.${s.thing}\nFROM ${s.children} AS c\nJOIN ${s.parents} AS p ON p.id = c.${s.link}\nWHERE p.name ${equal ? "=" : "<>"} '${who.name}'\nORDER BY c.${s.size} DESC;`,
          ),
          given(kept.map((c): Row => [s.nameOf(c.parent), c.thing])),
          {
            explanation: `${who.name} has the id ${who.id}. The join puts a name beside each of the ${s.children} that has one, and WHERE keeps those ${equal ? "of" : "not of"} ${who.name}, sorted by ${s.size}, the highest first. A row with no ${s.link} has no partner, so it never reaches the WHERE.`,
            hints: [`What is ${who.name}'s id?`, `Sort by \`${s.size}\`, though it is not shown.`],
          },
        );
      });
    },
  }),

  // Outer joins.
  quick({
    id: "sql.outer-joins.kind-gap",
    concept: "sql.outer-joins",
    slot: "oj-keep",
    seconds: 60,
    make(rng) {
      const s = scene(rng);
      const pairs = s.kids.filter((c) => c.parent !== null).map((c): Row => [s.nameOf(c.parent), c.thing]);
      const left: Row[] = s.rows.filter((p) => s.of(p).length === 0).map((p) => [p.name, null]);
      const right: Row[] = s.kids.filter((c) => c.parent === null).map((c) => [null, c.thing]);
      const sorted = (rows: Row[]) =>
        given(
          [...rows].sort((a, b) => {
            const [x, y] = [a, b].map((r) => `${r[0] ?? "~"} ${r[1] ?? "~"}`);
            return text(x, y);
          }),
        );
      const fills = [
        { fill: "JOIN", prints: sorted(pairs) },
        { fill: "LEFT JOIN", prints: sorted([...pairs, ...left]) },
        { fill: "RIGHT JOIN", prints: sorted([...pairs, ...right]) },
        { fill: "FULL JOIN", prints: sorted([...pairs, ...left, ...right]) },
      ];
      const wanted = rng.pick(fills);
      const keeps: Record<string, string> = {
        JOIN: "Only pairs are here, with no NULL anywhere, so nothing without a partner was kept.",
        "LEFT JOIN": `${left[0][0]} is here with NULL, so rows of the left-hand table are kept, and ${right[0][1]}, which has no partner, is not.`,
        "RIGHT JOIN": `${right[0][1]} is here with NULL for a name, so rows of the right-hand table are kept, and ${left[0][0]}, who has no partner, is not.`,
        "FULL JOIN": `${left[0][0]} and ${right[0][1]} are both here with a NULL beside them, so the lonely rows of both tables are kept.`,
      };
      return gapOf(
        rng,
        script(
          ...s.setup,
          `SELECT p.name, c.${s.thing}\nFROM ${s.parents} AS p\n____ ${s.children} AS c ON c.${s.link} = p.id\nORDER BY p.name NULLS LAST, c.${s.thing} NULLS LAST;`,
        ),
        wanted,
        fills.filter((f) => f !== wanted),
        {
          lang: "sql",
          explanation: `${wanted.fill}. ${keeps[wanted.fill]}`,
          hints: [
            "Look for a NULL in the rows given, and which side it is on.",
            "Which rows of the two tables are not there?",
          ],
        },
      )!;
    },
  }),
  quick({
    id: "sql.outer-joins.count",
    concept: "sql.outer-joins",
    slot: "oj-keep",
    seconds: 60,
    make(rng) {
      const s = scene(rng);
      const pairs = s.kids.filter((c) => c.parent !== null).length;
      const lonely = s.rows.filter((p) => s.of(p).length === 0).length;
      const flip = rng.int(0, 1) === 1;
      const n = flip ? s.kids.length : pairs + lonely;
      const query = flip
        ? `SELECT c.${s.thing}, p.name\nFROM ${s.children} AS c\nLEFT JOIN ${s.parents} AS p ON p.id = c.${s.link};`
        : `SELECT p.name, c.${s.thing}\nFROM ${s.parents} AS p\nLEFT JOIN ${s.children} AS c ON c.${s.link} = p.id;`;
      return {
        ...number("How many rows does this query give?", n, {
          code: script(...s.setup, query),
          lang: "sql",
          run: "lines",
          explanation: flip
            ? `Each of the ${s.children} has one partner at most, and is kept with or without it, so the result has as many rows as \`${s.children}\`: ${n}.`
            : `${pairs} pairs, and then ${lonely === 1 ? "one row" : `${lonely} rows`} more, with NULL, for ${s.rows
                .filter((p) => s.of(p).length === 0)
                .map((p) => p.name)
                .join(" and ")}: ${n}.`,
          hints: ["Which table is on the left?", "Count the pairs, and then the rows on the left with no partner."],
        }),
        wrong: others(n, [pairs, s.rows.length, n + 1, n - 1, pairs + lonely + 1, 9]).slice(0, 3),
      };
    },
  }),
  short({
    id: "sql.outer-joins.on-or-where",
    concept: "sql.outer-joins",
    slot: "oj-on-where",
    seconds: 90,
    make(rng) {
      return retry(() => {
        const s = scene(rng);
        const size = rng.int(5, 14);
        const over = s.kids.filter((c) => c.parent !== null && c.size > size);
        const matched = new Set(over.map((c) => c.parent));
        const kept = over.length + s.rows.filter((p) => !matched.has(p.id)).length;
        if (over.length === 0 || kept === over.length) return null;
        const inOn = rng.int(0, 1) === 1;
        const n = inOn ? kept : over.length;
        return number("How many rows does this query give?", n, {
          code: script(
            ...s.setup,
            `SELECT p.name, c.${s.thing}\nFROM ${s.parents} AS p\nLEFT JOIN ${s.children} AS c\n  ON c.${s.link} = p.id${inOn ? " AND" : "\nWHERE"} c.${s.size} > ${size};`,
          ),
          lang: "sql",
          run: "lines",
          explanation: inOn
            ? `ON decides who is a partner: ${over.length} of the ${s.children} count. The ${s.rows.length - matched.size} of the ${s.parents} with no such partner are kept with NULL, which makes ${n}.`
            : `The join keeps everyone, and then WHERE asks whether \`c.${s.size} > ${size}\`. Where there was no partner that is NULL > ${size}, which is unknown, so those rows go. ${n === 1 ? "One is" : `${n} are`} left.`,
          hints: [
            "Is the condition part of deciding partners, or asked afterwards?",
            `What is \`c.${s.size}\` for a row that found no partner?`,
          ],
        });
      });
    },
  }),
  short({
    id: "sql.outer-joins.rows",
    concept: "sql.outer-joins",
    slot: "oj-on-where",
    seconds: 100,
    make(rng) {
      const s = scene(rng);
      const missing = rng.int(0, 2) === 0;
      const rows = s.rows.flatMap((p): Row[] => {
        const mine = s.of(p).sort((a, b) => text(a.thing, b.thing));
        return mine.length ? (missing ? [] : mine.map((c): Row => [p.name, c.thing])) : [[p.name, null]];
      });
      return rowsOf(
        script(
          ...s.setup,
          `SELECT p.name, c.${s.thing}\nFROM ${s.parents} AS p\nLEFT JOIN ${s.children} AS c ON c.${s.link} = p.id${missing ? "\nWHERE c.id IS NULL" : ""}\nORDER BY p.name, c.${s.thing};`,
        ),
        given(rows),
        {
          explanation: missing
            ? `Everyone is kept by the join, and only a row that found no partner has NULL for \`c.id\`, so WHERE leaves ${rows.map((r) => r[0]).join(" and ")}, with NULL for the ${s.thing}.`
            : `Each of the ${s.parents} comes once for each partner, and ${rows
                .filter((r) => r[1] === null)
                .map((r) => r[0])
                .join(
                  " and ",
                )}, with none, once with NULL. The one of the ${s.children} with no ${s.link} is on the right, so it is not kept.`,
          hints: [
            "Take the left-hand table row by row and find each one's partners.",
            "A row with no partner is kept, with NULL for the other table's columns.",
          ],
        },
      );
    },
  }),
];

export const generators = generated(templates);
