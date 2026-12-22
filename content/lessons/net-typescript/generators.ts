import "server-only";
import { mistakes } from "@/content/algebra";
import { gapOf, quick, retry, short, tsCount, tsLine, tsProgram, tsType } from "@/content/make";
import { lines } from "@/content/networking";
import { generated, type Generator } from "@/engine/learn/items";

const wrongOnes = (right: string, all: string[]) => {
  const wrong = mistakes(right, all);
  return wrong.length < 3 ? null : wrong;
};

const PEOPLE = ["asha", "ravi", "mina", "omar", "lata", "dev"];
const NAMES = ["Kite", "Reel", "Tail", "Sail", "Flag", "Rope", "Spool"];
const VALUES: Record<string, string[]> = {
  string: ['"red"', '"12"', '"open"', '""'],
  number: ["12", "3.5", "0", "-4"],
  boolean: ["true", "false"],
};
const PRIMITIVES = ["string", "number", "boolean"];
const FIELDS: [string, string][] = [
  ["name", "string"],
  ["price", "number"],
  ["sold", "boolean"],
  ["colour", "string"],
  ["count", "number"],
  ["metres", "number"],
];

/** A union as TypeScript writes one: null and undefined last. */
const union = (types: string[]) => {
  const order = ["string", "number", "bigint", "boolean", "null", "undefined"];
  return types.toSorted((a, b) => order.indexOf(a) - order.indexOf(b)).join(" | ");
};
/** Every order a learner might write a union's members in. */
const orders = (types: string[]): string[] =>
  types.length < 2 ? types : types.flatMap((t, i) => orders(types.toSpliced(i, 1)).map((rest) => `${t} | ${rest}`));

