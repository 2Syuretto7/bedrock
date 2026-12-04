import "server-only";
import { number, output, program, quick, short, slow } from "@/content/make";
import { pyFloat, signed } from "@/content/shared";
import type { Rng } from "@/engine/review/random";
import { generated, type Generator } from "@/engine/learn/items";

const total = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** True when a ÷ b has at most two decimal places, so it can be typed exactly. */
const tidy = (a: number, b: number) => (a * 100) % b === 0;
/** Numbers for prose: 2, 7, −3 and 9. */
const listed = (xs: (number | string)[]) => {
  const words = xs.map((x) => (typeof x === "number" ? signed(x) : x));
  return words.length === 1 ? words[0] : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
};
/** n whole numbers from lo to hi whose mean has at most two decimal places. */
function list(rng: Rng, n: number, lo: number, hi: number): number[] {
  for (;;) {
    const xs = Array.from({ length: n }, () => rng.int(lo, hi));
    if (tidy(total(xs), n)) return xs;
  }
}
/** Losses in tenths, shown as 2.4 and 1.9. */
const tenths = (t: number) => (t / 10).toFixed(1);
const NAMES = ["scores", "losses", "readings", "times", "marks"];

/** Questions on The mean of a list, each made afresh from a seed. */
const templates: Generator[] = [
  // The mean as a fair share.
  quick({
    id: "stats.mean.of-list",
    concept: "stats.mean",
    slot: "mean-share",
    difficulty: -0.5,
    make(rng) {
      const n = rng.int(3, 6);
      const xs = list(rng, n, rng.next() < 0.3 ? -9 : 1, 20);
      const sum = total(xs);
      const value = sum / n;
      return number(`What is the mean of ${listed(xs)}?`, value, {
        explanation: `The sum is ${xs.map((x, i) => (i === 0 ? signed(x) : x < 0 ? `− ${-x}` : `+ ${x}`)).join(" ")} = ${signed(sum)}, and there are ${n} numbers, so the mean is ${signed(sum)} ÷ ${n} = ${signed(value)}.`,
        hints: ["Add the numbers up first.", `Then divide by how many there are: ${n}.`],
        check: `sum([${xs.join(", ")}]) / ${n}`,
      });
    },
  }),
  quick({
    id: "stats.mean.python-print",
    concept: "stats.mean",
    slot: "mean-print",
    seconds: 40,
    make(rng) {
      const name = rng.pick(NAMES);
      const n = rng.int(2, 5);
      const xs = list(rng, n, 0, 30);
      const sum = total(xs);
      const floor = rng.next() < 0.3;
      const shown = floor ? String(Math.floor(sum / n)) : pyFloat(sum / n);
      return output(`${name} = [${xs.join(", ")}]\nprint(sum(${name}) ${floor ? "//" : "/"} len(${name}))\n`, shown, {
        explanation: floor
          ? `sum(${name}) is ${sum} and len(${name}) is ${n}. The // operator divides and rounds down to a whole number, so it prints ${shown}${sum % n === 0 ? ", with no .0, because // on two whole numbers gives a whole number" : `, not the mean, ${pyFloat(sum / n)}`}.`
          : `sum(${name}) is ${sum} and len(${name}) is ${n}. The / operator always gives a float, so it prints ${shown}.`,
        hints: [
          `Work out sum(${name}) and len(${name}) first.`,
          floor ? "The // operator rounds down to a whole number." : "The / operator always gives a float.",
        ],
      });
    },
  }),
  quick({
    id: "stats.mean.sum-from-mean",
    concept: "stats.mean",
    slot: "mean-missing",
    make(rng) {
      const n = rng.int(3, 12);
      const half = rng.next() < 0.3;
      const m = rng.int(2, 40) + (half ? 0.5 : 0);
      const value = n * m;
      const prompt = half
        ? `${n} numbers have a mean of ${m}. What do they add up to?`
        : rng.pick([
            `${n} friends have a mean of ${m} sweets each. How many sweets do they have altogether?`,
            `A team's ${n} players scored a mean of ${m} runs. How many runs did they score in all?`,
            `${n} numbers have a mean of ${m}. What do they add up to?`,
          ]);
      return number(prompt, value, {
        explanation: `Dealing the total out equally to ${n} gives ${m} each, so the total is ${n} × ${m} = ${value}.`,
        hints: ["The mean is the total dealt out equally.", "Undo the dividing: multiply the mean by the count."],
        check: `${n} * ${m}`,
      });
    },
  }),
  short({
    id: "stats.mean.missing",
    seconds: 75,
    concept: "stats.mean",
    slot: "mean-missing",
    make(rng) {
      if (rng.next() < 0.5) {
        const n = rng.int(3, 6);
        const known = Array.from({ length: n - 1 }, () => rng.int(1, 20));
        const m = rng.int(3, 20);
        const x = n * m - total(known);
        return number(`The mean of ${listed([...known, "$x$"])} is ${m}. What is $x$?`, x, {
          explanation: `${n} numbers with a mean of ${m} add up to ${n} × ${m} = ${n * m}. The others add up to ${total(known)}, so x = ${n * m} − ${total(known)} = ${signed(x)}.`,
          hints: [
            "Knowing the mean and the count tells you the sum.",
            "Compare the sum you need with the sum you have.",
          ],
          check: `${n} * ${m} - sum([${known.join(", ")}])`,
        });
      }
      const n = rng.int(3, 9);
      const m = rng.int(2, 20);
      let m2 = m + rng.pick([-3, -2, -1, 1, 2, 3, 4]);
      if (m2 <= 0) m2 = m + 1;
      const value = (n + 1) * m2 - n * m;
      return number(
        `${n} numbers have a mean of ${m}. One more number is added, and the mean of all ${n + 1} becomes ${m2}. What number was added?`,
        value,
        {
          explanation: `Before, the ${n} numbers added up to ${n} × ${m} = ${n * m}. After, the ${n + 1} numbers add up to ${n + 1} × ${m2} = ${(n + 1) * m2}. The new number is the difference, ${signed(value)}.`,
          hints: [
            "Knowing the mean and the count tells you the sum.",
            "Work out the sum before and after, and compare them.",
          ],
          check: `${n + 1} * ${m2} - ${n} * ${m}`,
        },
      );
    },
  }),
  short({
    id: "stats.mean.remove-one",
    seconds: 75,
    concept: "stats.mean",
    slot: "mean-outlier",
    make(rng) {
      let [n, rest, glitch, sum] = [0, 0, 0, 1];
      do {
        n = rng.int(4, 10);
        rest = rng.int(5, 30);
        glitch = rng.next() < 0.7 ? rest + rng.int(20, 150) : 0;
        sum = (n - 1) * rest + glitch;
      } while (!tidy(sum, n));
      const m = sum / n;
      const [what, one] = rng.pick([
        ["A sensor logs", "reading"],
        ["A thermometer records", "reading"],
        ["A teacher enters", "mark"],
      ]);
      return number(
        `${what} ${n} ${one}s with a mean of ${m}. One ${one}, ${glitch}, was a mistake. What is the mean of the other ${n - 1} ${one}s?`,
        rest,
        {
          explanation: `The ${n} ${one}s add up to ${n} × ${m} = ${sum}. Without the mistake they add up to ${sum} − ${glitch} = ${sum - glitch}, and ${sum - glitch} ÷ ${n - 1} = ${rest}. One bad ${one} had moved the mean by ${signed(Math.round((m - rest) * 100) / 100)}.`,
          hints: [
            `Find the total of all the ${one}s from the mean.`,
            "Take the mistake out of the total, then share what is left among the rest.",
          ],
          check: `(${n} * ${m} - ${glitch}) / ${n - 1}`,
        },
      );
    },
  }),
  slow({
    id: "stats.mean.write-average",
    concept: "stats.mean",
    slot: "lab-mean",
    make(rng) {
      const name = rng.pick(NAMES);
      const result = rng.pick(["average", "mean_value", "typical"]);
      const n = rng.int(3, 6);
      const xs = Array.from({ length: n }, () => rng.int(0, 100));
      const items = `[${xs.join(", ")}]`;
      return program(
        `Set \`${result}\` to the mean of the numbers in \`${name}\`, worked out from the list rather than typed in, then print it.`,
        {
          fileName: "average.py",
          starterCode: `${name} = ${items}\n`,
          tests: `def test_mean():\n    expect_close(${result}, ${total(xs)} / ${n})\n\n\ndef test_list_unchanged():\n    expect_equal(${name}, ${items})\n\n\ndef test_printed():\n    expect_equal(output(), "${pyFloat(total(xs) / n)}\\n")\n`,
        },
        `${name} = ${items}\n${result} = sum(${name}) / len(${name})\nprint(${result})\n`,
        ["The mean is the total divided by the count.", "Python has a built-in function for each of those."],
      );
    },
  }),

  // The running mean.
  quick({
    id: "stats.running-mean.at-step",
    concept: "stats.running-mean",
    slot: "lab-running-mean",
    difficulty: -0.5,
    make(rng) {
      let [n, k, ts] = [0, 0, [] as number[]];
      do {
        n = rng.int(4, 6);
        k = rng.int(2, n);
        ts = Array.from({ length: n }, () => rng.int(12, 35));
      } while (!tidy(total(ts.slice(0, k)), 10 * k));
      const first = ts.slice(0, k);
      const value = total(first) / (10 * k);
      return number(
        `A training run logs these losses at steps 1 to ${n}: ${listed(ts.map(tenths))}. What is the running mean after step ${k}?`,
        value,
        {
          explanation: `The running mean after step ${k} is the mean of the first ${k} losses: (${first.map(tenths).join(" + ")}) ÷ ${k} = ${value}. The later losses have not happened yet.`,
          hints: [
            "The running mean after a step uses every value up to that step, and nothing after it.",
            `Add the first ${k} losses and divide by ${k}.`,
          ],
          check: `sum([${first.join(", ")}]) / ${10 * k}`,
        },
      );
    },
  }),
  quick({
    id: "stats.running-mean.next",
    concept: "stats.running-mean",
    slot: "lab-running-mean",
    make(rng) {
      const n = rng.int(2, 9);
      const m = rng.int(2, 20);
      let m2 = m + rng.pick([-3, -2, -1, 1, 2, 3, 4]);
      if (m2 <= 0) m2 = m + 2;
      const x = (n + 1) * m2 - n * m;
      return number(
        `After ${n} steps, the running mean is ${m}. Step ${n + 1} logs ${signed(x)}. What is the running mean now?`,
        m2,
        {
          explanation: `The first ${n} values add up to ${n} × ${m} = ${n * m}. Adding ${signed(x)} makes ${(n + 1) * m2}, and shared over ${n + 1} steps that is ${m2}.`,
          hints: [
            "Turn the old running mean back into a total.",
            `Add the new value, then divide by the new count, ${n + 1}.`,
          ],
          check: `(${n} * ${m} + ${x}) / ${n + 1}`,
        },
      );
    },
  }),
  quick({
    id: "stats.running-mean.from-total",
    concept: "stats.running-mean",
    slot: "lab-running-mean",
    difficulty: -0.5,
    make(rng) {
      const n = rng.int(2, 50);
      const mt = rng.int(5, 80);
      const sum = (n * mt) / 10;
      const m = mt / 10;
      return number(
        `A training loop keeps the total of every loss so far. After step ${n} the total is ${sum}. What running mean does it plot for step ${n}?`,
        m,
        {
          explanation: `The running mean is the total so far divided by the number of steps so far: ${sum} ÷ ${n} = ${m}.`,
          hints: ["How many losses make up that total?", "Divide the total by that count."],
          check: `${sum} / ${n}`,
        },
      );
    },
  }),
  quick({
    id: "stats.running-mean.steps-from-total",
    concept: "stats.running-mean",
    slot: "lab-running-mean",
    make(rng) {
      const n = rng.int(3, 60);
      const mt = rng.int(5, 80);
      const sum = (n * mt) / 10;
      const m = mt / 10;
      return number(
        `A training loop has logged losses adding up to ${sum}, and their running mean is ${m}. How many steps has it run?`,
        n,
        {
          explanation: `The total is the running mean times the number of steps, so the steps are ${sum} ÷ ${m} = ${n}.`,
          hints: ["The total is the running mean times the number of steps.", "Undo the multiplying."],
          check: `${sum} / ${m}`,
        },
      );
    },
  }),
  quick({
    id: "stats.running-mean.python-slice",
    concept: "stats.running-mean",
    slot: "lab-running-mean",
    make(rng) {
      const name = rng.pick(NAMES);
      let [n, k, xs] = [0, 0, [] as number[]];
      do {
        n = rng.int(4, 6);
        k = rng.int(2, n);
        xs = Array.from({ length: n }, () => rng.int(0, 30));
      } while (!tidy(total(xs.slice(0, k)), k));
      const first = xs.slice(0, k);
      const shown = pyFloat(total(first) / k);
      return output(`${name} = [${xs.join(", ")}]\nprint(sum(${name}[:${k}]) / ${k})\n`, shown, {
        explanation: `${name}[:${k}] is the first ${k} items, [${first.join(", ")}], which add up to ${total(first)}. Dividing by ${k} gives the running mean after step ${k}, printed as a float: ${shown}.`,
        hints: [`${name}[:${k}] keeps the items at indexes 0 to ${k - 1}.`, "The / operator always gives a float."],
      });
    },
  }),
  short({
    id: "stats.running-mean.value-at-step",
    seconds: 75,
    concept: "stats.running-mean",
    slot: "lab-running-mean",
    make(rng) {
      let [n, xs] = [0, [] as number[]];
      const prefix = (i: number) => total(xs.slice(0, i));
      do {
        n = rng.int(3, 5);
        xs = Array.from({ length: n }, () => rng.int(0, 20));
      } while (!xs.every((_, i) => tidy(prefix(i + 1), i + 1)));
      const means = xs.map((_, i) => prefix(i + 1) / (i + 1));
      const [last, before] = [means[n - 1], means[n - 2]];
      return number(
        `A run's running means after steps 1 to ${n} are ${listed(means)}. What value was logged at step ${n}?`,
        xs[n - 1],
        {
          explanation: `After step ${n} the total is ${n} × ${last} = ${prefix(n)}, and after step ${n - 1} it was ${n - 1} × ${before} = ${prefix(n - 1)}. Step ${n} added the difference, ${xs[n - 1]}.`,
          hints: [
            "A running mean times its step number is the total so far.",
            "Compare the totals after the last two steps.",
          ],
          check: `${n} * ${last} - ${n - 1} * ${before}`,
        },
      );
    },
  }),
  short({
    id: "stats.running-mean.needed",
    seconds: 75,
    concept: "stats.running-mean",
    slot: "lab-running-mean",
    make(rng) {
      const n = rng.pick([9, 19, 49, 99]);
      const mt = rng.int(10, 40);
      const m2t = mt + rng.pick([-3, -2, -1, 1, 2, 3]);
      const [m, m2] = [mt / 10, m2t / 10];
      const [before, after] = [(n * mt) / 10, ((n + 1) * m2t) / 10];
      const value = ((n + 1) * m2t - n * mt) / 10;
      return number(
        `After ${n} steps, the running mean of a training log is ${m}. What value must step ${n + 1} log for the running mean to become exactly ${m2}?`,
        value,
        {
          explanation: `After ${n} steps the total is ${n} × ${m} = ${before}. A running mean of ${m2} after ${n + 1} steps needs a total of ${n + 1} × ${m2} = ${after}, so step ${n + 1} must log ${after} − ${before} = ${signed(value)}. Late in a run, one step moves the running mean very little, so it takes an extreme value to move it at all.`,
          hints: ["Work out the total so far, and the total you need.", "The new step must make up the difference."],
          check: `${n + 1} * ${m2} - ${n} * ${m}`,
        },
      );
    },
  }),
  short({
    id: "stats.running-mean.change",
    seconds: 75,
    concept: "stats.running-mean",
    slot: "lab-running-mean",
    make(rng) {
      const steps = rng.pick([2, 4, 5, 10, 20, 25, 50, 100]);
      const n = steps - 1;
      const mt = rng.int(15, 35);
      let d = rng.int(-14, 60);
      while (d === 0) d = rng.int(-14, 60);
      const [m, x] = [mt / 10, (mt + d) / 10];
      const value = d / (10 * steps);
      return number(
        `After ${n} step${n === 1 ? "" : "s"}, the running mean of the loss is ${m}. Step ${steps} logs a loss of ${x}. By how much does the running mean change? Give a fall as a negative number.`,
        value,
        {
          explanation: `The new running mean is (${n} × ${m} + ${x}) ÷ ${steps}, which is the old mean plus (${x} − ${m}) ÷ ${steps}: the new value's distance from the old mean, shared over ${steps} steps. So the change is ${signed(value)}.`,
          hints: ["Write the new running mean using the old total.", "Subtract the old running mean from the new one."],
          check: `(${n} * ${m} + ${x}) / ${steps} - ${m}`,
        },
      );
    },
  }),
  short({
    id: "stats.running-mean.python-split",
    seconds: 135,
    concept: "stats.running-mean",
    slot: "lab-running-mean",
    make(rng) {
      const name = rng.pick(NAMES);
      let [n, k, xs] = [0, 0, [] as number[]];
      do {
        n = rng.int(5, 6);
        k = rng.int(2, n - 2);
        xs = Array.from({ length: n }, () => rng.int(0, 20));
      } while (!tidy(total(xs.slice(0, k)), k) || !tidy(total(xs.slice(k)), n - k) || !tidy(total(xs), n));
      const [a, b, c] = [total(xs.slice(0, k)) / k, total(xs.slice(k)) / (n - k), total(xs) / n];
      return output(
        `${name} = [${xs.join(", ")}]\nk = ${k}\nprint(sum(${name}[:k]) / k)\nprint(sum(${name}[k:]) / len(${name}[k:]))\nprint(sum(${name}) / len(${name}))\n`,
        [a, b, c].map(pyFloat).join("\n"),
        {
          explanation: `The first line is the running mean after step ${k}, the mean of [${xs.slice(0, k).join(", ")}]: ${pyFloat(a)}. The second is the mean of the other ${n - k} items, [${xs.slice(k).join(", ")}]: ${pyFloat(b)}. The last is the mean of all ${n}, ${pyFloat(c)}, which lies between the two, nearer the part with more items.`,
          hints: [
            `${name}[:k] is the first k items and ${name}[k:] is the rest.`,
            "Each line divides a sum by a count, and / always gives a float.",
          ],
        },
      );
    },
  }),
  slow({
    id: "stats.running-mean.write-at-step",
    concept: "stats.running-mean",
    slot: "lab-running-mean",
    make(rng) {
      const name = rng.pick(NAMES);
      const result = rng.pick(["smooth", "running", "so_far"]);
      const n = rng.int(4, 7);
      const k = rng.int(2, n - 1);
      const xs = Array.from({ length: n }, () => rng.int(1, 40));
      const items = `[${xs.join(", ")}]`;
      const sum = total(xs.slice(0, k));
      return program(
        `Set \`${result}\` to the running mean of \`${name}\` after step ${k}, using a slice, then print it. Step 1 is the first item.`,
        {
          fileName: "running.py",
          starterCode: `${name} = ${items}\n`,
          tests: `def test_running_mean():\n    expect_close(${result}, ${sum} / ${k})\n\n\ndef test_list_unchanged():\n    expect_equal(${name}, ${items})\n\n\ndef test_printed():\n    expect_equal(output(), "${pyFloat(sum / k)}\\n")\n`,
        },
        `${name} = ${items}\n${result} = sum(${name}[:${k}]) / ${k}\nprint(${result})\n`,
        [
          "The running mean after step k is the mean of the first k items.",
          "A slice from the start can keep just those items.",
        ],
      );
    },
  }),
  slow({
    id: "stats.running-mean.fix-divisor",
    concept: "stats.running-mean",
    slot: "lab-running-mean",
    make(rng) {
      const name = rng.pick(NAMES);
      const n = rng.int(4, 7);
      const k = rng.int(2, n - 1);
      const xs = Array.from({ length: n }, () => rng.int(1, 40));
      const items = `[${xs.join(", ")}]`;
      const sum = total(xs.slice(0, k));
      const wrongCount = rng.next() < 0.5;
      const broken = wrongCount ? `sum(${name}[:${k}]) / len(${name})` : `sum(${name}[:${k - 1}]) / ${k}`;
      return program(
        `This program should print the running mean of \`${name}\` after step ${k}, where step 1 is the first item, but it prints the wrong number. Fix it, keeping the name \`smooth\`.`,
        {
          fileName: "running.py",
          starterCode: `${name} = ${items}\nsmooth = ${broken}\nprint(smooth)\n`,
          tests: `def test_running_mean():\n    expect_close(smooth, ${sum} / ${k})\n\n\ndef test_list_unchanged():\n    expect_equal(${name}, ${items})\n\n\ndef test_printed():\n    expect_equal(output(), "${pyFloat(sum / k)}\\n")\n`,
        },
        `${name} = ${items}\nsmooth = sum(${name}[:${k}]) / ${k}\nprint(smooth)\n`,
        wrongCount
          ? ["How many items are in the slice?", "Divide by that count, not by the length of the whole list."]
          : [
              `The first ${k} steps are the items at indexes 0 to ${k - 1}.`,
              "A slice stops just before its end index. Count how many items this one keeps.",
            ],
      );
    },
  }),
];

export const generators = generated(templates);
