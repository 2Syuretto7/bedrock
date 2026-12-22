import "server-only";
import { gapOf, number, quick, retry, short, word } from "@/content/make";
import { others } from "@/content/networking";
import { script, table } from "@/content/sql";
import { generated, type Generator } from "@/engine/learn/items";

type Rng = Parameters<Generator["make"]>[0];

const comma = (n: number) => new Intl.NumberFormat("en-US").format(n);
const fenced = (text: string) => `\`\`\`\n${text}\n\`\`\``;

const PAIRS = [
  { parent: "buyers", child: "orders", link: "buyer_id", when: "day", what: "amount" },
  { parent: "singers", child: "songs", link: "singer_id", when: "year", what: "plays" },
  { parent: "farms", child: "harvests", link: "farm_id", when: "season", what: "tonnes" },
  { parent: "models", child: "runs", link: "model_id", when: "week", what: "score" },
  { parent: "drivers", child: "trips", link: "driver_id", when: "day", what: "km" },
];
function pair(rng: Rng) {
  const p = rng.pick(PAIRS);
  const setup = script(
    table(p.parent, ["id INTEGER PRIMARY KEY", "name TEXT"], []),
    table(p.child, ["id INTEGER PRIMARY KEY", `${p.link} INTEGER`, `${p.when} INTEGER`, `${p.what} INTEGER`], []),
  );
  return { ...p, setup };
}

