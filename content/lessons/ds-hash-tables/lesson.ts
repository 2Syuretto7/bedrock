import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ds-hash-tables",
  title: "Hash tables",
  dek: "Python's sets and dictionaries find a key in about one step however many they hold. See how: a hash function picks a bucket, collisions share it, and the table doubles before the buckets fill. Then the patterns that make hash tables the most used structure in programming: remembering what has been seen, counting, grouping, and finding pairs that sum to a target in one pass.",
  minutes: 50,
  teaches: [
    {
      id: "ds.hash-tables",
      title:
        "Hash tables: a hash function choosing one of m buckets, collisions handled by chaining or by probing, the load factor, doubling and rehashing, and O(1) look-ups on average",
    },
    {
      id: "ds.hashing-patterns",
      title:
        "Patterns with a hash table: a set of things seen, counting with a dictionary, grouping by a key, pairs that sum to a target in one pass, and running sums seen before",
    },
  ],
  requires: ["py.dicts", "py.sets", "py.hashing", "ds.big-o", "ds.amortised", "ds.linked-lists"],
  revisits: [
    "num.modular",
    "py.special-methods",
    "py.dict-loops",
    "ds.quadratic-sorts",
    "prob.equally-likely",
    "count.product-rule",
    "py.invariants",
  ],
  links: [
    {
      type: "formalises",
      from: "py.hashing",
      to: "ds.hash-tables",
      note: "Hashing explained why only values that cannot change make keys; a hash table shows where the speed comes from: the hash picks the one bucket a key can be in.",
    },
    {
      type: "applies",
      from: "ds.amortised",
      to: "ds.hash-tables",
      note: "A hash table that doubles when full puts every key in again, an expensive step that, spread over the insertions before it, costs O(1) each, as appending to a list that doubles does.",
    },
    {
      type: "applies",
      from: "num.modular",
      to: "ds.hash-tables",
      note: "The bucket for a key is its hash modulo the number of buckets, so keys that agree modulo m collide.",
    },
  ],
  tries: [
    {
      id: "ht-try-birthday",
      fileName: "collide.py",
      code: 'import random\n\n\ndef first_collision(buckets):\n    used = set()\n    while True:\n        b = random.randrange(buckets)\n        if b in used:\n            return len(used) + 1\n        used.add(b)\n\n\nfor buckets in [365, 10_000, 1_000_000]:\n    runs = [first_collision(buckets) for _ in range(2000)]\n    print(buckets, "buckets: first collision after", sum(runs) / len(runs), "keys on average")\n',
    },
  ],
});
