import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import { reading } from "./reading";
import type { Rng } from "@/engine/review/random";
import { listRepr, strRepr } from "@/lib/viz/python";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const NAMES = ["Asha", "Ravi", "Meera", "Kabir", "Isha", "Arjun", "Diya", "Rohan", "Zoya", "Vikram"];
const HEADERS = ["name,mark", "name,score", "player,runs", "student,points"];

/** n good rows: a name and a whole number. */
function goodRows(rng: Rng, n: number): [string, number][] {
  return rng
    .shuffle(NAMES)
    .slice(0, n)
    .map((name) => [name, rng.int(10, 99)]);
}

/** A bad row of one of the kinds a file holds, and why it is bad. */
function badRow(rng: Rng): string {
  const name = rng.pick(NAMES);
  return rng.pick([
    name,
    `${name},`,
    `${name},${rng.int(10, 99)},${rng.int(1, 9)}`,
    `${name},absent`,
    "",
    `${name},4.5`,
  ]);
}

const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);
const recordsText = (rs: [string, number][]) => `[${rs.map(([n, m]) => `(${strRepr(n)}, ${m})`).join(", ")}]`;

/** Rows with good and bad mixed, the header first, and which are good. */
function mixed(rng: Rng): { header: string; rows: string[]; good: [string, number][]; badAt: number[] } {
  const header = rng.pick(HEADERS);
  const good = goodRows(rng, rng.int(2, 3));
  const bad = Array.from({ length: rng.int(1, 2) }, () => badRow(rng));
  const body = rng.shuffle([...good.map(([n, m]) => `${n},${m}`), ...bad]);
  // Numbered as a file numbers its lines, the header being line 1.
  const badAt = body.flatMap((row, i) =>
    bad.includes(row) && !good.some(([n, m]) => `${n},${m}` === row) ? [i + 2] : [],
  );
  const kept = body.flatMap((row) => {
    const hit = good.find(([n, m]) => `${n},${m}` === row);
    return hit ? [hit] : [];
  });
  return { header, rows: [header, ...body], good: kept, badAt };
}

/** Names in a sentence: "Asha", "Asha and Ravi", "Asha, Ravi and Meera". */
const names = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

