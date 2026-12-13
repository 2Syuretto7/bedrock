import "server-only";
import { mistakes } from "@/content/algebra";
import { counted, number, output, quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** Wrong whole-number answers that are not the answer, none of them below zero. */
function near(answer: number, tries: number[]) {
  return mistakes(String(answer), tries.map(String)).filter((w) => Number(w) >= 0);
}

/** A Python string's repr, for the plain text these functions give. */
const pyStr = (s: string) => `'${s}'`;

/** One example of a docstring: the call, what the function gives, and a plausible wrong promise. */
type Example = { call: string; got: string; slip: string };

/** Small functions with docstrings, each able to make examples of itself, right or with a slip. */
const FUNCTIONS: Array<{
  name: string;
  head: string;
  summary: string;
  body: string;
  note?: string;
  example: (rng: Rng) => Example;
}> = [
  {
    name: "double",
    head: "def double(x):",
    summary: "Return twice x.",
    body: "    return 2 * x",
    example: (rng) => {
      const x = rng.int(2, 25);
      return { call: `double(${x})`, got: String(2 * x), slip: String(rng.pick([x + 2, 2 * x + 1, x * x])) };
    },
  },
  {
    name: "halve",
    head: "def halve(x):",
    summary: "Return half of x.",
    body: "    return x / 2",
    note: " doctest compares text, and / always gives a float, shown with its .0.",
    example: (rng) => {
      const x = 2 * rng.int(1, 20);
      return { call: `halve(${x})`, got: `${x / 2}.0`, slip: String(x / 2) };
    },
  },
  {
    name: "last",
    head: "def last(xs):",
    summary: "Return the last item of xs.",
    body: "    return xs[-1]",
    example: (rng) => {
      const xs = rng.shuffle([1, 3, 4, 6, 7, 8, 9]).slice(0, rng.int(2, 4));
      return { call: `last([${xs.join(", ")}])`, got: String(xs.at(-1)), slip: String(xs[0]) };
    },
  },
  {
    name: "initials",
    head: "def initials(name):",
    summary: "Return the capital first letter of each word of name.",
    body: '    return "".join(word[0] for word in name.split()).upper()',
    note: " doctest compares text, and the interactive prompt shows a string with its quotes.",
    example: (rng) => {
      const name = rng.pick(["ada lovelace", "alan turing", "grace hopper", "claude shannon", "emmy noether"]);
      const got = name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase();
      return { call: `initials("${name}")`, got: pyStr(got), slip: rng.pick([got, pyStr(got.toLowerCase())]) };
    },
  },
  {
    name: "vowels",
    head: "def vowels(text):",
    summary: "Return how many of the letters of text are vowels.",
    body: '    return sum(ch in "aeiou" for ch in text.lower())',
    example: (rng) => {
      const text = rng.pick(["Python", "Bedrock", "gradient", "Tensor", "evaluation", "Loss"]);
      const n = [...text.toLowerCase()].filter((c) => "aeiou".includes(c)).length;
      return { call: `vowels("${text}")`, got: String(n), slip: String(n + 1) };
    },
  },
];

/** A function whose docstring has `count` examples, those at `slips` (counted from 0) promising the wrong thing. */
function documented(rng: Rng, count: number, slips: Set<number>) {
  const fn = rng.pick(FUNCTIONS);
  const examples: Example[] = [];
  while (examples.length < count) {
    const example = fn.example(rng);
    if (example.slip !== example.got && !examples.some((e) => e.call === example.call)) examples.push(example);
  }
  const code = lines([
    fn.head,
    `    """${fn.summary}`,
    "",
    ...examples.flatMap((e, i) => [`    >>> ${e.call}`, `    ${slips.has(i) ? e.slip : e.got}`]),
    '    """',
    fn.body,
  ]);
  const parse = `__import__("doctest").DocTestParser().get_examples(${fn.name}.__doc__)`;
  const fails = (e: string) => `repr(eval(${e}.source, globals())) + "\\n" != ${e}.want`;
  return { fn, examples, code, parse, fails };
}

/** Which examples fail, and why, in a sentence. */
function failures(examples: Example[], slips: Set<number>) {
  return examples
    .map((e, i) => ({ e, i }))
    .filter(({ i }) => slips.has(i))
    .map(({ e, i }) => `example ${i + 1}, where ${e.call} gives ${e.got}, not ${e.slip}`)
    .join("; ");
}

/** Decision records on a topic, with the other topics a repository's records might be on. */
const TOPICS = [
  "how checkpoints are stored",
  "which metric the classifier is judged by",
  "how runs are logged",
  "which tokeniser the models use",
  "how configuration is read",
  "where datasets are cached",
];

type Decision = { number: number; topic: string; status: string; supersedes: number | null; proposed?: boolean };

/** Record numbers, rising, from a repository that has written others in between. */
function numbers(rng: Rng, count: number) {
  const out: number[] = [];
  let n = rng.int(1, 6);
  for (let i = 0; i < count; i++) {
    out.push(n);
    n += rng.int(1, 4);
  }
  return out;
}

const describe = (r: Decision) => `Record ${r.number}, on ${r.topic}: ${r.status}.`;

/** The records as a Python list of (number, topic, accepted or not, what it supersedes), for checks. */
const pyRecords = (records: Decision[]) =>
  `[${records.map((r) => `(${r.number}, "${r.topic}", ${r.proposed ? "False" : "True"}, ${r.supersedes ?? "None"})`).join(", ")}]`;

/** A Python check: the one record on the topic, not merely proposed, that nothing other than a proposal supersedes. */
const inForceCheck = (records: Decision[], topic: string) =>
  `(lambda rs: [n for n, t, a, s in rs if t == "${topic}" and a and n not in {s for _, _, a2, s in rs if a2}][0])(${pyRecords(records)})`;

const templates: Generator[] = [
  quick({
    id: "design.docstrings.fails",
    concept: "design.docstrings",
    slot: "ds-docstrings",
    seconds: 50,
    make(rng) {
      const count = 3;
      const slipped = rng.int(0, 3);
      const slips = new Set(rng.shuffle([0, 1, 2]).slice(0, slipped));
      const { fn, examples, code, parse, fails } = documented(rng, count, slips);
      const wrong = [0, 1, 2, 3].filter((n) => n !== slipped).map(String);
      return {
        ...number("doctest runs the examples in this docstring. How many of them fail?", slipped, {
          code,
          run: { value: `sum(${fails("e")} for e in ${parse})` },
          explanation:
            slipped === 0
              ? `None: every example promises exactly what ${fn.name} gives, so doctest prints nothing.`
              : `${counted(slipped, "example")} ${slipped === 1 ? "fails" : "fail"}: ${failures(examples, slips)}.${fn.note ?? ""}`,
          hints: [
            `Work out what ${fn.name} gives for each call.`,
            "doctest compares text: a float shows .0, and a string shows its quotes.",
          ],
        }),
        wrong,
      };
    },
  }),
  quick({
    id: "design.docstrings.doc",
    concept: "design.docstrings",
    slot: "ds-docstrings",
    seconds: 35,
    make(rng) {
      const fn = rng.pick([
        {
          head: "def mean(xs):",
          name: "mean",
          summary: "Return the mean of xs.",
          body: "    return sum(xs) / len(xs)",
        },
        {
          head: "def words(text):",
          name: "words",
          summary: "Return the words of text, lower-cased.",
          body: "    return text.lower().split()",
        },
        {
          head: "def total(prices):",
          name: "total",
          summary: "Return the sum of prices, in pence.",
          body: "    return sum(prices)",
        },
        {
          head: "def keep(x):",
          name: "keep",
          summary: "Return x, kept between 0 and 1.",
          body: "    return max(0, min(x, 1))",
        },
        {
          head: "def first_word(text):",
          name: "first_word",
          summary: "Return the first word of text.",
          body: "    return text.split()[0]",
        },
        {
          head: "def is_even(n):",
          name: "is_even",
          summary: "Return whether n is even.",
          body: "    return n % 2 == 0",
        },
        {
          head: "def scale(xs, k):",
          name: "scale",
          summary: "Return each value of xs times k.",
          body: "    return [x * k for x in xs]",
        },
        {
          head: "def biggest(xs):",
          name: "biggest",
          summary: "Return the largest of xs.",
          body: "    return max(xs)",
        },
      ]);
      const form = rng.pick(["comment first", "assignment first", "f-string", "single quotes", "first line"] as const);
      const docLines: Record<typeof form, string[]> = {
        "comment first": [
          rng.pick(["    # Written for the report.", "    # Checked by hand."]),
          `    """${fn.summary}"""`,
        ],
        "assignment first": [rng.pick(["    checked = True", "    calls = 0"]), `    """${fn.summary}"""`],
        "f-string": [`    f"""${fn.summary}"""`],
        "single quotes": [`    '${fn.summary}'`],
        "first line": [`    """${fn.summary}`, "", "    Written for the report.", '    """'],
      };
      const shown = form === "first line" ? `${fn.name}.__doc__.splitlines()[0]` : `${fn.name}.__doc__`;
      const code = lines([fn.head, ...docLines[form], fn.body, "", "", `print(${shown})`]);
      const kept = form !== "assignment first" && form !== "f-string";
      const expected = kept ? fn.summary : "None";
      const wrong = kept ? ["None", pyStr(fn.summary), fn.name] : [fn.summary, pyStr(fn.summary), fn.name];
      const why: Record<typeof form, string> = {
        "comment first":
          "A comment is not a statement, so the string is still the body's first statement, and Python keeps it as __doc__.",
        "assignment first":
          "An assignment comes first, so the string is only an expression, worked out and thrown away: there is no docstring.",
        "f-string":
          "An f-string is worked out each time the line runs, so Python never treats it as a docstring, even with nothing to fill in.",
        "single quotes":
          "Any plain string literal that opens the body is the docstring; triple quotes are only the convention.",
        "first line": "The docstring is kept whole, so its first line is the summary.",
      };
      return {
        ...output(code, expected, {
          explanation: `${why[form]} So it prints ${kept ? "the summary line" : "None"}.`,
          hints: ["Which statement opens the body?", "Is it a plain string literal?"],
        }),
        wrong,
      };
    },
  }),
  short({
    id: "design.docstrings.stale",
    concept: "design.docstrings",
    slot: "ds-docstrings",
    seconds: 60,
    make(rng) {
      const count = rng.pick([3, 4]);
      const at = rng.int(0, count - 1);
      const slips = new Set([at]);
      const { fn, examples, code, parse, fails } = documented(rng, count, slips);
      return number(
        "Someone changed this docstring by hand and got one example wrong. Which example, counting from 1, does doctest report as failing?",
        at + 1,
        {
          code,
          run: { value: `[i + 1 for i, e in enumerate(${parse}) if ${fails("e")}][0]` },
          explanation: `It is ${failures(examples, slips)}.${fn.note ?? ""} Run as a test, the docstring catches its own slip.`,
          hints: ["Work out each call yourself.", "doctest compares the text exactly."],
        },
      );
    },
  }),
  quick({
    id: "design.decision-records.in-force",
    concept: "design.decision-records",
    slot: "dr-records",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const [topic, ...others] = rng.shuffle(TOPICS);
        const chain = rng.int(2, 4);
        const extra = rng.int(1, 2);
        const order = rng.shuffle([...Array(chain).fill(topic), ...others.slice(0, extra)]);
        const nums = numbers(rng, order.length);
        const records: Decision[] = order.map((t, i) => ({
          number: nums[i],
          topic: t,
          status: "accepted",
          supersedes: null,
        }));
        const chained = records.filter((r) => r.topic === topic);
        chained.forEach((r, i) => {
          if (i > 0) r.supersedes = chained[i - 1].number;
          if (i < chained.length - 1) r.status = `superseded by ${chained[i + 1].number}`;
        });
        const answer = chained.at(-1)!.number;
        const wrong = records.map((r) => String(r.number)).filter((n) => n !== String(answer));
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A repository's decision records read: ${records.map(describe).join(" ")} Which record holds the decision now in force on ${topic}?`,
            answer,
            {
              check: inForceCheck(records, topic),
              explanation: `Follow the chain on ${topic}: ${chained.map((r) => r.number).join(", then ")}. Record ${answer} is accepted and nothing supersedes it, so it is in force; the others on that topic keep their text, for the history.`,
              hints: [`Read only the records on ${topic}.`, "Follow each superseded by to its end."],
            },
          ),
          wrong: rng.shuffle(wrong).slice(0, 3),
        };
      });
    },
  }),
  quick({
    id: "design.decision-records.count",
    concept: "design.decision-records",
    slot: "dr-records",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const live: number[] = [];
        const steps: string[] = [];
        const events: string[] = [];
        let next = 1;
        const total = rng.int(4, 6);
        for (let i = 0; i < total; i++) {
          const kind =
            live.length === 0 ? "accept" : rng.pick(["accept", "accept", "supersede", "deprecate", "propose"]);
          if (kind === "accept") {
            steps.push(`record ${next} is accepted`);
            events.push(`("accept", ${next}, None)`);
            live.push(next++);
          } else if (kind === "supersede") {
            const old = rng.pick(live);
            steps.push(`record ${next} is accepted, superseding record ${old}`);
            events.push(`("accept", ${next}, ${old})`);
            live.splice(live.indexOf(old), 1, next++);
          } else if (kind === "deprecate") {
            const old = rng.pick(live);
            steps.push(`record ${old} is deprecated`);
            events.push(`("deprecate", ${old}, None)`);
            live.splice(live.indexOf(old), 1);
          } else {
            const old = rng.pick(live);
            steps.push(`record ${next} is proposed, to supersede record ${old}`);
            events.push(`("propose", ${next++}, ${old})`);
          }
        }
        const answer = live.length;
        if (answer === 0) return null;
        const wrong = near(answer, [answer + 1, answer - 1, next - 1, answer + 2]).filter((w) => Number(w) > 0);
        if (wrong.length < 3) return null;
        return {
          ...number(`In this order: ${steps.join("; ")}. How many records are in force now?`, answer, {
            check: `(lambda ev: len({n for k, n, s in ev if k == "accept"} - {s for k, n, s in ev if k == "accept"} - {n for k, n, s in ev if k == "deprecate"}))([${events.join(", ")}])`,
            explanation: `${answer === 1 ? `Only record ${live[0]} is` : `Records ${live.slice(0, -1).join(", ")} and ${live.at(-1)} are`} in force: ${answer}. A record superseded or deprecated is no longer in force, and one only proposed is not in force yet.`,
            hints: [
              "Keep a list of the records in force as you read.",
              "A proposal changes nothing until it is accepted.",
            ],
          }),
          wrong: wrong.slice(0, 3),
        };
      });
    },
  }),
  short({
    id: "design.decision-records.chain",
    concept: "design.decision-records",
    slot: "dr-records",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const [topic, other] = rng.shuffle(TOPICS);
        const length = rng.int(2, 3);
        const nums = numbers(rng, length + 2);
        const chain: Decision[] = nums
          .slice(0, length)
          .map((n) => ({ number: n, topic, status: "accepted", supersedes: null }));
        chain.forEach((r, i) => {
          if (i > 0) r.supersedes = chain[i - 1].number;
          if (i > 0 && i < length - 1) r.status = `superseded by ${chain[i + 1].number}`;
        });
        // The status of the oldest was never updated, and the last word on the topic is only a proposal.
        const answer = chain.at(-1)!.number;
        const proposal: Decision = {
          number: nums[length],
          topic,
          status: "proposed",
          supersedes: answer,
          proposed: true,
        };
        const aside: Decision = { number: nums[length + 1], topic: other, status: "accepted", supersedes: null };
        const records = [...chain, proposal, aside];
        const said = (r: Decision) =>
          `Record ${r.number}, on ${r.topic}: ${r.status}${r.supersedes === null ? "" : `, superseding record ${r.supersedes}`}.`;
        return number(
          `A repository's decision records read, statuses as they stand: ${records.map(said).join(" ")} Which record holds the decision now in force on ${topic}?`,
          answer,
          {
            check: inForceCheck(records, topic),
            explanation: `Record ${answer} is accepted, and only a proposal, record ${proposal.number}, would supersede it, and a proposal is not in force yet. Record ${chain[0].number} still reads accepted, but record ${chain[1].number} superseded it: its status was simply never updated.`,
            hints: [
              "A record superseded by an accepted one is not in force, whatever its status says.",
              "Is a proposal in force?",
            ],
          },
        );
      });
    },
  }),
];

export const generators = generated(templates);
