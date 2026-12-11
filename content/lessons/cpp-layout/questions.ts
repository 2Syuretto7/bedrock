import "server-only";
import { cppMain } from "@/content/cpp";
import { written } from "@/engine/learn/items";

/** The questions written for Data layout, each served as written. */
export const questions = [
  // Contiguous memory and cache lines.
  written({
    id: "cl-line-size",
    concept: "cpp.contiguous",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "lines-hierarchy",
    prompt: "How many bytes does a cache fetch from memory at a time on an x86-64 processor?",
    question: { kind: "number" },
    key: { kind: "number", value: 64 },
    wrong: ["4", "8", "4096"],
    explanation:
      "Caches move memory in cache lines of 64 aligned bytes, so reading one int brings in the fifteen beside it. 4096 bytes is a page of virtual memory, not a line.",
    hints: ["It is far more than one int, and far less than a page.", "Sixteen ints fit in one."],
  }),
  written({
    id: "cl-miss-cost",
    concept: "cpp.contiguous",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "lines-hierarchy",
    prompt:
      "A read found in the L1 cache takes about a nanosecond. Roughly how many nanoseconds does a read that misses every cache and goes to main memory take?",
    question: { kind: "number" },
    key: { kind: "number", value: 100 },
    wrong: ["2", "10", "100000"],
    explanation:
      "Main memory is about a hundred nanoseconds away, a hundred times L1: time for hundreds of instructions, which is why a loop that misses the cache spends most of its time waiting.",
    hints: ["It is two orders of magnitude slower than L1.", "Disk, not memory, is measured in microseconds."],
  }),
  written({
    id: "cl-locality",
    concept: "cpp.contiguous",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "lines-hierarchy",
    prompt:
      "Reading `a[i + 1]` just after `a[i]` is fast because it was brought in on the same cache line. Which kind of locality is that?",
    question: { kind: "word" },
    key: { kind: "word", expected: "spatial", accept: ["spatial locality"] },
    wrong: ["temporal", "sequential", "logical"],
    explanation:
      "Spatial locality is using bytes near those just used, which arrived on the same line. Temporal locality is using the same bytes again soon.",
    hints: ["Is it the same bytes again, or bytes nearby?", "Space or time?"],
  }),
  written({
    id: "cl-loop-order",
    concept: "cpp.contiguous",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "lines-hierarchy",
    prompt:
      "Nested loops sum `float a[4096][4096]`, stored row-major. Which index should the inner loop change, so that memory is read in order?",
    question: { kind: "word" },
    key: { kind: "word", expected: "j", accept: ["the second", "second", "the column index"] },
    wrong: ["i", "both", "either"],
    explanation:
      "Row-major order puts a[i][j] and a[i][j + 1] side by side, so changing j in the inner loop walks along a row, using every float of each line. Changing i steps a whole row, 16 KB, at a time.",
    hints: ["Which two elements are neighbours in memory?", "Each row is contiguous."],
  }),
  written({
    id: "cl-list",
    concept: "cpp.contiguous",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "lines-list",
    prompt:
      "Walking a `std::list` is slow because each node's address is known only once the node before it has arrived from memory, so misses come one after another and nothing can be fetched ahead. What is this called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "pointer chasing", accept: ["chasing pointers"] },
    wrong: ["false sharing", "prefetching", "thrashing"],
    explanation:
      "Pointer chasing: each step follows a pointer that is still on its way, so the processor waits for every miss in turn. A vector's addresses can be worked out ahead, and the prefetcher streams them in.",
    hints: ["Each node holds the address of the next.", "The loop follows one to find the next."],
  }),
  written({
    id: "cl-pointers",
    concept: "cpp.contiguous",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 35,
    slot: "lines-list",
    prompt:
      "In a `std::vector<std::unique_ptr<Particle>>`, which are contiguous in memory: the Particles, the pointers, both or neither?",
    question: { kind: "word" },
    key: { kind: "word", expected: "the pointers", accept: ["pointers", "only the pointers"] },
    wrong: ["the particles", "both", "neither"],
    explanation:
      "The vector's block holds the unique_ptrs side by side, but each Particle was allocated on its own, wherever the heap put it. A loop over the Particles chases pointers.",
    hints: ["What does the vector's own block hold?", "Where was each Particle made?"],
  }),
  written({
    id: "cl-stride",
    concept: "cpp.contiguous",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "lines-hierarchy",
    prompt:
      "A loop reads `a[0]`, `a[16]`, `a[32]` and so on to the end of `int a[4096]`, which starts on a cache-line boundary. Lines are 64 bytes and an int is 4. How many cache lines does it fetch?",
    question: { kind: "number" },
    key: { kind: "number", value: 256 },
    check: "len({(i * 4) // 64 for i in range(0, 4096, 16)})",
    explanation:
      "The array is 16,384 bytes, 256 lines of sixteen ints. A step of 16 ints is 64 bytes, exactly one line, so each read lands in a new line: all 256 are fetched, the same as reading every int, to use one sixteenth of them.",
    hints: ["How many bytes apart are two reads in a row?", "How many lines does the whole array span?"],
  }),
  written({
    id: "cl-row-major",
    concept: "cpp.contiguous",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "lines-hierarchy",
    prompt: "What does this C++ program print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: cppMain(
        ["cstdio"],
        [
          "static float m[30][50];",
          "long apart = &m[1][4] - &m[0][4];",
          "long along = &m[2][9] - &m[2][3];",
          'std::printf("%ld %ld %zu\\n", apart, along, sizeof(m[0]));',
        ],
      ),
    },
    key: { kind: "output", expected: "50 6 200" },
    explanation:
      "Row-major order puts m[i][j] at element i * 50 + j. One row down is 50 floats further on; six columns along is 6. A row, m[0], is 50 floats of 4 bytes: 200.",
    hints: ["m[i][j] is element i * 50 + j.", "Subtracting pointers counts elements, not bytes."],
  }),
  written({
    id: "cl-lru-model",
    concept: "cpp.contiguous",
    mode: "reasoning",
    difficulty: 1,
    slot: "lines-hierarchy",
    prompt: [
      "Model a small cache. It holds `capacity` cache lines of 64 bytes; line `n` holds the addresses from `64 * n` to `64 * n + 63`. A read whose line is held is a hit. Otherwise it is a miss: the line is fetched, and if the cache is full, the line used least recently is thrown out to make room.",
      "Define `misses(addresses, capacity)`, which returns how many of the reads, made in order, miss.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "cache.py",
      starterCode: "def misses(addresses, capacity):\n    return len(addresses)\n",
      tests: `def test_one_line_is_fetched_once():
    expect_equal(misses([0, 4, 8, 60], 1), 1)


def test_two_lines_take_turns():
    expect_equal(misses([0, 64, 0, 64], 1), 4)
    expect_equal(misses([0, 64, 0, 64], 2), 2)


def test_least_recently_used_goes():
    expect_equal(misses([0, 64, 128, 0], 2), 4)
    expect_equal(misses([0, 64, 0, 128, 0], 2), 3)


def test_a_sequential_walk():
    expect_equal(misses(list(range(0, 1024, 4)), 4), 16)


def test_nothing_read():
    expect_equal(misses([], 3), 0)
`,
    },
    solution: `def misses(addresses, capacity):
    held = []
    count = 0
    for address in addresses:
        line = address // 64
        if line in held:
            held.remove(line)
        else:
            count += 1
            if len(held) == capacity:
                held.pop(0)
        held.append(line)
    return count
`,
    hints: [
      "Work out each read's line with integer division by 64.",
      "Keep the held lines in order of last use, most recent at the end.",
      "On a hit, move the line to the end; on a miss with the cache full, drop the one at the front.",
    ],
  }),
  written({
    id: "cl-lines-model",
    concept: "cpp.contiguous",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "lines-list",
    prompt:
      "A loop reads `count` elements of `size` bytes each from an array that starts at byte address `start`, taking every `stride`-th element: element `k` read is the one at index `k * stride`. Define `lines_touched(start, count, size, stride=1)`, which returns how many different 64-byte cache lines the reads touch. An element may straddle two lines.",
    question: {
      kind: "code",
      fileName: "lines.py",
      starterCode: "def lines_touched(start, count, size, stride=1):\n    return 0\n",
      tests: `def test_contiguous():
    expect_equal(lines_touched(0, 16, 4), 1)
    expect_equal(lines_touched(0, 17, 4), 2)
    expect_equal(lines_touched(0, 1000, 8), 125)


def test_a_start_off_the_boundary():
    expect_equal(lines_touched(60, 2, 4), 2)
    expect_equal(lines_touched(32, 1, 64), 2)


def test_strides():
    expect_equal(lines_touched(0, 8, 4, 16), 8)
    expect_equal(lines_touched(0, 8, 4, 2), 1)
    expect_equal(lines_touched(0, 10, 8, 4), 5)


def test_nothing_read():
    expect_equal(lines_touched(0, 0, 4), 0)
`,
    },
    solution: `def lines_touched(start, count, size, stride=1):
    lines = set()
    for k in range(count):
        first = start + k * stride * size
        last = first + size - 1
        for line in range(first // 64, last // 64 + 1):
            lines.add(line)
    return len(lines)
`,
    hints: [
      "Element k starts at start + k * stride * size and ends size - 1 bytes later.",
      "Its first and last bytes give the range of lines it touches.",
      "A set counts each line once.",
    ],
  }),

  // Arrays of structs against structs of arrays.
  written({
    id: "as-read-one",
    concept: "cpp.aos-soa",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "aos-fetch",
    prompt:
      "A loop reads only the `x` field of a million particles, each with fields `x`, `y`, `z` and `mass`. Which layout makes it fetch the fewest bytes?",
    question: { kind: "word" },
    key: { kind: "word", expected: "struct of arrays", accept: ["SoA", "structure of arrays"] },
    wrong: ["array of structs", "array of pointers", "linked list"],
    explanation:
      "In a struct of arrays the x values are packed together, so every byte fetched is an x. An array of structs brings in y, z and mass with every x, four times the traffic.",
    hints: ["Which layout puts the x values side by side?", "A line is fetched whole."],
  }),
  written({
    id: "as-whole",
    concept: "cpp.aos-soa",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "aos-fetch",
    prompt:
      "A loop picks particles at random and uses all four 4-byte fields of each one it picks. Which layout fetches fewer cache lines per particle?",
    question: { kind: "word" },
    key: { kind: "word", expected: "array of structs", accept: ["AoS", "array of structures"] },
    wrong: ["struct of arrays", "array of pointers", "linked list"],
    explanation:
      "In an array of structs one particle's 16 bytes sit together, usually in one line. In a struct of arrays its four fields are in four arrays, so a random particle costs four lines.",
    hints: ["Where are one particle's fields in each layout?", "Random access gets no help from neighbours."],
  }),
  written({
    id: "as-sizeof",
    concept: "cpp.aos-soa",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "aos-padding",
    prompt: "What does this C++ program print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: cppMain(
        ["cstdio"],
        ['std::printf("%zu %zu\\n", sizeof(Loose), sizeof(Tight));'],
        [
          "struct Loose {",
          "    bool paid;",
          "    double price;",
          "    int qty;",
          "};",
          "",
          "struct Tight {",
          "    double price;",
          "    int qty;",
          "    bool paid;",
          "};",
        ],
      ),
    },
    key: { kind: "output", expected: "24 16" },
    wrong: ["13 13", "16 16", "24 24"],
    explanation:
      "Each field sits at a multiple of its size, and the struct's size is a multiple of its largest field. Loose has 7 padding bytes after paid and 4 after qty: 24. Tight, largest first, needs only 3 at the end: 16.",
    hints: ["The double must sit at a multiple of 8.", "The whole struct is a multiple of 8 bytes."],
  }),
  written({
    id: "as-fraction",
    concept: "cpp.aos-soa",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "aos-fetch",
    prompt:
      "A long `std::vector<Particle>` holds Particles of four floats, `x`, `y`, `z` and `mass`. A loop reads `x` and `y` of every one. What percentage of the bytes it fetches does it use?",
    question: { kind: "number" },
    key: { kind: "number", value: 50 },
    wrong: ["25", "100", "75"],
    explanation:
      "Every line of the array is fetched, and each 16-byte Particle in it holds 8 bytes the loop reads: 50 per cent. A struct of arrays would fetch only the x and y arrays, all used.",
    hints: ["How many of a Particle's bytes does the loop read?", "Every line of the array is fetched."],
  }),
  written({
    id: "as-columnar",
    concept: "cpp.aos-soa",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "aos-padding",
    prompt:
      "A data frame keeps each column of a table, all prices, all quantities, as one contiguous array of its own type. Is that an array of structs or a struct of arrays?",
    question: { kind: "word" },
    key: { kind: "word", expected: "struct of arrays", accept: ["SoA", "structure of arrays"] },
    wrong: ["array of structs", "array of pointers", "linked list"],
    explanation:
      "One array per field is a struct of arrays. Summing a column then reads one contiguous block, and every byte fetched is used.",
    hints: ["Is each record together, or each field?", "A column is one field of every record."],
  }),
  written({
    id: "as-hot-cold",
    concept: "cpp.aos-soa",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "aos-padding",
    prompt:
      "Fields read on every pass are called hot. Moving the rest, such as names and timestamps, into a separate array shrinks the records that loops read. What are those other fields called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "cold", accept: ["cold fields"] },
    wrong: ["warm", "static", "dead"],
    explanation:
      "Hot and cold splitting keeps the hot fields packed, so more records fit in each line and in the cache, and moves the cold ones out of the way.",
    hints: ["The opposite of hot.", "They are touched rarely."],
  }),
  written({
    id: "as-padding-bytes",
    concept: "cpp.aos-soa",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "aos-padding",
    prompt: "What does this C++ program print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: cppMain(
        ["cstdio", "vector"],
        [
          "std::vector<Reading> rows(1000);",
          "std::size_t data = 1000 * (sizeof(char) + sizeof(double) + sizeof(char));",
          'std::printf("%zu %zu\\n", rows.size() * sizeof(Reading), rows.size() * sizeof(Reading) - data);',
        ],
        ["struct Reading {", "    char sensor;", "    double value;", "    char flags;", "};"],
      ),
    },
    key: { kind: "output", expected: "24000 14000" },
    explanation:
      "sensor sits at 0, then 7 padding bytes put value at 8, flags sits at 16, and 7 more make the size a multiple of 8: 24 bytes for 10 of data. A thousand Readings take 24,000 bytes, 14,000 of them padding.",
    hints: ["Where must value sit?", "What multiple must the whole struct be?"],
  }),
  written({
    id: "as-soa-program",
    concept: "cpp.aos-soa",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "aos-fetch",
    prompt: "What does this C++ program print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: cppMain(
        ["cstdio", "vector"],
        [
          "Particles p;",
          "p.add(1.5f, 2.0f);",
          "p.add(-0.5f, 4.0f);",
          "p.add(2.0f, 3.0f);",
          "float heavy = 0;",
          "for (std::size_t i = 0; i < p.x.size(); ++i)",
          "    if (p.x[i] > 0) heavy += p.mass[i];",
          'std::printf("%zu %g\\n", p.x.size(), heavy);',
        ],
        [
          "struct Particles {",
          "    std::vector<float> x, mass;",
          "    void add(float px, float m) {",
          "        x.push_back(px);",
          "        mass.push_back(m);",
          "    }",
          "};",
        ],
      ),
    },
    key: { kind: "output", expected: "3 5" },
    explanation:
      "Particle i is x[i] and mass[i], one value in each array. Particles 0 and 2 have x above 0, so their masses, 2 and 3, are added: 5. Each array holds 3 values.",
    hints: ["Particle i is the i-th value of each array.", "Which particles have a positive x?"],
  }),
  written({
    id: "as-columns-model",
    concept: "cpp.aos-soa",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "aos-padding",
    prompt: [
      "Records as a list of dictionaries are an array of structs; a dictionary of lists, one list per field, is a struct of arrays.",
      "Define `to_columns(rows)`, which turns a list of dictionaries with the same keys into a dictionary from each key to the list of its values, in row order, and `to_rows(columns)`, which turns such a dictionary back into the list of dictionaries. Neither may change its argument. An empty list of rows has no columns, `{}`, and `{}` has no rows.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "columns.py",
      starterCode: "def to_columns(rows):\n    return {}\n\n\ndef to_rows(columns):\n    return []\n",
      tests: `def test_to_columns():
    rows = [{"x": 1.5, "y": 2.0}, {"x": 0.5, "y": 4.0}, {"x": 2.5, "y": 1.0}]
    expect_equal(to_columns(rows), {"x": [1.5, 0.5, 2.5], "y": [2.0, 4.0, 1.0]})


def test_to_rows():
    expect_equal(to_rows({"id": [7, 3], "qty": [1, 9]}), [{"id": 7, "qty": 1}, {"id": 3, "qty": 9}])


def test_round_trip_leaves_the_argument_alone():
    rows = [{"a": 1, "b": 2}, {"a": 3, "b": 4}]
    columns = to_columns(rows)
    expect_equal(to_rows(columns), rows)
    expect_equal(rows, [{"a": 1, "b": 2}, {"a": 3, "b": 4}])


def test_empty():
    expect_equal(to_columns([]), {})
    expect_equal(to_rows({}), [])
`,
    },
    solution: `def to_columns(rows):
    columns = {}
    for row in rows:
        for key, value in row.items():
            columns.setdefault(key, []).append(value)
    return columns


def to_rows(columns):
    if not columns:
        return []
    keys = list(columns)
    count = len(columns[keys[0]])
    return [{key: columns[key][i] for key in keys} for i in range(count)]
`,
    hints: [
      "Build each column by appending a row's value for that key.",
      "Every column has the same length, the number of rows.",
      "Row i takes the i-th value of every column.",
    ],
  }),
];
