/**
 * Python in depth, worked out for the visuals of Python in depth: a set's slots,
 * sorting by a key, a decorated function's calls, a class's special methods,
 * and a lazy pipeline of generators. tests/unit/viz-depth.test.ts runs each
 * one in real Python and checks it. Pure, and safe to send to the browser.
 */

// ---------------------------------------------------------------------------
// A set's slots

/** A new set's table in Python has 8 slots. */
export const FIRST_SLOTS = 8;

/** How many slots after the first Python tries in a row, when the table has room (setobject.c). */
const LINEAR_PROBES = 9;

/** A value the learner can add or look for, as code, with its hash and the number it equals. */
export type SetValue = {
  code: string;
  /** hash(value), or null for a value Python cannot hash. */
  hash: number | null;
  /** The number the value equals, so that 1, 1.0 and True are one member. */
  equals: number | null;
};

const int = (n: number): SetValue => ({ code: String(n), hash: n === -1 ? -2 : n, equals: n });

/** The values on the buttons: small whole numbers, two equal to 1, and a list. */
export const SET_VALUES: readonly SetValue[] = [
  int(3),
  int(11),
  int(19),
  int(6),
  int(14),
  int(42),
  int(1),
  { code: "1.0", hash: 1, equals: 1 },
  { code: "True", hash: 1, equals: 1 },
  int(-1),
  int(-9),
  { code: "[1, 2]", hash: null, equals: null },
];

/** The set the visual starts from, in the order its values were added. */
export const SET_START = ["3", "6", "42"] as const;

export const setValue = (code: string): SetValue => {
  const value = SET_VALUES.find((v) => v.code === code);
  if (!value) throw new Error(`No value ${code}`);
  return value;
};

/** The slot a hash starts from in a table of `size` slots: hash % size, which Python keeps from 0 up even for a negative hash. */
export const slotOf = (hash: number, size: number) => ((hash % size) + size) % size;

/** What Python 3.14 says when a list is added to a set or looked for in one. */
export const UNHASHABLE = "TypeError: cannot use 'list' as a set element (unhashable type: 'list')";

/** A set's table: each slot holds a member, as code, or nothing. */
export type SetTable = { size: number; slots: (string | null)[] };

/**
 * The slots Python looks at for a hash, in order, as setobject.c does: the
 * slot hash % size, then, when the table has room after it, the next nine,
 * and then a slot worked out from the one before and more of the hash.
 */
function* probes(hash: number, size: number): Generator<number> {
  const mask = size - 1;
  let perturb = BigInt.asUintN(64, BigInt(hash));
  let i = slotOf(hash, size);
  for (;;) {
    const linear = i + LINEAR_PROBES <= mask ? LINEAR_PROBES : 0;
    for (let j = 0; j <= linear; j++) yield i + j;
    perturb >>= BigInt(5);
    i = Number((BigInt(i * 5 + 1) + perturb) & BigInt(mask));
  }
}

/** The slots a value's search looks at, ending at an empty slot or at a member equal to it. */
function search(table: SetTable, code: string): { path: number[]; found: boolean } {
  const value = setValue(code);
  const path: number[] = [];
  for (const i of probes(value.hash as number, table.size)) {
    path.push(i);
    const there = table.slots[i];
    if (there === null) return { path, found: false };
    if (setValue(there).equals === value.equals) return { path, found: true };
  }
  throw new Error("A search always ends.");
}

const emptyTable = (size: number): SetTable => ({ size, slots: Array.from({ length: size }, () => null) });

/**
 * Puts a new member in the first empty slot of its search. Once the table is
 * three fifths full, Python builds a bigger one, the smallest power of 2 above
 * four times the members, and puts every member in again, slot by slot.
 */
function insert(table: SetTable, code: string): { table: SetTable; landed: number; grew: boolean } {
  const { path } = search(table, code);
  const landed = path[path.length - 1];
  const slots = [...table.slots];
  slots[landed] = code;
  const used = slots.filter((s) => s !== null).length;
  if (used * 5 < (table.size - 1) * 3) return { table: { size: table.size, slots }, landed, grew: false };
  let size = FIRST_SLOTS;
  while (size <= used * 4) size *= 2;
  let grown = emptyTable(size);
  for (const member of slots) if (member !== null) grown = place(grown, member);
  return { table: grown, landed, grew: true };
}

