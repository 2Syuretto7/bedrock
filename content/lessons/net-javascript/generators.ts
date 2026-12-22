import "server-only";
import { mistakes } from "@/content/algebra";
import { gapOf, quick, retry, short, tsProgram } from "@/content/make";
import { lines } from "@/content/networking";
import { generated, type Generator } from "@/engine/learn/items";
import { inspect } from "@/runners/typescript/inspect";

/** Three different wrong outputs, none of them the right one. */
const wrongOnes = (right: string, all: string[]) => {
  const wrong = mistakes(right, all);
  return wrong.length < 3 ? null : wrong;
};

const THINGS = ["kite", "reel", "tail", "string", "sail", "spool", "flag", "rope"];
const byText = (a: number, b: number) => (String(a) < String(b) ? -1 : 1);

const templates: Generator[] = [
  // Values.
  quick({
    id: "ts.values.join-or-add",
    concept: "ts.values",
    slot: "va-numbers",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const nums = Array.from({ length: 3 }, () => rng.int(1, 9));
        const text = rng.int(0, 2);
        const parts = nums.map((n, i) => (i === text ? `"${n}"` : String(n)));
        const values = nums.map((n, i) => (i === text ? String(n) : n)) as (string | number)[];
        const answer = values.reduce((a, b) => (a as never) + (b as never)) as string;
        const wrong = wrongOnes(String(answer), [
          String(nums[0] + nums[1] + nums[2]),
          nums.join(""),
          `${nums[0]}${nums[1] + nums[2]}`,
          `${nums[0] + nums[1]}${nums[2]}`,
          "NaN",
        ]);
        if (!wrong) return null;
        return {
          ...tsProgram(lines([`console.log(${parts.join(" + ")});`]), String(answer), {
            explanation: `+ goes from the left, and adds only while both sides are numbers. ${
              text === 2
                ? `${nums[0]} + ${nums[1]} is ${nums[0] + nums[1]}, and then "${nums[2]}" is text, so the two are joined`
                : `The text comes ${text === 0 ? "first" : "second"}, so everything is joined from there on`
            }: ${answer}.`,
            hints: ["Take one + at a time, from the left.", "Is either side of it text yet?"],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ts.values.whichever",
    concept: "ts.values",
    slot: "va-truth",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const options: [string, unknown][] = [
          ["0", 0],
          ['""', ""],
          ["null", null],
          ["false", false],
          [String(rng.int(1, 9)), 0],
          [`"${rng.pick(THINGS)}"`, 0],
        ];
        options[4][1] = Number(options[4][0]);
        options[5][1] = options[5][0].slice(1, -1);
        const [source, value] = rng.pick(options);
        const spare = rng.int(10, 99);
        const op = rng.pick(["||", "??"]);
        const result = op === "||" ? value || spare : (value ?? spare);
        const answer = inspect(result);
        const shown = typeof result === "string" ? `[ ${answer} ]` : `[ ${answer} ]`;
        const wrong = wrongOnes(shown, [
          `[ ${inspect(value)} ]`,
          `[ ${spare} ]`,
          "[ undefined ]",
          "[ true ]",
          "[ null ]",
        ]);
        if (!wrong) return null;
        const kept = result === value;
        return {
          ...tsProgram(
            lines([`const given = JSON.parse('${source}');`, `console.log([given ${op} ${spare}]);`]),
            shown,
            {
              explanation: `${op === "||" ? `\`||\` passes over anything that counts as false, and \`${source}\` counts as ${value ? "true" : "false"}` : `\`??\` passes over only \`null\` and \`undefined\`, and \`${source}\` is ${value === null ? "the first" : "neither"}`}, so the result is ${kept ? "the value given" : `the default, ${spare}`}.`,
              hints: [
                op === "||" ? "Does the value given count as false?" : "Is the value given `null` or `undefined`?",
                "If it is passed over, the right side is the result.",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "ts.values.remainder",
    concept: "ts.values",
    slot: "va-numbers",
    seconds: 60,
    make(rng) {
      const n = rng.int(3, 9);
      const k = -(n * rng.int(1, 6) + rng.int(1, n - 1));
      const line = `console.log(${k} % ${n}, Math.trunc(${k} / ${n}));`;
      return tsProgram(lines([line]), `${k % n} ${Math.trunc(k / n)}`, {
        explanation: `${k} divided by ${n} is ${(k / n).toFixed(2)}, and Math.trunc cuts it towards zero: ${Math.trunc(k / n)}. What is left over keeps the sign of the left side: ${k % n}. Python would round down instead and leave ${((k % n) + n) % n}.`,
        hints: ["The remainder takes the sign of its left side.", "Math.trunc drops what is after the point."],
      });
    },
  }),
  short({
    id: "ts.values.counted-true",
    concept: "ts.values",
    slot: "va-truth",
    seconds: 70,
    make(rng) {
      const pool: [string, unknown][] = [
        ["0", 0],
        ['""', ""],
        ["null", null],
        ["[]", []],
        ["{}", {}],
        ['"0"', "0"],
        ['" "', " "],
        ["-1", -1],
        ["false", false],
        ["[0]", [0]],
        ['"false"', "false"],
      ];
      const chosen = rng.shuffle(pool).slice(0, 6);
      const answer = chosen.filter(([, v]) => Boolean(v));
      return tsProgram(
        lines([
          `const values = JSON.parse('[${chosen.map(([s]) => s).join(", ")}]') as unknown[];`,
          "console.log(values.filter((v) => v).length);",
        ]),
        String(answer.length),
        {
          explanation: `filter keeps the items that count as true: ${answer.map(([s]) => s).join(", ") || "none"}. Only 0, empty text, null and false among these count as false; every array and object, and any text with a character in it, counts as true.`,
          hints: [
            "Text counts as false only when it is empty.",
            "Every array and object counts as true, whatever is in it.",
          ],
        },
        "What does this TypeScript program print?",
      );
    },
  }),

  // Objects and arrays.
  quick({
    id: "ts.objects.sort-as-text",
    concept: "ts.objects",
    slot: "ob-arrays",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const xs = [rng.int(2, 9), rng.int(10, 99), rng.int(100, 999), rng.int(10, 200)];
        if (new Set(xs).size < 4) return null;
        const shuffled = rng.shuffle(xs);
        const asText = shuffled.toSorted(byText);
        const asNumbers = shuffled.toSorted((a, b) => a - b);
        if (asText.join() === asNumbers.join()) return null;
        const numeric = rng.int(0, 1) === 1;
        const right = numeric ? asNumbers : asText;
        const wrong = wrongOnes(
          inspect(right),
          [numeric ? asText : asNumbers, asNumbers.toReversed(), shuffled, asText.toReversed()].map((w) => inspect(w)),
        );
        if (!wrong) return null;
        return {
          ...tsProgram(
            lines([
              `const sizes = ${JSON.stringify(shuffled).replaceAll(",", ", ")};`,
              `console.log(sizes.toSorted(${numeric ? "(a, b) => a - b" : ""}));`,
            ]),
            inspect(right),
            {
              explanation: numeric
                ? "The comparison is negative when a is the smaller, so a goes first: the numbers come out from the least to the greatest."
                : "With no comparison, the items are compared as text, character by character, so every number that begins with 1 comes before any that begins with 2, whatever its size.",
              hints: ["Is it told how to compare?", "Without a comparison, it compares as text."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ts.objects.method",
    concept: "ts.objects",
    slot: "ob-arrays",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const xs = Array.from({ length: 5 }, () => rng.int(1, 12));
        const k = rng.int(3, 8);
        const program = lines([
          `const xs = ${JSON.stringify(xs).replaceAll(",", ", ")};`,
          `console.log(xs.____((x) => x > ${k}));`,
        ]);
        const results: Record<string, unknown> = {
          filter: xs.filter((x) => x > k),
          map: xs.map((x) => x > k),
          find: xs.find((x) => x > k),
          some: xs.some((x) => x > k),
          every: xs.every((x) => x > k),
          findIndex: xs.findIndex((x) => x > k),
        };
        const right = rng.pick(Object.keys(results));
        const fills = Object.entries(results).map(([fill, value]) => ({ fill, prints: inspect(value) }));
        const what: Record<string, string> = {
          filter: "filter keeps the items the function is true for",
          map: "map gives the function's result for each item",
          find: "find gives the first item the function is true for",
          some: "some says whether the function is true for any item",
          every: "every says whether the function is true for all of them",
          findIndex: "findIndex gives the place of the first item the function is true for, counted from 0",
        };
        return gapOf(
          rng,
          program,
          fills.find((f) => f.fill === right)!,
          fills.filter((f) => f.fill !== right),
          {
            lang: "ts",
            explanation: `${what[right]}: here, \`${inspect(results[right])}\`.`,
            hints: [
              "Is the answer an array, one item, a place or a yes or no?",
              "If it is an array, does it hold items of xs or answers about them?",
            ],
          },
        );
      });
    },
  }),
  short({
    id: "ts.objects.shared",
    concept: "ts.objects",
    slot: "ob-objects",
    seconds: 80,
    difficulty: 0.75,
    make(rng) {
      const start = rng.shuffle(THINGS).slice(0, rng.int(1, 3));
      const more = rng.pick(THINGS);
      const price = rng.int(2, 20) * 10;
      const dearer = price + rng.int(1, 9) * 5;
      const copied = rng.int(0, 1) === 1;
      const pushed = rng.int(0, 1) === 1;
      const first = { price, items: [...start] };
      const second = copied ? { ...first } : first;
      second.price = dearer;
      if (pushed) second.items.push(more);
      else second.items = [...second.items, more];
      return tsProgram(
        lines([
          `const first = { price: ${price}, items: [${start.map((s) => `"${s}"`).join(", ")}] };`,
          `const second = ${copied ? "{ ...first }" : "first"};`,
          `second.price = ${dearer};`,
          pushed ? `second.items.push("${more}");` : `second.items = [...second.items, "${more}"];`,
          "console.log(first.price, first.items.length);",
        ]),
        `${first.price} ${first.items.length}`,
        {
          explanation: copied
            ? `second is a new object, so its new price leaves first alone at ${price}. ${pushed ? "Both still hold the same items array, though, so the push shows in first as well" : "Giving second a new array leaves first with the old one"}: ${first.items.length}.`
            : `second is only another name for the same object, so whatever is done through it shows in first: ${first.price} and ${first.items.length}.`,
          hints: [
            "Are there two objects here, or one with two names?",
            pushed
              ? "push changes the array itself. Who else holds that array?"
              : "Spread makes a new array. Who is given it?",
          ],
        },
      );
    },
  }),
  short({
    id: "ts.objects.reduce",
    concept: "ts.objects",
    slot: "ob-arrays",
    seconds: 80,
    make(rng) {
      const items = rng
        .shuffle(THINGS)
        .slice(0, 3)
        .map((name) => ({ name, price: rng.int(1, 9) * 10, count: rng.int(0, 4) }));
      const least = rng.pick([0, 1, 2]);
      const kept = items.filter((i) => i.count > least);
      const total = kept.reduce((sum, i) => sum + i.price * i.count, 0);
      return tsProgram(
        lines([
          "const cart = [",
          ...items.map((i) => `  { name: "${i.name}", price: ${i.price}, count: ${i.count} },`),
          "];",
          "const total = cart",
          `  .filter((item) => item.count > ${least})`,
          "  .reduce((sum, { price, count }) => sum + price * count, 0);",
          "console.log(total);",
        ]),
        String(total),
        {
          explanation: kept.length
            ? `filter keeps ${kept.map((i) => i.name).join(" and ")}, and reduce adds up price times count: ${kept.map((i) => `${i.price} × ${i.count}`).join(" + ")} = ${total}.`
            : "filter keeps nothing, so reduce gives the value it starts from, 0.",
          hints: [
            `Which items have a count above ${least}?`,
            "reduce starts from 0 and adds one product for each item kept.",
          ],
        },
      );
    },
  }),
];

export const generators = generated(templates);