const templates: Generator[] = [
  // Parsing lines.
  quick({
    id: "py.parse-lines.split",
    concept: "py.parse-lines",
    slot: "pa-split",
    seconds: 40,
    make(rng) {
      const name = rng.pick(NAMES);
      const a = rng.int(10, 99);
      const b = rng.int(10, 99);
      const space = rng.pick(["", " "]);
      const line = `${name},${space}${a},${b}\n`;
      const strip = rng.pick([true, false]);
      const fields = (strip ? line.trim() : line).split(",");
      const right = listRepr(fields);
      const item = output(
        lines([`line = ${strRepr(line)}`, `print(line${strip ? ".strip()" : ""}.split(","))`]),
        right,
        {
          explanation: `split cuts at each comma and keeps everything between, ${space ? "the space before the number included, " : ""}${strip ? "after strip has taken the newline off the end" : "the newline at the end included, since nothing took it off"}.`,
          hints: ["Does split take away spaces or the newline?", "What lies between each pair of commas?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          listRepr([name, String(a), String(b)]),
          listRepr(line.split(",")),
          listRepr(line.trim().split(",")),
          `[${strRepr(name)}, ${a}, ${b}]`,
          listRepr([line.trim()]),
        ]),
      };
    },
  }),
  quick({
    id: "py.parse-lines.records",
    concept: "py.parse-lines",
    slot: "pa-records",
    seconds: 50,
    make(rng) {
      const header = rng.pick(HEADERS);
      const good = goodRows(rng, rng.int(2, 3));
      const rows = [header, ...good.map(([n, m]) => `${n},${m}`)];
      const right = recordsText(good);
      const item = output(
        lines([
          `rows = ${listRepr(rows)}`,
          "records = []",
          "for row in rows[1:]:",
          '    a, b = row.split(",")',
          "    records.append((a, int(b)))",
          "print(records)",
        ]),
        right,
        {
          explanation:
            "rows[1:] leaves the header out; each other row is split into two fields, the second converted to an int, and appended as a tuple.",
          hints: ["Which rows does rows[1:] give?", "What is appended for each row?"],
        },
      );
      const [hName, hField] = header.split(",");
      return {
        ...item,
        wrong: mistakes(right, [
          `[(${strRepr(hName)}, ${strRepr(hField)}), ${right.slice(1)}`,
          `[${good.map(([n, m]) => `(${strRepr(n)}, ${strRepr(String(m))})`).join(", ")}]`,
          `[${good.map(([n, m]) => `[${strRepr(n)}, ${m}]`).join(", ")}]`,
          recordsText(good.slice(1)),
        ]),
      };
    },
  }),
  short({
    id: "py.parse-lines.total",
    concept: "py.parse-lines",
    slot: "pa-records",
    seconds: 75,
    make(rng) {
      const good = goodRows(rng, rng.int(3, 4));
      const header = rng.pick(HEADERS);
      const limit = rng.pick([40, 50, 60]);
      const kept = good.filter(([, m]) => m >= limit);
      const total = sum(kept.map(([, m]) => m));
      return number("What number does `total` hold after this runs?", total, {
        code: lines([
          'with open("t.csv", "w") as f:',
          `    f.write("${[header, ...good.map(([n, m]) => `${n},${m}`)].join("\\n")}\\n")`,
          'with open("t.csv") as f:',
          "    rows = f.read().splitlines()",
          "total = 0",
          "for row in rows[1:]:",
          '    name, value = row.split(",")',
          `    if int(value) >= ${limit}:`,
          "        total += int(value)",
        ]),
        explanation: `The header is skipped. Of ${good.map(([, m]) => m).join(", ")}, the values of ${limit} or more are ${kept.length ? kept.map(([, m]) => m).join(", ") : "none"}, so total is ${total}.`,
        hints: ["Skip the header first.", `Which values are ${limit} or more?`],
        run: { value: "total" },
      });
    },
  }),

  // Bad lines.
  quick({
    id: "py.bad-lines.count",
    concept: "py.bad-lines",
    slot: "pa-bad",
    seconds: 50,
    make(rng) {
      const { rows, good, badAt } = mixed(rng);
      const right = `${good.length} ${badAt.length}`;
      const item = output(
        lines([
          `rows = ${listRepr(rows)}`,
          "records = []",
          "bad = 0",
          "for row in rows[1:]:",
          "    try:",
          '        name, mark = row.split(",")',
          "        records.append((name, int(mark)))",
          "    except ValueError:",
          "        bad += 1",
          "print(len(records), bad)",
        ]),
        right,
        {
          explanation: `A good row has exactly two fields and a whole number second. ${names(good.map(([n]) => n))} ${good.length === 1 ? "is" : "are"} good; the other ${badAt.length} raise${badAt.length === 1 ? "s" : ""} ValueError and ${badAt.length === 1 ? "is" : "are"} counted as bad.`,
          hints: ["Which rows have exactly two fields?", "Is the second field a whole number? Can int read 4.5?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          `${good.length + badAt.length} 0`,
          `${good.length} ${badAt.length + 1}`,
          `${good.length + 1} ${badAt.length - 1}`,
          `${good.length - 1} ${badAt.length + 1}`,
          `${badAt.length} ${good.length}`,
        ]),
      };
    },
  }),
  quick({
    id: "py.bad-lines.numbers",
    concept: "py.bad-lines",
    slot: "pa-report",
    seconds: 55,
    make(rng) {
      const { rows, badAt } = mixed(rng);
      const right = `[${badAt.join(", ")}]`;
      const item = output(
        lines([
          `rows = ${listRepr(rows)}`,
          "bad = []",
          "for number, row in enumerate(rows, 1):",
          "    if number == 1:",
          "        continue",
          "    try:",
          '        name, mark = row.split(",")',
          "        int(mark)",
          "    except ValueError:",
          "        bad.append(number)",
          "print(bad)",
        ]),
        right,
        {
          explanation: `enumerate(rows, 1) numbers the header 1, and it is skipped. The rows that raise ValueError are lines ${badAt.join(" and ")}.`,
          hints: ["Which number does the header get?", "Which rows do not have two fields with a whole number second?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          `[${badAt.map((n) => n - 1).join(", ")}]`,
          `[${badAt.map((n) => n - 2).join(", ")}]`,
          `[1, ${badAt.join(", ")}]`,
          `[${badAt.slice(1).join(", ")}]`,
          `[${badAt.map((n) => n + 1).join(", ")}]`,
        ]),
      };
    },
  }),
  short({
    id: "py.bad-lines.sum",
    concept: "py.bad-lines",
    slot: "pa-bad",
    seconds: 75,
    make(rng) {
      const { rows, good } = mixed(rng);
      const total = sum(good.map(([, m]) => m));
      return number("What number does `total` hold after this runs?", total, {
        code: lines([
          `rows = ${listRepr(rows)}`,
          "total = 0",
          "for row in rows[1:]:",
          "    try:",
          '        name, mark = row.split(",")',
          "        total += int(mark)",
          "    except ValueError:",
          "        pass",
        ]),
        explanation: `Only the rows with two fields and a whole number second add to the total: ${good.map(([, m]) => m).join(" + ")} = ${total}.`,
        hints: ["Which rows are good?", "A bad row adds nothing: the error comes before the +=."],
        run: { value: "total" },
      });
    },
  }),
  // The csv module.
  quick({
    id: "py.csv.fields",
    concept: "py.csv",
    slot: "cv-read",
    seconds: 45,
    make(rng) {
      const name = rng.pick(NAMES);
      const place = rng.pick([
        "Flat 2, Park Street",
        "Shop 4, MG Road",
        "12, Lake View, Pune",
        "Gate 3, Sector 5, Noida",
        "Kochi, Kerala",
        "Plot 7, Phase 2, Mohali",
      ]);
      const mark = rng.int(10, 99);
      const first = rng.pick([true, false]);
      const line = first ? `"${place}",${name},${mark}` : `${name},"${place}",${mark}`;
      const commas = place.split(",").length - 1;
      const right = `3 ${3 + commas}`;
      const item = output(
        lines([
          "import csv",
          "",
          `line = '${line}'`,
          "fields = next(csv.reader([line]))",
          'print(len(fields), len(line.split(",")))',
        ]),
        right,
        {
          explanation: `csv.reader keeps the quoted ${first ? "first" : "second"} field, its ${commas === 1 ? "comma" : `${commas} commas`} and all, as one field, so it finds 3. split cuts at every comma, those inside the quotes too, so it finds ${3 + commas}.`,
          hints: ["Which commas are inside the quotes?", "Does split know anything about quotes?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [`${3 + commas} ${3 + commas}`, "3 3", `${3 + commas} 3`, `3 ${2 + commas}`]),
      };
    },
  }),
  quick({
    id: "py.csv.column",
    concept: "py.csv",
    slot: "cv-dict",
    seconds: 45,
    make(rng) {
      const cities = rng.shuffle(["Pune", "Delhi, NCR", "Chennai", "Navi Mumbai, MH", "Agra", "Kochi, Kerala"]);
      const who = rng.shuffle(NAMES).slice(0, rng.int(2, 3));
      const rows = who.map((n, i) => ({ name: n, city: cities[i], mark: rng.int(10, 99) }));
      if (!rows.some((r) => r.city.includes(","))) rows[rng.int(0, rows.length - 1)].city = "Delhi, NCR";
      const field = (s: string) => (s.includes(",") ? `"${s}"` : s);
      const right = rows.map((r) => r.city).join("\n");
      const item = output(
        lines([
          "import csv",
          "",
          `lines = [${["name,city,mark", ...rows.map((r) => `${r.name},${field(r.city)},${r.mark}`)].map((l) => `'${l}'`).join(", ")}]`,
          "for row in csv.DictReader(lines):",
          '    print(row["city"])',
        ]),
        right,
        {
          explanation: `DictReader takes the first line as the header, so it is never a record, and gives each other line as a dictionary from the header's names. row['city'] is each line's city, a quoted one with its comma and without its quotes.`,
          hints: ["Is the header line one of the rows?", "What does the reader do with the quotes?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          ["city", ...rows.map((r) => r.city)].join("\n"),
          rows.map((r) => field(r.city)).join("\n"),
          rows.map((r) => r.city.split(",")[0]).join("\n"),
          rows.map((r) => r.name).join("\n"),
        ]),
      };
    },
  }),
  quick({
    id: "py.csv.writerow",
    concept: "py.csv",
    slot: "cv-write",
    seconds: 45,
    make(rng) {
      const item = rng.pick(["tea", "coffee", "lassi", "juice", "soup"]);
      const extra = rng.pick(["milk, sugar", "salt, pepper", "ice, lemon", "hot, large"]);
      const price = rng.int(10, 90);
      const order = rng.shuffle([`"${item}"`, `"${extra}"`, String(price)]);
      const value = (f: string) => (f.startsWith('"') ? f.slice(1, -1) : f);
      const fields = order.map(value);
      const quoted = (f: string) => (f.includes(",") ? `"${f}"` : f);
      const right = fields.map(quoted).join(",");
      const out = output(
        lines([
          "import csv",
          "",
          'with open("out.csv", "w", newline="") as f:',
          `    csv.writer(f).writerow([${order.join(", ")}])`,
          'with open("out.csv") as f:',
          "    print(f.read().strip())",
        ]),
        right,
        {
          explanation: `writerow writes each field as str writes it, with commas between, and puts quotes round only the field that holds a comma, ${extra}, so that a reader gets it back as one field.`,
          hints: ["Which field would be cut in two without quotes?", "Are the other fields quoted?"],
        },
      );
      return {
        ...out,
        wrong: mistakes(right, [
          fields.join(","),
          fields.map((f) => `"${f}"`).join(","),
          `[${order.map((f) => (f.startsWith('"') ? `'${value(f)}'` : f)).join(", ")}]`,
        ]),
      };
    },
  }),
  short({
    id: "py.csv.total",
    concept: "py.csv",
    slot: "cv-dict",
    seconds: 75,
    make(rng) {
      const people = rng.shuffle(["Rao, A", "Rao, B", "Iyer, K", "Shah, P", ...NAMES.slice(0, 4)]).slice(0, 4);
      const km = people.map(() => rng.int(1, 12));
      const missing = rng.int(0, people.length - 1);
      const field = (s: string) => (s.includes(",") ? `"${s}"` : s);
      const rows = people.map((p, i) => (i === missing ? field(p) : `${field(p)},${km[i]}`));
      const total = km.reduce((s, k, i) => (i === missing ? s : s + k), 0);
      return number("What number does `total` hold after this runs?", total, {
        code: lines([
          "import csv",
          "",
          `lines = [${["name,km", ...rows].map((l) => `'${l}'`).join(", ")}]`,
          "total = 0",
          "for row in csv.DictReader(lines):",
          '    if row["km"] is not None:',
          '        total = total + int(row["km"])',
        ]),
        run: { value: "total" },
        explanation: `The header names the fields, and a quoted name keeps its comma, so every full line has its km. ${people[missing]}'s line has no km, so it is None and passed over. The rest add up to ${total}.`,
        hints: ["How many fields does a line with a quoted name have?", "Which line is short, and what is its km?"],
      });
    },
  }),
];

export const generators = generated([...templates, ...reading]);