const templates: Generator[] = [
  // Reading a plan.
  quick({
    id: "sql.explain.steps",
    concept: "sql.explain",
    slot: "ex-lines",
    seconds: 65,
    make(rng) {
      const p = pair(rng);
      const n = rng.int(2, 60);
      const join = rng.int(0, 2) > 0;
      const sorted = rng.int(0, 2);
      const index = rng.pick([null, `(${p.when})`, `(${p.when}, ${p.what})`]);
      // Sorting is needed unless the index has the rows of one day in order of what is asked for.
      const sorts = sorted > 0 && index !== `(${p.when}, ${p.what})`;
      const steps = 1 + (join ? 1 : 0) + (sorts ? 1 : 0);
      const query = join
        ? `SELECT a.name, b.${p.what}\nFROM ${p.child} AS b\nJOIN ${p.parent} AS a ON a.id = b.${p.link}\nWHERE b.${p.when} = ${n}${sorted ? `\nORDER BY b.${p.what}` : ""};`
        : `SELECT id, ${p.what}\nFROM ${p.child}\nWHERE ${p.when} = ${n}${sorted ? `\nORDER BY ${p.what}` : ""};`;
      return {
        ...number("How many steps has the plan?", steps, {
          code: script(
            p.setup,
            `${index ? `CREATE INDEX ${p.child}_by ON ${p.child} ${index};\n` : ""}EXPLAIN QUERY PLAN\n${query}`,
          ),
          lang: "sql",
          run: "lines",
          explanation: `One to read \`${p.child}\`, ${index ? "by its index" : "all of it"}${join ? `, one to look up each row's match in \`${p.parent}\` by key` : ""}${
            sorts
              ? ", and one to sort"
              : sorted
                ? `. Nothing is sorted: within one ${p.when} the index has the rows in order of ${p.what} already`
                : ""
          }. That is ${steps}.`,
          hints: [
            "Count a step for each table that is read.",
            "Is there an ORDER BY, and does an index give that order already?",
          ],
        }),
        wrong: others(steps, [1, 2, 3, 4, 0]).slice(0, 3),
      };
    },
  }),
  quick({
    id: "sql.explain.node-time",
    concept: "sql.explain",
    slot: "ex-guess",
    seconds: 65,
    make(rng) {
      const p = pair(rng);
      const each = rng.pick([0.002, 0.004, 0.005, 0.008, 0.02, 0.05]);
      const loops = rng.pick([500, 1000, 2000, 5000, 8000, 20000]);
      const rows = rng.int(2, 6);
      const total = Math.round(each * loops * 1000) / 1000;
      const askRows = rng.int(0, 2) === 0;
      const n = askRows ? rows * loops : total;
      return {
        ...number(
          `One node of a Postgres plan says:\n\n${fenced(`Index Scan using ${p.child}_${p.link}\n  on ${p.child}\n  (actual time=0.001..${each.toFixed(3)}\n   rows=${rows} loops=${loops})`)}\n\n${
            askRows ? "How many rows did it give in all?" : "About how many milliseconds did it take in all?"
          }`,
          n,
          {
            check: askRows ? `${rows} * ${loops}` : `${each} * ${loops}`,
            explanation: askRows
              ? `${rows} rows is for one loop, on average, and there were ${comma(loops)}: ${comma(n)}.`
              : `${each} ms is the time to the last row of one loop, and there were ${comma(loops)}: ${n} ms.`,
            hints: ["What is shown is for one loop.", "How many loops were there?"],
          },
        ),
        wrong: others(
          n,
          askRows ? [rows, loops, rows + loops, total] : [each, loops, rows * loops, total * 10, total / 10],
        ).slice(0, 3),
      };
    },
  }),
  quick({
    id: "sql.explain.plan-gap",
    concept: "sql.explain",
    slot: "ex-lines",
    seconds: 75,
    make(rng) {
      const p = pair(rng);
      const n = rng.int(2, 60);
      const name = `${p.child}_by`;
      const fills = [
        { fill: `WHERE ${p.when} = ${n}`, prints: `SEARCH ${p.child} USING INDEX ${name} (${p.when}=?)` },
        { fill: `ORDER BY ${p.when}`, prints: `SCAN ${p.child} USING INDEX ${name}` },
        { fill: `WHERE ${p.what} = ${n}`, prints: `SCAN ${p.child}` },
        { fill: `ORDER BY ${p.what}`, prints: `SCAN ${p.child}\nUSE TEMP B-TREE FOR ORDER BY` },
        { fill: `WHERE ${p.when} > ${n}`, prints: `SEARCH ${p.child} USING INDEX ${name} (${p.when}>?)` },
      ];
      const says = [
        "The index goes to the one value asked for.",
        "All the rows are wanted, and the index has them in order, so it is read from end to end and nothing is sorted.",
        "The index knows nothing of this column, so every row is read.",
        "The index is in another order, so all the rows are read and then sorted.",
        "The index goes to where the range begins and reads on from there.",
      ];
      const at = rng.int(0, 4);
      return gapOf(
        rng,
        script(
          p.setup,
          `CREATE INDEX ${name} ON ${p.child} (${p.when});`,
          `EXPLAIN QUERY PLAN\nSELECT id, ${p.what} FROM ${p.child}\n____;`,
        ),
        fills[at],
        fills.filter((_, i) => i !== at),
        {
          lang: "sql",
          explanation: `\`${fills[at].fill}\`. ${says[at]}`,
          hints: ["Is the table searched, or read whole?", "Is anything sorted, and is the index used?"],
        },
      )!;
    },
  }),
  short({
    id: "sql.explain.off-by",
    concept: "sql.explain",
    slot: "ex-guess",
    seconds: 80,
    make(rng) {
      const p = pair(rng);
      const guess = rng.pick([1, 2, 5, 10, 20, 40]);
      const times = rng.pick([50, 100, 250, 400, 1000]);
      const loops = rng.pick([1, 1, 10]);
      const over = rng.int(0, 2) === 0 && loops === 1;
      const [guessed, got] = over ? [guess * times, guess] : [guess, guess * times];
      const index = `${p.child}_${p.when}`;
      return number(
        `A node of a Postgres plan says:\n\n${fenced(`Index Scan using ${index}\n  on ${p.child}\n  (cost=0.29..8.31 rows=${guessed} width=12)\n  (actual time=0.02..0.31\n   rows=${got} loops=${loops})`)}\n\nHow many times too ${over ? "high" : "low"} was its guess of the rows of one loop?`,
        times,
        {
          check: `${Math.max(guessed, got)} // ${Math.min(guessed, got)}`,
          explanation: `It guessed ${comma(guessed)} and got ${comma(got)}, both for one loop, so it was out by ${comma(times)} times. A guess that far off is worth mending before anything else, as the nodes above were chosen by it.`,
          hints: [
            "The first brackets are the guess and the second are what happened.",
            "Divide the greater by the less.",
          ],
        },
      );
    },
  }),

  // Joining.
  quick({
    id: "sql.join-algorithms.work",
    concept: "sql.join-algorithms",
    slot: "jn-ways",
    seconds: 55,
    make(rng) {
      const p = pair(rng);
      const n = rng.pick([20, 50, 100, 200, 400]);
      const m = n * rng.pick([10, 25, 50, 100]);
      const hash = rng.int(0, 1) === 1;
      const answer = hash ? n + m : n * m;
      return {
        ...number(
          `\`${p.parent}\` has ${comma(n)} rows and \`${p.child}\` ${comma(m)}. ${
            hash
              ? "A hash join puts each row of the smaller into a hash table and looks each row of the other up. How many rows does it put in or look up in all?"
              : "A nested loop joins them with no index. How many pairs of rows does it compare?"
          }`,
          answer,
          {
            check: hash ? `${n} + ${m}` : `${n} * ${m}`,
            explanation: hash
              ? `${comma(n)} rows put in and ${comma(m)} looked up, each once: ${comma(answer)}. A nested loop would compare ${comma(n * m)} pairs.`
              : `Every one of the ${comma(n)} with every one of the ${comma(m)}: ${comma(answer)}. A hash join would handle ${comma(n + m)} rows.`,
            hints: hash
              ? ["How often is each row handled?", "Add, or multiply?"]
              : ["How many comparisons for one row of the outer table?", "Add, or multiply?"],
          },
        ),
        wrong: others(answer, [hash ? n * m : n + m, m, n, 2 * m]).slice(0, 3),
      };
    },
  }),
  quick({
    id: "sql.join-algorithms.which",
    concept: "sql.join-algorithms",
    slot: "jn-choose",
    seconds: 65,
    make(rng) {
      const p = pair(rng);
      const few = rng.pick([1, 3, 5, 8, 12]);
      const [big, bigger] = rng.pick([
        [2, 9],
        [3, 20],
        [5, 40],
        [1, 6],
      ]);
      const cases = [
        {
          prompt: `WHERE leaves ${few} ${few === 1 ? "row" : "rows"} of \`${p.child}\`. Each is to be joined to its row in \`${p.parent}\`, which has ${big} million rows and an index on \`id\`. Which join is best?`,
          answer: "nested loop with index",
          costs: [few * 4, few + big * 1e6, few + 2 * big * 1e6, few * big * 1e6],
          why: `${few === 1 ? "One look-up" : `${few} look-ups`} in the index, a few pages each. A hash or a merge join would read all ${big} million rows for the sake of ${few}.`,
        },
        {
          prompt: `All ${bigger} million rows of \`${p.child}\` are to be joined to \`${p.parent}\`, which has ${big},000 rows, on \`${p.link} = id\`. Neither comes sorted. Which join is best?`,
          answer: "hash join",
          costs: [bigger * 4e6, bigger * 1e6 + big * 1e3, 3 * bigger * 1e6, bigger * 1e6 * big * 1e3],
          why: `${big},000 rows fit in a hash table in memory, and each of the ${bigger} million is looked up in it as it is read. ${bigger} million look-ups in an index would cost several pages each.`,
        },
        {
          prompt: `Two tables of ${bigger} million rows each are joined on \`id\`. Both come out of an index on \`id\`, in order, and the result must be in order of \`id\` too. Which join is best?`,
          answer: "merge join",
          // The hash join has to sort its result, twenty-odd comparisons to a row.
          costs: [bigger * 4e6, 2 * bigger * 1e6 + 20 * bigger * 1e6, 2 * bigger * 1e6, bigger ** 2 * 1e12],
          why: "Both are sorted already, so one walk down the two gives the pairs, in the order wanted. A hash join would hold millions of rows in memory and then have to sort.",
        },
      ];
      const { prompt, answer, why, costs } = rng.pick(cases);
      const all = ["nested loop with index", "hash join", "merge join", "nested loop, no index"];
      return {
        ...word(prompt, answer, {
          explanation: `${answer[0].toUpperCase()}${answer.slice(1)}. ${why}`,
          hints: ["How many rows come from each side?", "Does either side come sorted, or have to be read whole?"],
          check: `min({${all.map((way, i) => `"${way}": ${costs[i]}`).join(", ")}}.items(), key=lambda way: way[1])[0]`,
        }),
        wrong: all.filter((a) => a !== answer),
      };
    },
  }),
  short({
    id: "sql.join-algorithms.look-ups",
    concept: "sql.join-algorithms",
    slot: "jn-choose",
    seconds: 90,
    make(rng) {
      return retry(() => {
        const p = pair(rng);
        const rows = rng.pick([20, 30, 50, 80, 200, 500]);
        const levels = rng.int(2, 4);
        const pages = rng.pick([1000, 2000, 5000, 8000]);
        const look = rows * (levels + 1);
        if (look === pages) return null;
        const less = Math.min(look, pages);
        return number(
          `${rows} rows are to be joined to \`${p.parent}\`. By look-ups, each reads ${levels} pages of an index and 1 of the table. By a hash join, all ${comma(pages)} pages of \`${p.parent}\` are read once. How many pages does the cheaper one read?`,
          less,
          {
            check: `min(${rows} * (${levels} + 1), ${pages})`,
            explanation: `${rows} look-ups of ${levels + 1} pages are ${comma(look)}, against ${comma(pages)} for reading it whole. ${look < pages ? "So few rows are better looked up" : "With so many rows it is cheaper to read the table once"}.`,
            hints: ["Work out the pages of all the look-ups.", "Compare them with the pages of the table."],
          },
        );
      });
    },
  }),
  short({
    id: "sql.join-algorithms.merge-steps",
    concept: "sql.join-algorithms",
    slot: "jn-ways",
    seconds: 110,
    make(rng) {
      return retry(() => {
        const left = rng
          .shuffle([1, 2, 3, 4, 5, 6, 7, 8])
          .slice(0, 3)
          .sort((a, b) => a - b);
        const right = Array.from({ length: 5 }, () => rng.int(1, 8)).sort((a, b) => a - b);
        let [i, j, compared, pairs] = [0, 0, 0, 0];
        while (i < left.length && j < right.length) {
          compared++;
          if (left[i] === right[j]) [pairs, j] = [pairs + 1, j + 1];
          else if (left[i] < right[j]) i++;
          else j++;
        }
        if (pairs < 1 || pairs > 3 || compared < 5) return null;
        return number("This is a merge join that counts its comparisons. What is `compared` at the end?", compared, {
          code: `left = [${left.join(", ")}]\nright = [${right.join(", ")}]\ni = j = compared = 0\nwhile i < len(left) and j < len(right):\n    compared += 1\n    if left[i] < right[j]:\n        i += 1\n    else:\n        j += 1\n`,
          run: { value: "compared" },
          explanation: `Each comparison leaves one row behind, on the side of the lesser, or on the right when they are equal. It ends when one side runs out, after ${compared}. All pairs would be ${left.length * right.length}.`,
          hints: ["Keep a finger on each list.", "Each comparison moves one finger on by one."],
        });
      });
    },
  }),
];

export const generators = generated(templates);
