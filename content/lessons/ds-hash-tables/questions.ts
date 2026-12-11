import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const PAIR_SUM = `def pair_sum(xs, target):
    seen = set()
    for x in xs:
        if target - x in seen:
            return (target - x, x)
        seen.add(x)
    return None
`;

/** The questions written for Hash tables, each served as written. */
export const questions = [
  // Hash tables.
  written({
    id: "ht-bucket",
    concept: "ds.hash-tables",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "ht-buckets",
    prompt:
      "A hash table of 8 buckets puts the key `k` in bucket `hash(k) % 8`, and `hash(k)` is `k` for whole numbers like these. Which bucket does the key 53 go in?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["6", "53", "3"],
    explanation: "53 = 6 × 8 + 5, so 53 % 8 is 5: bucket 5. The quotient, 6, plays no part.",
    hints: ["The bucket is the remainder on dividing by 8.", "What is 6 × 8?"],
    check: "53 % 8",
  }),
  written({
    id: "ht-chain-out",
    concept: "ds.hash-tables",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "ht-buckets",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `buckets = [[] for _ in range(5)]
for key in [12, 7, 22, 3, 17, 8]:
    buckets[hash(key) % 5].append(key)
print(buckets[2], len(buckets[0]))
`,
    },
    key: { kind: "output", expected: "[12, 7, 22, 17] 0" },
    wrong: ["[12, 22, 7, 17] 0", "[12, 7, 22, 17] 1", "[7, 12, 17, 22] 0"],
    explanation:
      "12, 7, 22 and 17 all leave remainder 2 on division by 5, so they join bucket 2's chain in the order they arrive. 3 and 8 go to bucket 3, and nothing goes to bucket 0.",
    hints: ["Work out each key % 5.", "A chain keeps its keys in the order they were added."],
  }),
  written({
    id: "ht-lookup-cost",
    concept: "ds.hash-tables",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ht-load",
    prompt:
      "A hash table with chaining holds 3,000 keys spread evenly over 1,000 buckets. About how many keys does looking up a key that is not there compare with?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["3000", "1", "1000"],
    explanation:
      "The load factor is 3,000 / 1,000 = 3, so each chain holds about 3 keys, and a key that is not there is compared with every key in its bucket's chain: about 3.",
    hints: ["How long is the average chain?", "A missing key is compared with its whole chain."],
    check: "3000 // 1000",
  }),
  written({
    id: "ht-doubled-size",
    concept: "ds.hash-tables",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "ht-load",
    prompt:
      "A hash table starts with 8 buckets and doubles them whenever the keys come to outnumber the buckets. How many buckets does it have after 1,000 keys have been put in?",
    question: { kind: "number" },
    key: { kind: "number", value: 1024 },
    wrong: ["1000", "512", "2048"],
    explanation:
      "The buckets go 8, 16, 32, …, doubling when the keys pass them: at 513 keys the 512 buckets become 1,024, and 1,000 keys never pass 1,024. The number of buckets is always a power of two times 8.",
    hints: [
      "The number of buckets is always 8 times a power of two.",
      "Which is the first such number of buckets that 1,000 keys do not outnumber?",
    ],
    check: "next(8 * 2 ** j for j in range(20) if 8 * 2 ** j >= 1000)",
  }),
  written({
    id: "ht-multiples",
    concept: "ds.hash-tables",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ht-load",
    prompt:
      "The 100 keys 0, 8, 16, …, 792 go into a table of 8 buckets by `k % 8`, with chaining, and the table never grows. How many keys are in the longest chain?",
    question: { kind: "number" },
    key: { kind: "number", value: 100 },
    wrong: ["13", "8", "12"],
    explanation:
      "Every multiple of 8 leaves remainder 0, so all 100 keys share bucket 0, and a look-up checks the whole chain: as slow as a list. Spread evenly, the chains would hold 12 or 13.",
    hints: ["What is each key % 8?", "Do the keys spread out at all?"],
    check: "max([k % 8 for k in range(0, 800, 8)].count(b) for b in range(8))",
  }),
  written({
    id: "ht-rehashed",
    concept: "ds.hash-tables",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "ht-load",
    prompt:
      "A hash table starts with 8 buckets. Whenever putting a key in makes the keys outnumber the buckets, it doubles the buckets and puts every key it holds in again. Over the first 1,000 keys, how many times is a key put in again, in all?",
    question: { kind: "number" },
    key: { kind: "number", value: 1023 },
    explanation:
      "The table doubles when the 9th, 17th, 33rd, 65th, 129th, 257th and 513th keys arrive, putting in again the 9, 17, 33, 65, 129, 257 and 513 keys it then holds: 1,023 in all. That is about one extra step for each key, which is why insertion is O(1) amortised.",
    hints: [
      "List the numbers of keys at which the table doubles.",
      "At each doubling, every key held is put in again.",
    ],
    check: "sum(8 * 2 ** j + 1 for j in range(7))",
  }),
  written({
    id: "ht-birthday",
    concept: "ds.hash-tables",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "ht-load",
    prompt:
      "Keys land in 100 buckets at random, each bucket equally likely and each key independently. What is the smallest number of keys for which the chance that some two share a bucket is more than a half?",
    question: { kind: "number" },
    key: { kind: "number", value: 13 },
    explanation:
      "The chance that k keys all land apart is 1 × 99/100 × 98/100 × ⋯ × (101 − k)/100. It is about 0.56 for 12 keys and about 0.47 for 13, so 13 keys make a shared bucket more likely than not: about 1.18 times the square root of 100.",
    hints: [
      "Work out the chance that every key lands in a bucket of its own.",
      "Multiply 99/100, 98/100 and so on until the product falls below a half.",
    ],
    check: "next(k for k in range(2, 100) if __import__('math').prod((100 - i) / 100 for i in range(k)) < 0.5)",
  }),
  written({
    id: "ht-probe",
    concept: "ds.hash-tables",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ht-buckets",
    prompt:
      "A table of 7 slots uses open addressing: key `k` tries slot `k % 7`, and if that is taken, the next slot, and so on, going round from the last slot to slot 0. The keys 10, 3, 17 and 24 are put in, in that order. How many slots does putting in 24 try, counting the free one it lands in?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "10 takes slot 3. 3 wants slot 3, finds it taken, and takes 4. 17 wants 3, then tries 4, and takes 5. 24 wants 3 and tries 3, 4 and 5 before landing in 6: four slots. Keys that collide crowd together, which slows later keys down.",
    hints: ["Each of these keys leaves remainder 3 on division by 7.", "Fill the slots in order and count 24's tries."],
    check: "next(i + 1 for i in range(7) if (24 + i) % 7 not in {10 % 7, 3 % 7 + 1, 17 % 7 + 2})",
  }),
  written({
    id: "ht-write-set",
    concept: "ds.hash-tables",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "ht-load",
    prompt:
      "Finish the class `HashSet`, a hash table with chaining that starts with 8 buckets, without using Python's own `set` or `dict`. `add(key)` puts a key in if it is not there already, and doubles the buckets, putting every key in again, whenever the keys come to outnumber the buckets. `key in s` and `len(s)` must work. Then add the keys 0 to 99 and the key 5 again, and print `len(s)`, the number of buckets, and whether 42 and 100 are in it, on one line.",
    question: {
      kind: "code",
      fileName: "hashset.py",
      starterCode: `class HashSet:
    def __init__(self):
        self.buckets = [[] for _ in range(8)]
        self.count = 0

    def add(self, key):
        pass

    def __contains__(self, key):
        return False

    def __len__(self):
        return self.count
`,
      tests: `import builtins


def test_adds_and_finds():
    s = HashSet()
    for k in [3, 11, 19, 3]:
        s.add(k)
    expect_equal(len(s), 3)
    expect_equal(3 in s and 11 in s and 19 in s, True)
    expect_equal(4 in s, False)


def test_strings_and_tuples():
    s = HashSet()
    for k in ["a", "b", ("x", 1), "a"]:
        s.add(k)
    expect_equal(len(s), 3)
    expect_equal(("x", 1) in s, True)


def test_doubles():
    s = HashSet()
    for k in range(8):
        s.add(k)
    expect_equal(len(s.buckets), 8)
    s.add(8)
    expect_equal(len(s.buckets), 16)
    for k in range(9, 1000):
        s.add(k)
    expect_equal(len(s.buckets), 1024)
    expect_equal(all(k in s for k in range(1000)), True)
    expect_equal(max(len(chain) for chain in s.buckets) <= 2, True, "chains stay short")


def test_no_builtin_sets():
    real_set, real_dict = builtins.set, builtins.dict

    def refuse(*args, **kwargs):
        raise AssertionError("used set or dict")

    builtins.set, builtins.dict = refuse, refuse
    try:
        s = HashSet()
        for k in range(50):
            s.add(k)
        found = 25 in s
    finally:
        builtins.set, builtins.dict = real_set, real_dict
    expect_equal(found, True)


def test_program():
    expect_equal(output(), "100 128 True False\\n")
`,
    },
    solution: `class HashSet:
    def __init__(self):
        self.buckets = [[] for _ in range(8)]
        self.count = 0

    def _chain(self, key):
        return self.buckets[hash(key) % len(self.buckets)]

    def add(self, key):
        bucket = self._chain(key)
        if key in bucket:
            return
        bucket.append(key)
        self.count += 1
        if self.count > len(self.buckets):
            every = [k for chain in self.buckets for k in chain]
            self.buckets = [[] for _ in range(2 * len(self.buckets))]
            for k in every:
                self._chain(k).append(k)

    def __contains__(self, key):
        return key in self._chain(key)

    def __len__(self):
        return self.count


s = HashSet()
for k in range(100):
    s.add(k)
s.add(5)
print(len(s), len(s.buckets), 42 in s, 100 in s)
`,
    hints: [
      "Write a helper that returns the chain a key belongs in.",
      "Only a key that is not already in its chain is added and counted.",
      "After doubling, every key's bucket may change, so put each one in again.",
    ],
  }),

  // Hashing patterns.
  written({
    id: "hpat-first-repeat",
    concept: "ds.hashing-patterns",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "hpat-count",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `seen = set()
for x in [4, 7, 1, 7, 4, 9]:
    if x in seen:
        print(x)
        break
    seen.add(x)
`,
    },
    key: { kind: "output", expected: "7" },
    wrong: ["4", "1", "9"],
    explanation:
      "The loop stops at the first value already seen. 4, 7 and 1 are new; the second 7 is the first repeat, met before the second 4.",
    hints: ["Which value is the first to appear a second time?", "The loop stops at the first repeat."],
  }),
  written({
    id: "hpat-counter",
    concept: "ds.hashing-patterns",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "hpat-count",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from collections import Counter

print(Counter("mississippi").most_common(2))
`,
    },
    key: { kind: "output", expected: "[('i', 4), ('s', 4)]" },
    wrong: ["[('s', 4), ('i', 4)]", "[('i', 4), ('p', 2)]", "[('i', 4), ('s', 3)]"],
    explanation:
      "mississippi has four i's, four s's, two p's and one m. The two most common are i and s, tied on 4, and a tie keeps the order the letters were first met in: i before s.",
    hints: ["Count each letter.", "When counts tie, the letter met first comes first."],
  }),
  written({
    id: "hpat-groups",
    concept: "ds.hashing-patterns",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "hpat-count",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `groups = {}
for w in ["stop", "pots", "tops", "cat", "act", "dog"]:
    groups.setdefault("".join(sorted(w)), []).append(w)
print(len(groups), groups["act"])
`,
    },
    key: { kind: "output", expected: "3 ['cat', 'act']" },
    wrong: ["6 ['cat', 'act']", "3 ['act', 'cat']", "3 ['cat']"],
    explanation:
      "Words with the same letters share a key: stop, pots and tops all give opst; cat and act give act; dog gives dgo. Three keys, and the act group holds cat then act, in the order they came.",
    hints: ["Sort the letters of each word.", "How many different sorted forms are there?"],
  }),
  written({
    id: "hpat-pair-out",
    concept: "ds.hashing-patterns",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "hpat-pairs",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `${PAIR_SUM}

print(pair_sum([3, 8, 5, 2, 7], 10))
`,
    },
    key: { kind: "output", expected: "(8, 2)" },
    wrong: ["(3, 7)", "(2, 8)", "(5, 5)"],
    explanation:
      "3, 8 and 5 find no partner among the values before them (5 is not paired with itself, since it is checked before it is added). At 2, the partner 8 has been seen, so it returns (8, 2), before 7 is ever reached.",
    hints: ["Each value looks only at the values before it.", "Which pair is completed first?"],
  }),
  written({
    id: "hpat-all-pairs",
    concept: "ds.hashing-patterns",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "hpat-pairs",
    prompt:
      "Checking every pair of 10,000 numbers to find two that sum to a target adds up how many pairs in the worst case?",
    question: { kind: "number" },
    key: { kind: "number", value: 49995000 },
    wrong: ["10000", "100000000", "50000000"],
    explanation:
      "Each of the 10,000 numbers pairs with each of the others once: 10,000 × 9,999 / 2 = 49,995,000. The one-pass version with a set does 10,000 look-ups.",
    hints: ["How many pairs can be made from n items?", "n(n − 1)/2."],
    check: "10000 * 9999 // 2",
  }),
  written({
    id: "hpat-count-pairs",
    concept: "ds.hashing-patterns",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "hpat-pairs",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `count = 0
seen = {}
for x in [1, 5, 3, 3, 7, 5, 1]:
    count += seen.get(6 - x, 0)
    seen[x] = seen.get(x, 0) + 1
print(count)
`,
    },
    key: { kind: "output", expected: "5" },
    explanation:
      "Each value adds how many earlier values it pairs with to make 6. The first 5 pairs with the first 1; the second 3 with the first 3; the second 5 with the first 1; the last 1 with both 5s. That is 1 + 1 + 1 + 2 = 5 pairs.",
    hints: [
      "seen counts how many times each value has come before.",
      "Which earlier values does each value pair with?",
    ],
  }),
  written({
    id: "hpat-running-sums",
    concept: "ds.hashing-patterns",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "hpat-count",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `count, running = 0, 0
met = {0: 1}
for x in [3, 4, -7, 3, 1, 3, 1, -4]:
    running += x
    count += met.get(running - 7, 0)
    met[running] = met.get(running, 0) + 1
print(count)
`,
    },
    key: { kind: "output", expected: "3" },
    explanation:
      "The running sums are 3, 7, 0, 3, 4, 7, 8, 4. A slice sums to 7 when the running sum at its end is 7 more than one met before it, counting the 0 at the start. The first 7 finds that starting 0 once, and the second 7 finds two 0s, the start and the 0 after −7: 1 + 2 = 3. The slices are [3, 4], [3, 4, −7, 3, 1, 3] and [3, 1, 3].",
    hints: [
      "Write the running sum after each value.",
      "Count, at each running sum, how many earlier running sums are 7 less.",
    ],
  }),
  written({
    id: "hpat-write-unique",
    concept: "ds.hashing-patterns",
    mode: "reasoning",
    difficulty: 1,
    slot: "hpat-count",
    prompt:
      'Define `first_unique(text)` that returns the first character of `text` that occurs in it exactly once, or `None` if there is none, in two passes over the text whatever its length. Then print `first_unique("swiss")` and `first_unique("aabb")` on one line.',
    question: {
      kind: "code",
      fileName: "unique.py",
      starterCode: `def first_unique(text):
    for c in text:
        if text.count(c) == 1:
            return c
    return None
`,
      tests: `import time


def test_examples():
    expect_equal(first_unique("swiss"), "w")
    expect_equal(first_unique("level"), "v")
    expect_equal(first_unique("aabbcd"), "c")
    expect_equal(first_unique(""), None)
    expect_equal(first_unique("aa"), None)


def test_long_text_is_quick():
    text = "ab" * 100_000 + "z"
    start = time.perf_counter()
    expect_equal(first_unique(text), "z")
    expect_equal(time.perf_counter() - start < 1.0, True, "took too long: count every character once")


def test_program():
    expect_equal(output(), "w None\\n")
`,
    },
    solution: `from collections import Counter


def first_unique(text):
    times = Counter(text)
    for ch in text:
        if times[ch] == 1:
            return ch
    return None


print(first_unique("swiss"), first_unique("aabb"))
`,
    hints: [
      "Count every character in one pass first.",
      "Then walk the text again and return the first character counted once.",
    ],
  }),
  written({
    id: "ht-prove",
    concept: "ds.hashing-patterns",
    mode: "reasoning",
    difficulty: 1,
    slot: "ht-prove",
    ...proof(
      "The lesson's `pair_sum(xs, target)` loops over `xs`, returning `(target - x, x)` if `target - x` is in `seen` and otherwise adding `x` to `seen`, and returns `None` after the loop. Prove that it returns `None` only if no two items at different positions of `xs` sum to `target`, and that any pair it returns is two such items.",
      {
        rubric: [
          {
            criterion: "claim",
            guide:
              "States the loop invariant precisely: before the pass for position j, seen holds exactly the items at positions 0 to j − 1.",
            concepts: ["py.invariants"],
          },
          {
            criterion: "justified",
            guide:
              "Shows that a returned pair is valid: at position j, target − x is in seen, so it is an item at an earlier position i < j, and the two sum to target.",
            concepts: ["ds.hashing-patterns"],
          },
          {
            criterion: "cases",
            guide:
              "Shows that a pair is never missed: if positions i < j hold items summing to target, then at the pass for the first such j (if nothing returned earlier), xs[i] is in seen and equals target − xs[j], so the function returns; hence None means no such pair.",
            concepts: ["ds.hashing-patterns"],
          },
        ],
        solution: [
          "Invariant: before the pass for position $j$, `seen` holds exactly the items at positions $0$ to $j - 1$. It holds at $j = 0$, when `seen` is empty, and each pass that does not return adds `xs[j]`, so it holds at $j + 1$.",
          "If the pass for position $j$ returns, `target - xs[j]` is in `seen`, so it is the item at some position $i < j$, and the two items returned sum to `target`.",
          "Suppose positions $i < j$ hold items summing to `target`, and the function has not returned before the pass for position $j$. By the invariant `xs[i]` is in `seen`, and `xs[i] = target - xs[j]`, so the pass returns.",
          "So if any such pair exists, the function returns a pair at or before the pass for its later position, and it returns `None` only when there is none. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Invariant: when the loop reaches position j, seen is exactly the set of xs[0..j−1]. True at the start, and each pass that does not return adds xs[j].",
              "If it returns at j, target − xs[j] is in seen, so it is xs[i] for some i < j, and xs[i] + xs[j] = target: a real pair.",
              "If some i < j have xs[i] + xs[j] = target and nothing returned before j, then at j, xs[i] is in seen and equals target − xs[j], so it returns there.",
              "So it returns None only if there is no such pair.",
            ].join("\n"),
            scores: { claim: 2, justified: 2, cases: 2 },
            failsAt: null,
          },
          {
            label: "right, with the invariant left loose",
            answer: [
              "seen holds the items already passed.",
              "If it returns, target − x was an earlier item, so the pair sums to target.",
              "If a pair xs[i] + xs[j] = target exists with i < j, then when x = xs[j], xs[i] was already added, so it returns then or earlier.",
            ].join("\n"),
            scores: { claim: 1, justified: 2, cases: 2 },
            failsAt: null,
          },
          {
            label: "the pair it returns, but not the pairs it might miss",
            answer: [
              "When it returns, target − x is in seen, which holds earlier items, so the pair sums to target.",
              "So the function is correct.",
            ].join("\n"),
            scores: { claim: 1, justified: 2, cases: 0 },
            failsAt: 2,
            failure: "missing-case",
          },
          {
            label: "argues from an example",
            answer: [
              "Take xs = [3, 8, 5, 2] and target 10. It returns (8, 2), which sums to 10.",
              "It works on this example, so it returns a pair whenever there is one.",
            ].join("\n"),
            scores: { claim: 0, justified: 0, cases: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "What does seen hold at the start of each pass of the loop?",
          "Take a pair at positions i < j: what is in seen when the loop reaches j?",
        ],
      },
    ),
  }),
];
