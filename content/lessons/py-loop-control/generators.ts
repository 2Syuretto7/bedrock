import "server-only";
import { number, output, program, pyText, quick, short, slow, withTries } from "@/content/make";
import { isPrime, WORDS } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";
const VOWELS = "aeiou";

const templates: Generator[] = [
  // break and continue.
  quick({
    id: "py.break-continue.break-at",
    concept: "py.break-continue",
    slot: "lc-break",
    difficulty: -0.5,
    make(rng) {
      const a = rng.int(1, 8);
      const b = a + rng.int(6, 12);
      const k = rng.int(3, 7);
      const values: number[] = [];
      let stopped: number | null = null;
      for (let i = a; i < b; i++) {
        if (i % k === 0) {
          stopped = i;
          break;
        }
        values.push(i);
      }
      return output(
        lines([
          `for i in range(${a}, ${b}):`,
          `    if i % ${k} == 0:`,
          "        break",
          "    print(i)",
          'print("after")',
        ]),
        [...values.map(String), "after"].join("\n"),
        {
          explanation:
            stopped === null
              ? `No value from ${a} to ${b - 1} is a multiple of ${k}, so break never runs, every value is printed, and then after.`
              : `The values print until ${stopped}, the first multiple of ${k}. There break ends the loop before ${stopped} is printed, and Python goes on to after.`,
          hints: [
            `Which is the first value from ${a} that is a multiple of ${k}?`,
            "Does break come before or after the print?",
          ],
        },
      );
    },
  }),
  quick({
    id: "py.break-continue.skip",
    concept: "py.break-continue",
    slot: "lc-continue",
    make(rng) {
      if (rng.next() < 0.5) {
        const word = rng.pick(WORDS);
        const kept = word
          .split("")
          .filter((c) => !VOWELS.includes(c))
          .join("");
        return output(
          lines([
            `word = "${word}"`,
            'out = ""',
            "for ch in word:",
            '    if ch in "aeiou":',
            "        continue",
            "    out = out + ch",
            "print(out)",
          ]),
          kept,
          {
            explanation:
              "For each vowel, continue skips the rest of the pass, so it is never added. Every other character is added, and the loop still goes to the end of the word.",
            hints: ["Which characters does continue skip?", "Does continue end the loop, or only this pass?"],
          },
        );
      }
      const n = rng.int(6, 12);
      const k = rng.int(2, 4);
      const values = Array.from({ length: n }, (_, i) => i + 1).filter((i) => i % k !== 0);
      return output(
        lines([`for i in range(1, ${n + 1}):`, `    if i % ${k} == 0:`, "        continue", "    print(i)"]),
        values.join("\n"),
        {
          explanation: `For each multiple of ${k}, continue skips the print and goes on to the next pass. Every other number from 1 to ${n} is printed.`,
          hints: [`Which values of i are multiples of ${k}?`, "Does continue end the loop, or only this pass?"],
        },
      );
    },
  }),
  quick({
    id: "py.break-continue.count-passes",
    concept: "py.break-continue",
    slot: "lc-continue",
    make(rng) {
      const n = rng.int(8, 20);
      const t = rng.int(3, n - 2);
      const k = rng.int(2, 4);
      let count = 0;
      for (let i = 0; i < n; i++) {
        if (i % k === 0) continue;
        if (i > t) break;
        count++;
      }
      return number("How many lines does this program print?", count, {
        code: lines([
          `for i in range(${n}):`,
          `    if i % ${k} == 0:`,
          "        continue",
          `    if i > ${t}:`,
          "        break",
          "    print(i)",
        ]),
        run: "lines",
        explanation: `Multiples of ${k} are skipped by continue, and the first other number over ${t} ends the loop with break. That leaves ${count} numbers printed.`,
        hints: ["Which values does continue skip?", `Where does break end the loop?`],
      });
    },
  }),
  short({
    id: "py.break-continue.mixed",
    seconds: 150,
    concept: "py.break-continue",
    slot: "lc-continue",
    make(rng) {
      const text = `${rng.pick(WORDS)} ${rng.int(0, 99)}${rng.pick(["!", "?", "."])}${rng.pick(WORDS)}`;
      const stop = rng.pick(["!", "?", "."].filter((c) => text.includes(c)));
      let out = "";
      for (const ch of text) {
        if (ch === " ") continue;
        if (ch === stop) break;
        out += ch.toUpperCase();
      }
      return output(
        lines([
          `text = "${text}"`,
          'out = ""',
          "for ch in text:",
          '    if ch == " ":',
          "        continue",
          `    if ch == "${stop}":`,
          "        break",
          "    out = out + ch.upper()",
          "print(out)",
        ]),
        out,
        {
          explanation: `Spaces are skipped by continue, so they are never added. At the ${stop}, break ends the loop, so nothing after it is looked at. Everything else is added in capitals.`,
          hints: ["What happens at a space?", `What happens at the ${stop}?`],
        },
      );
    },
  }),
  slow({
    id: "py.break-continue.write-until",
    concept: "py.break-continue",
    slot: "lc-write",
    make(rng) {
      const limit = rng.int(20, 300);
      const passes = (cap: number): [number, number] => {
        let [sum, k] = [0, 0];
        for (;;) {
          k += 1;
          sum += k;
          if (sum > cap) return [k, sum];
        }
      };
      const [n, total] = passes(limit);
      return program(
        `With \`while True\` and \`break\`, add 1 + 2 + 3 + … until the total first passes \`limit\`. Set \`n\` to the last number added and \`total\` to the total, then print \`Passed ${limit} at n = ${n} with total ${total}\`.`,
        {
          fileName: "until.py",
          starterCode: `limit = ${limit}\n`,
          tests: withTries(
            `def test_limit_unchanged():\n    expect_equal(limit, ${limit})\n\n\ndef test_values():\n    expect_equal((n, total), (${n}, ${total}))\n\n\ndef test_line():\n    expect_equal(output(), "Passed ${limit} at n = ${n} with total ${total}\\n")\n`,
            [0, 1, 3, rng.int(301, 2000)].map((cap) => {
              const [k, sum] = passes(cap);
              return {
                set: { limit: `${cap}` },
                names: { n: `${k}`, total: `${sum}` },
                prints: `Passed ${cap} at n = ${k} with total ${sum}\n`,
              };
            }),
          ),
        },
        `limit = ${limit}\nn = 0\ntotal = 0\nwhile True:\n    n = n + 1\n    total = total + n\n    if total > limit:\n        break\nprint(f"Passed {limit} at n = {n} with total {total}")\n`,
        [
          "Start n and total at 0, before the loop.",
          "Each pass: add 1 to n, add n to the total, then break if the total is over the limit.",
        ],
      );
    },
  }),
  slow({
    id: "py.break-continue.write-skip",
    concept: "py.break-continue",
    slot: "lc-write",
    make(rng) {
      const n = rng.int(10, 30);
      const k = rng.int(3, 7);
      const values = Array.from({ length: n }, (_, i) => i + 1).filter((i) => i % k !== 0);
      return program(
        `With a \`for\` loop and \`continue\`, print the numbers from 1 to \`n\` that are not multiples of ${k}, one to a line.`,
        {
          fileName: "skip.py",
          starterCode: `n = ${n}\n`,
          tests: withTries(
            `def test_n_unchanged():\n    expect_equal(n, ${n})\n\n\ndef test_lines():\n    expect_equal(output(), "${values.join("\\n")}\\n")\n`,
            [1, 3 * k, n + rng.int(5, 20)].map((m) => ({
              set: { n: `${m}` },
              prints: Array.from({ length: m }, (_, i) => i + 1)
                .filter((i) => i % k !== 0)
                .map((i) => `${i}\n`)
                .join(""),
            })),
          ),
        },
        `n = ${n}\nfor i in range(1, n + 1):\n    if i % ${k} == 0:\n        continue\n    print(i)\n`,
        ["Loop over range(1, n + 1).", `When i is a multiple of ${k}, continue before the print.`],
      );
    },
  }),

  // Searching.
  quick({
    id: "py.search.first-index",
    concept: "py.search",
    slot: "lc-first",
    difficulty: -0.5,
    make(rng) {
      const word = rng.pick(WORDS);
      const letter = rng.pick([...new Set(word.split("")), "z", "q"]);
      const at = word.indexOf(letter);
      const wrong =
        at === -1
          ? ["-1", "0", "False", String(word.length)]
          : ["None", String(word.lastIndexOf(letter)), String(at + 1), String(at > 0 ? at - 1 : at + 2)];
      const item = output(
        lines([
          `word = "${word}"`,
          "where = None",
          "for i in range(len(word)):",
          `    if word[i] == "${letter}":`,
          "        where = i",
          "        break",
          "print(where)",
        ]),
        at === -1 ? "None" : String(at),
        {
          explanation:
            at === -1
              ? `There is no ${letter} in ${word}, so the loop never changes where, and it is still None: no match.`
              : `The first ${letter} in ${word} is at index ${at}. The loop records it and breaks at once, so any later ${letter} is never reached.`,
          hints: ["Index from 0.", "What does where start as, and when does it change?"],
        },
      );
      return { ...item, wrong: [...new Set(wrong)].filter((w) => w !== String(at)) };
    },
  }),
  quick({
    id: "py.search.any",
    concept: "py.search",
    slot: "lc-any",
    make(rng) {
      const text = rng.pick([
        `${rng.pick(WORDS)}${rng.int(0, 99)}`,
        rng.pick(WORDS),
        `${rng.pick(WORDS)} ${rng.pick(WORDS)}`,
      ]);
      const letter = rng.pick(["z", "x", "e", "q"]);
      const kind = rng.pick([
        {
          test: "ch.isdigit()",
          ok: (c: string) => /[0-9]/.test(c),
          name: "has_digit",
          what: "a digit",
          none: "no digit",
        },
        { test: 'ch == " "', ok: (c: string) => c === " ", name: "has_space", what: "a space", none: "no space" },
        { test: `ch == "${letter}"`, ok: null, name: "found", what: `the letter ${letter}`, none: `no ${letter}` },
      ]);
      const ok = kind.ok ?? ((c: string) => c === kind.test.slice(7, 8));
      const any = text.split("").some(ok);
      const item = output(
        lines([
          `text = "${text}"`,
          `${kind.name} = False`,
          "for ch in text:",
          `    if ${kind.test}:`,
          `        ${kind.name} = True`,
          "        break",
          `print(${kind.name})`,
        ]),
        any ? "True" : "False",
        {
          explanation: `${kind.name} starts False, the answer if nothing matches. ${any ? `The text holds ${kind.what}, so it becomes True and the loop stops there.` : `The text holds ${kind.none}, so it stays False.`}`,
          hints: [`Does the text hold ${kind.what}?`, `What does ${kind.name} start as, and when does it change?`],
        },
      );
      return { ...item, wrong: any ? ["False", "None", "1"] : ["True", "None", "0"] };
    },
  }),
  short({
    id: "py.search.best",
    seconds: 120,
    concept: "py.search",
    slot: "lc-best",
    make(rng) {
      const digits = String(rng.int(1000, 9999999));
      const largest = rng.next() < 0.5;
      const best = digits.split("").reduce((b, d) => (largest ? (d > b ? d : b) : d < b ? d : b));
      return output(
        lines([
          `digits = "${digits}"`,
          "best = digits[0]",
          "for d in digits:",
          `    if d ${largest ? ">" : "<"} best:`,
          "        best = d",
          "print(best)",
        ]),
        best,
        {
          explanation: `best starts as the first digit and is replaced whenever a later digit is ${largest ? "bigger" : "smaller"}, so it ends as the ${largest ? "largest" : "smallest"} digit, ${best}. Digits as text compare in the same order as the numbers.`,
          hints: ["What does best start as?", "Which digits replace it, in order?"],
        },
      );
    },
  }),
  slow({
    id: "py.search.write-first",
    concept: "py.search",
    slot: "lc-write",
    make(rng) {
      const text = `${rng.pick(WORDS)} ${rng.pick(WORDS)}`;
      const letter = rng.pick([...new Set(text.replace(" ", "").split("")), "z"]);
      const at = text.indexOf(letter);
      return program(
        `Without \`find\` or \`index\`, set \`where\` to the index of the first \`"${letter}"\` in \`text\`, or to -1 if there is none, with a loop and \`break\`. Then print \`where\`.`,
        {
          fileName: "where.py",
          starterCode: `text = "${text}"\n`,
          tests: withTries(
            `def test_text_unchanged():\n    expect_equal(text, "${text}")\n\n\ndef test_where():\n    expect_equal(where, ${at})\n\n\ndef test_line():\n    expect_equal(output(), "${at}\\n")\n`,
            // The letter first, the letter twice, and no letter at all.
            [`${letter}${letter}`, `__${letter}_${letter}`, "", "...."].map((other) => ({
              set: { text: pyText(other) },
              names: { where: `${other.indexOf(letter)}` },
              prints: `${other.indexOf(letter)}\n`,
            })),
          ),
        },
        `text = "${text}"\nwhere = -1\nfor i in range(len(text)):\n    if text[i] == "${letter}":\n        where = i\n        break\nprint(where)\n`,
        [
          "Set where to -1 before the loop: the answer when nothing is found.",
          "Loop over the indexes, and on the first match record the index and break.",
        ],
      );
    },
  }),
  slow({
    id: "py.search.write-prime",
    concept: "py.search",
    slot: "lc-write",
    make(rng) {
      const n =
        rng.next() < 0.5
          ? rng.pick([
              2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103,
              107, 109, 113,
            ])
          : rng.int(4, 200);
      const prime = isPrime(n) ? "True" : "False";
      return program(
        `With a loop and \`break\`, set \`is_prime\` to whether \`n\` is prime, as \`True\` or \`False\`. Then print \`${n} is prime: ${prime}\` from it.`,
        {
          fileName: "prime.py",
          starterCode: `n = ${n}\n`,
          tests: withTries(
            `def test_n_unchanged():\n    expect_equal(n, ${n})\n\n\ndef test_is_prime():\n    expect_equal(is_prime, ${prime})\n\n\ndef test_line():\n    expect_equal(output(), "${n} is prime: ${prime}\\n")\n`,
            [2, 4, 9, 91, 97].map((m) => {
              const verdict = isPrime(m) ? "True" : "False";
              return { set: { n: `${m}` }, names: { is_prime: verdict }, prints: `${m} is prime: ${verdict}\n` };
            }),
          ),
        },
        `n = ${n}\nis_prime = True\nfor k in range(2, n):\n    if n % k == 0:\n        is_prime = False\n        break\nprint(f"{n} is prime: {is_prime}")\n`,
        [
          "Start by assuming it is prime: n here is at least 2.",
          "Try each k from 2 up: one that divides n settles it, so set the answer and break.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
