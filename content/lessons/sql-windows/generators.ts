import "server-only";
import { gapOf, number, quick, retry, short } from "@/content/make";
import { others } from "@/content/networking";
import { given, NAMES, type Row, rowsOf, script, table } from "@/content/sql";
import { generated, type Generator } from "@/engine/learn/items";

type Rng = Parameters<Generator["make"]>[0];

const RACES = [
  { name: "marks", group: "subject", groups: ["art", "maths", "music"], value: "mark", from: 60 },
  { name: "jumps", group: "event", groups: ["high", "long", "triple"], value: "points", from: 20 },
  { name: "bids", group: "lot", groups: ["chair", "lamp", "mirror"], value: "rupees", from: 300 },
  { name: "runs", group: "model", groups: ["base", "large", "small"], value: "score", from: 40 },
];

/** People with a value each, in one or more groups; `ties` people share a value with another. */
function people(rng: Rng, count: number, ties: number, groups = 1) {
  const words = rng.pick(RACES);
  const names = rng.shuffle([...NAMES]).slice(0, count);
  const pool = rng.shuffle(Array.from({ length: 12 }, (_, i) => words.from + i * 3));
  const values = names.map((_, i) => (i < ties ? pool[0] : pool[i]));
  const order = rng.shuffle(names.map((_, i) => i));
  const rows = order.map((i, at) => ({
    name: names[i],
    group: words.groups[at < groups ? at : rng.int(0, groups - 1)],
    value: values[i],
  }));
  const setup = table(
    words.name,
    ["name TEXT", ...(groups > 1 ? [`${words.group} TEXT`] : []), `${words.value} INTEGER`],
    rows.map((r): Row => (groups > 1 ? [r.name, r.group, r.value] : [r.name, r.value])),
  );
  return { ...words, rows, setup };
}

const SERIES = [
  { name: "sales", at: "day", value: "amount", by: 10 },
  { name: "log", at: "step", value: "tokens", by: 5 },
  { name: "rain", at: "week", value: "mm", by: 2 },
  { name: "visits", at: "hour", value: "people", by: 1 },
];
/** A value at 1, 2, 3 and so on, no two next to each other alike. */
function series(rng: Rng, length: number) {
  const words = rng.pick(SERIES);
  const values = rng.shuffle(Array.from({ length: 11 }, (_, i) => (i + 2) * words.by)).slice(0, length);
  const setup = table(
    words.name,
    [`${words.at} INTEGER PRIMARY KEY`, `${words.value} INTEGER`],
    values.map((v, i): Row => [i + 1, v]),
  );
  return { ...words, values, setup };
}
const total = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const near = (values: number[], i: number, before: number, after = 0) =>
  values.slice(Math.max(0, i - before), i + after + 1);
const text = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

