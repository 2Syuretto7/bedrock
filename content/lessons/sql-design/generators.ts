import "server-only";
import { gapOf, number, quick, retry, short, word } from "@/content/make";
import { others } from "@/content/networking";
import { CITIES, given, NAMES, type Row, rowsOf, script, table } from "@/content/sql";
import { generated, type Generator } from "@/engine/learn/items";

type Rng = Parameters<Generator["make"]>[0];

/** A wide table in which `who` determines `fact`, written again in every row. */
const WIDES = [
  {
    name: "bookings",
    who: "guest",
    fact: "phone",
    facts: ["98-101", "98-202", "98-303", "98-404", "98-505"],
    new: "98-999",
  },
  { name: "orders", who: "buyer", fact: "city", facts: CITIES, new: "Leh" },
  { name: "runs", who: "owner", fact: "team", facts: ["vision", "speech", "maths", "safety", "data"], new: "robots" },
  {
    name: "loans",
    who: "member",
    fact: "street",
    facts: ["Mill Road", "Lake Road", "Hill Road", "Park Road", "Fort Road"],
    new: "Sea Road",
  },
];
function wide(rng: Rng, torn = 0) {
  const words = rng.pick(WIDES);
  const names = rng.shuffle([...NAMES]).slice(0, 4);
  const facts = rng.shuffle([...words.facts]);
  const who = rng.shuffle([names[0], names[0], names[0], names[1], names[1], names[2], names[3]]);
  const rows = who.map((name, i) => ({ id: i + 1, name, fact: facts[names.indexOf(name)] }));
  // A few of the people written more than once say two different things.
  for (const name of rng.shuffle(names.slice(0, 2)).slice(0, torn))
    rows.findLast((r) => r.name === name)!.fact = facts[4];
  const setup = table(
    words.name,
    ["id INTEGER PRIMARY KEY", `${words.who} TEXT`, `${words.fact} TEXT`],
    rows.map((r): Row => [r.id, r.name, r.fact]),
  );
  return { ...words, names, rows, setup };
}

/** Tables with a key of two columns: what the whole key determines, and what one half does. */
const PAIRED: { table: string; key: [string, string]; whole: string[]; part: [string, 0 | 1][] }[] = [
  {
    table: "enrolments",
    key: ["student_id", "course_id"],
    whole: ["grade", "joined_on", "attendance"],
    part: [
      ["student_email", 0],
      ["course_title", 1],
      ["student_name", 0],
      ["course_fee", 1],
    ],
  },
  {
    table: "scores",
    key: ["run_id", "test_id"],
    whole: ["mark", "marked_on", "seconds_taken"],
    part: [
      ["model_name", 0],
      ["test_language", 1],
      ["run_owner", 0],
      ["test_length", 1],
    ],
  },
  {
    table: "order_lines",
    key: ["order_id", "item_id"],
    whole: ["quantity", "price_charged", "gift_note"],
    part: [
      ["order_date", 0],
      ["item_weight", 1],
      ["buyer_id", 0],
      ["item_maker", 1],
    ],
  },
  {
    table: "castings",
    key: ["film_id", "actor_id"],
    whole: ["role", "minutes_on_screen", "pay"],
    part: [
      ["film_year", 0],
      ["actor_birthday", 1],
      ["film_director", 0],
      ["actor_agent", 1],
    ],
  },
  {
    table: "memberships",
    key: ["person_id", "club_id"],
    whole: ["member_since", "fee_paid", "position"],
    part: [
      ["person_phone", 0],
      ["club_address", 1],
      ["person_city", 0],
      ["club_president", 1],
    ],
  },
];

const KINDS = ["unique", "check", "not null", "foreign key"] as const;

