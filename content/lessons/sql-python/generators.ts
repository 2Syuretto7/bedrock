import "server-only";
import { gapOf, number, output, quick, retry, short } from "@/content/make";
import { others } from "@/content/networking";
import { CITIES, given, NAMES, type Row, rowsOf, script, table } from "@/content/sql";
import { generated, type Generator } from "@/engine/learn/items";

type Rng = Parameters<Generator["make"]>[0];

const pyRow = (row: readonly (string | number)[]) =>
  `(${row.map((v) => (typeof v === "number" ? v : `"${v}"`)).join(", ")}${row.length === 1 ? "," : ""})`;
const shownRow = (row: readonly (string | number)[]) =>
  `(${row.map((v) => (typeof v === "number" ? v : `'${v}'`)).join(", ")}${row.length === 1 ? "," : ""})`;

/** Some people with their cities, and the start of a program that has them in a database. */
function people(rng: Rng, count: number, cities = 2) {
  const names = rng.shuffle([...NAMES]).slice(0, count);
  const places = rng.shuffle([...CITIES]).slice(0, cities);
  const rows = names.map((name, i): [string, string] => [name, i < cities ? places[i] : rng.pick(places)]);
  const setup = `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE people (name TEXT, city TEXT)")
db.executemany("INSERT INTO people (name, city) VALUES (?, ?)", [
${rows.map((row) => `    ${pyRow(row)},`).join("\n")}
])
db.commit()
`;
  return { rows, places, setup };
}

const THINGS = [
  { list: "runs", one: "run", part: "owner" },
  { list: "orders", one: "order", part: "customer" },
  { list: "chats", one: "chat", part: "last message" },
  { list: "books", one: "book", part: "author" },
  { list: "photos", one: "photo", part: "album" },
];