const templates: Generator[] = [
  // Window functions.
  quick({
    id: "sql.window-functions.which-gap",
    concept: "sql.window-functions",
    slot: "wf-ranks",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const s = people(rng, 5, rng.int(2, 3));
        const down = rng.int(0, 1) === 1;
        const rows = [...s.rows].sort((a, b) => (down ? b.value - a.value : a.value - b.value) || text(a.name, b.name));
        const ahead = (v: number) => rows.filter((r) => (down ? r.value > v : r.value < v));
        const show = (f: (v: number) => number) => given(rows.map((r): Row => [r.name, f(r.value)]));
        const fills = [
          {
            fill: "RANK()",
            prints: show((v) => ahead(v).length + 1),
            says: "Those who tie share a place, and the places they use up are skipped.",
          },
          {
            fill: "DENSE_RANK()",
            prints: show((v) => new Set(ahead(v).map((r) => r.value)).size + 1),
            says: "Those who tie share a place, and the next place is the next number.",
          },
          {
            fill: "COUNT(*)",
            prints: show((v) => ahead(v).length + rows.filter((r) => r.value === v).length),
            says: "It counts the rows up to this one, and those that tie with it are counted for each other.",
          },
          { fill: `MAX(${s.value})`, prints: show((v) => (down ? rows[0].value : v)), says: "" },
          { fill: "ROW_NUMBER()", prints: "each its own number", says: "" },
        ];
        // A tie at the end makes RANK and DENSE_RANK the same.
        if (new Set(fills.map((f) => f.prints)).size < fills.length) return null;
        const right = rng.pick(fills.slice(0, 3));
        return gapOf(
          rng,
          script(
            s.setup,
            `SELECT name, ____ OVER (ORDER BY ${s.value}${down ? " DESC" : ""})\nFROM ${s.name}\nORDER BY ${s.value}${down ? " DESC" : ""}, name;`,
          ),
          right,
          fills.filter((f) => f !== right),
          {
            lang: "sql",
            explanation: `\`${right.fill}\`. ${right.says}`,
            hints: ["Which people tie, and do they get the same number?", "Look at the number just after the tie."],
          },
        );
      });
    },
  }),
  quick({
    id: "sql.window-functions.top-count",
    concept: "sql.window-functions",
    slot: "wf-top",
    seconds: 70,
    make(rng) {
      return retry(() => {
        const s = people(rng, 7, 1, 3);
        const best = rng.int(1, 2);
        const sizes = s.groups.map((g) => s.rows.filter((r) => r.group === g).length);
        const n = total(sizes.map((size) => Math.min(size, best)));
        if (best === 2 && n === 6) return null;
        return {
          ...number("How many rows does this query give?", n, {
            code: script(
              s.setup,
              `WITH placed AS (\n  SELECT name, ROW_NUMBER() OVER (\n    PARTITION BY ${s.group} ORDER BY ${s.value} DESC\n  ) AS place\n  FROM ${s.name}\n)\nSELECT name FROM placed\nWHERE place <= ${best};`,
            ),
            lang: "sql",
            run: "lines",
            explanation: `The places start again at 1 in each ${s.group}. ${s.groups.map((g, i) => `${g} has ${sizes[i]}`).join(", ")}, so ${best === 1 ? "one of each is kept" : `at most two of each are kept`}: ${n}.`,
            hints: [`How many rows has each ${s.group}?`, `A ${s.group} cannot give more rows than it has.`],
          }),
          wrong: others(n, [best, best * 3, 7, 7 - n, n + 1, n - 1]).slice(0, 3),
        };
      });
    },
  }),
  short({
    id: "sql.window-functions.places",
    concept: "sql.window-functions",
    slot: "wf-ranks",
    seconds: 100,
    make(rng) {
      return retry(() => {
        const s = people(rng, 5, 2);
        const dense = rng.int(0, 1) === 1;
        const rows = [...s.rows].sort((a, b) => b.value - a.value || text(a.name, b.name));
        const ahead = (v: number) => rows.filter((r) => r.value > v).map((r) => r.value);
        const place = (v: number) => (dense ? new Set(ahead(v)).size : ahead(v).length) + 1;
        if (rows[3].value === rows[4].value) return null;
        const tied = rows.filter((r) => rows.some((o) => o !== r && o.value === r.value)).map((r) => r.name);
        return rowsOf(
          script(
            s.setup,
            `SELECT name, ${dense ? "DENSE_RANK" : "RANK"}() OVER (ORDER BY ${s.value} DESC)\nFROM ${s.name}\nORDER BY ${s.value} DESC, name;`,
          ),
          given(rows.map((r): Row => [r.name, place(r.value)])),
          {
            explanation: `${tied.join(" and ")} tie and share a place. ${dense ? "DENSE_RANK goes on with the next number" : "RANK counts those ahead, so a place is skipped after them"}.`,
            hints: ["List the names from the greatest value down.", "What does this function do after a tie?"],
          },
        );
      });
    },
  }),
  short({
    id: "sql.window-functions.best-rows",
    concept: "sql.window-functions",
    slot: "wf-top",
    seconds: 100,
    make(rng) {
      return retry(() => {
        const s = people(rng, 6, 1, 3);
        const nth = rng.int(1, 2);
        const of = (g: string) => s.rows.filter((r) => r.group === g).sort((a, b) => b.value - a.value);
        const rows = s.groups.flatMap((g): Row[] => (of(g)[nth - 1] ? [[g, of(g)[nth - 1].name]] : []));
        if (rows.length < 2) return null;
        const missing = s.groups.filter((g) => of(g).length < nth);
        return rowsOf(
          script(
            s.setup,
            `WITH placed AS (\n  SELECT ${s.group}, name, ROW_NUMBER() OVER (\n    PARTITION BY ${s.group} ORDER BY ${s.value} DESC\n  ) AS place\n  FROM ${s.name}\n)\nSELECT ${s.group}, name FROM placed\nWHERE place = ${nth}\nORDER BY ${s.group};`,
          ),
          given(rows),
          {
            explanation: `The ${nth === 1 ? "greatest" : "second greatest"} ${s.value} of each ${s.group}.${missing.length ? ` There is only one row for ${missing.join(" and ")}, so nobody is second there.` : ""}`,
            hints: [
              `Sort the rows of each ${s.group} from the greatest ${s.value} down.`,
              `Which of them has place ${nth}?`,
            ],
          },
        );
      });
    },
  }),

  // Frames.
  quick({
    id: "sql.window-frames.value-at",
    concept: "sql.window-frames",
    slot: "fr-running",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const s = series(rng, 5);
        const at = rng.int(2, 4);
        const before = rng.pick([null, 1, 2]);
        const read = before === null ? s.values.slice(0, at) : near(s.values, at - 1, before);
        const n = total(read);
        return {
          ...number("What number does this query give?", n, {
            code: script(
              s.setup,
              `WITH sums AS (\n  SELECT ${s.at}, SUM(${s.value}) OVER (\n    ORDER BY ${s.at}${before === null ? "" : `\n    ROWS BETWEEN ${before} PRECEDING AND CURRENT ROW`}\n  ) AS total\n  FROM ${s.name}\n)\nSELECT total FROM sums\nWHERE ${s.at} = ${at};`,
            ),
            lang: "sql",
            run: "stdout",
            explanation: `For ${s.at} ${at} the frame ${before === null ? "runs from the first row to this one" : `is this row and ${before === 1 ? "the one" : "the two"} before it`}: ${read.join(" + ")} is ${n}.`,
            hints: [
              `Which rows does the sum read for ${s.at} ${at}?`,
              "The WHERE comes after the sums, so it does not change them.",
            ],
          }),
          wrong: others(n, [
            total(s.values),
            s.values[at - 1],
            total(s.values.slice(0, at)),
            total(near(s.values, at - 1, 1)),
            total(s.values.slice(at - 1)),
            total(s.values.slice(0, at - 1)),
          ]).slice(0, 3),
        };
      });
    },
  }),
  quick({
    id: "sql.window-frames.frame-gap",
    concept: "sql.window-frames",
    slot: "fr-moving",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const s = series(rng, 4);
        const fn = rng.pick(["SUM", "MAX"]);
        const of = (xs: number[]) => (fn === "SUM" ? total(xs) : Math.max(...xs));
        const show = (read: (i: number) => number[]) => given(s.values.map((_, i): Row => [i + 1, of(read(i))]));
        const v = s.values;
        const fills = [
          {
            fill: "UNBOUNDED PRECEDING AND CURRENT ROW",
            prints: show((i) => v.slice(0, i + 1)),
            says: "from the first row to this one",
          },
          {
            fill: "1 PRECEDING AND CURRENT ROW",
            prints: show((i) => near(v, i, 1)),
            says: "this row and the one before it",
          },
          {
            fill: "2 PRECEDING AND CURRENT ROW",
            prints: show((i) => near(v, i, 2)),
            says: "this row and the two before it",
          },
          {
            fill: "1 PRECEDING AND 1 FOLLOWING",
            prints: show((i) => near(v, i, 1, 1)),
            says: "this row and the one on each side of it",
          },
          {
            fill: "CURRENT ROW AND 1 FOLLOWING",
            prints: show((i) => near(v, i, 0, 1)),
            says: "this row and the one after it",
          },
        ];
        const right = rng.pick(fills);
        return gapOf(
          rng,
          script(
            s.setup,
            `SELECT ${s.at}, ${fn}(${s.value}) OVER (\n  ORDER BY ${s.at}\n  ROWS BETWEEN ____\n)\nFROM ${s.name}\nORDER BY ${s.at};`,
          ),
          right,
          fills.filter((f) => f !== right),
          {
            lang: "sql",
            explanation: `\`${right.fill}\`. The frame is ${right.says}, and shorter where there are not so many rows.`,
            hints: [
              "The first row tells you whether the frame looks forward.",
              "The last row tells you how far it looks back.",
            ],
          },
        );
      });
    },
  }),
  short({
    id: "sql.window-frames.changes",
    concept: "sql.window-frames",
    slot: "fr-moving",
    seconds: 90,
    make(rng) {
      const s = series(rng, 4);
      const v = s.values;
      const back = rng.int(0, 2) > 0;
      const rows = v.map((x, i): Row => {
        const other = v[back ? i - 1 : i + 1];
        return [i + 1, other === undefined ? null : back ? x - other : other - x];
      });
      return rowsOf(
        script(
          s.setup,
          `SELECT ${s.at}, ${back ? `${s.value} - LAG(${s.value}) OVER (ORDER BY ${s.at})` : `LEAD(${s.value}) OVER (ORDER BY ${s.at}) - ${s.value}`}\nFROM ${s.name}\nORDER BY ${s.at};`,
        ),
        given(rows),
        {
          explanation: back
            ? "Each value less the one before it. The first has none before it, so LAG is NULL there and so is the difference."
            : "The next value less this one. The last has none after it, so LEAD is NULL there and so is the difference.",
          hints: [
            back ? "LAG looks at the row before." : "LEAD looks at the row after.",
            "One row has nothing to be compared with. What does it show?",
          ],
        },
      );
    },
  }),
  short({
    id: "sql.window-frames.partitions",
    concept: "sql.window-frames",
    slot: "fr-running",
    seconds: 110,
    make(rng) {
      const s = series(rng, 5);
      const [a, b] = rng
        .pick([
          ["east", "west"],
          ["old", "new"],
          ["cold", "warm"],
        ])
        .sort();
      const groups = rng.shuffle([a, a, b, b, rng.pick([a, b])]);
      const parted = rng.int(0, 2) > 0;
      const upto = (i: number) => s.values.filter((_, j) => j <= i && (!parted || groups[j] === groups[i]));
      return rowsOf(
        script(
          table(
            s.name,
            [`${s.at} INTEGER PRIMARY KEY`, "side TEXT", `${s.value} INTEGER`],
            s.values.map((v, i): Row => [i + 1, groups[i], v]),
          ),
          `SELECT ${s.at}, SUM(${s.value}) OVER (${parted ? "PARTITION BY side " : ""}ORDER BY ${s.at})\nFROM ${s.name}\nORDER BY ${s.at};`,
        ),
        given(s.values.map((_, i): Row => [i + 1, total(upto(i))])),
        {
          explanation: parted
            ? `Each side has a running total of its own, ${a} and ${b}, and each row adds its value to the total of its side.`
            : "There is no partition, so one total runs through all the rows, whichever side they are on.",
          hints: [
            parted ? "Keep two totals, one for each side." : "Is there a PARTITION BY in the brackets?",
            "Each row's number is the total so far, this row included.",
          ],
        },
      );
    },
  }),
];

export const generators = generated(templates);