/** A table with a rule of each kind, and a statement that breaks one of them, or none. */
const RULED = [
  {
    parent: "teams",
    child: "players",
    link: "team_id",
    name: "shirt",
    count: "age",
    least: 10,
    words: ["red 7", "red 9", "blue 4", "blue 8", "red 11"],
  },
  {
    parent: "wards",
    child: "beds",
    link: "ward_id",
    name: "label",
    count: "height",
    least: 40,
    words: ["A1", "A2", "B1", "B2", "C1"],
  },
  {
    parent: "shelves",
    child: "books",
    link: "shelf_id",
    name: "title",
    count: "pages",
    least: 1,
    words: ["Kim", "Emma", "Gora", "Godaan", "Emil"],
  },
  {
    parent: "racks",
    child: "servers",
    link: "rack_id",
    name: "host",
    count: "gpus",
    least: 1,
    words: ["ada", "bose", "curie", "dirac", "euler"],
  },
];
function ruled(rng: Rng) {
  const words = rng.pick(RULED);
  const names = rng.shuffle([...words.words]);
  const parents = [1, 2, 3].map((n) => n * rng.pick([1, 10]));
  const ids = [...new Set(parents)];
  const value = () => words.least + rng.int(1, 30);
  const kids: Row[] = [0, 1, 2].map((i): Row => [i + 1, names[i], value(), rng.pick(ids)]);
  const setup = [
    table(
      words.parent,
      ["id INTEGER PRIMARY KEY"],
      ids.map((id): Row => [id]),
    ),
    table(
      words.child,
      [
        "id INTEGER PRIMARY KEY",
        `${words.name} TEXT NOT NULL UNIQUE`,
        `${words.count} INTEGER CHECK (${words.count} >= ${words.least})`,
        `${words.link} INTEGER REFERENCES ${words.parent} (id)`,
      ],
      kids,
    ),
  ];
  return { ...words, names, ids, kids, value, setup };
}

const SHELVES = [
  { name: "stock", key: "item", count: "n", keys: ["bell", "drum", "kite", "lamp", "reel"] },
  { name: "votes", key: "film", count: "n", keys: ["Dawn", "Gully", "Pather", "Sholay", "Vaanam"] },
  { name: "visits", key: "page", count: "hits", keys: ["about", "home", "lessons", "map", "settings"] },
  { name: "usage", key: "model", count: "calls", keys: ["base", "large", "mini", "small", "tiny"] },
];

