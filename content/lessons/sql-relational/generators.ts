import "server-only";
import { gapOf, number, quick, retry, short, word } from "@/content/make";
import { others } from "@/content/networking";
import { CITIES, given, NAMES, type Row, rowsOf, script, table, type Value } from "@/content/sql";
import { generated, type Generator } from "@/engine/learn/items";

type Rng = Parameters<Generator["make"]>[0];

/** A table of people, with ids from 1, some of whose values nobody knows. */
type Person = { id: number; name: string; city: string | null; age: number | null };
const people = (rng: Rng, n: number, missing = 0): Person[] => {
  const cities = rng.shuffle([...CITIES]).slice(0, 3);
  const ages = rng.shuffle(Array.from({ length: 40 }, (_, i) => i + 20)).slice(0, n);
  const rows: Person[] = rng
    .shuffle([...NAMES])
    .slice(0, n)
    .map((name, i) => ({ id: i + 1, name, city: rng.pick(cities), age: ages[i] }));
  for (const at of rng.shuffle(rows.map((_, i) => i)).slice(0, missing)) rows[at].age = null;
  return rows;
};
const TABLES = ["members", "staff", "guests", "patients", "players", "readers"];
const peopleTable = (name: string, rows: Person[]) =>
  table(
    name,
    ["id INTEGER PRIMARY KEY", "name TEXT", "city TEXT", "age INTEGER"],
    rows.map((r) => [r.id, r.name, r.city, r.age]),
  );

/** SQL's three truth values as numbers, so that AND is the smaller, OR the larger and NOT the opposite. */
const TRUTH = ["false", "NULL", "true"] as const;

