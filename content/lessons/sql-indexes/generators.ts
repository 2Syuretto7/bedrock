import "server-only";
import { gapOf, number, quick, retry, short } from "@/content/make";
import { others } from "@/content/networking";
import { given, NAMES, type Row, rowsOf, script, table } from "@/content/sql";
import { generated, type Generator } from "@/engine/learn/items";

type Rng = Parameters<Generator["make"]>[0];

const SCENES = [
  { name: "orders", who: "buyer", when: "day", what: "amount", people: NAMES },
  {
    name: "visits",
    who: "page",
    when: "hour",
    what: "seconds",
    people: ["about", "home", "lessons", "map", "settings"],
  },
  { name: "scores", who: "model", when: "week", what: "mark", people: ["base", "large", "mini", "small"] },
  { name: "trips", who: "driver", when: "day", what: "km", people: NAMES },
];
function scene(rng: Rng, count = 0) {
  const words = rng.pick(SCENES);
  const people = rng.shuffle([...words.people]).slice(0, 3);
  const whens = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const rows = Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    who: i < 3 ? people[i] : rng.pick(people),
    when: rng.int(0, 3) === 0 && i > 0 ? whens[i - 1] : whens[i],
    what: rng.int(1, 9) * 10,
  }));
  const setup = table(
    words.name,
    ["id INTEGER PRIMARY KEY", `${words.who} TEXT`, `${words.when} INTEGER`, `${words.what} INTEGER`],
    rows.map((r): Row => [r.id, r.who, r.when, r.what]),
  );
  return { ...words, people, rows, setup };
}

const comma = (n: number) => new Intl.NumberFormat("en-US").format(n);
type R = { who: string; when: number };
const byWho = (a: R, b: R) => (a.who < b.who ? -1 : a.who > b.who ? 1 : 0);
const byWhen = (a: R, b: R) => a.when - b.when;