const templates: Generator[] = [
  // Normal forms.
  quick({
    id: "sql.normalisation.half-the-key",
    concept: "sql.normalisation",
    slot: "nf-spot",
    seconds: 60,
    make(rng) {
      const t = rng.pick(PAIRED);
      const [column, half] = rng.pick(t.part);
      const whole = rng.shuffle([...t.whole]).slice(0, 2);
      const columns = [...t.key, ...rng.shuffle([column, ...whole])];
      return {
        ...word(
          `\`${t.table} (${columns.join(", ")})\` has the key \`(${t.key.join(", ")})\`. Which column depends on only half of the key?`,
          column,
          {
            explanation: `${column}. ${t.key[half]} alone determines it, so it is written again in every row with the same ${t.key[half]}. It belongs in the table whose key that is. ${whole[0]} and ${whole[1]} need both halves.`,
            hints: [
              "For each column, ask what you must know to know its value.",
              "Two of them are about the pair, and one is about one side of it.",
            ],
          },
        ),
        wrong: [...whole, t.key[1 - half]],
      };
    },
  }),
  quick({
    id: "sql.normalisation.rows-touched",
    concept: "sql.normalisation",
    slot: "nf-spot",
    seconds: 50,
    make(rng) {
      const w = wide(rng);
      const name = rng.pick(w.names.slice(0, 3));
      const n = w.rows.filter((r) => r.name === name).length;
      return {
        ...number(`One thing changed: the ${w.fact} of ${name}. How many rows does this change?`, n, {
          code: script(
            w.setup,
            `UPDATE ${w.name}\nSET ${w.fact} = '${w.new}'\nWHERE ${w.who} = '${name}'\nRETURNING id;`,
          ),
          lang: "sql",
          run: "lines",
          explanation: `${name} is in ${n} ${n === 1 ? "row" : "rows"}, and the ${w.fact} is written in ${n === 1 ? "it" : "each of them"}. It depends on the ${w.who}, not on the key, so ${n === 1 ? "today it is one row, and with every new one it will be more" : "one fact takes as many changes as it has copies"}.`,
          hints: [`In how many rows is ${name}?`, "RETURNING gives a row for each row changed."],
        }),
        wrong: others(n, [1, 7, 2, 3, 4, 0]).slice(0, 3),
      };
    },
  }),
  short({
    id: "sql.normalisation.torn",
    concept: "sql.normalisation",
    slot: "nf-split",
    seconds: 90,
    make(rng) {
      const torn = rng.int(0, 2);
      const w = wide(rng, torn);
      const pairs = new Set(w.rows.map((r) => `${r.name} ${r.fact}`)).size;
      const count = rng.int(0, 1) === 1;
      return number(
        count
          ? `Each ${w.who} should have one ${w.fact}. What number does this query give?`
          : `How many rows would a table of each ${w.who} and their ${w.fact} get from this query?`,
        count ? torn : pairs,
        {
          code: script(
            w.setup,
            count
              ? `SELECT COUNT(*)\nFROM (\n  SELECT ${w.who} FROM ${w.name}\n  GROUP BY ${w.who}\n  HAVING COUNT(DISTINCT ${w.fact}) > 1\n) AS torn;`
              : `SELECT DISTINCT ${w.who}, ${w.fact}\nFROM ${w.name};`,
          ),
          lang: "sql",
          run: count ? "stdout" : "lines",
          explanation: count
            ? torn === 0
              ? `Nobody has two values of ${w.fact}, however often they are written, so the ${w.who} does determine the ${w.fact}.`
              : `${torn} of the four ${torn === 1 ? "has" : "have"} rows that disagree about the ${w.fact}. So here the ${w.who} does not determine it, and splitting the table would bring that to light.`
            : `There are four people, and ${torn === 0 ? "each always has the same" : `${torn} of them ${torn === 1 ? "has" : "have"} two values of`} ${w.fact}: ${pairs} different pairs. ${torn === 0 ? "So the split loses nothing." : `A key on the ${w.who} would refuse the extra ${torn === 1 ? "one" : "ones"}.`}`,
          hints: [
            `Go through the rows and note each ${w.who} with their ${w.fact}.`,
            "Does anyone have two different ones?",
          ],
        },
      );
    },
  }),
  short({
    id: "sql.normalisation.pairs",
    concept: "sql.normalisation",
    slot: "nf-split",
    seconds: 80,
    make(rng) {
      const t = rng.pick(PAIRED);
      const [a, b] = t.key.map((k) => k.replace("_id", ""));
      const [x, y] = [rng.int(3, 6), rng.int(2, 5)];
      const per = rng.shuffle(Array.from({ length: x }, (_, i) => (i === 0 ? y : rng.int(0, y))));
      const pairs = per.reduce((s, n) => s + n, 0);
      const plural = (s: string) => `${s}s`;
      return number(
        `There are ${x} ${plural(a)} and ${y} ${plural(b)}. The ${plural(a)} go with ${per.join(", ")} of the ${plural(b)}. With nothing written twice, how many rows are there in all, in the three tables?`,
        x + y + pairs,
        {
          check: `${x} + ${y} + sum([${per.join(", ")}])`,
          explanation: `${x} rows for the ${plural(a)}, ${y} for the ${plural(b)}, and one for each pair: ${per.join(" + ")} is ${pairs}. Together ${x + y + pairs}.`,
          hints: [`Each ${a} and each ${b} has one row of its own.`, "And the third table has a row for each pair."],
        },
      );
    },
  }),

  // Constraints.
  quick({
    id: "sql.constraints.which",
    concept: "sql.constraints",
    slot: "cn-refuse",
    seconds: 65,
    make(rng) {
      const r = ruled(rng);
      const kind = rng.pick(KINDS);
      const row: Row = [
        rng.int(4, 9),
        kind === "unique" ? r.names[rng.int(0, 2)] : kind === "not null" ? null : r.names[3],
        kind === "check" ? r.least - rng.int(1, 5) : rng.int(0, 2) === 0 && kind !== "not null" ? null : r.value(),
        kind === "foreign key" ? 99 : rng.pick(r.ids),
      ];
      const why = {
        unique: `there is a row with the ${r.name} ${row[1]} already`,
        check: `${row[2]} is less than ${r.least}`,
        "not null": `it gives no ${r.name}`,
        "foreign key": `there is no row 99 in ${r.parent}`,
      }[kind];
      return {
        ...word("The last statement is refused. By which kind of constraint?", kind, {
          code: script(
            ...r.setup,
            `INSERT INTO ${r.child} (id, ${r.name}, ${r.count}, ${r.link}) VALUES\n  (${row.map((v) => (v === null ? "NULL" : typeof v === "string" ? `'${v}'` : v)).join(", ")});`,
          ),
          lang: "sql",
          run: "error",
          explanation: `The ${kind.toUpperCase()} rule: ${why}. The other rules have nothing against the row.`,
          hints: [
            "Take the values one at a time, with the rules of their column.",
            "Look at the rows that are in the two tables already.",
          ],
        }),
        wrong: KINDS.filter((k) => k !== kind),
      };
    },
  }),
  quick({
    id: "sql.constraints.check-gap",
    concept: "sql.constraints",
    slot: "cn-refuse",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const low = rng.pick([0, 1, 10, 18]);
        const high = low + rng.pick([20, 50, 100]);
        const name = rng.pick(["score", "level", "share", "speed", "marks"]);
        const inside = rng.int(low + 1, high - 1);
        // Values that only one of the conditions takes, all of them.
        const conditions = [
          { fill: `${name} >= ${low} AND ${name} <= ${high}`, takes: (v: number) => v >= low && v <= high },
          { fill: `${name} > ${low} AND ${name} < ${high}`, takes: (v: number) => v > low && v < high },
          { fill: `${name} > ${high}`, takes: (v: number) => v > high },
          { fill: `${name} < ${low}`, takes: (v: number) => v < low },
          { fill: `${name} >= ${low} AND ${name} <= ${high - 1}`, takes: (v: number) => v >= low && v <= high - 1 },
        ];
        const right = conditions[0];
        const values = rng.shuffle([low, high, inside, null]);
        const rows = values.map((v, i): Row => [i + 1, v]);
        return gapOf(
          rng,
          script(
            `CREATE TABLE results (\n  id INTEGER PRIMARY KEY,\n  ${name} INTEGER CHECK (____)\n);`,
            `INSERT INTO results (id, ${name}) VALUES\n${rows.map((r) => `  (${r[0]}, ${r[1] ?? "NULL"})`).join(",\n")};`,
            `SELECT id, ${name} FROM results\nORDER BY id;`,
          ),
          { fill: right.fill, prints: given(rows) },
          conditions.slice(1).map((c) => ({ fill: c.fill, prints: "refused" })),
          {
            lang: "sql",
            explanation: `\`${right.fill}\` takes ${low} and ${high}, both ends, and ${inside} between them. The missing value gets past any CHECK, since the condition is then unknown and not false. Each of the others refuses one of the rows, and the statement with it.`,
            hints: [
              "Every row went in, so the condition is false for none of them.",
              "Try the least and the greatest value.",
            ],
          },
        );
      });
    },
  }),
  short({
    id: "sql.constraints.after-delete",
    concept: "sql.constraints",
    slot: "cn-choose",
    seconds: 90,
    make(rng) {
      return retry(() => {
        const r = rng.pick(RULED);
        const rule = rng.pick(["CASCADE", "SET NULL"]);
        const owners = Array.from({ length: 5 }, () => rng.int(1, 3));
        const gone = rng.int(1, 3);
        const hit = owners.filter((o) => o === gone).length;
        if (hit === 0 || hit > 3) return null;
        const left = owners
          .map((o, i): Row => [i + 1, o === gone ? null : o])
          .filter((row) => rule === "SET NULL" || row[1] !== null);
        return rowsOf(
          script(
            table(r.parent, ["id INTEGER PRIMARY KEY"], [[1], [2], [3]]),
            `CREATE TABLE ${r.child} (\n  id INTEGER PRIMARY KEY,\n  ${r.link} INTEGER REFERENCES ${r.parent} (id) ON DELETE ${rule}\n);\nINSERT INTO ${r.child} (id, ${r.link}) VALUES\n${owners.map((o, i) => `  (${i + 1}, ${o})`).join(",\n")};`,
            `DELETE FROM ${r.parent} WHERE id = ${gone};`,
            `SELECT id, ${r.link} FROM ${r.child}\nORDER BY id;`,
          ),
          given(left),
          {
            explanation:
              rule === "CASCADE"
                ? `Rows that pointed at ${gone} are deleted with it: ${hit} of the five. The rest are as they were.`
                : `Rows that pointed at ${gone} stay and point at nothing: ${hit} of the five now hold NULL.`,
            hints: [`Which rows of ${r.child} point at ${gone}?`, `What does ON DELETE ${rule} do with them?`],
          },
        );
      });
    },
  }),
  short({
    id: "sql.constraints.kind",
    concept: "sql.constraints",
    slot: "cn-choose",
    seconds: 85,
    make(rng) {
      const r = ruled(rng);
      const kind = rng.pick(["unique", "check", "foreign key"] as const);
      const at = rng.int(1, 3);
      const busy = r.kids[0][3];
      const statement = {
        unique: `UPDATE ${r.child}\nSET ${r.name} = '${r.names[at % 3]}'\nWHERE id = ${at};`,
        check: `UPDATE ${r.child}\nSET ${r.count} = ${r.count} - ${r.least + 40}\nWHERE id = ${at};`,
        "foreign key": rng.pick([
          `UPDATE ${r.child}\nSET ${r.link} = 77\nWHERE id = ${at};`,
          `DELETE FROM ${r.parent}\nWHERE id = ${busy};`,
        ]),
      }[kind];
      const why = {
        unique: `row ${(at % 3) + 1} has that ${r.name} already`,
        check: `it takes the ${r.count} below ${r.least}`,
        "foreign key": statement.startsWith("DELETE")
          ? `there are ${r.child} that point at that row, and no ON DELETE rule says what becomes of them`
          : `there is no row 77 in ${r.parent}`,
      }[kind];
      return word(
        "The last statement is refused. By which kind of constraint? Write it as SQL's error does, such as `not null`.",
        kind,
        {
          code: script(...r.setup, statement),
          lang: "sql",
          run: "error",
          explanation: `The ${kind.toUpperCase()} rule: ${why}. Constraints hold for every change, not only for new rows.`,
          hints: ["Work out what the row would be after the change.", "Which rule of the two tables would it break?"],
        },
      );
    },
  }),

  // Changing rows.
  quick({
    id: "sql.changes.how-many",
    concept: "sql.changes",
    slot: "ch-change",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const s = rng.pick(SHELVES);
        const counts = rng.shuffle([2, 5, 8, 11, 14, 17]).slice(0, 5);
        const rows = rng.shuffle([...s.keys]).map((key, i): Row => [key, i === 4 ? null : counts[i]]);
        const line = rng.pick([4, 7, 10, 13]);
        const over = rng.int(0, 1) === 1;
        const n = rows.filter(([, v]) => v !== null && (over ? Number(v) > line : Number(v) <= line)).length;
        if (n === 0 || n === 4) return null;
        const verb = rng.int(0, 1) === 1;
        return {
          ...number(`How many rows does this ${verb ? "change" : "delete"}?`, n, {
            code: script(
              table(s.name, [`${s.key} TEXT PRIMARY KEY`, `${s.count} INTEGER`], rows),
              `${verb ? `UPDATE ${s.name}\nSET ${s.count} = ${s.count} + 1` : `DELETE FROM ${s.name}`}\nWHERE ${s.count} ${over ? ">" : "<="} ${line}\nRETURNING ${s.key};`,
            ),
            lang: "sql",
            run: "lines",
            explanation: `The condition is true for ${n} of the five. For the row with NULL it is unknown, so that one is left alone.`,
            hints: ["Take the rows one at a time.", "What about the row with no value?"],
          }),
          wrong: others(n, [n + 1, 5 - n, 4 - n, 5, 1, 0, n + 2]).slice(0, 3),
        };
      });
    },
  }),
  quick({
    id: "sql.changes.upsert-gap",
    concept: "sql.changes",
    slot: "ch-upsert",
    seconds: 70,
    make(rng) {
      return retry(() => {
        const s = rng.pick(SHELVES);
        const [a, b, c] = rng.shuffle([...s.keys]);
        const [x, y, p, q] = rng.shuffle([2, 3, 5, 6, 8, 9, 12]);
        const show = (n: number) =>
          given(
            [
              [a, n],
              [b, y],
              [c, q],
            ].sort((m, n) => (m[0] < n[0] ? -1 : 1)) as Row[],
          );
        const fills = [
          { fill: "NOTHING", prints: show(x), says: `The row for ${a} stays as it was, at ${x}.` },
          {
            fill: `UPDATE SET ${s.count} = excluded.${s.count}`,
            prints: show(p),
            says: `The ${p} that was sent takes the place of the ${x} that was there.`,
          },
          {
            fill: `UPDATE SET ${s.count} = ${s.name}.${s.count} + excluded.${s.count}`,
            prints: show(x + p),
            says: `The ${p} that was sent is added to the ${x} that was there.`,
          },
          {
            fill: `UPDATE SET ${s.count} = ${s.name}.${s.count} + 1`,
            prints: show(x + 1),
            says: `The ${x} that was there goes up by one, whatever was sent.`,
          },
        ];
        if (p === x + 1) return null;
        const right = rng.pick(fills);
        return gapOf(
          rng,
          script(
            table(
              s.name,
              [`${s.key} TEXT PRIMARY KEY`, `${s.count} INTEGER`],
              [
                [a, x],
                [b, y],
              ],
            ),
            `INSERT INTO ${s.name} (${s.key}, ${s.count})\nVALUES ('${a}', ${p}), ('${c}', ${q})\nON CONFLICT (${s.key}) DO ____;`,
            `SELECT ${s.key}, ${s.count} FROM ${s.name}\nORDER BY ${s.key};`,
          ),
          right,
          fills.filter((f) => f !== right),
          {
            lang: "sql",
            explanation: `\`${right.fill}\`. ${right.says} ${c} had no row, so it goes in as it is.`,
            hints: [
              `Which of the two rows sent meets one that is there?`,
              `What was ${a} before, and what is it after?`,
            ],
          },
        );
      });
    },
  }),
  short({
    id: "sql.changes.after",
    concept: "sql.changes",
    slot: "ch-change",
    seconds: 100,
    make(rng) {
      return retry(() => {
        const s = rng.pick(SHELVES);
        const keys = rng.shuffle([...s.keys]).slice(0, 4);
        const counts = rng.shuffle([3, 6, 9, 12, 15, 18]).slice(0, 4);
        const line = rng.pick([5, 8, 11, 14]);
        const add = rng.pick([10, 20, 30]);
        const drop = rng.pick([12, 15, 16, 19]);
        const after = keys
          .map((key, i): [string, number] => [key, counts[i] < line ? counts[i] + add : counts[i]])
          .filter(([, n]) => n <= drop)
          .sort(([a], [b]) => (a < b ? -1 : 1));
        const raised = counts.filter((n) => n < line).length;
        if (after.length === 0 || after.length === 4 || raised === 0) return null;
        return rowsOf(
          script(
            table(
              s.name,
              [`${s.key} TEXT PRIMARY KEY`, `${s.count} INTEGER`],
              keys.map((key, i): Row => [key, counts[i]]),
            ),
            `UPDATE ${s.name}\nSET ${s.count} = ${s.count} + ${add}\nWHERE ${s.count} < ${line};\nDELETE FROM ${s.name}\nWHERE ${s.count} > ${drop};`,
            `SELECT ${s.key}, ${s.count} FROM ${s.name}\nORDER BY ${s.key};`,
          ),
          given(after),
          {
            explanation: `First ${raised} ${raised === 1 ? "row goes" : "rows go"} up by ${add}. Then every row over ${drop} is deleted, those that have just gone up among them, since the second statement sees what the first one left.`,
            hints: [
              "Write the table down again after the UPDATE.",
              "Does the DELETE look at the old numbers or the new ones?",
            ],
          },
        );
      });
    },
  }),
  short({
    id: "sql.changes.twice",
    concept: "sql.changes",
    slot: "ch-upsert",
    seconds: 90,
    make(rng) {
      const s = rng.pick(SHELVES);
      const [a, b] = rng.shuffle([...s.keys]);
      const [x, p, q] = rng.shuffle([2, 3, 4, 5, 6, 7, 8, 9]);
      const adds = rng.int(0, 2) > 0;
      const sent = `INSERT INTO ${s.name} (${s.key}, ${s.count})\nVALUES ('${a}', ${p}), ('${b}', ${q})\nON CONFLICT (${s.key}) DO UPDATE\nSET ${s.count} = ${adds ? `${s.name}.${s.count} + ` : ""}excluded.${s.count};`;
      const rows: Row[] = [
        [a, adds ? x + 2 * p : p],
        [b, adds ? 2 * q : q],
      ];
      return rowsOf(
        script(
          table(s.name, [`${s.key} TEXT PRIMARY KEY`, `${s.count} INTEGER`], [[a, x]]),
          `${sent}\n\n-- No reply came, so it is sent again.\n${sent}`,
          `SELECT ${s.key}, ${s.count} FROM ${s.name}\nORDER BY ${s.key};`,
        ),
        given(rows.sort((m, n) => (m[0]! < n[0]! ? -1 : 1))),
        {
          explanation: adds
            ? `Each time, what is sent is added, so ${a} goes from ${x} to ${x + p} and then ${x + 2 * p}, and ${b} goes in at ${q} and becomes ${2 * q}. Sent twice, it counts twice.`
            : `The first time ${a} becomes ${p} and ${b} goes in at ${q}. The second time both are set to what they are already. Sent twice, it counts once.`,
          hints: ["Write the table down after the first statement.", "Then do it again, with both rows there."],
        },
      );
    },
  }),
];

export const generators = generated(templates);