const templates: Generator[] = [
  // Tables.
  quick({
    id: "sql.tables.quotes",
    concept: "sql.tables",
    slot: "tb-tables",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const rows = people(rng, 5);
        const name = rng.pick(TABLES);
        const city = rng.pick(rows).city!;
        const found = rows.filter((r) => r.city === city).map((r) => r.name);
        if (found.length === rows.length) return null;
        const wrong = [`"${city}"`, city, `'${city.toLowerCase()}'`, `'${city.toUpperCase()}'`];
        return gapOf(
          rng,
          script(peopleTable(name, rows), `SELECT name\nFROM ${name}\nWHERE city = ____\nORDER BY name;`),
          { fill: `'${city}'`, prints: found.sort().join("\n") },
          wrong.map((fill) => ({ fill, prints: "nothing" })),
          {
            lang: "sql",
            explanation: `Text goes in single quotes, as it was written: \`'${city}'\`. With double quotes or none, ${city} is the name of a column, and there is no such column. In other letters it is other text.`,
            hints: ["Is it a piece of text, or the name of a column?", "Capital and small letters differ in text."],
          },
        );
      });
    },
  }),
  quick({
    id: "sql.tables.types",
    concept: "sql.tables",
    slot: "tb-tables",
    seconds: 40,
    make(rng) {
      const kinds: [string, string, string][] = [
        ["how many pages a book has", "INTEGER", "It is a whole number, and adding up pages means something."],
        ["the loss of a training run, such as 1.94", "REAL", "It has a fraction, so INTEGER will not do."],
        ["a PIN code such as 012 345", "TEXT", "A number would lose the 0 at the front, and nobody adds PIN codes."],
        ["whether an order is paid", "BOOLEAN", "There are two answers, true and false."],
        ["a comment that a reader left", "TEXT", "It is words, of any length."],
        ["the temperature of a room, such as 21.5", "REAL", "It has a fraction, and an average of it means something."],
        ["how many seats a bus has", "INTEGER", "Seats are whole, and a sum of them means something."],
        ["a flight number such as AI 302", "TEXT", "It has letters in it, whatever it is called."],
        ["whether a parcel has arrived", "BOOLEAN", "There are two answers, true and false."],
        ["a vehicle's number plate", "TEXT", "It has letters and digits, and is never added up."],
      ];
      const [what, type, why] = rng.pick(kinds);
      const name = rng.pick(["notes", "records", "entries", "items"]);
      return {
        ...word(`A table \`${name}\` needs a column for ${what}. Which type suits it best?`, type, {
          check: `{"INTEGER": "INTEGER", "REAL": "REAL", "TEXT": "TEXT", "BOOLEAN": "BOOLEAN"}["${type}"]`,
          explanation: `${type}. ${why}`,
          hints: ["Is it a number that you might add up?", "Could it have a fraction, letters or a 0 at the front?"],
        }),
        wrong: ["INTEGER", "REAL", "TEXT", "BOOLEAN"].filter((t) => t !== type),
      };
    },
  }),
  quick({
    id: "sql.tables.row-count",
    concept: "sql.tables",
    slot: "tb-tables",
    seconds: 45,
    make(rng) {
      const name = rng.pick(["birds", "songs", "tools", "boats"]);
      const words: Record<string, string[]> = {
        birds: ["crow", "myna", "kite", "owl"],
        songs: ["dawn", "rain", "home", "road"],
        tools: ["saw", "file", "vice", "drill"],
        boats: ["raft", "punt", "dinghy", "ketch"],
      };
      const parts = Array.from({ length: 3 }, () => rng.int(1, 4));
      const inserts = parts.map(
        (n) =>
          `INSERT INTO ${name} (name, seen) VALUES ${Array.from({ length: n }, () => `('${rng.pick(words[name])}', ${rng.int(1, 9)})`).join(", ")};`,
      );
      const total = parts.reduce((a, b) => a + b, 0);
      return {
        ...number("How many rows does this query give?", total, {
          code: script(`CREATE TABLE ${name} (name TEXT, seen INTEGER);`, inserts.join("\n"), `SELECT * FROM ${name};`),
          lang: "sql",
          run: "lines",
          explanation: `Each bracket after VALUES is one row: ${parts.join(" + ")} is ${total}. Two rows that are alike are still two rows, as this table has no key.`,
          hints: ["Count the brackets after each VALUES.", "Rows that repeat are kept."],
        }),
        wrong: others(total, [3, total - 1, total + 1, total * 2, total + 2]),
      };
    },
  }),
  short({
    id: "sql.tables.columns-order",
    concept: "sql.tables",
    slot: "tb-tables",
    seconds: 75,
    make(rng) {
      const [a, b] = rng.shuffle([...NAMES]).slice(0, 2);
      const ids = rng.shuffle([1, 2]);
      const marks = [rng.int(30, 60), rng.int(61, 99)];
      const order = rng.pick([
        ["mark", "id", "name"],
        ["name", "mark", "id"],
        ["mark", "name", "id"],
      ]);
      const rows = [
        { id: ids[0], name: a, mark: marks[0] },
        { id: ids[1], name: b, mark: marks[1] },
      ];
      const source = (row: Record<string, Value>) =>
        `  (${order.map((c) => (typeof row[c] === "string" ? `'${row[c]}'` : row[c])).join(", ")})`;
      const shown = [...rows].sort((x, y) => x.id - y.id).map((r): Row => [r.name, r.mark]);
      return rowsOf(
        script(
          `CREATE TABLE results (id INTEGER, name TEXT, mark INTEGER);\nINSERT INTO results (${order.join(", ")}) VALUES\n${rows.map(source).join(",\n")};`,
          "SELECT name, mark\nFROM results\nORDER BY id;",
        ),
        given(shown),
        {
          explanation: `INSERT gives the columns in its own order, ${order.join(", ")}, so each value goes to the column named in its place. By id, ${shown[0][0]} comes first.`,
          hints: ["Which column does each value go to? Look after INSERT INTO.", "Whose id is 1?"],
        },
      );
    },
  }),

  // Keys.
  quick({
    id: "sql.keys.side",
    concept: "sql.keys",
    slot: "ky-keys",
    seconds: 45,
    make(rng) {
      const pairs: [string, string, string, string][] = [
        ["customers", "orders", "A customer places many orders", "each order is one customer's"],
        ["teams", "players", "A team has many players", "here each player is in one team"],
        ["cities", "shops", "A city has many shops", "each shop is in one city"],
        ["runs", "checkpoints", "A training run saves many checkpoints", "each checkpoint comes from one run"],
        ["albums", "tracks", "An album has many tracks", "each track is on one album"],
        ["buses", "seats", "A bus has many seats", "each seat is in one bus"],
      ];
      const many: [string, string, string][] = [
        ["actors", "films", "An actor is in many films, and a film has many actors"],
        ["recipes", "spices", "A recipe uses many spices, and a spice goes into many recipes"],
        ["pilots", "flights", "A pilot flies many flights, and a flight has two pilots or more"],
        ["tags", "photos", "A tag is on many photos, and a photo has many tags"],
      ];
      const ask = rng.pick([
        "Which table holds the foreign key?",
        "Where does the foreign key go?",
        "Which table should have the foreign key in it?",
      ]);
      if (rng.int(1, 3) === 1) {
        const [a, b, said] = rng.pick(many);
        return {
          ...word(`${said}. ${ask}`, "a third table", {
            check: `"a third table"`,
            explanation: `A third table, with a row for each pair of ${a} and ${b} that belong together and a foreign key to each. Neither side has only one of the other.`,
            hints: ["Does either side have just one of the other?", "A cell holds one value, never a list."],
          }),
          wrong: [a, b, "both tables"],
        };
      }
      const [one, lots, said, each] = rng.pick(pairs);
      return {
        ...word(`${said}, and ${each}. ${ask}`, lots, {
          check: `"${lots}"`,
          explanation: `${lots}. ${each[0].toUpperCase()}${each.slice(1)}, so there is one value to hold. The other side would need a list.`,
          hints: ["Which side has exactly one of the other?", "A cell holds one value, never a list."],
        }),
        wrong: [one, "both tables", "a third table"],
      };
    },
  }),
  quick({
    id: "sql.keys.refused-line",
    concept: "sql.keys",
    slot: "ky-keys",
    seconds: 60,
    make(rng) {
      const [parent, child, link] = rng.pick([
        ["shelves", "jars", "shelf_id"],
        ["rooms", "lamps", "room_id"],
        ["farms", "cows", "farm_id"],
        ["trays", "cups", "tray_id"],
      ]);
      const parents = rng.int(2, 3);
      const first = rng.int(1, 40);
      const rows = Array.from({ length: 5 }, (_, i) => [first + i, rng.int(1, parents)]);
      const bad = rng.int(1, 4);
      const repeats = rng.int(0, 1) === 1;
      if (repeats) rows[bad][0] = rows[rng.int(0, bad - 1)][0];
      else rows[bad][1] = parents + rng.int(1, 3);
      const start = 7;
      const line = start + bad;
      return {
        ...number("The database refuses one of these lines, and stops there. Which line is it?", line, {
          code: script(
            [
              `CREATE TABLE ${parent} (id INTEGER PRIMARY KEY);`,
              `CREATE TABLE ${child} (\n  id INTEGER PRIMARY KEY,\n  ${link} INTEGER REFERENCES ${parent} (id)\n);`,
              `INSERT INTO ${parent} (id) VALUES ${Array.from({ length: parents }, (_, i) => `(${i + 1})`).join(", ")};`,
              ...rows.map(([id, to]) => `INSERT INTO ${child} (id, ${link}) VALUES (${id}, ${to});`),
            ].join("\n"),
          ),
          lang: "sql",
          run: "line",
          explanation: repeats
            ? `Line ${line}: there is already a row with the id ${rows[bad][0]}, and \`id\` is the primary key. \`${link}\` may repeat as often as it likes.`
            : `Line ${line}: it points at ${link} ${rows[bad][1]}, and there are only ${parents} ${parent}. The foreign key refuses it.`,
          hints: [
            `Which ids are in \`${parent}\`? Does each \`${link}\` name one?`,
            `Is any \`id\` in \`${child}\` used twice?`,
          ],
        }),
        wrong: rng.shuffle(rows.map((_, i) => String(start + i)).filter((l) => l !== String(line))).slice(0, 3),
      };
    },
  }),
  short({
    id: "sql.keys.kind",
    concept: "sql.keys",
    slot: "ky-keys",
    seconds: 60,
    make(rng) {
      const makers = rng.shuffle(["Usha", "Hero", "Tata", "Atlas", "Bajaj"]).slice(0, 3);
      const things = rng.shuffle(["fan", "lamp", "cycle", "scooter", "pump", "motor"]).slice(0, 4);
      const rows = things.slice(0, 3).map((thing, i): Row => [i + 1, thing, rng.int(1, 3)]);
      const foreign = rng.int(0, 1) === 1;
      const id = foreign ? rng.int(4, 9) : rng.int(1, 3);
      const to = foreign ? rng.int(4, 9) : rng.int(1, 3);
      return word(
        "The last statement is refused. Which constraint refuses it: unique, which a primary key brings with it, or foreign key?",
        foreign ? "foreign key" : "unique",
        {
          accept: foreign ? ["foreign", "foreign key constraint"] : ["primary key", "primary", "unique constraint"],
          code: script(
            table(
              "makers",
              ["id INTEGER PRIMARY KEY", "name TEXT"],
              makers.map((name, i): Row => [i + 1, name]),
            ),
            table("goods", ["id INTEGER PRIMARY KEY", "name TEXT", "maker_id INTEGER REFERENCES makers (id)"], rows),
            `INSERT INTO goods (id, name, maker_id)\nVALUES (${id}, '${things[3]}', ${to});`,
          ),
          lang: "sql",
          run: "error",
          explanation: foreign
            ? `The foreign key: no maker has the id ${to}. The id ${id} is free, so the primary key has no complaint.`
            : `The primary key, which lets no two rows share a value: there is already a row with the id ${id}. Maker ${to} exists, so the foreign key is content.`,
          hints: [`Is there a maker ${to}?`, `Is the id ${id} already taken in \`goods\`?`],
        },
      );
    },
  }),

  // SELECT.
  quick({
    id: "sql.select.condition-gap",
    concept: "sql.select",
    slot: "se-where",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const rows = people(rng, 6);
        const name = rng.pick(TABLES);
        const age = rng.pick(rows).age!;
        const city = rng.pick(rows).city!;
        const run = (keep: (r: Person) => boolean) =>
          rows
            .filter(keep)
            .map((r) => r.name)
            .sort()
            .join("\n") || null;
        const fills = [
          { fill: `age > ${age} AND city = '${city}'`, prints: run((r) => r.age! > age && r.city === city) },
          { fill: `age > ${age} OR city = '${city}'`, prints: run((r) => r.age! > age || r.city === city) },
          { fill: `age >= ${age} AND city = '${city}'`, prints: run((r) => r.age! >= age && r.city === city) },
          { fill: `age >= ${age} AND city <> '${city}'`, prints: run((r) => r.age! >= age && r.city !== city) },
          { fill: `age < ${age} AND city = '${city}'`, prints: run((r) => r.age! < age && r.city === city) },
          { fill: `age <= ${age} OR city <> '${city}'`, prints: run((r) => r.age! <= age || r.city !== city) },
        ];
        const right = rng.pick(fills);
        if (!right.prints || right.prints.split("\n").length > 4) return null;
        return gapOf(
          rng,
          script(peopleTable(name, rows), `SELECT name\nFROM ${name}\nWHERE ____\nORDER BY name;`),
          right,
          fills.filter((f) => f !== right).map((f) => ({ ...f, prints: f.prints ?? "nothing" })),
          {
            lang: "sql",
            explanation: `\`${right.fill}\`. Try it on each row: ${rows.map((r) => `${r.name}, ${r.age}, ${r.city}`).join("; ")}. The rows where it is true are the ones given.`,
            hints: [
              "Take one name that is given and one that is not, and try each condition on them.",
              `Is the row with the age ${age} in or out?`,
            ],
          },
        );
      });
    },
  }),
  quick({
    id: "sql.select.order-gap",
    concept: "sql.select",
    slot: "se-order",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const rows = people(rng, 5);
        const name = rng.pick(TABLES);
        const by = (compare: (a: Person, b: Person) => number) =>
          given([...rows].sort(compare).map((r): Row => [r.city, r.name, r.age]));
        const text = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
        const fills = [
          { fill: "city, age", prints: by((a, b) => text(a.city!, b.city!) || a.age! - b.age!) },
          { fill: "city, age DESC", prints: by((a, b) => text(a.city!, b.city!) || b.age! - a.age!) },
          { fill: "city DESC, age", prints: by((a, b) => text(b.city!, a.city!) || a.age! - b.age!) },
          { fill: "city DESC, name", prints: by((a, b) => text(b.city!, a.city!) || text(a.name, b.name)) },
          { fill: "age, city", prints: by((a, b) => a.age! - b.age!) },
          { fill: "age DESC, city", prints: by((a, b) => b.age! - a.age!) },
          { fill: "city, name", prints: by((a, b) => text(a.city!, b.city!) || text(a.name, b.name)) },
        ];
        const right = rng.pick(fills);
        return gapOf(
          rng,
          script(peopleTable(name, rows), `SELECT city, name, age\nFROM ${name}\nORDER BY ____;`),
          right,
          fills.filter((f) => f !== right),
          {
            lang: "sql",
            explanation: `\`ORDER BY ${right.fill}\`. The first column sorts the rows, and the second only settles ties in the first. DESC turns round the column just before it and no other.`,
            hints: [
              "Which column runs in order from top to bottom?",
              "Within rows that share it, which way does the next one run?",
            ],
          },
        );
      });
    },
  }),
  quick({
    id: "sql.select.like",
    concept: "sql.select",
    slot: "se-where",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const pool =
          "tea coffee cocoa toffee cake coke crate treat eclair peach pear plum teacake cream latte melon".split(" ");
        const items = rng.shuffle([...pool]).slice(0, 7);
        const c = rng.pick(["c", "t", "p"]);
        const d = rng.pick(["e", "a"]);
        const [pattern, test, says] = rng.pick<[string, (s: string) => boolean, string]>([
          [`${c}%`, (s) => s.startsWith(c), `begins with ${c}`],
          [`%${d}`, (s) => s.endsWith(d), `ends with ${d}`],
          [`%${d}%`, (s) => s.includes(d), `has an ${d} anywhere in it`],
          [`_${d}%`, (s) => s[1] === d, `has ${d} as its second letter`],
        ]);
        const found = items.filter(test);
        if (found.length < 1 || found.length > 6) return null;
        return {
          ...number("How many rows does this query give?", found.length, {
            code: script(
              table(
                "menu",
                ["item TEXT"],
                items.map((item): Row => [item]),
              ),
              `SELECT item\nFROM menu\nWHERE item LIKE '${pattern}';`,
            ),
            lang: "sql",
            run: "lines",
            explanation: `\`'${pattern}'\` fits any item that ${says}: ${found.join(", ")}.`,
            hints: [
              "% stands for any text, even none, and _ for exactly one character.",
              "Try the pattern on each item.",
            ],
          }),
          wrong: others(found.length, [found.length + 1, found.length - 1, found.length + 2, 7, 0]),
        };
      });
    },
  }),
  short({
    id: "sql.select.and-or-count",
    concept: "sql.select",
    slot: "se-where",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const rows = people(rng, 6);
        const [one, two] = rng.shuffle([...new Set(rows.map((r) => r.city!))]);
        if (!two) return null;
        const age = rng.int(30, 50);
        const flat = rows.filter((r) => r.city === one || (r.city === two && r.age! < age)).length;
        const grouped = rows.filter((r) => (r.city === one || r.city === two) && r.age! < age).length;
        if (flat === grouped) return null;
        const brackets = rng.int(0, 1) === 1;
        const name = rng.pick(TABLES);
        const either = `city = '${one}' OR city = '${two}'`;
        return number("How many rows does this query give?", brackets ? grouped : flat, {
          code: script(
            peopleTable(name, rows),
            `SELECT name\nFROM ${name}\nWHERE ${brackets ? `(${either})` : either}\n  AND age < ${age};`,
          ),
          lang: "sql",
          run: "lines",
          explanation: brackets
            ? `The brackets are done first: from ${one} or ${two}, and then under ${age} whichever it is. That gives ${grouped}.`
            : `AND goes first: anyone from ${one}, whatever their age, or someone from ${two} who is under ${age}. That gives ${flat}.`,
          hints: ["AND binds tighter than OR.", "Which conditions does the age belong to here?"],
        });
      });
    },
  }),
  short({
    id: "sql.select.top",
    concept: "sql.select",
    slot: "se-order",
    seconds: 80,
    make(rng) {
      const rows = people(rng, 6);
      const name = rng.pick(TABLES);
      const down = rng.int(0, 1) === 1;
      const n = rng.int(2, 3);
      const out = rng.pick([...new Set(rows.map((r) => r.city!))]);
      const kept = rows.filter((r) => r.city !== out);
      const some = kept.length >= n ? kept : rows;
      const sorted = [...some].sort((a, b) => (down ? b.age! - a.age! : a.age! - b.age!)).slice(0, n);
      const where = some === kept ? `\nWHERE city <> '${out}'` : "";
      return rowsOf(
        script(
          peopleTable(name, rows),
          `SELECT name, age\nFROM ${name}${where}\nORDER BY age${down ? " DESC" : ""}\nLIMIT ${n};`,
        ),
        given(sorted.map((r): Row => [r.name, r.age])),
        {
          explanation: `${where ? `Those from ${out} go first. ` : ""}Then the ages are sorted, ${down ? "highest" : "lowest"} first, and only the first ${n} rows are kept: LIMIT is the last thing done.`,
          hints: ["WHERE, then ORDER BY, then LIMIT.", `Which way does ${down ? "DESC" : "a plain ORDER BY"} run?`],
        },
      );
    },
  }),

  // NULL.
  quick({
    id: "sql.null.logic",
    concept: "sql.null",
    slot: "nl-unknown",
    seconds: 45,
    make(rng) {
      const known = [
        { text: "3 > 2", value: 2 },
        { text: "5 < 1", value: 0 },
        { text: "4 = 4", value: 2 },
        { text: "'a' = 'b'", value: 0 },
      ];
      const column = rng.pick(["age", "loss", "price", "score"]);
      const unknown = { text: `${column} ${rng.pick([">", "<", "="])} ${rng.int(2, 9)}`, value: 1 };
      const sure = rng.pick(known);
      const both = rng.int(0, 1) === 1;
      const sides = rng.int(0, 1) === 1 ? [unknown, sure] : [sure, unknown];
      const negate = rng.int(0, 1) === 1;
      const inner = both ? Math.min(sides[0].value, sides[1].value) : Math.max(sides[0].value, sides[1].value);
      const value = negate ? 2 - inner : inner;
      const text = `${sides[0].text} ${both ? "AND" : "OR"} ${sides[1].text}`;
      const answer = TRUTH[value];
      return {
        ...word(`\`${column}\` is NULL. What does \`${negate ? `NOT (${text})` : text}\` give?`, answer, {
          check: `["false", "NULL", "true"][${negate ? "2 - " : ""}${both ? "min" : "max"}(${sides[0].value}, ${sides[1].value})]`,
          accept: answer === "NULL" ? ["unknown"] : undefined,
          explanation: `\`${unknown.text}\` is unknown and \`${sure.text}\` is ${TRUTH[sure.value]}, so \`${text}\` is ${TRUTH[inner]}${
            inner === 1
              ? ", as the answer depends on the value nobody knows"
              : ", whatever the unknown value turns out to be"
          }.${negate ? ` NOT ${TRUTH[inner]} is ${answer}.` : ""}`,
          hints: [
            "Put true in place of the unknown part, and then false.",
            "If the two agree, that is the answer. If not, it is NULL.",
          ],
        }),
        wrong: ["true", "false", "NULL", "an error"].filter((w) => w !== answer),
      };
    },
  }),
  quick({
    id: "sql.null.keep-gap",
    concept: "sql.null",
    slot: "nl-care",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const rows = people(rng, 5, 2);
        const name = rng.pick(TABLES);
        const age = rng.int(28, 50);
        const run = (keep: (r: Person) => boolean) =>
          rows
            .filter(keep)
            .map((r) => r.name)
            .sort()
            .join("\n") || "nothing";
        const has = (r: Person) => r.age !== null;
        const fills = [
          { fill: `age < ${age} OR age IS NULL`, prints: run((r) => !has(r) || r.age! < age) },
          { fill: `age < ${age}`, prints: run((r) => has(r) && r.age! < age) },
          { fill: `NOT age < ${age}`, prints: run((r) => has(r) && r.age! >= age) },
          { fill: `age < ${age} OR age = NULL`, prints: run((r) => has(r) && r.age! < age) },
          { fill: `age IS NOT NULL`, prints: run(has) },
          { fill: `age IS NULL`, prints: run((r) => !has(r)) },
          { fill: `NOT age < ${age} OR age IS NULL`, prints: run((r) => !has(r) || r.age! >= age) },
          { fill: `COALESCE(age, ${age}) > ${age}`, prints: run((r) => has(r) && r.age! > age) },
        ];
        const right = rng.pick([fills[0], fills[6], fills[2], fills[4]]);
        if (right.prints === "nothing") return null;
        return gapOf(
          rng,
          script(peopleTable(name, rows), `SELECT name\nFROM ${name}\nWHERE ____\nORDER BY name;`),
          right,
          fills.filter((f) => f !== right),
          {
            lang: "sql",
            explanation: `\`${right.fill}\`. A comparison with a NULL age is unknown, and so is its NOT, and WHERE keeps only what is true. The rows with no age are ${
              right.fill.includes("OR age IS NULL")
                ? "kept because IS NULL asks for them"
                : "left out, as they should be here"
            }.`,
            hints: ["Are the people of unknown age among the rows given?", "What does a comparison with NULL give?"],
          },
        );
      });
    },
  }),
  quick({
    id: "sql.null.not-count",
    concept: "sql.null",
    slot: "nl-unknown",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const rows = people(rng, 6, rng.int(1, 2));
        const name = rng.pick(TABLES);
        const age = rng.int(28, 50);
        const under = rows.filter((r) => r.age !== null && r.age < age).length;
        const over = rows.filter((r) => r.age !== null && r.age >= age).length;
        const missing = rows.length - under - over;
        if (over === 0 || under === 0) return null;
        const form = rng.pick([`NOT (age < ${age})`, `age >= ${age}`]);
        const wrong = [over + missing, under, rows.length, over + 1, under + missing, over - 1];
        return {
          ...number(`How many rows does this query give?`, over, {
            code: script(peopleTable(name, rows), `SELECT name\nFROM ${name}\nWHERE ${form};`),
            lang: "sql",
            run: "lines",
            explanation: `${over}: those whose age is known and is ${age} or more. The ${missing === 1 ? "row" : `${missing} rows`} with no age ${missing === 1 ? "is" : "are"} neither under ${age} nor not under it, as the comparison is unknown.`,
            hints: ["What is the condition for a row whose age is NULL?", "WHERE keeps a row only when it is true."],
          }),
          wrong: others(over, wrong).slice(0, 3),
        };
      });
    },
  }),
  short({
    id: "sql.null.sum",
    concept: "sql.null",
    slot: "nl-care",
    seconds: 80,
    make(rng) {
      const names = rng
        .shuffle([...NAMES])
        .slice(0, 3)
        .sort();
      const rows = names.map((name) => ({
        name,
        base: rng.int(20, 60) * 10,
        bonus: (rng.int(1, 9) * 10) as number | null,
      }));
      const empty = rng.int(0, 2);
      rows[empty].bonus = null;
      const filled = rng.int(0, 1) === 1;
      const sum = filled ? "base + COALESCE(bonus, 0)" : "base + bonus";
      return rowsOf(
        script(
          table(
            "pay",
            ["name TEXT", "base INTEGER", "bonus INTEGER"],
            rows.map((r): Row => [r.name, r.base, r.bonus]),
          ),
          `SELECT name, ${sum} AS total\nFROM pay\nORDER BY name;`,
        ),
        given(rows.map((r): Row => [r.name, r.bonus === null ? (filled ? r.base : null) : r.base + r.bonus])),
        {
          explanation: filled
            ? `COALESCE puts 0 in place of the missing bonus, so ${rows[empty].name} gets the base alone, ${rows[empty].base}.`
            : `${rows[empty].name} has no bonus on record, and a number plus something unknown is unknown: NULL, not ${rows[empty].base}.`,
          hints: [
            `What is ${rows[empty].base} + NULL?`,
            filled
              ? "COALESCE gives the first of its values that is not NULL."
              : "Is there anything here that puts a 0 in its place?",
          ],
        },
      );
    },
  }),
];

export const generators = generated(templates);