const templates: Generator[] = [
  // Drivers.
  quick({
    id: "sql.drivers.glued",
    concept: "sql.drivers",
    slot: "dr-glue",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const { rows, setup } = people(rng, rng.int(4, 6));
        const [first, second] = rows;
        const typed = rng.pick([
          { text: "x' OR 1 = 1 --", finds: () => true, means: "a condition that is true of every row" },
          {
            text: `${first[0]}' OR name = '${second[0]}`,
            finds: (row: string[]) => row[0] === first[0] || row[0] === second[0],
            means: "a condition with two names in it",
          },
          {
            text: `x' OR city = '${second[1]}`,
            finds: (row: string[]) => row[1] === second[1],
            means: "a condition on the city",
          },
          {
            text: `x' OR name <> '${first[0]}`,
            finds: (row: string[]) => row[0] !== first[0],
            means: "a condition that is true of all the others",
          },
        ]);
        const glued = rng.int(0, 3) > 0;
        const finds = rows.filter(typed.finds).length;
        const right = glued ? finds : 0;
        const wrong = others(right, [glued ? 0 : finds, rows.length, 1, rows.length - 1, 2, 3]).slice(0, 3);
        if (wrong.length < 3) return null;
        const query = glued
          ? `found = db.execute(f"SELECT name FROM people WHERE name = '{typed}'").fetchall()`
          : `found = db.execute("SELECT name FROM people WHERE name = ?", (typed,)).fetchall()`;
        return {
          ...number("What number does this program print?", right, {
            code: `${setup}\ntyped = "${typed.text}"\n${query}\nprint(len(found))\n`,
            run: { value: "len(found)" },
            explanation: glued
              ? `The text is glued in, so its quote ends the name and the rest is read as SQL: ${typed.means}. It finds ${right}.`
              : "The text goes beside the SQL, as a parameter, so it is compared with the names as it stands, quote and all. Nobody has such a name, so it finds 0.",
            hints: [
              "Does the text become part of the SQL, or go beside it?",
              glued ? "Write out the query with the text in it." : "Is there a person with exactly this name?",
            ],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "sql.drivers.fetch",
    concept: "sql.drivers",
    slot: "dr-use",
    seconds: 60,
    make(rng) {
      const { rows, places, setup } = people(rng, 4);
      const missing = rng.pick(CITIES.filter((city) => !places.includes(city)));
      const city = rng.int(0, 3) === 0 ? missing : rng.pick(places);
      const found = rows.filter((row) => row[1] === city).sort((a, b) => (a[0] < b[0] ? -1 : 1));
      const one = rng.int(0, 1) === 1;
      const both = rng.int(0, 1) === 1;
      const shown = found.map((row) => (both ? row : [row[0]]));
      const first = shown[0];
      const right = one ? (first ? shownRow(first) : "None") : `[${shown.map(shownRow).join(", ")}]`;
      const wrong = [
        one ? `[${shown.map(shownRow).join(", ")}]` : first ? shownRow(first) : "None",
        first ? first.map((v) => (first.length > 1 ? `'${v}'` : v)).join(", ") : "()",
        first
          ? `[${shown.map((row) => (row.length > 1 ? `[${row.map((v) => `'${v}'`).join(", ")}]` : `'${row[0]}'`)).join(", ")}]`
          : "[None]",
        "None",
        "[()]",
      ].filter((w, i, all) => w !== right && all.indexOf(w) === i);
      return {
        ...output(
          `${setup}\nrows = db.execute("SELECT ${both ? "name, city" : "name"} FROM people WHERE city = ? ORDER BY name", ("${city}",))\nprint(rows.${one ? "fetchone" : "fetchall"}())\n`,
          right,
          {
            explanation: one
              ? first
                ? `fetchone gives the first row by name, as a tuple${both ? "" : ", even when it holds one value"}: ${right}.`
                : `Nobody is from ${city}, and fetchone says so with None.`
              : `fetchall gives a list of tuples, one for each row found${first ? "" : ", and here there is none"}: ${right}.`,
            hints: [
              "Which rows does the query find?",
              "In what does Python get a row, and in what does it get several?",
            ],
          },
        ),
        wrong: wrong.slice(0, 3),
      };
    },
  }),
  quick({
    id: "sql.drivers.values",
    concept: "sql.drivers",
    slot: "dr-use",
    seconds: 70,
    make(rng) {
      return retry(() => {
        const { rows, setup } = people(rng, rng.int(3, 5));
        const [name, city] = rng.pick(rows);
        const count = rows.filter((row) => row[1] === city).length;
        const kind = rng.pick(["one", "two", "swapped"] as const);
        const error = "ProgrammingError";
        const ask =
          kind === "one"
            ? { where: "city = ?", right: "(city,)", finds: count, wrong: ["(city)", "(name,)", "(city, name)", "()"] }
            : kind === "two"
              ? {
                  where: "city = ? AND name = ?",
                  right: "(city, name)",
                  finds: 1,
                  wrong: ["(name, city)", "(city,)", "(city + name,)", "(name,)"],
                }
              : {
                  where: "name = ? AND city = ?",
                  right: "(name, city)",
                  finds: 1,
                  wrong: ["(city, name)", "(name,)", "(name + city,)", "(city,)"],
                };
        // What each wrong fill prints: an error for the wrong number of values, and 0 for the wrong ones.
        const marks = kind === "one" ? 1 : 2;
        const values = (fill: string) =>
          fill === "(city)"
            ? city.length
            : fill === "()"
              ? 0
              : fill.split(",").filter((part) => part.replace(/[()\s]/g, "")).length;
        return gapOf(
          rng,
          `${setup}
name, city = "${name}", "${city}"
try:
    row = db.execute("SELECT COUNT(*) FROM people WHERE ${ask.where}", ____).fetchone()
    print(row[0])
except sqlite3.${error}:
    print("the wrong number of values")
`,
          { fill: ask.right, prints: String(ask.finds) },
          ask.wrong.map((fill) => ({ fill, prints: values(fill) === marks ? "0" : "the wrong number of values" })),
          {
            explanation: `The values go in a tuple, one for each mark and in the order of the marks: \`${ask.right}\`.${kind === "one" ? " Without the comma, (city) is a text, and its letters are counted as values." : " The other way round, a name is compared with a city, and nobody is found."}`,
            hints: ["How many marks are there, and what is each compared with?", "What makes a tuple a tuple?"],
          },
        );
      });
    },
  }),
  short({
    id: "sql.drivers.blocks",
    concept: "sql.drivers",
    slot: "dr-use",
    seconds: 100,
    make(rng) {
      return retry(() => {
        const start = rng.shuffle([...NAMES]).slice(0, 6);
        const there = start.slice(0, rng.int(1, 3));
        const fresh = start.slice(there.length);
        const blocks: string[][] = [
          [fresh[0], ...(rng.int(0, 1) ? [rng.pick(there)] : [])],
          [fresh[1], fresh[2]].slice(0, rng.int(1, 2)),
          rng.shuffle([fresh[rng.int(0, 1)], fresh[3] ?? "Zoya"]),
        ];
        const now = new Set(there);
        const kept: boolean[] = [];
        for (const block of blocks) {
          const good = block.every((name, i) => !now.has(name) && block.indexOf(name) === i);
          if (good) for (const name of block) now.add(name);
          kept.push(good);
        }
        if (kept.every(Boolean) || !kept.some(Boolean)) return null;
        const list = (names: string[]) => `[${names.map((name) => `"${name}"`).join(", ")}]`;
        const refused = blocks.filter((_, i) => !kept[i]).map((block) => block.join(" and "));
        return number("What number does this program print?", now.size, {
          code: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE people (name TEXT PRIMARY KEY)")
db.executemany("INSERT INTO people (name) VALUES (?)", [
    ${there.map((name) => `("${name}",)`).join(", ")},
])
db.commit()

blocks = [
${blocks.map((block) => `    ${list(block)},`).join("\n")}
]
for names in blocks:
    try:
        with db:
            for name in names:
                db.execute("INSERT INTO people (name) VALUES (?)", (name,))
    except sqlite3.IntegrityError:
        print("refused")

count = db.execute("SELECT COUNT(*) FROM people").fetchone()[0]
print(count)
`,
          run: { value: "count" },
          explanation: `Each block is one transaction. A name that is there already raises, and all of its block is rolled back: ${refused.join(", and ")}. That leaves ${[...now].join(", ")}, which is ${now.size}.`,
          hints: [
            "Which block has a name that is in the table when it comes?",
            "What becomes of the other name in such a block?",
          ],
        });
      });
    },
  }),

  // Round trips.
  quick({
    id: "sql.round-trips.count",
    concept: "sql.round-trips",
    slot: "rt-count",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const thing = rng.pick(THINGS);
        const n = rng.pick([20, 25, 30, 40, 50, 60, 80, 100]);
        const each = rng.int(1, 3);
        const parts = [thing.part, "tags", "latest comment"].slice(0, each);
        const right = 1 + n * each;
        const wrong = others(right, [n * each, n + each, 1 + each, 1 + n, n, 2 * n, right + n]).slice(0, 3);
        if (wrong.length < 3) return null;
        const said = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`;
        return {
          ...number(
            `A page asks for the latest ${n} ${thing.list} in one query. Then, in a loop, it asks for each ${thing.one}'s ${said}${each > 1 ? ", with a query for each of them" : ""}. How many queries does it send?`,
            right,
            {
              check: `1 + ${n} * ${each}`,
              explanation: `One for the list, and ${each === 1 ? "one" : each} for each of the ${n}: 1 + ${n}${each === 1 ? "" : ` × ${each}`} = ${right}. With joins the whole page could be one.`,
              hints: ["How many go out inside the loop, each time round?", "And one went out before it."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "sql.round-trips.time",
    concept: "sql.round-trips",
    slot: "rt-count",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const trip = rng.pick([1, 2, 5, 10, 20]);
        const size = rng.pick([50, 100, 200, 500]);
        const rows = size * rng.int(4, 20);
        const batched = rng.int(0, 1) === 1;
        const sent = batched ? rows / size : rows;
        const right = (sent * trip) / 1000;
        const wrong = others(right, [
          (rows * trip) / 1000,
          (rows / size) * trip,
          (size * trip) / 1000,
          (rows * trip) / 100,
          right * 10,
          right / 10,
          trip / 1000,
        ]).slice(0, 3);
        if (wrong.length < 3 || right < 0.02) return null;
        return {
          ...number(
            `A program writes ${rows} rows to a database ${trip} ms away, there and back, ${batched ? `${size} rows to a statement` : "one row to a statement"}, each statement waiting for the last. How many seconds go in round trips?`,
            right,
            {
              check: `${rows} / ${batched ? size : 1} * ${trip} / 1000`,
              explanation: batched
                ? `${rows} ÷ ${size} is ${sent} statements, and ${sent} × ${trip} ms is ${right} s. One row at a time it would be ${(rows * trip) / 1000} s.`
                : `${rows} statements of ${trip} ms each are ${right} s of waiting, whatever the database does. With ${size} rows to a statement it would be ${((rows / size) * trip) / 1000} s.`,
              hints: ["How many statements are sent?", "The answer is in seconds."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "sql.round-trips.sent",
    concept: "sql.round-trips",
    slot: "rt-count",
    seconds: 100,
    make(rng) {
      return retry(() => {
        const owners = rng.int(2, 4);
        const runs = Array.from({ length: rng.int(5, 8) }, () => rng.int(1, owners));
        const kinds = new Set(runs).size;
        const way = rng.pick(["each", "known", "join"] as const);
        if (way === "known" && kinds === runs.length) return null;
        const right = way === "each" ? 1 + runs.length : way === "known" ? 1 + kinds : 1;
        const body = {
          each: `for owner in owners:
    name = db.execute("SELECT name FROM people WHERE id = ?", (owner,)).fetchone()[0]
    page.append(name)`,
          known: `known = {}
for owner in owners:
    if owner not in known:
        known[owner] = db.execute("SELECT name FROM people WHERE id = ?", (owner,)).fetchone()[0]
    page.append(known[owner])`,
          join: `for (name,) in db.execute("SELECT p.name FROM runs AS r JOIN people AS p ON p.id = r.owner_id"):
    page.append(name)`,
        }[way];
        return number("What number does this program print?", right, {
          code: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE people (id INTEGER PRIMARY KEY, name TEXT)")
db.execute("CREATE TABLE runs (id INTEGER PRIMARY KEY, owner_id INTEGER)")
db.executemany("INSERT INTO people (name) VALUES (?)", [
    ${NAMES.slice(0, owners)
      .map((name) => `("${name}",)`)
      .join(", ")},
])
db.executemany("INSERT INTO runs (owner_id) VALUES (?)", [
    ${runs.map((n) => `(${n},)`).join(", ")},
])
db.commit()

sent = []
db.set_trace_callback(sent.append)  # called with each query that is sent

${way === "join" ? "" : `owners = [owner for (owner,) in db.execute("SELECT owner_id FROM runs")]\n`}page = []
${body}

print(len(sent))
`,
          run: { value: "len(sent)" },
          explanation: {
            each: `One query for the list, and one for each of its ${runs.length} runs, though some have the same owner: ${right}.`,
            known: `One query for the list, and one for each owner that is not known yet. The ${runs.length} runs have ${kinds} different owners, so 1 + ${kinds} is ${right}. It is a small cache.`,
            join: `The loop goes over the rows of one query, so only one is sent, however many rows it gives.`,
          }[way],
          hints: [
            "Which line sends a query, and how often is it reached?",
            "Look out for a query before the loop, and for an if inside it.",
          ],
        });
      });
    },
  }),
  short({
    id: "sql.round-trips.pool",
    concept: "sql.round-trips",
    slot: "rt-pool",
    seconds: 80,
    make(rng) {
      return retry(() => {
        const held = rng.pick([4, 5, 8, 10, 20, 25, 40, 50, 100, 200, 250]);
        if (rng.int(0, 1)) {
          const size = rng.pick([5, 8, 10, 12, 15, 20, 30]);
          const right = (size * 1000) / held;
          return number(
            `A pool has ${size} connections, and each request holds one for ${held} ms. How many requests a second can it serve at most?`,
            right,
            {
              check: `${size} * 1000 / ${held}`,
              explanation: `One connection serves 1000 ÷ ${held} = ${1000 / held} a second, and ${size} of them ${right}. Beyond that requests wait for a connection, however idle the database is.`,
              hints: ["How often in a second can one connection be lent?", "Then there are several of them."],
            },
          );
        }
        const rate = rng.pick([40, 50, 80, 100, 120, 200, 240, 400, 500, 1000]);
        const right = (rate * held) / 1000;
        if (!Number.isInteger(right) || right < 2 || right > 100) return null;
        return number(
          `${rate} requests come in a second, evenly spaced, and each holds a connection for ${held} ms. How many connections are lent at a time?`,
          right,
          {
            check: `${rate} * ${held} / 1000`,
            explanation: `The rate times the time each is held: ${rate} × ${held / 1000} s = ${right}. It is the rule for requests in progress, with connections for requests. A real pool wants some to spare, since requests do not come evenly.`,
            hints: ["How many requests come while one connection is held?", "Put both in seconds."],
          },
        );
      });
    },
  }),

  // Migrations.
  quick({
    id: "sql.migrations.next",
    concept: "sql.migrations",
    slot: "mg-order",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const last = rng.int(9, 16);
        const upTo = rng.int(4, last - 3);
        const later = rng.int(0, 1) ? rng.int(upTo + 2, last - 1) : null;
        const waiting = Array.from({ length: last }, (_, i) => i + 1).filter((n) => n > upTo && n !== later);
        const asksCount = rng.int(0, 1) === 1;
        const right = asksCount ? waiting.length : waiting[later ? 1 : 0];
        const wrong = others(right, [
          last - upTo,
          last,
          (later ?? upTo) + 1,
          upTo,
          upTo + 1,
          waiting.length,
          right + 1,
          right + 2,
        ]).slice(0, 3);
        return {
          ...number(
            `The code has migrations 1 to ${last}. The table \`migrations\` of a database holds 1 to ${upTo}${later ? ` and ${later}, which came with somebody's branch` : ""}. ${asksCount ? "How many will run there now?" : later ? "Which number runs second?" : "Which number runs first?"}`,
            right,
            {
              check: `[n for n in range(1, ${last + 1}) if n > ${upTo}${later ? ` and n != ${later}` : ""}]${asksCount ? ".__len__()" : later ? "[1]" : "[0]"}`,
              explanation: `Those that are not in the table run, from the least number up: ${waiting.join(", ")}. ${asksCount ? `That is ${right}.` : `The ${later ? "second" : "first"} of them is ${right}.`}`,
              hints: [
                "What decides whether a migration runs: the largest number there, or whether its own is there?",
                "Write down the numbers that are missing.",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "sql.migrations.default",
    concept: "sql.migrations",
    slot: "mg-change",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const before = rng.int(2, 4);
        const after = rng.int(1, 2);
        const named = rng.int(1, 2);
        const withDefault = rng.int(0, 1) === 1;
        const [word, other] = rng.pick([
          ["queued", "done"],
          ["en", "hi"],
          ["free", "paid"],
          ["new", "read"],
        ]);
        const thing = rng.pick(["jobs", "mails", "users", "files"]);
        const asks = rng.pick(["default", "null"] as const);
        const plain = before + after;
        const right = asks === "default" ? (withDefault ? plain : 0) : withDefault ? 0 : plain;
        const all = plain + named;
        const wrong = others(right, [before, after, plain, 0, all, named]).slice(0, 3);
        if (wrong.length < 3) return null;
        return {
          ...number("What number does the last query give?", right, {
            code: script(
              table(
                thing,
                ["id INTEGER PRIMARY KEY"],
                Array.from({ length: before }, (_, i): Row => [i + 1]),
              ),
              `ALTER TABLE ${thing} ADD COLUMN state TEXT${withDefault ? ` DEFAULT '${word}'` : ""};`,
              `INSERT INTO ${thing} (id) VALUES ${Array.from({ length: after }, (_, i) => `(${10 + i})`).join(", ")};\nINSERT INTO ${thing} (id, state) VALUES ${Array.from({ length: named }, (_, i) => `(${20 + i}, '${other}')`).join(", ")};`,
              `SELECT COUNT(*) FROM ${thing}\nWHERE state ${asks === "default" ? `= '${word}'` : "IS NULL"};`,
            ),
            lang: "sql",
            run: "stdout",
            explanation: withDefault
              ? `The ${before} rows that were there get '${word}' at once, and so ${after === 1 ? "does the one" : `do the ${after}`} put in without naming the column. ${asks === "default" ? `That is ${right}.` : "So none is NULL."}`
              : `Without a DEFAULT the ${before} rows that were there have NULL, and so ${after === 1 ? "has the one" : `have the ${after}`} put in without naming the column. ${asks === "null" ? `That is ${right}.` : `None is '${word}'.`}`,
            hints: ["What do the old rows have in the new column?", "And a new row that does not name it?"],
          }),
          wrong,
        };
      });
    },
  }),
  short({
    id: "sql.migrations.breaks",
    concept: "sql.migrations",
    slot: "mg-change",
    seconds: 100,
    make(rng) {
      const breaks = rng.pick([
        { sql: "ALTER TABLE jobs RENAME COLUMN name TO title", why: "renames a column that the old code writes to" },
        { sql: "ALTER TABLE jobs DROP COLUMN name", why: "drops a column that the old code writes to" },
        { sql: "ALTER TABLE jobs RENAME TO tasks", why: "renames the table that the old code writes to" },
      ]);
      const harmless = rng
        .shuffle([
          "ALTER TABLE jobs ADD COLUMN lang TEXT",
          "ALTER TABLE jobs ADD COLUMN size INTEGER NOT NULL DEFAULT 1",
          "CREATE TABLE owners (id INTEGER PRIMARY KEY)",
          "ALTER TABLE jobs ADD COLUMN owner_id INTEGER",
          "CREATE INDEX jobs_id ON jobs (id, city)",
          "UPDATE jobs SET city = 'Pune'",
          "ALTER TABLE jobs RENAME COLUMN note TO remark",
        ])
        .slice(0, 4);
      const at = rng.int(1, 4);
      const steps = [
        ...harmless.slice(0, at),
        breaks.sql,
        ...harmless.slice(at).map((s) => (breaks.sql.endsWith("tasks") ? s.replace(/\bjobs\b/g, "tasks") : s)),
      ];
      return number("What number does this program print?", at + 1, {
        code: `import sqlite3

MIGRATIONS = [
${steps.map((sql) => `    "${sql}",`).join("\n")}
]

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE jobs (id INTEGER PRIMARY KEY, name TEXT, city TEXT, note TEXT)")

# Which migration makes the old code fail?
for number, sql in enumerate(MIGRATIONS, start=1):
    db.execute(sql)
    try:
        db.execute("INSERT INTO jobs (name, city) VALUES ('old code', 'Agra')")
    except sqlite3.OperationalError:
        print(number)
        break
`,
        run: { value: "number" },
        explanation: `Number ${at + 1} ${breaks.why}. A new table, a new index, or a new column that may be empty or has a DEFAULT leaves the old INSERT as it was, and so does any change to a column it does not name.`,
        hints: [
          "What must be there for the old INSERT to work?",
          "Take each migration in turn: does it touch the table's name, name or city?",
        ],
      });
    },
  }),
  short({
    id: "sql.migrations.fill",
    concept: "sql.migrations",
    slot: "mg-change",
    seconds: 100,
    make(rng) {
      return retry(() => {
        const names = rng.shuffle([...NAMES]).slice(0, 4);
        const places = rng.shuffle([...CITIES]).slice(0, 2);
        const old = names
          .slice(0, 3)
          .map((name, i): [number, string, string] => [i + 1, name, i < 2 ? places[i] : rng.pick(places)]);
        const guarded = rng.int(0, 1) === 1;
        const written = rng.pick(CITIES.filter((city) => !places.includes(city)));
        const upTo = rng.int(1, 2);
        const [id, , place] = old[rng.int(0, 1)];
        const rows = old.map(([n, name, city]): Row => {
          const early = n === id ? written : null;
          const filled = n <= upTo && !(guarded && early !== null) ? city : early;
          return [name, filled];
        });
        const result = [...rows, [names[3], place] as Row];
        return rowsOf(
          script(
            table("people", ["id INTEGER PRIMARY KEY", "name TEXT", "town TEXT"], old),
            "ALTER TABLE people ADD COLUMN city TEXT;",
            `UPDATE people SET city = '${written}'\nWHERE id = ${id};\nINSERT INTO people (id, name, town, city)\nVALUES (4, '${names[3]}', '${place}', '${place}');`,
            `UPDATE people SET city = town\nWHERE id <= ${upTo}${guarded ? " AND city IS NULL" : ""};`,
            "SELECT name, city FROM people\nORDER BY id;",
          ),
          given(result),
          {
            explanation: `The new column starts as NULL. New code then writes ${written} for id ${id}, and a whole new row. The filling reaches the ids up to ${upTo}${
              guarded
                ? `, and only where city is still NULL, so ${id <= upTo ? "what the new code wrote stays" : "it leaves what is written alone"}`
                : id <= upTo
                  ? `, and goes over ${written} with the old town. AND city IS NULL would have kept it`
                  : ""
            }. The rest wait for the next batch.`,
            hints: [
              "What is in city just after the column is added?",
              "Which ids does the last UPDATE reach, and under which condition?",
            ],
          },
        );
      });
    },
  }),
];

export const generators = generated(templates);