function place(table: SetTable, code: string): SetTable {
  const { path } = search(table, code);
  const slots = [...table.slots];
  slots[path[path.length - 1]] = code;
  return { size: table.size, slots };
}

/** The table of a set whose members were added in the given order. */
export function setTable(members: readonly string[]): SetTable {
  let table = emptyTable(FIRST_SLOTS);
  for (const m of members) table = insert(table, m).table;
  return table;
}

export type SetAdd = {
  members: string[];
  added: boolean;
  error: string | null;
  /** The slots the value's search looked at in the table as it was, the last the one it went in or its equal's. */
  path: number[];
  /** The table's size before, when adding the value made Python build a bigger one. */
  grewFrom: number | null;
  /** The table afterwards. */
  table: SetTable;
};

/**
 * s.add(value) on a set whose members are given in the order they were
 * added: a value equal to a member changes nothing, and a list cannot be
 * hashed at all.
 */
export function setAdd(members: readonly string[], code: string): SetAdd {
  const value = setValue(code);
  const before = setTable(members);
  if (value.hash === null)
    return { members: [...members], added: false, error: UNHASHABLE, path: [], grewFrom: null, table: before };
  const { path, found } = search(before, code);
  if (found) return { members: [...members], added: false, error: null, path, grewFrom: null, table: before };
  const { table, grew } = insert(before, code);
  return { members: [...members, code], added: true, error: null, path, grewFrom: grew ? before.size : null, table };
}

export type SetLookUp = {
  /** The slots the search looked at, in order. */
  path: number[];
  found: boolean;
  /** How many items `value in xs` compares with ==, for a list of the same members in the same order. */
  listComparisons: number;
  error: string | null;
};

/** value in s, and value in a list of the same members, side by side. */
export function setLookUp(members: readonly string[], code: string): SetLookUp {
  const value = setValue(code);
  const at = members.findIndex((m) => setValue(m).equals === value.equals);
  const listComparisons = at === -1 ? members.length : at + 1;
  if (value.hash === null) return { path: [], found: false, listComparisons, error: UNHASHABLE };
  const { path, found } = search(setTable(members), code);
  return { path, found, listComparisons, error: null };
}

/** The members in the order Python's loop over the set gives them: slot by slot. */
export const setOrder = (members: readonly string[]): string[] =>
  setTable(members).slots.filter((s): s is string => s !== null);

// ---------------------------------------------------------------------------
// Sorting by a key

export const SORT_WORDS = ["pear", "Fig", "apple", "kiwi", "Date", "banana", "plum"] as const;

type KeyValue = number | string | (number | string)[];

/** The keys the visual offers, as written in the call, with what each gives for a word. */
export const SORT_KEYS = {
  none: { code: null, of: (w: string): KeyValue => w },
  len: { code: "len", of: (w: string): KeyValue => w.length },
  "str.lower": { code: "str.lower", of: (w: string): KeyValue => w.toLowerCase() },
  "last letter": { code: "lambda w: w[-1]", of: (w: string): KeyValue => w[w.length - 1] },
  "length, then letters": {
    code: "lambda w: (len(w), w.lower())",
    of: (w: string): KeyValue => [w.length, w.toLowerCase()],
  },
} as const;

export type SortKeyName = keyof typeof SORT_KEYS;

/** Python's order on numbers, strings (by code point) and tuples of them. */
function compareKeys(a: KeyValue, b: KeyValue): number {
  if (Array.isArray(a) && Array.isArray(b)) {
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      const c = compareKeys(a[i], b[i]);
      if (c !== 0) return c;
    }
    return a.length - b.length;
  }
  if (typeof a === "number" && typeof b === "number") return a - b;
  const [x, y] = [String(a), String(b)];
  return x < y ? -1 : x > y ? 1 : 0;
}

/** A key as Python prints it. */
export function keyRepr(k: KeyValue): string {
  if (Array.isArray(k)) return `(${k.map(keyRepr).join(", ")})`;
  return typeof k === "number" ? String(k) : `'${k}'`;
}

