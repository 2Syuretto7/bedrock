import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Saving data as JSON, each served as written. */
export const questions = [
  // dumps and loads.
  written({
    id: "js-literals",
    concept: "py.json",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "js-dumps",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import json
print(json.dumps({"ok": True, "n": None}))
`,
    },
    key: { kind: "output", expected: '{"ok": true, "n": null}' },
    wrong: ["{'ok': True, 'n': None}", '{"ok": True, "n": None}', '{"ok": true, "n": none}'],
    explanation: "JSON writes strings in double quotes, True as true and None as null.",
    hints: ["Which quotes does JSON use?", "What are True and None called in JSON?"],
  }),
  written({
    id: "js-tuple",
    concept: "py.json",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "js-changes",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import json
print(json.loads(json.dumps((4, 5))))
`,
    },
    key: { kind: "output", expected: "[4, 5]" },
    wrong: ["(4, 5)", '"(4, 5)"', "[(4, 5)]"],
    explanation:
      "JSON has no tuples, so the tuple is written as an array, [4, 5], and an array always comes back as a list.",
    hints: ["Does JSON have tuples?", "What does a JSON array come back as?"],
  }),
  written({
    id: "js-keys",
    concept: "py.json",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "js-changes",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import json
counts = {1: "one", 2: "two"}
print(json.loads(json.dumps(counts)))
`,
    },
    key: { kind: "output", expected: "{'1': 'one', '2': 'two'}" },
    wrong: ["{1: 'one', 2: 'two'}", '{"1": "one", "2": "two"}', "{'1': 'one', 2: 'two'}"],
    explanation:
      'JSON keys are always strings, so the keys 1 and 2 are written as "1" and "2" and come back as strings.',
    hints: [
      "What can a JSON key be?",
      "What does a JSON object come back as, and with which quotes does Python print it?",
    ],
  }),
  written({
    id: "js-number",
    concept: "py.json",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "js-dumps",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import json
values = json.loads("[3, 2.5, \\"4\\"]")
print(values[0] + values[1], values[2] * 2)
`,
    },
    key: { kind: "output", expected: "5.5 44" },
    wrong: ["5.5 8", "32.5 44", "5.5 4 4"],
    explanation:
      'JSON keeps numbers as numbers, so 3 + 2.5 is 5.5. "4" is a string in the JSON, so it comes back as a string, and a string times 2 repeats it: 44.',
    hints: ["Which of the three values are numbers?", "What does * 2 do to a string?"],
  }),
  written({
    id: "js-decode",
    concept: "py.json",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "js-changes",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `import json
settings = json.loads("{'lr': 0.01}")
`,
    },
    key: { kind: "word", expected: "JSONDecodeError" },
    wrong: ["SyntaxError", "KeyError", "TypeError"],
    explanation:
      "JSON strings must be in double quotes, so {'lr': 0.01} is not good JSON, and json.loads raises json.JSONDecodeError, a kind of ValueError.",
    hints: ["Which quotes does JSON allow?", "Which error does json.loads raise for text that is not JSON?"],
    run: "error",
  }),
  written({
    id: "js-equal",
    concept: "py.json",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "js-changes",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import json
value = {"size": (2, 3), "ok": True}
back = json.loads(json.dumps(value))
print(back == value, back)
`,
    },
    key: { kind: "output", expected: "False {'size': [2, 3], 'ok': True}" },
    explanation:
      "The tuple comes back as a list, and a list never equals a tuple, so the two dictionaries are not equal. true comes back as True, as it went.",
    hints: ["Which value changes type on the way?", "Is [2, 3] == (2, 3)?"],
  }),
  written({
    id: "js-file",
    concept: "py.json",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "js-dumps",
    prompt: "What number does `total` hold after this runs?",
    question: {
      kind: "number",
      code: `import json
scores = {"Asha": [7, 9], "Ravi": [8]}
with open("scores.json", "w") as f:
    json.dump(scores, f)
with open("scores.json") as f:
    back = json.load(f)
back["Ravi"].append(5)
total = sum(sum(marks) for marks in back.values())
`,
    },
    key: { kind: "number", value: 29 },
    explanation:
      "json.load gives back the same dictionary of lists, and appending 5 to Ravi's list makes it [8, 5]. The marks add up to 7 + 9 + 8 + 5 = 29.",
    hints: ["What does json.load give back?", "Add every mark, the appended one too."],
    run: { value: "total" },
  }),
  written({
    id: "js-set",
    concept: "py.json",
    mode: "reasoning",
    difficulty: 1,
    seconds: 60,
    slot: "js-changes",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `import json
tags = {"red", "blue"}
print(json.dumps({"tags": tags}))
`,
    },
    key: { kind: "word", expected: "TypeError" },
    explanation:
      "JSON has no form for a set, so json.dumps raises TypeError: Object of type set is not JSON serializable. A list of the tags would work.",
    hints: ["Which kind of value is tags?", "Does JSON have sets?"],
    run: "error",
  }),
  written({
    id: "js-write-save-load",
    concept: "py.json",
    mode: "reasoning",
    difficulty: 0,
    slot: "js-write",
    prompt:
      "Define `save(data, name)` that writes `data` to the file called `name` as JSON, and `load(name)` that reads it back. Saving a dictionary of lists and loading it again should give an equal dictionary.",
    question: {
      kind: "code",
      fileName: "store.py",
      starterCode: `import json


def save(data, name):
    pass


def load(name):
    return None
`,
      tests: `def test_round_trip():
    data = {"lr": 0.01, "layers": [32, 16], "done": False, "note": None}
    save(data, "run.json")
    expect_equal(load("run.json"), data)


def test_file_is_json():
    save([1, "two"], "list.json")
    with open("list.json") as f:
        expect_equal(f.read().replace(" ", ""), '[1,"two"]')
`,
    },
    solution: `import json


def save(data, name):
    with open(name, "w") as f:
        json.dump(data, f)


def load(name):
    with open(name) as f:
        return json.load(f)
`,
    hints: [
      'Open the file with "w" to save and with no mode to load.',
      "json.dump writes to a file; json.load reads from one.",
    ],
  }),
  written({
    id: "js-write-settings",
    concept: "py.json",
    mode: "reasoning",
    difficulty: 1,
    slot: "js-write",
    prompt:
      "Define `update_settings(name, changes)` that reads the dictionary of settings saved as JSON in the file called `name`, or starts from an empty dictionary if there is no such file, puts in every key and value of the dictionary `changes`, saves the result back to the file as JSON, and returns it.",
    question: {
      kind: "code",
      fileName: "settings.py",
      starterCode: `import json


def update_settings(name, changes):
    return {}
`,
      tests: `import json


def test_new_file():
    expect_equal(update_settings("s.json", {"lr": 0.1}), {"lr": 0.1})
    with open("s.json") as f:
        expect_equal(json.load(f), {"lr": 0.1})


def test_keeps_and_changes():
    with open("t.json", "w") as f:
        json.dump({"lr": 0.1, "epochs": 3}, f)
    expect_equal(update_settings("t.json", {"lr": 0.05, "seed": 7}), {"lr": 0.05, "epochs": 3, "seed": 7})
    with open("t.json") as f:
        expect_equal(json.load(f), {"lr": 0.05, "epochs": 3, "seed": 7})
`,
    },
    solution: `import json


def update_settings(name, changes):
    try:
        with open(name) as f:
            settings = json.load(f)
    except FileNotFoundError:  # nothing saved yet
        settings = {}
    for key, value in changes.items():
        settings[key] = value
    with open(name, "w") as f:
        json.dump(settings, f)
    return settings
`,
    hints: [
      "Catch FileNotFoundError when reading, and start from {} then.",
      "Loop over changes.items() to put each pair in, then write the whole dictionary back.",
    ],
  }),

  // JSON lines.
  written({
    id: "jl-best",
    concept: "py.json-lines",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "jl-log",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import json
lines = ['{"step": 1, "loss": 3.0}', '{"step": 2, "loss": 2.2}', '{"step": 3, "loss": 2.4}']
best = None
for line in lines:
    record = json.loads(line)
    if best is None or record["loss"] < best["loss"]:
        best = record
print(best["step"])
`,
    },
    key: { kind: "output", expected: "2" },
    wrong: ["3", "1", "2.2"],
    explanation:
      "Each line reads back as a dictionary, and the loop keeps the one with the lowest loss, 2.2, which is step 2.",
    hints: ["Which loss is lowest?", "What is printed: the loss, or the step?"],
  }),
  written({
    id: "jl-written",
    concept: "py.json-lines",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "jl-log",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import json
with open("log.jsonl", "w") as f:
    for step in [1, 2]:
        f.write(json.dumps({"step": step}) + "\\n")
with open("log.jsonl") as f:
    print(f.read())
`,
    },
    key: { kind: "output", expected: '{"step": 1}\n{"step": 2}' },
    wrong: ["{'step': 1}\n{'step': 2}", '{"step": 1}{"step": 2}', '[{"step": 1}, {"step": 2}]'],
    explanation:
      "Each step writes one JSON object and a newline, so the file holds one record a line, in JSON's double quotes.",
    hints: ["What does json.dumps make of the dictionary?", "What ends each line?"],
  }),
  written({
    id: "jl-joined",
    concept: "py.json-lines",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "jl-log",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import json
with open("log.jsonl", "w") as f:
    for step in [1, 2, 3]:
        f.write(json.dumps({"step": step}))
with open("log.jsonl") as f:
    print(len(f.readlines()))
`,
    },
    key: { kind: "output", expected: "1" },
    wrong: ["3", "0", "6"],
    explanation:
      'No newline is written between the records, so the file holds one line, {"step": 1}{"step": 2}{"step": 3}, which json.loads cannot read as one record.',
    hints: ["What is written between the records?", "How many newlines does the file hold?"],
  }),
  written({
    id: "jl-broken",
    concept: "py.json-lines",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "jl-read",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import json
lines = ['{"step": 1}', '{"step": 2}', "", '{"step": 3']
good = 0
bad = 0
for line in lines:
    try:
        json.loads(line)
        good += 1
    except ValueError:
        bad += 1
print(good, bad)
`,
    },
    key: { kind: "output", expected: "2 2" },
    wrong: ["3 1", "2 1", "4 0"],
    explanation:
      "The first two lines are whole records. An empty line is not JSON, and the last is cut short, so json.loads raises JSONDecodeError, a ValueError, for both.",
    hints: ["Is an empty string good JSON?", "Is the last line finished?"],
  }),
  written({
    id: "jl-filter",
    concept: "py.json-lines",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "jl-read",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import json
lines = ['{"step": 1, "acc": 0.5}', '{"step": 2, "acc": 0.75}', '{"step": 3, "acc": 0.8}']
steps = [json.loads(line)["step"] for line in lines if json.loads(line)["acc"] > 0.6]
print(steps)
`,
    },
    key: { kind: "output", expected: "[2, 3]" },
    wrong: ["[3]", "[1, 2, 3]", "[0.75, 0.8]"],
    explanation: "Steps 2 and 3 have an accuracy over 0.6, and the comprehension keeps their step numbers.",
    hints: ["Which records have acc over 0.6?", "Which field does the comprehension keep?"],
  }),
  written({
    id: "jl-mean",
    concept: "py.json-lines",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "jl-read",
    prompt: "What number does `mean` hold after this runs?",
    question: {
      kind: "number",
      code: `import json
with open("log.jsonl", "w") as f:
    for step, loss in [(1, 2.5), (2, 2.0), (3, 1.5)]:
        f.write(json.dumps({"step": step, "loss": loss}) + "\\n")
    f.write('{"step": 4, "loss": 1.')
losses = []
with open("log.jsonl") as f:
    for line in f:
        try:
            losses.append(json.loads(line)["loss"])
        except ValueError:
            pass
mean = sum(losses) / len(losses)
`,
    },
    key: { kind: "number", value: 2 },
    explanation: "The last line is cut short and skipped. The other three losses add up to 6.0, and 6.0 / 3 is 2.0.",
    hints: ["Which line cannot be read?", "How many losses are left to average?"],
    run: { value: "mean" },
  }),
  written({
    id: "jl-last-step",
    concept: "py.json-lines",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "jl-read",
    prompt: "What number does `last` hold after this runs?",
    question: {
      kind: "number",
      code: `import json
with open("log.jsonl", "w") as f:
    f.write('{"step": 10, "loss": 2.0}\\n')
with open("log.jsonl", "a") as f:
    f.write('{"step": 20, "loss": 1.8}\\n')
with open("log.jsonl", "a") as f:
    f.write('{"step": 30, "loss":\\n')
last = None
with open("log.jsonl") as f:
    for line in f:
        try:
            last = json.loads(line)["step"]
        except ValueError:
            pass
`,
    },
    key: { kind: "number", value: 20 },
    explanation:
      'The file holds three lines, as "a" adds to it. The third is cut short and raises, which leaves last as it was, so the last step read is 20.',
    hints: ["How many lines does the file hold?", "Which of them can json.loads read?"],
    run: { value: "last" },
  }),
  written({
    id: "jl-write-log-step",
    concept: "py.json-lines",
    mode: "reasoning",
    difficulty: 0,
    slot: "js-write",
    prompt:
      'Define `log_step(name, step, loss)` that adds one line to the end of the file called `name`: the JSON for the dictionary `{"step": step, "loss": loss}`, then a newline. Lines already in the file stay as they were.',
    question: {
      kind: "code",
      fileName: "log_step.py",
      starterCode: `import json


def log_step(name, step, loss):
    pass
`,
      tests: `import json


def test_lines():
    log_step("run.jsonl", 1, 2.5)
    log_step("run.jsonl", 2, 1.75)
    with open("run.jsonl") as f:
        lines = f.read().splitlines()
    expect_equal([json.loads(line) for line in lines], [{"step": 1, "loss": 2.5}, {"step": 2, "loss": 1.75}])


def test_each_line_ends_in_a_newline():
    log_step("one.jsonl", 7, 0.5)
    with open("one.jsonl") as f:
        expect_equal(f.read().endswith("\\n"), True)
`,
    },
    solution: `import json


def log_step(name, step, loss):
    record = {"step": step, "loss": loss}
    with open(name, "a") as f:
        f.write(json.dumps(record) + "\\n")
`,
    hints: [
      "Which mode adds to the end of a file?",
      "json.dumps gives the text of one record; add the newline yourself.",
    ],
  }),
  written({
    id: "jl-write-summary",
    concept: "py.json-lines",
    mode: "reasoning",
    difficulty: 1,
    slot: "js-write",
    prompt:
      'Define `summary(name)` that reads the JSON lines log called `name`, each line a record such as `{"step": 3, "loss": 1.4}`, and returns a dictionary with the number of records read (`"steps"`), the lowest loss (`"best"`) and the loss of the last record read (`"last"`). Skip any line that is not good JSON. Return `None` if no record can be read.',
    question: {
      kind: "code",
      fileName: "summary.py",
      starterCode: `import json


def summary(name):
    return None
`,
      tests: `def make(name, text):
    with open(name, "w") as f:
        f.write(text)


def test_summary():
    make("a.jsonl", '{"step": 1, "loss": 2.5}\\n{"step": 2, "loss": 1.5}\\n{"step": 3, "loss": 1.75}\\n')
    expect_equal(summary("a.jsonl"), {"steps": 3, "best": 1.5, "last": 1.75})


def test_broken_lines_skipped():
    make("b.jsonl", '{"step": 1, "loss": 3.0}\\n\\n{"step": 2, "loss": 2.0}\\n{"step": 3, "lo')
    expect_equal(summary("b.jsonl"), {"steps": 2, "best": 2.0, "last": 2.0})


def test_nothing_read():
    make("c.jsonl", "")
    expect_equal(summary("c.jsonl"), None)
`,
    },
    solution: `import json


def summary(name):
    losses = []
    with open(name) as f:
        for row in f:
            try:
                losses.append(json.loads(row)["loss"])
            except ValueError:  # a broken or empty line
                pass
    if not losses:
        return None
    return {"steps": len(losses), "best": min(losses), "last": losses[-1]}
`,
    hints: [
      "Keep the losses that read, in order, in a list.",
      "json.loads raises a ValueError for a broken line; min and [-1] do the rest.",
    ],
  }),
];