const templates: Generator[] = [
  // Indexes.
  quick({
    id: "sql.indexes.levels",
    concept: "sql.indexes",
    slot: "ix-pages",
    seconds: 65,
    make(rng) {
      const each = rng.pick([10, 50, 100, 200, 500]);
      const levels = rng.int(2, each > 100 ? 3 : 4);
      // Some way between what one level fewer holds and what this one does.
      const rows = each ** (levels - 1) * rng.pick([2, 3, 5, 8]);
      const reach = Array.from({ length: levels }, (_, i) => comma(each ** (i + 1)));
      return {
        ...number(
          `Each page of a B-tree index holds ${each} keys. How many levels does it take for a table of ${comma(rows)} rows?`,
          levels,
          {
            check: `next(k for k in range(1, 30) if ${each}**k >= ${rows})`,
            explanation: `One level holds ${reach[0]} keys, and each more multiplies that by ${each}: ${reach.slice(1).join(", then ")}. The first that is at least ${comma(rows)} is level ${levels}.`,
            hints: [`What can two levels hold? ${each} pages of ${each}.`, "Go on until it is enough."],
          },
        ),
        wrong: others(levels, [levels - 1, levels + 1, levels + 2, each]).slice(0, 3),
      };
    },
  }),
  quick({
    id: "sql.indexes.plan-gap",
    concept: "sql.indexes",
    slot: "ix-helps",
    seconds: 70,
    make(rng) {
      const s = scene(rng);
      const n = rng.int(3, 90);
      const k = rng.int(2, 9);
      const index = `${s.name}_${s.when}`;
      const says = {
        "=": `SEARCH ${s.name} USING INDEX ${index} (${s.when}=?)`,
        ">": `SEARCH ${s.name} USING INDEX ${index} (${s.when}>?)`,
        "<": `SEARCH ${s.name} USING INDEX ${index} (${s.when}<?)`,
      };
      const [fill, prints] = rng.pick([
        [`${s.when} = ${n}`, says["="]],
        [`${s.when} > ${n}`, says[">"]],
        [`${s.when} < ${n}`, says["<"]],
        [`${s.when} = ${n} - ${k}`, says["="]],
        [`${s.when} >= ${n} * ${k}`, says[">"]],
      ] as const);
      const never = rng.shuffle([
        `${s.when} + ${k} = ${n}`,
        `${s.when} * ${k} > ${n}`,
        `${s.when} <> ${n}`,
        `abs(${s.when}) = ${n}`,
        `${s.what} = ${n}`,
        `${s.when} % ${k} = 1`,
      ]);
      return gapOf(
        rng,
        script(
          s.setup,
          `CREATE INDEX ${index} ON ${s.name} (${s.when});`,
          `EXPLAIN QUERY PLAN\nSELECT id, ${s.what} FROM ${s.name}\nWHERE ____;`,
        ),
        { fill, prints },
        never.map((other) => ({ fill: other, prints: `SCAN ${s.name}` })),
        {
          lang: "sql",
          explanation: `\`${fill}\`. The column stands alone on its side, so the entries wanted lie side by side in the index. The others ask about something made from the column, about another column, or about nearly every row, and SQLite scans the table.`,
          hints: [
            `The index is sorted by \`${s.when}\` as it is stored.`,
            "In which condition does the column stand alone?",
          ],
        },
      )!;
    },
  }),
  short({
    id: "sql.indexes.pages",
    concept: "sql.indexes",
    slot: "ix-pages",
    seconds: 90,
    make(rng) {
      const levels = rng.int(2, 4);
      const found = rng.int(3, 60);
      const each = rng.pick([50, 80, 100]);
      const pages = rng.int(4, 40) * 100;
      const times = rng.int(0, 1) === 1;
      return number(
        times
          ? `An index is ${levels} levels deep. A query finds ${found} rows by it, each on a page of its own in the table. How many pages does it read in all, of the index and the table? The ${found} entries are on one page of the index.`
          : `A table has ${comma(pages * each)} rows, ${each} to a page, and an index ${levels} levels deep. How many more pages does a scan read than a search that finds one row?`,
        times ? levels + found : pages - (levels + 1),
        {
          check: times ? `${levels} + ${found}` : `${pages * each} // ${each} - (${levels} + 1)`,
          explanation: times
            ? `${levels} pages from the top of the index to the entries, and then one page of the table for each row: ${levels} + ${found} is ${levels + found}.`
            : `The scan reads ${comma(pages * each)} / ${each}, which is ${comma(pages)} pages. The search reads ${levels} of the index and 1 of the table. The difference is ${comma(pages - levels - 1)}.`,
          hints: [
            times ? "One page is read on each level." : "How many pages does the table take?",
            times
              ? "Then every row has to be fetched."
              : "The search reads one page on each level, and then the row's.",
          ],
        },
      );
    },
  }),
  short({
    id: "sql.indexes.range",
    concept: "sql.indexes",
    slot: "ix-helps",
    seconds: 80,
    make(rng) {
      return retry(() => {
        const s = scene(rng, 8);
        const [low, high] = [rng.int(2, 5), rng.int(5, 8)];
        const reading = rng.pick(["between", "from", "text"] as const);
        const read = s.rows.filter((r) =>
          reading === "between"
            ? r.when >= low && r.when <= high
            : reading === "from"
              ? r.when > high - 2
              : r.when < low + 2,
        );
        if (read.length < 2 || read.length > 6) return null;
        const condition =
          reading === "between"
            ? `${s.when} BETWEEN ${low} AND ${high}`
            : reading === "from"
              ? `${s.when} > ${high - 2}`
              : `${s.when} < ${low + 2}`;
        return number(
          `The query is searched with an index on \`${s.when}\`. How many of the index's entries fit its condition, and so have their row fetched?`,
          read.length,
          {
            code: script(
              s.setup,
              `CREATE INDEX ${s.name}_${s.when} ON ${s.name} (${s.when});`,
              `SELECT id, ${s.what} FROM ${s.name}\nWHERE ${condition};`,
            ),
            lang: "sql",
            run: "lines",
            explanation: `In the index the values lie in order, ${[...s.rows]
              .sort(byWhen)
              .map((r) => r.when)
              .join(", ")}, and those that fit, ${read
              .map((r) => r.when)
              .sort((a, b) => a - b)
              .join(
                ", ",
              )}, lie side by side. The index does not hold \`${s.what}\`, so each of the ${read.length} rows is fetched.`,
            hints: [
              `Write the values of \`${s.when}\` in order, as the index does.`,
              "Does the condition include its ends?",
            ],
          },
        );
      });
    },
  }),

  // Several columns.
  quick({
    id: "sql.composite-indexes.order",
    concept: "sql.composite-indexes",
    slot: "cx-order",
    seconds: 70,
    make(rng) {
      return retry(() => {
        const s = scene(rng, 5);
        const whoFirst = rng.int(0, 1) === 1;
        const show = (rows: R[]) => given(rows.map((r): Row => (whoFirst ? [r.who, r.when] : [r.when, r.who])));
        const a = [...s.rows].sort((x, y) => byWho(x, y) || byWhen(x, y));
        const b = [...s.rows].sort((x, y) => byWhen(x, y) || byWho(x, y));
        const [first, second] = whoFirst ? [s.who, s.when] : [s.when, s.who];
        const right = show(whoFirst ? a : b);
        const down = show(
          whoFirst
            ? [...s.rows].sort((x, y) => byWho(x, y) || byWhen(y, x))
            : [...s.rows].sort((x, y) => byWhen(x, y) || byWho(y, x)),
        );
        const wrong = [
          ...new Set([show(whoFirst ? b : a), down, show(s.rows), show([...(whoFirst ? a : b)].reverse())]),
        ]
          .filter((rows) => rows !== right)
          .slice(0, 3);
        if (wrong.length < 3) return null;
        return {
          ...rowsOf(
            script(
              s.setup,
              `-- The order an index on (${first}, ${second}) keeps.\nSELECT ${first}, ${second} FROM ${s.name}\nORDER BY ${first}, ${second};`,
            ),
            right,
            {
              explanation: `By \`${first}\` first, and by \`${second}\` only where two entries have the same \`${first}\`.`,
              hints: [`Sort by \`${first}\` and look for ties.`, `Only the ties are sorted by \`${second}\`.`],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "sql.composite-indexes.index-gap",
    concept: "sql.composite-indexes",
    slot: "cx-cover",
    seconds: 80,
    make(rng) {
      const s = scene(rng);
      const person = rng.pick(s.people);
      const n = rng.int(2, 60);
      const name = `${s.name}_by`;
      const [who, when, what] = [s.who, s.when, s.what];
      const range = rng.int(0, 1) === 1;
      const covers = rng.int(0, 1) === 1;
      const query = `SELECT ${covers ? what : `id, ${what}`} FROM ${s.name}\nWHERE ${when} ${range ? ">" : "="} ${n} AND ${who} = '${person}'${range ? `\nORDER BY ${when}` : ""};`;
      const right = covers
        ? {
            fill: `${who}, ${when}, ${what}`,
            prints: `SEARCH ${s.name} USING COVERING INDEX ${name} (${who}=? AND ${when}${range ? ">" : "="}?)`,
          }
        : {
            fill: `${who}, ${when}`,
            prints: `SEARCH ${s.name} USING INDEX ${name} (${who}=? AND ${when}${range ? ">" : "="}?)`,
          };
      const wrong = [
        `${when}`,
        `${what}, ${who}`,
        `${who}`,
        `${what}`,
        ...(covers ? [`${who}, ${when}`] : [`${when}, ${what}`]),
      ];
      return gapOf(
        rng,
        script(s.setup, `CREATE INDEX ${name} ON ${s.name} (____);`, `EXPLAIN QUERY PLAN\n${query}`),
        right,
        rng.shuffle(wrong).map((fill) => ({ fill, prints: "another plan" })),
        {
          lang: "sql",
          explanation: `\`${right.fill}\`. The column compared with = comes first and then ${range ? "the range" : "the other"}, so the wanted entries are one run.${covers ? ` It holds \`${what}\` too, so it covers the query.` : ""}`,
          hints: [
            "The brackets at the end of the plan name the columns it searches by, in the order of the index.",
            covers
              ? "The plan says COVERING. Which columns must the index hold?"
              : "Which columns are in the condition?",
          ],
        },
      )!;
    },
  }),
  short({
    id: "sql.composite-indexes.entries",
    concept: "sql.composite-indexes",
    slot: "cx-order",
    seconds: 100,
    make(rng) {
      return retry(() => {
        const s = scene(rng, 8);
        const person = rng.pick(s.people);
        const line = rng.int(2, 6);
        const whoFirst = rng.int(0, 2) === 0;
        const range = s.rows.filter((r) => r.when > line);
        const wanted = range.filter((r) => r.who === person);
        if (wanted.length === 0 || range.length === wanted.length) return null;
        const n = whoFirst ? wanted.length : range.length;
        const pairs = s.rows.map((r) => `${r.who} ${r.when}`).join(", ");
        return number(
          `Eight rows of \`${s.name}\` have these values of \`${s.who}\` and \`${s.when}\`: ${pairs}. The index is on \`(${whoFirst ? `${s.who}, ${s.when}` : `${s.when}, ${s.who}`})\`, and the query asks \`${s.who} = '${person}' AND ${s.when} > ${line}\`. How many entries of the index lie in the run that it searches out?`,
          n,
          {
            check: `sum(1 for who, when in [${s.rows.map((r) => `("${r.who}", ${r.when})`).join(", ")}] if when > ${line}${whoFirst ? ` and who == "${person}"` : ""})`,
            explanation: whoFirst
              ? `The entries of ${person} lie together, in order of \`${s.when}\`, so the run is exactly the ${n} wanted.`
              : `The entries are sorted by \`${s.when}\` first, so the run is all ${n} with \`${s.when}\` over ${line}, whatever their \`${s.who}\`. It reads them all and keeps ${wanted.length}.`,
            hints: [
              "Write the entries in the order of the index.",
              "Which of them lie between the first wanted and the last?",
            ],
          },
        );
      });
    },
  }),
  short({
    id: "sql.composite-indexes.plan",
    concept: "sql.composite-indexes",
    slot: "cx-cover",
    seconds: 90,
    make(rng) {
      const s = scene(rng);
      const person = rng.pick(s.people);
      const [a, b] = rng.shuffle([s.when, s.what]);
      const ask = rng.pick([a, b, "id"]);
      const [one, two] = rng.pick([
        ["by_a", "by_b"],
        ["first", "second"],
        ["left_one", "right_one"],
      ]);
      const covers = ask !== b;
      return rowsOf(
        script(
          s.setup,
          `CREATE INDEX ${one} ON ${s.name} (${b});\nCREATE INDEX ${two} ON ${s.name} (${s.who}, ${a});`,
          `EXPLAIN QUERY PLAN\nSELECT ${ask} FROM ${s.name}\nWHERE ${s.who} = '${person}';`,
        ),
        `SEARCH ${s.name} USING ${covers ? "COVERING " : ""}INDEX ${two} (${s.who}=?)`,
        {
          prompt: `SQLite's plan is one line, such as \`SEARCH ${s.name} USING INDEX ${one} (${b}=?)\`, with COVERING before INDEX when the table is not opened. What is it here?`,
          explanation: covers
            ? `\`${two}\` begins with \`${s.who}\`, so it is searched. ${ask === "id" ? "An entry holds the place of its row, which in SQLite is the integer key itself, so `id` is there too" : `It holds \`${ask}\` as well`}, and the table is not opened: it covers the query.`
            : `\`${two}\` begins with \`${s.who}\`, so it is searched. It does not hold \`${b}\`, so each row is fetched from the table, and it does not cover the query.`,
          hints: [`Which index begins with \`${s.who}\`?`, `Does that index hold \`${ask}\`?`],
        },
      );
    },
  }),
];

export const generators = generated(templates);
