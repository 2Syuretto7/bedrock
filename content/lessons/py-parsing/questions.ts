import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Data from files, each served as written. */
export const questions = [
  // Parsing lines.
  written({
    id: "pa-fields",
    concept: "py.parse-lines",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "pa-split",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `line = "Asha,72,85"
print(line.split(","))
`,
    },
    key: { kind: "output", expected: "['Asha', '72', '85']" },
    wrong: ["['Asha', 72, 85]", "['Asha,72,85']", "('Asha', '72', '85')"],
    explanation:
      "split cuts the line at each comma and gives a list of strings; the numbers stay text until converted.",
    hints: ["What type is each field after split?", "Does split give a list or a tuple?"],
  }),
  written({
    id: "pa-convert",
    concept: "py.parse-lines",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "pa-split",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `line = "Ravi,64\\n"
name, mark = line.strip().split(",")
print(name, int(mark) + 1)
`,
    },
    key: { kind: "output", expected: "Ravi 65" },
    wrong: ["Ravi 641", "Ravi 64", "Ravi,65"],
    explanation: "strip takes the newline off, split gives 'Ravi' and '64', and int('64') + 1 is 65.",
    hints: ["What are the two fields?", "What does int do to '64'?"],
  }),
  written({
    id: "pa-spaces",
    concept: "py.parse-lines",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "pa-split",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print("Asha, 72 ,x".split(","))
`,
    },
    key: { kind: "output", expected: "['Asha', ' 72 ', 'x']" },
    wrong: ["['Asha', '72', 'x']", "['Asha', ' 72', 'x']", "['Asha, 72 ,x']"],
    explanation: "split keeps everything between the commas, spaces included, so the middle field is ' 72 '.",
    hints: ["Does split take spaces away?", "Look at exactly what lies between each pair of commas."],
  }),
  written({
    id: "pa-splitlines",
    concept: "py.parse-lines",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pa-records",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `text = "a,1\\nb,2\\n"
print(text.splitlines())
print(text.split("\\n"))
`,
    },
    key: { kind: "output", expected: "['a,1', 'b,2']\n['a,1', 'b,2', '']" },
    wrong: [
      "['a,1', 'b,2']\n['a,1', 'b,2']",
      "['a,1\\n', 'b,2\\n']\n['a,1', 'b,2', '']",
      "['a,1', 'b,2', '']\n['a,1', 'b,2', '']",
    ],
    explanation:
      "splitlines gives the lines without their newlines. split at \\n cuts after the last newline too, leaving an empty string at the end.",
    hints: ["What comes after the last newline?", "Does splitlines keep an empty line at the end?"],
  }),
  written({
    id: "pa-records",
    concept: "py.parse-lines",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pa-records",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `rows = ["item,price", "tea,20", "jam,45"]
records = []
for row in rows[1:]:
    item, price = row.split(",")
    records.append((item, int(price)))
print(records)
`,
    },
    key: { kind: "output", expected: "[('tea', 20), ('jam', 45)]" },
    wrong: [
      "[('item', 'price'), ('tea', 20), ('jam', 45)]",
      "[('tea', '20'), ('jam', '45')]",
      "[['tea', 20], ['jam', 45]]",
    ],
    explanation:
      "rows[1:] leaves out the header. Each row is split into two fields, the price converted to an int, and the pair appended as a tuple.",
    hints: ["Which rows does rows[1:] give?", "What is appended for each row?"],
  }),
  written({
    id: "pa-header-error",
    concept: "py.parse-lines",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "pa-records",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `rows = ["name,mark", "Asha,72", "Ravi,64"]
total = 0
for row in rows:
    name, mark = row.split(",")
    total += int(mark)
`,
    },
    key: { kind: "word", expected: "ValueError" },
    wrong: ["TypeError", "NameError", "IndexError"],
    explanation:
      'The loop does not skip the header, so the first mark is the text "mark", and int("mark") raises ValueError.',
    hints: ["Which row does the loop start with?", 'What does int make of "mark"?'],
    run: "error",
  }),
  written({
    id: "pa-mean",
    concept: "py.parse-lines",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "pa-records",
    prompt: "What number does `mean` hold after this runs?",
    question: {
      kind: "number",
      code: `with open("runs.csv", "w") as f:
    f.write("run,loss\\nr1,2.5\\nr2,1.5\\nr3,2.0\\n")
with open("runs.csv") as f:
    rows = f.read().splitlines()
losses = [float(row.split(",")[1]) for row in rows[1:]]
mean = sum(losses) / len(losses)
`,
    },
    key: { kind: "number", value: 2 },
    explanation:
      "The header is skipped, and the second field of each other row is 2.5, 1.5 and 2.0. They add up to 6.0, and 6.0 / 3 is 2.0.",
    hints: ["Which field is index 1?", "How many rows are left once the header is skipped?"],
    run: { value: "mean" },
  }),
  written({
    id: "pa-dict",
    concept: "py.parse-lines",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "pa-records",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `rows = ["name,km", "Asha,5", "Ravi,3", "Asha,2", "Ravi,4", "Meera,6"]
totals = {}
for row in rows[1:]:
    name, km = row.split(",")
    totals[name] = totals.get(name, 0) + int(km)
print(totals)
`,
    },
    key: { kind: "output", expected: "{'Asha': 7, 'Ravi': 7, 'Meera': 6}" },
    explanation:
      "Each name's km are added up as its rows are met: Asha 5 + 2 = 7, Ravi 3 + 4 = 7, Meera 6. The keys keep the order they were first added in.",
    hints: ["Which rows belong to each name?", "In what order were the keys first added?"],
  }),
  written({
    id: "pa-write-read-marks",
    concept: "py.parse-lines",
    mode: "reasoning",
    difficulty: 0,
    slot: "pa-write",
    prompt:
      "Define `read_marks(name)` that reads the file called `name`, whose first line is the header `name,mark` and whose other lines are a name and a whole number, and returns a list of `(name, mark)` tuples with each mark as an int.",
    question: {
      kind: "code",
      fileName: "marks.py",
      starterCode: `def read_marks(name):
    return []
`,
      tests: `def make(name, text):
    with open(name, "w") as f:
        f.write(text)


def test_marks():
    make("m.csv", "name,mark\\nAsha,72\\nRavi,64\\n")
    expect_equal(read_marks("m.csv"), [("Asha", 72), ("Ravi", 64)])


def test_header_only():
    make("h.csv", "name,mark\\n")
    expect_equal(read_marks("h.csv"), [])


def test_no_newline_at_the_end():
    make("n.csv", "name,mark\\nMeera,88")
    expect_equal(read_marks("n.csv"), [("Meera", 88)])
`,
    },
    solution: `def read_marks(name):
    with open(name) as f:
        lines = f.read().splitlines()
    marks = []
    for line in lines[1:]:
        who, mark = line.split(",")
        marks.append((who, int(mark)))
    return marks
`,
    hints: [
      "Read the lines with splitlines, then skip the first.",
      "Unpack each line's two fields and convert the mark.",
    ],
  }),
  written({
    id: "pa-write-totals",
    concept: "py.parse-lines",
    mode: "reasoning",
    difficulty: 1,
    slot: "pa-write",
    prompt:
      "Define `totals(name)` that reads the file called `name`, whose first line is the header `name,amount` and whose other lines are a name and an amount such as `12.5`, and returns a dictionary of each name's total amount, as a float. Names may have spaces around them in the file: strip them.",
    question: {
      kind: "code",
      fileName: "totals.py",
      starterCode: `def totals(name):
    return {}
`,
      tests: `def make(name, text):
    with open(name, "w") as f:
        f.write(text)


def test_totals():
    make("a.csv", "name,amount\\nAsha,12.5\\nRavi,3\\nAsha,7.5\\n")
    expect_equal(totals("a.csv"), {"Asha": 20.0, "Ravi": 3.0})


def test_spaces():
    make("b.csv", "name,amount\\n Meera ,2\\nMeera, 4.5\\n")
    expect_equal(totals("b.csv"), {"Meera": 6.5})


def test_empty():
    make("c.csv", "name,amount\\n")
    expect_equal(totals("c.csv"), {})
`,
    },
    solution: `def totals(name):
    with open(name) as f:
        lines = f.read().splitlines()
    sums = {}
    for line in lines[1:]:
        who, amount = line.split(",")
        who = who.strip()
        sums[who] = sums.get(who, 0.0) + float(amount)
    return sums
`,
    hints: [
      "Skip the header, then split each line into its two fields.",
      "get with a default of 0.0 starts each name's total.",
    ],
  }),

  // Bad lines.
  written({
    id: "bl-count",
    concept: "py.bad-lines",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "pa-bad",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `rows = ["name,mark", "Asha,72", "Ravi,absent", "Meera,88", "Kabir"]
records = []
bad = 0
for row in rows[1:]:
    try:
        name, mark = row.split(",")
        records.append((name, int(mark)))
    except ValueError:
        bad += 1
print(len(records), bad)
`,
    },
    key: { kind: "output", expected: "2 2" },
    wrong: ["3 1", "2 3", "4 0"],
    explanation:
      'Asha and Meera are kept. "absent" is not a whole number, and "Kabir" has only one field, so both raise ValueError and are counted as bad.',
    hints: [
      "Which rows have two fields with a whole number second?",
      "What does a row with one field do when unpacked into two names?",
    ],
  }),
  written({
    id: "bl-unpack",
    concept: "py.bad-lines",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "pa-bad",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `row = "Asha,72,85"
name, mark = row.split(",")
`,
    },
    key: { kind: "word", expected: "ValueError" },
    wrong: ["IndexError", "TypeError", "KeyError"],
    explanation:
      "split gives three fields, but there are only two names to unpack them into, so Python raises ValueError: too many values to unpack.",
    hints: ["How many fields does split give?", "How many names are they unpacked into?"],
    run: "error",
  }),
  written({
    id: "bl-blank",
    concept: "py.bad-lines",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "pa-bad",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print("".split(","), len("".split(",")))
`,
    },
    key: { kind: "output", expected: "[''] 1" },
    wrong: ["[] 0", "[''] 0", "['', ''] 2"],
    explanation:
      "Splitting an empty string at commas gives one field, the empty string, so a blank line has one field and cannot be unpacked into two.",
    hints: ["With no comma to cut at, how many pieces are there?", "Is that piece empty?"],
  }),
  written({
    id: "bl-numbers",
    concept: "py.bad-lines",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "pa-report",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `rows = ["day,rain", "Mon,4", "Tue,", "Wed,0", "Thu,2,1"]
bad = []
for number, row in enumerate(rows, 1):
    if number == 1:
        continue
    try:
        day, rain = row.split(",")
        int(rain)
    except ValueError:
        bad.append(number)
print(bad)
`,
    },
    key: { kind: "output", expected: "[3, 5]" },
    wrong: ["[2, 4]", "[3, 4, 5]", "[1, 3, 5]"],
    explanation:
      'enumerate counts from 1, so the header is line 1 and is skipped. Tue has an empty rain field, which int cannot read, and Thu has three fields: lines 3 and 5. "0" is a whole number, so Wed is fine.',
    hints: ["Which number does enumerate(rows, 1) give the header?", "Can int read an empty string? Can it read 0?"],
  }),
  written({
    id: "bl-first",
    concept: "py.bad-lines",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pa-report",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def parse(row):
    name, mark = row.split(",")
    return name, int(mark)

rows = ["Asha,72", "Ravi,64", "Meera 88", "Diya,90"]
try:
    records = [parse(row) for row in rows]
except ValueError:
    records = []
print(len(records))
`,
    },
    key: { kind: "output", expected: "0" },
    wrong: ["3", "2", "4"],
    explanation:
      "The try is around the whole comprehension, so the bad row stops it, and the except sets records to an empty list. One bad line loses every record; a try inside the loop would have kept three.",
    hints: ["Is the try around one row, or around all of them?", "What does the except set records to?"],
  }),
  written({
    id: "bl-sum",
    concept: "py.bad-lines",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "pa-bad",
    prompt: "What number does `total` hold after this runs?",
    question: {
      kind: "number",
      code: `rows = ["name,mark", "Asha,7", "Ravi,x", "Meera,9", "", "Diya,3,1", "Kabir,5"]
total = 0
for row in rows[1:]:
    try:
        name, mark = row.split(",")
        total += int(mark)
    except ValueError:
        pass
`,
    },
    key: { kind: "number", value: 21 },
    explanation:
      "Asha, Meera and Kabir are good, adding 7 + 9 + 5 = 21. Ravi's mark is not a number, the blank row has one field and Diya's has three, so those three are skipped.",
    hints: ["Which rows have exactly two fields?", "Of those, which marks are whole numbers?"],
    run: { value: "total" },
  }),
  written({
    id: "bl-header-counted",
    concept: "py.bad-lines",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "pa-report",
    prompt: "What number does `bad` hold after this runs?",
    question: {
      kind: "number",
      code: `with open("t.csv", "w") as f:
    f.write("city,temp\\nPune,31\\nDelhi,\\nGoa,29\\n")
with open("t.csv") as f:
    rows = f.read().splitlines()
bad = 0
for row in rows:
    try:
        city, temp = row.split(",")
        float(temp)
    except ValueError:
        bad += 1
`,
    },
    key: { kind: "number", value: 2 },
    explanation:
      'The loop does not skip the header, and float("temp") raises, so the header counts as bad. Delhi\'s empty temperature raises too. Pune and Goa are good, so bad is 2.',
    hints: ["Does the loop skip the header?", "What does float make of an empty field?"],
    run: { value: "bad" },
  }),
  written({
    id: "bl-write-load",
    concept: "py.bad-lines",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pa-write",
    prompt:
      "Define `load(name)` that reads the file called `name`, whose first line is the header `name,mark`, and returns two things as a tuple: the list of `(name, mark)` records from the good lines, with each mark an int, and the list of the line numbers of the bad lines, counting the header as line 1. A bad line is any line after the header that is not a name and a whole number separated by a comma, blank lines included.",
    question: {
      kind: "code",
      fileName: "load.py",
      starterCode: `def load(name):
    records = []
    bad = []
    return records, bad
`,
      tests: `def make(name, text):
    with open(name, "w") as f:
        f.write(text)


def test_good_and_bad():
    make("a.csv", "name,mark\\nAsha,72\\nRavi,absent\\nMeera,88\\n\\nKabir,61,1\\n")
    expect_equal(load("a.csv"), ([("Asha", 72), ("Meera", 88)], [3, 5, 6]))


def test_all_good():
    make("b.csv", "name,mark\\nDiya,90\\n")
    expect_equal(load("b.csv"), ([("Diya", 90)], []))
`,
    },
    solution: `def load(name):
    records = []
    bad = []
    with open(name) as f:
        lines = f.read().splitlines()
    for number, line in enumerate(lines[1:], 2):  # the header is line 1
        try:
            who, mark = line.split(",")
            records.append((who, int(mark)))
        except ValueError:  # a bad line: keep its number and go on
            bad.append(number)
    return records, bad
`,
    hints: [
      "Number the lines as the file does: the header is line 1, so the first record is line 2.",
      "Catch ValueError for each line inside the loop, and append the line's number.",
    ],
  }),
  written({
    id: "bl-write-clean",
    concept: "py.bad-lines",
    mode: "reasoning",
    difficulty: 1,
    slot: "pa-write",
    prompt:
      "Define `clean_copy(src, dst)` that copies the file called `src` to a new file called `dst`, keeping its header line and only the lines that are a name and a number (whole or with a decimal point), each ending in a newline. Return how many lines it left out.",
    question: {
      kind: "code",
      fileName: "clean.py",
      starterCode: `def clean_copy(src, dst):
    return 0
`,
      tests: `def make(name, text):
    with open(name, "w") as f:
        f.write(text)


def read(name):
    with open(name) as f:
        return f.read()


def test_clean():
    make("a.csv", "name,score\\nAsha,7.5\\nRavi,\\nMeera,9\\nx,y,z\\n")
    expect_equal(clean_copy("a.csv", "b.csv"), 2)
    expect_equal(read("b.csv"), "name,score\\nAsha,7.5\\nMeera,9\\n")


def test_nothing_left_out():
    make("c.csv", "name,score\\nDiya,3")
    expect_equal(clean_copy("c.csv", "d.csv"), 0)
    expect_equal(read("d.csv"), "name,score\\nDiya,3\\n")
`,
    },
    solution: `def clean_copy(src, dst):
    with open(src) as f:
        lines = f.read().splitlines()
    dropped = 0
    with open(dst, "w") as out:
        out.write(lines[0] + "\\n")
        for line in lines[1:]:
            try:
                who, score = line.split(",")
                float(score)
            except ValueError:  # not a name and a number
                dropped += 1
            else:
                out.write(line + "\\n")
    return dropped
`,
    hints: [
      "Write the header first, then try each other line.",
      "else on the try is the place to write a line that passed.",
    ],
  }),
];
