import "server-only";
import { GAP, gapOf, quick, retry, type Fill } from "@/content/make";
import type { Generator } from "@/engine/learn/items";

/**
 * Reading questions on the csv module that running the code cannot answer,
 * as Arnav asked: each program has a gap, and the output says what fills it.
 */
const NAMES = ["Asha", "Ravi", "Meera", "Kabir", "Isha", "Arjun", "Diya", "Rohan"];
const PLACES = [
  "Flat 2, Park Street",
  "Shop 4, MG Road",
  "Gate 3, Sector 5, Noida",
  "Plot 7, Phase 2, Mohali",
  "12, Lake View",
];
const CITIES = ["Delhi, NCR", "Navi Mumbai, MH", "Kochi, Kerala"];
const PLAIN = ["Pune", "Agra", "Chennai", "Indore", "Mysuru"];

export const reading: Generator[] = [
  quick({
    id: "py.csv.gap-reader",
    concept: "py.csv",
    slot: "cv-read",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const name = rng.pick(NAMES);
        const place = rng.pick(PLACES);
        const mark = rng.int(10, 99);
        const line = `${name},"${place}",${mark}`;
        const parts = place.split(",");
        const split = line.split(",");
        const fills: Fill[] = [
          { fill: "next(csv.reader([line]))", prints: `3 ${place}` },
          { fill: 'line.split(",")', prints: `${split.length} ${split[1]}` },
          { fill: `next(csv.reader([line.replace('"', "")]))`, prints: `${split.length} ${parts[0]}` },
          { fill: "next(csv.reader([line]))[1:]", prints: `2 ${mark}` },
          { fill: 'line.split(",")[1:]', prints: `${split.length - 1} ${split[2]}` },
        ];
        const [right, ...others] = [fills[0], ...rng.shuffle(fills.slice(1))];
        const program = ["import csv", "", `line = '${line}'`, `fields = ${GAP}`, "print(len(fields), fields[1])"];
        return gapOf(rng, program.join("\n") + "\n", right, others, {
          explanation: `Only csv.reader reads the quotes as the format means them: the address in quotes, its commas and all, is one field, so there are 3, and fields[1] is ${place}. split cuts at every comma, and taking the quotes away first leaves nothing to hold the address together.`,
          hints: [
            "Which way of reading the line knows what the quotes mean?",
            "How many fields does the line really have?",
          ],
        });
      });
    },
  }),
  quick({
    id: "py.csv.gap-dict",
    concept: "py.csv",
    slot: "cv-dict",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const [a, b] = rng.shuffle(NAMES).slice(0, 2);
        const city = rng.pick(CITIES);
        const plain = rng.pick(PLAIN);
        const [m, n] = [rng.int(10, 89), rng.int(10, 89)];
        const rows = rng.shuffle([
          { name: a, city, mark: m, line: `${a},"${city}",${m}` },
          { name: b, city: plain, mark: n, line: `${b},${plain},${n}` },
        ]);
        const each = (f: (r: (typeof rows)[number]) => string) => rows.map(f).join("\n");
        const fills: Fill[] = [
          { fill: 'row["city"]', prints: each((r) => r.city) },
          { fill: 'row["name"], row["mark"]', prints: each((r) => `${r.name} ${r.mark}`) },
          { fill: 'row["city"], row["mark"]', prints: each((r) => `${r.city} ${r.mark}`) },
          { fill: 'int(row["mark"]) + 1', prints: each((r) => String(r.mark + 1)) },
          { fill: 'row["mark"] + "1"', prints: each((r) => `${r.mark}1`) },
          { fill: "len(row)", prints: each(() => "3") },
          { fill: 'row["name"]', prints: each((r) => r.name) },
        ];
        const pick = rng.int(0, 4);
        const right = fills[pick];
        const others = fills.filter((_, i) => i !== pick);
        const program = [
          "import csv",
          "",
          `lines = ["name,city,mark", ${rows.map((r) => `'${r.line}'`).join(", ")}]`,
          "for row in csv.DictReader(lines):",
          `    print(${GAP})`,
        ];
        return gapOf(rng, program.join("\n") + "\n", right, others, {
          explanation: `DictReader gives each line after the header as a dictionary from the header's names to the line's fields, every field a string, and a quoted city keeps its comma. \`${right.fill}\` prints what is shown.`,
          hints: ["What is each field's type in the dictionary?", "Which names does the header give the fields?"],
        });
      });
    },
  }),
  quick({
    id: "py.csv.gap-writer",
    concept: "py.csv",
    slot: "cv-write",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const [x, y, z] = rng.shuffle(["tea", "milk", "sugar", "rice", "dal", "salt", "lemon"]).slice(0, 3);
        const n = rng.int(10, 90);
        const fills: Fill[] = [
          { fill: `["${x}", "${y}, ${z}", ${n}]`, prints: `${x},"${y}, ${z}",${n}` },
          { fill: `["${x}", "${y}", "${z}", ${n}]`, prints: `${x},${y},${z},${n}` },
          { fill: `["${x}, ${y}", "${z}", ${n}]`, prints: `"${x}, ${y}",${z},${n}` },
          { fill: `["${x}", "${y}, ${z}", None]`, prints: `${x},"${y}, ${z}",` },
          { fill: `["${x}", "", ${n}]`, prints: `${x},,${n}` },
          { fill: `["${x} ${y} ${z}", ${n}]`, prints: `${x} ${y} ${z},${n}` },
          { fill: `["${x}", 'say "${y}"', ${n}]`, prints: `${x},"say ""${y}""",${n}` },
        ];
        const pick = rng.pick([0, 2, 3, 6]);
        const right = fills[pick];
        const others = fills.filter((_, i) => i !== pick);
        const program = [
          "import csv",
          "",
          'with open("out.csv", "w", newline="") as f:',
          `    csv.writer(f).writerow(${GAP})`,
          'with open("out.csv") as f:',
          "    print(f.read().strip())",
        ];
        return gapOf(rng, program.join("\n") + "\n", right, others, {
          explanation: `writerow writes one field for each item of the list, as str writes it, with commas between. A field that holds a comma or a quote goes in quotes, its quotes doubled, and None is written as nothing. \`${right.fill}\` gives the line shown.`,
          hints: ["How many fields does the line shown have?", "Which fields are in quotes, and why?"],
        });
      });
    },
  }),
];