/** The call as written: sorted(words, key=len, reverse=True). */
export function sortCall(key: SortKeyName, reverse: boolean): string {
  const code = SORT_KEYS[key].code;
  return `sorted(words${code ? `, key=${code}` : ""}${reverse ? ", reverse=True" : ""})`;
}

/**
 * sorted(words, key=..., reverse=...): stable, as Python's sort is, so
 * words with equal keys keep the order they had, even when reversed.
 */
export function sortByKey(words: readonly string[], key: SortKeyName, reverse: boolean) {
  const of = SORT_KEYS[key].of;
  const rows = words.map((word, at) => ({ word, at, key: of(word) }));
  const sorted = [...rows].sort((p, q) => (reverse ? compareKeys(q.key, p.key) : compareKeys(p.key, q.key)));
  return sorted;
}

// ---------------------------------------------------------------------------
// A decorated function's calls

/** How fib is decorated: traced alone, traced over a cache, or a cache over traced. */
export const DECORATIONS = ["@traced", "@traced over @cache", "@cache over @traced"] as const;
export type Decoration = (typeof DECORATIONS)[number];

const TRACED = [
  "from functools import cache",
  "",
  "def traced(f):",
  "    depth = 0",
  "    def wrapper(n):",
  "        nonlocal depth",
  '        print("  " * depth + f"fib({n})")',
  "        depth += 1",
  "        result = f(n)",
  "        depth -= 1",
  "        return result",
  "    return wrapper",
  "",
];

/** The program the visual runs, decorated as chosen, for fib(n). */
export function decoratedProgram(decoration: Decoration, n: number): string[] {
  const above =
    decoration === "@traced"
      ? ["@traced"]
      : decoration === "@traced over @cache"
        ? ["@traced", "@cache"]
        : ["@cache", "@traced"];
  return [
    ...TRACED,
    ...above,
    "def fib(n):",
    "    return n if n < 2 else fib(n - 1) + fib(n - 2)",
    "",
    `print(fib(${n}))`,
  ];
}

/**
 * What the program prints: a line for each call that reaches traced's
 * wrapper, indented by how deep it is, then the answer. A cache under
 * traced still lets every call print, but answers a repeated one without
 * calling further; a cache over traced answers a repeated call before
 * traced sees it at all.
 */
export function decoratedRun(decoration: Decoration, n: number): { printed: string[]; value: number; calls: number } {
  const printed: string[] = [];
  const memo = new Map<number, number>();
  let depth = 0;
  const raw = (k: number): number => (k < 2 ? k : fib(k - 1) + fib(k - 2));
  const cached = (inner: (k: number) => number) => (k: number) => {
    if (!memo.has(k)) memo.set(k, inner(k));
    return memo.get(k) as number;
  };
  const traced = (inner: (k: number) => number) => (k: number) => {
    printed.push(`${"  ".repeat(depth)}fib(${k})`);
    depth += 1;
    const result = inner(k);
    depth -= 1;
    return result;
  };
  const fib: (k: number) => number =
    decoration === "@traced"
      ? traced(raw)
      : decoration === "@traced over @cache"
        ? traced(cached(raw))
        : cached(traced(raw));
  const value = fib(n);
  return { printed: [...printed, String(value)], value, calls: printed.length };
}

// ---------------------------------------------------------------------------
// A class's special methods

/** The special methods the learner can give Version, in the order the class lists them. */
export const SPECIAL_METHODS = ["__repr__", "__eq__", "__hash__", "__lt__"] as const;
export type SpecialMethod = (typeof SPECIAL_METHODS)[number];

const METHOD_LINES: Record<SpecialMethod, string[]> = {
  __repr__: ["    def __repr__(self):", '        return f"Version({self.major}, {self.minor})"'],
  __eq__: ["    def __eq__(self, other):", "        return (self.major, self.minor) == (other.major, other.minor)"],
  __hash__: ["    def __hash__(self):", "        return hash((self.major, self.minor))"],
  __lt__: ["    def __lt__(self, other):", "        return (self.major, self.minor) < (other.major, other.minor)"],
};

