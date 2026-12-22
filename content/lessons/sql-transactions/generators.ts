import "server-only";
import { number, quick, retry, short } from "@/content/make";
import { others } from "@/content/networking";
import { given, NAMES, type Row, rowsOf, script, table, wrongRows } from "@/content/sql";
import { generated, type Generator } from "@/engine/learn/items";

type Rng = Parameters<Generator["make"]>[0];

const SCENES = [
  { name: "stock", key: "item", value: "n", keys: ["kite", "drum", "lamp", "bell"], by: 1 },
  { name: "seats", key: "hall", value: "free", keys: ["east", "north", "south", "west"], by: 1 },
  { name: "wallets", key: "name", value: "rupees", keys: NAMES, by: 10 },
  { name: "quotas", key: "team", value: "hours", keys: ["maths", "safety", "speech", "vision"], by: 5 },
];
/** A table of one to three rows, each with a number. */
function scene(rng: Rng, count: number) {
  const words = rng.pick(SCENES);
  const keys = rng
    .shuffle([...words.keys])
    .slice(0, count)
    .sort();
  const values = rng
    .shuffle([4, 5, 6, 7, 8, 9, 10, 11, 12])
    .slice(0, count)
    .map((n) => n * words.by);
  const setup = table(
    words.name,
    [`${words.key} TEXT PRIMARY KEY`, `${words.value} INTEGER`],
    keys.map((key, i): Row => [key, values[i]]),
  );
  const step = () => rng.int(1, 3) * words.by;
  return { ...words, keys, values, setup, step };
}
const signed = (n: number) => (n < 0 ? `- ${-n}` : `+ ${n}`);
const total = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