const templates: Generator[] = [
  // Types.
  quick({
    id: "ts.types.error-line",
    concept: "ts.types",
    slot: "ty-types",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const [one, two] = rng.shuffle(FIELDS).slice(0, 2);
        const name = rng.pick(NAMES);
        const objects = Array.from({ length: 4 }, () => [rng.pick(VALUES[one[1]]), rng.pick(VALUES[two[1]])]);
        const at = rng.int(0, 3);
        const which = rng.int(0, 1);
        const wants = [one, two][which][1];
        const gives = rng.pick(PRIMITIVES.filter((t) => t !== wants));
        objects[at][which] = rng.pick(VALUES[gives]);
        const program = lines([
          `type ${name} = { ${one[0]}: ${one[1]}; ${two[0]}: ${two[1]} };`,
          "",
          `const all: ${name}[] = [`,
          ...objects.map(([a, b]) => `  { ${one[0]}: ${a}, ${two[0]}: ${b} },`),
          "];",
          "console.log(all.length);",
        ]);
        const line = at + 4;
        const wrong = [4, 5, 6, 7].filter((n) => n !== line).map(String);
        return {
          ...tsLine("TypeScript reports one error in this program. On which line?", program, line, {
            explanation: `${[one, two][which][0]} must be a ${wants}, and line ${line} gives it ${objects[at][which]}, a ${gives}. In quotes, 12 is text and not a number.`,
            hints: ["Read the type first, then check each line against it.", "Quotes make a string of anything."],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ts.types.erased",
    concept: "ts.types",
    slot: "ty-types",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const a = rng.int(2, 60);
        const b = rng.int(2, 9);
        const asText = rng.int(0, 2) > 0;
        const sent = asText ? `"${a}"` : String(a);
        const right = asText ? `${a}${b}` : String(a + b);
        const wrong = wrongOnes(right, [String(a + b), `${a}${b}`, "NaN", "TypeError", "undefined"]);
        if (!wrong) return null;
        const field = rng.pick(["count", "price", "metres"]);
        return {
          ...tsProgram(
            lines([
              `type ${rng.pick(NAMES)} = { ${field}: number };`,
              "",
              `const sent = JSON.parse('{"${field}": ${sent}}') as { ${field}: number };`,
              `console.log(sent.${field} + ${b});`,
            ]),
            right,
            {
              explanation: asText
                ? `\`as\` changes nothing when the program runs. The text holds "${a}" in quotes, so + joins it to ${b} and gives ${right}.`
                : `The text holds the number ${a}, without quotes, so this time the claim is true and + adds: ${right}.`,
              hints: ["What is in the JSON text, a number or text?", "Does `as` check or change it?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "ts.types.error-count",
    concept: "ts.types",
    slot: "ty-shape",
    seconds: 90,
    difficulty: 0.75,
    make(rng) {
      const [one, two, extra] = rng.shuffle(FIELDS).slice(0, 3);
      const name = rng.pick(NAMES);
      const v = ([, t]: [string, string]) => rng.pick(VALUES[t]);
      const calls: [string, boolean, string][] = [
        [`show({ ${one[0]}: ${v(one)}, ${two[0]}: ${v(two)} });`, false, "has just what is asked for"],
        [`show({ ${one[0]}: ${v(one)} });`, true, `has no ${two[0]}`],
        [
          `show({ ${one[0]}: ${v(one)}, ${two[0]}: ${v(two)}, ${extra[0]}: ${v(extra)} });`,
          true,
          `is written out on the spot with a ${extra[0]} that nobody could read`,
        ],
        ["show(made);", false, `has a ${extra[0]} too, but was made earlier, so the extra does no harm`],
        [
          `show({ ${one[0]}: ${v(one)}, ${two[0]}: ${rng.pick(VALUES[PRIMITIVES.find((t) => t !== two[1])!])} });`,
          true,
          `gives ${two[0]} the wrong type`,
        ],
      ];
      const chosen = rng.shuffle(calls).slice(0, 4);
      const first = 5;
      const bad = chosen.flatMap(([, wrong, why], i) => (wrong ? [`line ${first + i} ${why}`] : []));
      return tsCount(
        "How many errors does TypeScript report in this program? It may be none.",
        lines([
          `type ${name} = { ${one[0]}: ${one[1]}; ${two[0]}: ${two[1]} };`,
          `const show = (it: ${name}) => console.log(it.${one[0]});`,
          `const made = { ${one[0]}: ${v(one)}, ${two[0]}: ${v(two)}, ${extra[0]}: ${v(extra)} };`,
          "",
          ...chosen.map(([call]) => call),
        ]),
        bad.length,
        {
          explanation: `${bad.length ? `The object on ${bad.join("; the one on ")}.` : "Every object has what is asked for."} The rest fit.`,
          hints: [
            `Check that each object has both ${one[0]} and ${two[0]}, of the right types.`,
            "An extra property is refused only in an object written out on the spot.",
          ],
        },
      );
    },
  }),

  // Narrowing.
  quick({
    id: "ts.narrowing.what-is-left",
    concept: "ts.narrowing",
    slot: "na-narrow",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const members = rng.shuffle(["string", "number", "boolean", "null", "undefined"]).slice(0, 3);
        const gone = rng.pick(members);
        const inside = rng.int(0, 1) === 1;
        const check = gone === "null" || gone === "undefined" ? `value === ${gone}` : `typeof value === "${gone}"`;
        const left = members.filter((m) => m !== gone);
        const right = inside ? [gone] : left;
        const name = rng.pick(["read", "check", "tidy", "format"]);
        const wrong = [[gone], left, members, [left[0]], [left[1]], [gone, left[0]]]
          .map(union)
          .filter((t, i, all) => t !== union(right) && all.indexOf(t) === i)
          .slice(0, 3);
        const program = lines([
          `function ${name}(value: ${members.join(" | ")}) {`,
          `  if (${check}) {`,
          ...(inside ? ["    console.log(value);", "    //          ^?"] : []),
          "    return;",
          "  }",
          ...(inside ? [] : ["  console.log(value);", "  //          ^?"]),
          "}",
        ]);
        return {
          ...tsType("What type does TypeScript give `value` at `^?`?", program, union(right), {
            accept: orders(right).filter((o) => o !== union(right)),
            explanation: inside
              ? `Inside the branch the check has said yes, so only \`${gone}\` is possible.`
              : `The branch returns, so past it \`${gone}\` is gone, and the other two are left.`,
            hints: [
              inside ? "This line runs only when the check says yes." : "This line runs only when the check says no.",
              "Cross out the members that cannot reach it.",
            ],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ts.narrowing.switch",
    concept: "ts.narrowing",
    slot: "na-unions",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const cases = rng
          .shuffle([
            { kind: "sold", field: "count", call: "item.count * 2", say: (n: number) => n * 2 },
            { kind: "sent", field: "days", call: "item.days + 1", say: (n: number) => n + 1 },
            { kind: "lost", field: "cost", call: "-item.cost", say: (n: number) => -n },
            { kind: "held", field: "shelf", call: "item.shelf % 3", say: (n: number) => n % 3 },
          ])
          .slice(0, 3);
        const values = cases.map(() => rng.int(2, 20));
        const [first, second] = rng.shuffle([0, 1, 2]);
        const last = cases[2];
        const run = (i: number) => cases[i].say(values[i]);
        const right = `${run(first)} ${run(second)}`;
        const wrong = wrongOnes(right, [
          `${run(second)} ${run(first)}`,
          `${values[first]} ${values[second]}`,
          `${run(first)} undefined`,
          `${last.say(values[first])} ${last.say(values[second])}`,
          `NaN ${run(second)}`,
        ]);
        if (!wrong) return null;
        const object = (i: number) => `{ kind: "${cases[i].kind}", ${cases[i].field}: ${values[i]} }`;
        return {
          ...tsProgram(
            lines([
              "type Item =",
              ...cases.map((c, i) => `  | { kind: "${c.kind}"; ${c.field}: number }${i === 2 ? ";" : ""}`),
              "",
              "function score(item: Item): number {",
              `  if (item.kind === "${cases[0].kind}") return ${cases[0].call};`,
              `  if (item.kind === "${cases[1].kind}") return ${cases[1].call};`,
              `  return ${last.call};`,
              "}",
              "",
              `console.log(score(${object(first)}), score(${object(second)}));`,
            ]),
            right,
            {
              explanation: `The first item is ${cases[first].kind}, so its ${cases[first].field}, ${values[first]}, gives ${run(first)}. The second is ${cases[second].kind}, and its ${cases[second].field}, ${values[second]}, gives ${run(second)}.${first === 2 || second === 2 ? ` The last line asks nothing, since only ${last.kind} can reach it.` : ""}`,
              hints: ["Find the line that each kind goes to.", "Past two returns only one kind is left."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "ts.narrowing.two-checks",
    concept: "ts.narrowing",
    slot: "na-narrow",
    seconds: 75,
    make(rng) {
      const members = rng.shuffle(["string", "number", "boolean", "null", "undefined"]).slice(0, 4);
      const [a, b] = rng.shuffle(members);
      const check = (t: string, not = false) =>
        t === "null" || t === "undefined"
          ? `value ${not ? "!==" : "==="} ${t}`
          : `typeof value ${not ? "!==" : "==="} "${t}"`;
      const both = rng.int(0, 1) === 1;
      const left = both ? members.filter((m) => m !== a && m !== b) : [a, b];
      const program = both
        ? lines([
            `function read(value: ${members.join(" | ")}) {`,
            `  if (${check(a)}) return;`,
            `  if (${check(b)}) return;`,
            "  console.log(value);",
            "  //          ^?",
            "}",
          ])
        : lines([
            `function read(value: ${members.join(" | ")}) {`,
            `  if (${check(a)} || ${check(b)}) {`,
            "    console.log(value);",
            "    //          ^?",
            "  }",
            "}",
          ]);
      return tsType("What type does TypeScript give `value` at `^?`?", program, union(left), {
        accept: orders(left).filter((o) => o !== union(left)),
        explanation: both
          ? `Each check returns for one member, first \`${a}\` and then \`${b}\`, so the other two are left.`
          : `The branch runs when either check says yes, so the value is \`${a}\` or \`${b}\`, and the checker cannot tell which.`,
        hints: both
          ? ["Each return takes one member away.", "Two of the four are left."]
          : ["Either check may be the one that said yes.", "Two of the four can be inside the branch."],
      });
    },
  }),

  // Generics.
  quick({
    id: "ts.generics.result-type",
    concept: "ts.generics",
    slot: "ge-generics",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const shape = rng.pick([
          {
            sig: "last<T>(items: T[]): T | undefined",
            body: "return items.at(-1);",
            from: (t: string) => `${t} | undefined`,
            arr: true,
          },
          { sig: "pair<T>(item: T): T[]", body: "return [item, item];", from: (t: string) => `${t}[]`, arr: false },
          {
            sig: "twice<T>(items: T[]): T[]",
            body: "return [...items, ...items];",
            from: (t: string) => `${t}[]`,
            arr: true,
          },
          {
            sig: "same<T>(item: T): { item: T }",
            body: "return { item };",
            from: (t: string) => `{ item: ${t}; }`,
            arr: false,
          },
        ]);
        const type = rng.pick(PRIMITIVES);
        const other = rng.pick(PRIMITIVES.filter((t) => t !== type));
        const name = shape.sig.slice(0, shape.sig.indexOf("<"));
        const values = VALUES[type];
        const given = rng.pick(PEOPLE);
        const right = shape.from(type);
        const wrong = [shape.from("any"), type, shape.from(other), "any", `${type}[]`]
          .filter((t, i, all) => t !== right && all.indexOf(t) === i)
          .slice(0, 3);
        const argument = shape.arr ? `[${rng.pick(values)}, ${rng.pick(values)}]` : `${given}`;
        return {
          ...tsType(
            `What type does TypeScript give \`got\` at \`^?\`?`,
            lines([
              `function ${shape.sig} {`,
              `  ${shape.body}`,
              "}",
              "",
              ...(shape.arr ? [] : [`const ${given}: ${type} = ${rng.pick(values)};`]),
              `const got = ${name}(${argument});`,
              "//    ^?",
              "console.log(got);",
            ]),
            right,
            {
              ...(right.includes(" | ") ? { accept: [`undefined | ${type}`] } : {}),
              explanation: `The argument is ${shape.arr ? `an array of ${type}s` : `a ${type}`}, so T is ${type} in this call, and the result's type is written with ${type} wherever it says T.`,
              hints: [
                "Work T out from the argument first.",
                "Then read the type after the colon, with that in place of T.",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ts.generics.made-type",
    concept: "ts.generics",
    slot: "ge-generics",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const [a, b, c] = rng.shuffle(FIELDS).slice(0, 3);
        const name = rng.pick(NAMES);
        const prop = ([n, t]: [string, string]) => `${n}: ${rng.pick(VALUES[t])}`;
        const fits = {
          [`Pick<${name}, "${a[0]}">`]: [a],
          [`Omit<${name}, "${a[0]}">`]: [b, c],
          [`Pick<${name}, "${a[0]}" | "${b[0]}">`]: [a, b],
          [name]: [a, b, c],
        };
        const right = rng.pick(Object.keys(fits));
        const object = fits[right];
        const program = lines([
          `type ${name} = { ${[a, b, c].map(([n, t]) => `${n}: ${t}`).join("; ")} };`,
          "",
          `const given: ____ = { ${object.map((f) => prop(f)).join(", ")} };`,
          `console.log(Object.keys(given).join());`,
        ]);
        const prints = object.map(([n]) => n).join();
        const item = gapOf(
          rng,
          program,
          { fill: right, prints },
          Object.keys(fits)
            .filter((f) => f !== right)
            .map((fill) => ({ fill, prints: "refused" })),
          {
            lang: "ts",
            prompt: `Which of these goes in the gap, so that TypeScript accepts the program and it prints this?\n\n\`\`\`\n${prints}\n\`\`\``,
            explanation: `The object has ${object.map(([n]) => n).join(" and ")} and nothing else, which is what \`${right}\` asks for. Each of the others wants a property that is missing, or has no room for one that is there.`,
            hints: [
              "List the properties each type asks for.",
              "Written out on the spot, the object may have nothing extra either.",
            ],
          },
        );
        return item;
      });
    },
  }),
  short({
    id: "ts.generics.key-type",
    concept: "ts.generics",
    slot: "ge-generics",
    seconds: 75,
    make(rng) {
      const [a, b, c] = rng.shuffle(FIELDS).slice(0, 3);
      const name = rng.pick(NAMES);
      const key = rng.pick([a, b, c]);
      const many = rng.int(0, 1) === 1;
      const object = `{ ${[a, b, c].map(([n, t]) => `${n}: ${rng.pick(VALUES[t])}`).join(", ")} }`;
      const right = many ? `${key[1]}[]` : key[1];
      return tsType(
        "What type does TypeScript give `got` at `^?`?",
        lines([
          `type ${name} = { ${[a, b, c].map(([n, t]) => `${n}: ${t}`).join("; ")} };`,
          "",
          many
            ? "function read<T, K extends keyof T>(items: T[], key: K): T[K][] {"
            : "function read<T, K extends keyof T>(item: T, key: K): T[K] {",
          many ? "  return items.map((item) => item[key]);" : "  return item[key];",
          "}",
          "",
          `const one: ${name} = ${object};`,
          `const got = read(${many ? "[one]" : "one"}, "${key[0]}");`,
          "//    ^?",
          "console.log(got);",
        ]),
        right,
        {
          ...(many ? { accept: [`Array<${key[1]}>`] } : {}),
          explanation: `T is ${name} and K is "${key[0]}", so \`T[K]\` is the type of ${name}'s ${key[0]}, ${key[1]}${many ? `, and the function gives an array of them` : ""}.`,
          hints: [
            "Work out T from the first argument and K from the second.",
            "`T[K]` is the type of the property that K names.",
          ],
        },
      );
    },
  }),
  short({
    id: "ts.generics.accepted-calls",
    concept: "ts.generics",
    slot: "ge-generics",
    seconds: 90,
    difficulty: 0.75,
    make(rng) {
      const [a, b] = rng.shuffle(FIELDS).slice(0, 2);
      const wants = a;
      const v = ([, t]: [string, string]) => rng.pick(VALUES[t]);
      const calls: [string, boolean][] = [
        [`keep({ ${a[0]}: ${v(a)} });`, false],
        [`keep({ ${a[0]}: ${v(a)}, ${b[0]}: ${v(b)} });`, false],
        [`keep({ ${b[0]}: ${v(b)} });`, true],
        [`keep({ ${a[0]}: ${rng.pick(VALUES[PRIMITIVES.find((t) => t !== a[1])!])} });`, true],
        [`keep([${v(a)}]);`, true],
        [`keep({ ${a[0]}: ${v(a)} }).${b[0]};`, true],
      ];
      const chosen = rng.shuffle(calls).slice(0, 4);
      const bad = chosen.flatMap(([, wrong], i) => (wrong ? [5 + i] : []));
      return tsCount(
        "How many errors does TypeScript report in this program? It may be none.",
        lines([
          `function keep<T extends { ${wants[0]}: ${wants[1]} }>(item: T): T {`,
          "  return item;",
          "}",
          "",
          ...chosen.map(([call]) => call),
        ]),
        bad.length,
        {
          explanation: `T must have a ${wants[0]} that is a ${wants[1]}, and may have more, which it then keeps. ${
            bad.length ? `Refused: ${bad.length === 1 ? "line" : "lines"} ${bad.join(", ")}.` : "Every call has one."
          }`,
          hints: [
            `Does each argument have a ${wants[0]} that is a ${wants[1]}?`,
            "What comes back has exactly the properties that went in.",
          ],
        },
      );
    },
  }),
];

export const generators = generated(templates);