/** The class as written with the chosen methods, then the two names the expressions use. */
export function versionClass(methods: readonly SpecialMethod[]): string[] {
  const lines = [
    "class Version:",
    "    def __init__(self, major, minor):",
    "        self.major = major",
    "        self.minor = minor",
  ];
  for (const m of SPECIAL_METHODS) if (methods.includes(m)) lines.push("", ...METHOD_LINES[m]);
  return [...lines, "", "a = Version(1, 10)", "b = Version(1, 2)"];
}

/** The expressions the visual prints, each run on its own. */
export const VERSION_EXPRESSIONS = [
  "a",
  "a == Version(1, 10)",
  "len({a, b, Version(1, 10)})",
  "sorted([a, b, Version(0, 9)])",
] as const;

/** Python's own repr of an object, with its address left out, as it changes from run to run. */
export const DEFAULT_REPR = "<__main__.Version object at 0x…>";

/** What print shows for each expression, or the error it stops with. */
export function versionResults(
  methods: readonly SpecialMethod[],
): { expression: string; shown: string; error: boolean }[] {
  const has = (m: SpecialMethod) => methods.includes(m);
  const repr = (major: number, minor: number) => (has("__repr__") ? `Version(${major}, ${minor})` : DEFAULT_REPR);
  // Defining __eq__ without __hash__ sets __hash__ to None, so the objects cannot be hashed.
  const hashable = !has("__eq__") || has("__hash__");
  const results: [string, boolean][] = [
    [repr(1, 10), false],
    [has("__eq__") ? "True" : "False", false],
    hashable
      ? [has("__eq__") ? "2" : "3", false]
      : ["TypeError: cannot use 'Version' as a set element (unhashable type: 'Version')", true],
    has("__lt__")
      ? [`[${repr(0, 9)}, ${repr(1, 2)}, ${repr(1, 10)}]`, false]
      : ["TypeError: '<' not supported between instances of 'Version' and 'Version'", true],
  ];
  return VERSION_EXPRESSIONS.map((expression, i) => ({ expression, shown: results[i][0], error: results[i][1] }));
}

// ---------------------------------------------------------------------------
// A lazy pipeline of generators

/** What the pipeline's last stage keeps: everything, or the squares that pass a test. */
export const PIPE_FILTERS = ["keep all", "x % 2 == 0", "x % 3 == 0"] as const;
export type PipeFilter = (typeof PIPE_FILTERS)[number];

/** The most times the visual asks the pipeline for a value. */
export const PIPE_PULLS = 6;

const keeps = (filter: PipeFilter, x: number) =>
  filter === "keep all" ? true : filter === "x % 2 == 0" ? x % 2 === 0 : x % 3 === 0;

/** The program the visual runs: three generators, each printing what it does, and `pulls` calls of next. */
export function pipelineProgram(filter: PipeFilter, pulls: number): string[] {
  return [
    "def numbers():",
    "    n = 1",
    "    while True:",
    '        print(f"numbers gives {n}")',
    "        yield n",
    "        n += 1",
    "",
    "def squares(xs):",
    "    for x in xs:",
    '        print(f"squares gives {x * x}")',
    "        yield x * x",
    "",
    "def keep(xs):",
    "    for x in xs:",
    ...(filter === "keep all"
      ? ['        print(f"keep passes {x}")', "        yield x"]
      : [
          `        if ${filter}:`,
          '            print(f"keep passes {x}")',
          "            yield x",
          "        else:",
          '            print(f"keep drops {x}")',
        ]),
    "",
    "pipeline = keep(squares(numbers()))",
    ...Array.from({ length: pulls }, () => "print(next(pipeline))"),
  ];
}

/**
 * What the program prints. Nothing runs when the pipeline is made; each
 * next asks keep for a value, keep asks squares, and squares asks numbers,
 * one value at a time, until keep has one to pass on.
 */
export function pipelineRun(filter: PipeFilter, pulls: number): string[] {
  const printed: string[] = [];
  let n = 1;
  for (let pull = 0; pull < pulls; pull++) {
    for (;;) {
      printed.push(`numbers gives ${n}`);
      const square = n * n;
      n += 1;
      printed.push(`squares gives ${square}`);
      if (keeps(filter, square)) {
        printed.push(`keep passes ${square}`, String(square));
        break;
      }
      printed.push(`keep drops ${square}`);
    }
  }
  return printed;
}