const templates: Generator[] = [
  // Transactions.
  quick({
    id: "sql.transactions.value",
    concept: "sql.transactions",
    slot: "tx-atomic",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const s = scene(rng, 1);
        const steps = Array.from({ length: 3 }, () => (rng.int(0, 1) ? 1 : -1) * s.step());
        const ends = rng.shuffle(["COMMIT", "COMMIT", "ROLLBACK"]);
        const kept = steps.filter((_, i) => ends[i] === "COMMIT");
        const value = s.values[0] + total(kept);
        const all = s.values[0] + total(steps);
        if (all === value || value === s.values[0]) return null;
        const lost = steps[ends.indexOf("ROLLBACK")];
        return {
          ...number("What number does this script give?", value, {
            code: script(
              s.setup,
              steps
                .map((n, i) => `BEGIN;\nUPDATE ${s.name} SET ${s.value} = ${s.value} ${signed(n)};\n${ends[i]};`)
                .join("\n"),
              `SELECT ${s.value} FROM ${s.name};`,
            ),
            lang: "sql",
            run: "stdout",
            explanation: `The transaction with ${signed(lost)} is rolled back, so it leaves nothing. The others count: ${s.values[0]} ${kept.map(signed).join(" ")} is ${value}.`,
            hints: ["Which of the three transactions counts?", "Each change works on what the last one left."],
          }),
          wrong: others(value, [all, s.values[0], s.values[0] + steps[0], value + s.by, value + 2 * s.by]).slice(0, 3),
        };
      });
    },
  }),
  quick({
    id: "sql.transactions.crash",
    concept: "sql.transactions",
    slot: "tx-acid",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const s = scene(rng, 1);
        const [a, b, c] = [s.step(), s.step(), s.step()];
        const at = rng.int(1, 3);
        const lines = [
          "BEGIN;",
          `UPDATE ${s.name} SET ${s.value} = ${s.value} + ${a};`,
          "COMMIT;",
          "BEGIN;",
          `UPDATE ${s.name} SET ${s.value} = ${s.value} + ${b};`,
          `UPDATE ${s.name} SET ${s.value} = ${s.value} + ${c};`,
          "COMMIT;",
        ];
        const after = { 1: 5, 2: 6, 3: 7 }[at]!;
        const start = s.values[0];
        const value = start + a + (at === 3 ? b + c : 0);
        return {
          ...number(
            `\`${s.value}\` is ${start} in the one row of \`${s.name}\`. These are sent one after another, and the power fails just after number ${after} has answered:\n\n\`\`\`\n${lines.map((l, i) => `${i + 1}  ${l}`).join("\n")}\n\`\`\`\n\nWhat is \`${s.value}\` when the server is back?`,
            value,
            {
              check: `${start} + ${a}${at === 3 ? ` + ${b} + ${c}` : ""}`,
              explanation:
                at === 3
                  ? `Both commits had answered, so both transactions last: ${start} + ${a} + ${b} + ${c} is ${value}.`
                  : `The first transaction was committed and lasts. The second was not, so all of it is given up: ${start} + ${a} is ${value}.`,
              hints: ["Which COMMITs had answered?", "What becomes of a transaction that a crash cuts short?"],
            },
          ),
          wrong: others(value, [start, start + a, start + a + b, start + a + b + c, start + b + c, start + b]).slice(
            0,
            3,
          ),
        };
      });
    },
  }),
  short({
    id: "sql.transactions.rows",
    concept: "sql.transactions",
    slot: "tx-atomic",
    seconds: 100,
    make(rng) {
      return retry(() => {
        const s = scene(rng, 3);
        const values = [...s.values];
        const parts: string[] = [];
        const said: string[] = [];
        const ends = rng.shuffle(["COMMIT", "ROLLBACK", "alone"]);
        for (const end of ends) {
          const [i, j] = rng.shuffle([0, 1, 2]);
          const n = s.step();
          const lines = [
            `UPDATE ${s.name} SET ${s.value} = ${s.value} - ${n}\nWHERE ${s.key} = '${s.keys[i]}';`,
            ...(end === "alone"
              ? []
              : [`UPDATE ${s.name} SET ${s.value} = ${s.value} + ${n}\nWHERE ${s.key} = '${s.keys[j]}';`]),
          ];
          parts.push(end === "alone" ? lines[0] : `BEGIN;\n${lines.join("\n")}\n${end};`);
          if (end !== "ROLLBACK") values[i] -= n;
          if (end === "COMMIT") values[j] += n;
          if (end === "COMMIT") said.push(`${n} goes from ${s.keys[i]} to ${s.keys[j]}`);
          if (end === "alone")
            said.push(`the one statement outside a transaction takes ${n} from ${s.keys[i]} at once`);
        }
        if (values.every((v, i) => v === s.values[i])) return null;
        return rowsOf(
          script(s.setup, ...parts, `SELECT ${s.key}, ${s.value} FROM ${s.name}\nORDER BY ${s.key};`),
          given(s.keys.map((key, i): Row => [key, values[i]])),
          {
            explanation: `${said.join(", and ")}. What is between BEGIN and ROLLBACK leaves nothing.`.replace(
              /^./,
              (c) => c.toUpperCase(),
            ),
            hints: ["Cross out what is rolled back.", "Then do the rest in order."],
          },
        );
      });
    },
  }),
  short({
    id: "sql.transactions.total",
    concept: "sql.transactions",
    slot: "tx-acid",
    seconds: 90,
    make(rng) {
      return retry(() => {
        const s = scene(rng, 3);
        const [a, b, c] = [s.step(), s.step(), s.step()];
        const [i, j, k] = rng.shuffle([0, 1, 2]);
        const half = rng.int(0, 1) === 1;
        const sum = total(s.values);
        const value = half ? sum - b : sum;
        const move = (from: number, to: number, n: number) => [
          `UPDATE ${s.name} SET ${s.value} = ${s.value} - ${n}\nWHERE ${s.key} = '${s.keys[from]}';`,
          `UPDATE ${s.name} SET ${s.value} = ${s.value} + ${n}\nWHERE ${s.key} = '${s.keys[to]}';`,
        ];
        const second = move(j, k, b);
        return number("What number does this script give?", value, {
          code: script(
            s.setup,
            `BEGIN;\n${move(i, j, a).join("\n")}\nCOMMIT;`,
            half ? `${second[0]}\nBEGIN;\n${second[1]}\nROLLBACK;` : `BEGIN;\n${second.join("\n")}\nROLLBACK;`,
            `BEGIN;\n${move(k, i, c).join("\n")}\nCOMMIT;`,
            `SELECT SUM(${s.value}) FROM ${s.name};`,
          ),
          lang: "sql",
          run: "stdout",
          explanation: half
            ? `A move leaves the total as it was, ${sum}, if both halves count or neither. The second move is torn: ${b} is taken outside the transaction, and the half that gives it back is rolled back. So ${sum} - ${b} is ${value}.`
            : `Each move takes from one what it gives to another, and each is whole in its transaction, committed or rolled back. So the total is what it was at the start: ${sum}.`,
          hints: ["What does a whole move do to the total?", "Is any move cut in half by where BEGIN stands?"],
        });
      });
    },
  }),

  // Isolation.
  quick({
    id: "sql.isolation.looks",
    concept: "sql.isolation",
    slot: "is-read",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const s = scene(rng, 1);
        const start = s.values[0];
        const [x, y] = [start + s.step(), start - s.step()];
        const one = rng.int(0, 1) === 1;
        const opens = rng.int(0, 1) === 1;
        const look = `SELECT ${s.value} FROM ${s.name};`;
        const lines = [
          `A: BEGIN${one ? " ISOLATION LEVEL REPEATABLE READ" : ""};`,
          `A: ${look}`,
          ...(opens ? ["B: BEGIN;"] : []),
          `B: UPDATE ${s.name} SET ${s.value} = ${x};`,
          ...(opens ? [`A: ${look}`, "B: COMMIT;"] : [`A: ${look}`, `B: UPDATE ${s.name} SET ${s.value} = ${y};`]),
          `A: ${look}`,
          "A: COMMIT;",
        ];
        const right = one ? [start, start, start] : opens ? [start, start, x] : [start, x, y];
        const wrong = wrongRows(right.join("\n"), [
          [start, start, start].join("\n"),
          [start, x, x].join("\n"),
          [start, start, x].join("\n"),
          [start, x, y].join("\n"),
          [start, start, y].join("\n"),
        ]);
        if (!wrong || x === y) return null;
        return {
          ...rowsOf(
            script(s.setup, lines.join("\n")),
            right.join("\n"),
            {
              explanation: one
                ? `A has one snapshot, from its first look to its COMMIT, so it sees ${start} each time, whatever B commits.`
                : opens
                  ? `At read committed each statement sees what was committed when it began. B had not committed ${x} at A's second look, and had at the third.`
                  : `At read committed each statement sees what was committed when it began, and each of B's updates is committed at once.`,
              hints: ["Which isolation level has A?", "For each of A's looks: what had B committed by then?"],
            },
            "sessions",
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "sql.isolation.version",
    concept: "sql.isolation",
    slot: "is-read",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const s = scene(rng, 1);
        const times = Array.from({ length: 4 }, () => rng.int(1, 4)).map((_, i, xs) => 2 * total(xs.slice(0, i + 1)));
        const values = rng
          .shuffle([4, 5, 6, 7, 8, 9, 10, 11, 12])
          .slice(0, 4)
          .map((n) => n * s.by);
        const at = rng.int(1, 3);
        const snap = times[at] - 1;
        const later = times[at] + rng.int(1, 3);
        const one = rng.int(0, 2) > 0;
        const value = one ? values[at - 1] : values[times.filter((t) => t <= later).length - 1];
        if (!one && values[at - 1] === value) return null;
        return {
          ...number(
            `The versions of one row were committed at these times: ${values.map((v, i) => `${v} at ${times[i]}`).join(", ")}. A transaction at ${one ? "repeatable read" : "read committed"} first reads the row at ${snap}, and again at ${later}. What does it see the second time?`,
            value,
            {
              check: `[v for v, t in [${values.map((v, i) => `(${v}, ${times[i]})`).join(", ")}] if t <= ${one ? snap : later}][-1]`,
              explanation: one
                ? `Its snapshot was taken at ${snap}, and holds to the end. The newest version committed by then is ${value}.`
                : `At read committed every statement looks afresh. The newest version committed by ${later} is ${value}.`,
              hints: [
                "Does this level keep one snapshot, or take a new one for each statement?",
                "Which is the newest version committed by that time?",
              ],
            },
          ),
          wrong: others(value, [...values, value + s.by]).slice(0, 3),
        };
      });
    },
  }),
  short({
    id: "sql.isolation.phantoms",
    concept: "sql.isolation",
    slot: "is-skew",
    seconds: 95,
    make(rng) {
      return retry(() => {
        const s = scene(rng, 3);
        const line = rng.pick([6, 7, 8]) * s.by;
        const one = rng.int(0, 2) > 0;
        const added = rng.int(1, 12) * s.by;
        const free = s.name === "wallets" ? NAMES.find((n) => !s.keys.includes(n))! : "attic";
        const gone = rng.pick([0, 1, 2]);
        const count = (xs: number[]) => xs.filter((n) => n > line).length;
        const first = count(s.values);
        const then = count([...s.values.filter((_, i) => i !== gone), added]);
        const middle = count([...s.values, added]);
        if (middle === first && then === first) return null;
        const look = `A: SELECT COUNT(*) FROM ${s.name} WHERE ${s.value} > ${line};`;
        return rowsOf(
          script(
            s.setup,
            [
              `A: BEGIN${one ? " ISOLATION LEVEL REPEATABLE READ" : ""};`,
              look,
              `B: INSERT INTO ${s.name} (${s.key}, ${s.value}) VALUES ('${free}', ${added});`,
              look,
              `B: DELETE FROM ${s.name} WHERE ${s.key} = '${s.keys[gone]}';`,
              "A: COMMIT;",
              look,
            ].join("\n"),
          ),
          [first, one ? first : middle, then].join("\n"),
          {
            explanation: one
              ? `A's snapshot is from its first look, so the row B adds is not there for it: ${first} and ${first}. After A's COMMIT it sees all that B has done: ${then}.`
              : `At read committed, A's second look finds what B has added by then, so it counts ${middle}. By the third, B has deleted a row as well: ${then}.`,
            hints: ["Which isolation level has A?", `Which rows have \`${s.value}\` over ${line}, at each look?`],
          },
          "sessions",
        );
      });
    },
  }),
  short({
    id: "sql.isolation.skew",
    concept: "sql.isolation",
    slot: "is-skew",
    seconds: 100,
    make(rng) {
      const s = scene(rng, 2);
      const [a, b] = [s.step(), s.step()];
      const [x, y] = s.values;
      const level = rng.pick(["", " ISOLATION LEVEL REPEATABLE READ"]);
      const sum = `SELECT SUM(${s.value}) FROM ${s.name};`;
      const early = rng.int(0, 1) === 1;
      const lines = [
        `A: BEGIN${level};`,
        `B: BEGIN${level};`,
        `A: ${sum}`,
        `B: ${sum}`,
        `A: UPDATE ${s.name} SET ${s.value} = ${s.value} - ${a} WHERE ${s.key} = '${s.keys[0]}';`,
        `B: UPDATE ${s.name} SET ${s.value} = ${s.value} - ${b} WHERE ${s.key} = '${s.keys[1]}';`,
        "A: COMMIT;",
        ...(early ? [`B: ${sum}`, "B: COMMIT;"] : ["B: COMMIT;", `B: ${sum}`]),
      ];
      const end = early && level ? x + y - b : x + y - a - b;
      return rowsOf(
        script(s.setup, lines.join("\n")),
        [x + y, x + y, end].join("\n"),
        {
          explanation: `Both see ${x + y} at first. They change different rows, so neither waits and neither is refused. ${
            early
              ? level
                ? `B's last look is inside its transaction, and its snapshot has its own change and not A's: ${end}.`
                : `B's last look is at read committed, after A's COMMIT, so it has both changes: ${end}.`
              : `B's last look is after both have committed, and has both changes: ${end}.`
          }`,
          hints: ["A transaction always sees its own changes.", "Does B's last look see A's change?"],
        },
        "sessions",
      );
    },
  }),

  // Row locks.
  quick({
    id: "sql.row-locks.final",
    concept: "sql.row-locks",
    slot: "lk-lost",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const s = scene(rng, 1);
        const start = s.values[0];
        const [a, b] = [s.step(), s.step()];
        const lost = rng.int(0, 1) === 1;
        const up = rng.int(0, 1) === 1;
        const add = (n: number) => (up ? start + n : start - n);
        const op = up ? "+" : "-";
        const lines = lost
          ? [
              `A: SELECT ${s.value} FROM ${s.name};`,
              `B: SELECT ${s.value} FROM ${s.name};`,
              `A: UPDATE ${s.name} SET ${s.value} = ${add(a)};`,
              `B: UPDATE ${s.name} SET ${s.value} = ${add(b)};`,
            ]
          : [
              "A: BEGIN;",
              `A: UPDATE ${s.name} SET ${s.value} = ${s.value} ${op} ${a};`,
              `B: UPDATE ${s.name} SET ${s.value} = ${s.value} ${op} ${b};`,
              "A: COMMIT;",
            ];
        const value = lost ? add(b) : up ? start + a + b : start - a - b;
        return {
          ...number(
            `A ${up ? "adds" : "takes"} ${a} and B ${up ? "adds" : "takes"} ${b}. What number does the last query give?`,
            value,
            {
              code: script(s.setup, [...lines, `A: SELECT ${s.value} FROM ${s.name};`].join("\n")),
              lang: "sessions",
              run: "stdout",
              explanation: lost
                ? `Both read ${start} and worked out their own number from it. B's write, ${value}, goes over A's, and A's change is lost.`
                : `B waits for A's lock and then works from the row as A left it, ${add(a)}, so both count: ${value}.`,
              hints: [
                lost
                  ? "Where was the new number worked out: in the program, or in the database?"
                  : "Can B change the row before A commits?",
                "Follow the value line by line.",
              ],
            },
          ),
          wrong: others(value, [
            up ? start + a + b : start - a - b,
            add(a),
            add(b),
            start,
            value + s.by,
            value + 2 * s.by,
          ]).slice(0, 3),
        };
      });
    },
  }),
  quick({
    id: "sql.row-locks.version",
    concept: "sql.row-locks",
    slot: "lk-lost",
    seconds: 70,
    make(rng) {
      return retry(() => {
        const name = rng.pick(["notes", "prompts", "plans", "recipes"]);
        const start = rng.int(2, 30);
        const reads = [start, rng.pick([start, start + 1]), rng.pick([start, start + 1, start + 2])];
        let version = start;
        const outcomes = reads.map((read) => {
          const ok = read === version;
          if (ok) version++;
          return ok;
        });
        const saves = outcomes.filter(Boolean).length;
        if (saves === 3) return null;
        return {
          ...number("What version does this script end with?", version, {
            code: script(
              table(name, ["id INTEGER PRIMARY KEY", "version INTEGER"], [[1, start]]),
              reads
                .map((read) => `UPDATE ${name} SET version = version + 1\nWHERE id = 1 AND version = ${read};`)
                .join("\n"),
              `SELECT version FROM ${name};`,
            ),
            lang: "sql",
            run: "stdout",
            explanation: `${outcomes
              .map((ok, i) => `Save ${i + 1} goes by version ${reads[i]} and ${ok ? "is made" : "changes no row"}.`)
              .join(" ")} So it goes up ${saves === 1 ? "once" : "twice"}, from ${start} to ${version}.`,
            hints: ["Write the version down after each statement.", "A save by an old version changes no row."],
          }),
          wrong: others(version, [start + 3, start, start + 1, start + 2, start + 4]).slice(0, 3),
        };
      });
    },
  }),
  short({
    id: "sql.row-locks.skip",
    concept: "sql.row-locks",
    slot: "lk-wait",
    seconds: 95,
    make(rng) {
      return retry(() => {
        const name = rng.pick(["jobs", "mails", "images", "tasks"]);
        const ids = rng
          .shuffle([2, 3, 5, 7, 8, 11, 14, 16, 19])
          .slice(0, 6)
          .sort((a, b) => a - b);
        const done = ids.map(() => rng.int(0, 3) === 0);
        const free = ids.filter((_, i) => !done[i]);
        const [a, b] = [rng.int(1, 2), rng.int(1, 2)];
        const ends = rng.int(0, 2);
        if (free.length < a + b + 1) return null;
        const claim = (n: number) =>
          `SELECT id FROM ${name} WHERE done = 0 ORDER BY id LIMIT ${n} FOR UPDATE SKIP LOCKED;`;
        const second = ends === 0 ? free.slice(0, b) : ends === 1 ? free.slice(a, a + b) : free.slice(a, a + b);
        const between =
          ends === 0
            ? ["A: ROLLBACK;"]
            : ends === 1
              ? []
              : [`A: UPDATE ${name} SET done = 1 WHERE id = ${free[0]};`, "A: COMMIT;"];
        const mine = ends === 2 ? free.slice(1, 1 + b) : second;
        return rowsOf(
          script(
            table(
              name,
              ["id INTEGER PRIMARY KEY", "done INTEGER"],
              ids.map((id, i): Row => [id, done[i] ? 1 : 0]),
            ),
            ["A: BEGIN;", "B: BEGIN;", `A: ${claim(a)}`, ...between, `B: ${claim(b)}`].join("\n"),
          ),
          [...free.slice(0, a), ...mine].join("\n"),
          {
            explanation: `A takes ${free.slice(0, a).join(" and ")}, the first that ${a === 1 ? "is" : "are"} not done. ${
              ends === 0
                ? "A rolls back and lets go of them, so B gets the first ones too"
                : ends === 1
                  ? "A still holds them, so B passes over them without waiting"
                  : `A marks ${free[0]} as done, and its COMMIT lets go of everything it held, so B starts from the first that is not done`
            }: ${mine.join(" and ")}.`,
            hints: ["Leave out the rows that are done.", "Which rows does A still hold when B asks?"],
          },
          "sessions",
        );
      });
    },
  }),
  short({
    id: "sql.row-locks.waits",
    concept: "sql.row-locks",
    slot: "lk-wait",
    seconds: 100,
    make(rng) {
      const s = scene(rng, 2);
      const [x, y] = s.values;
      const [a, b, c] = [s.step(), s.step(), s.step()];
      const kept = rng.int(0, 2) > 0;
      const guard = x - rng.int(0, 1) * a;
      const guarded = rng.int(0, 1) === 1;
      const set = (n: number, key: number, more = "") =>
        `UPDATE ${s.name} SET ${s.value} = ${s.value} - ${n} WHERE ${s.key} = '${s.keys[key]}'${more};`;
      const now = kept ? x - a : x;
      const passes = !guarded || now >= guard;
      return rowsOf(
        script(
          s.setup,
          [
            "A: BEGIN;",
            `A: ${set(a, 0)}`,
            `B: ${set(c, 1)}`,
            `B: ${set(b, 0, guarded ? ` AND ${s.value} >= ${guard}` : "")}`,
            `A: ${kept ? "COMMIT" : "ROLLBACK"};`,
            `A: SELECT ${s.key}, ${s.value} FROM ${s.name} ORDER BY ${s.key};`,
          ].join("\n"),
        ),
        given([
          [s.keys[0], passes ? now - b : now],
          [s.keys[1], y - c],
        ]),
        {
          explanation: `B's change to ${s.keys[1]} is made at once, as nobody holds that row. Its change to ${s.keys[0]} waits until A ${kept ? "commits" : "rolls back"}, and then looks at the row as it is: ${now}. ${
            passes
              ? `So it becomes ${now - b}.`
              : `That is not ${guard} or more, so B changes nothing there. The condition is asked again after the wait.`
          }`,
          hints: ["Which of B's two statements has to wait?", `What is ${s.value} of ${s.keys[0]} when A has ended?`],
        },
        "sessions",
      );
    },
  }),
];

export const generators = generated(templates);
