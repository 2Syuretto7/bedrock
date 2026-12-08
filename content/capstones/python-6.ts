import type { CapstoneSpec } from "./types";

/**
 * Mini-capstone for Files and errors: four small programs that
 * read and write files, catch and raise errors, set bad lines aside and keep
 * data as JSON. Each test writes the files it needs first, in the run's own
 * empty folder, then calls the functions directly.
 */
export const python6: CapstoneSpec = {
  id: "python-6",
  kind: "mini",
  title: "Logs and bad data",
  module: "python-6",
  closes: [
    "py.files-write",
    "py.files-read",
    "py.try-except",
    "py.else-finally",
    "py.raise",
    "py.propagation",
    "py.parse-lines",
    "py.bad-lines",
    "py.json",
    "py.json-lines",
  ],
  minutes: 100,
  dek: "Read a file of readings that has gaps and mistakes in it, check orders line by line and say exactly what is wrong with each bad one, keep a log of events as JSON lines, and save a training report that comes back from JSON just as it went in.",
  brief: [
    "This mini-capstone closes the Files and errors module. It asks you to write, unaided, four small programs that use what the module taught: writing and reading files, catching an error by its name, else and finally, raising an error with a message of your own, how an error travels up through the calls, reading records a line at a time while setting the bad ones aside, and saving data as JSON and JSON lines.",
    "There are four parts:",
    [
      "1. **Readings with gaps.** Numbers read from a file, blank lines passed over, bad lines counted, and numbers written back.",
      "2. **Checking orders.** One function that raises an error naming what is wrong with a line, and one that catches it and carries on.",
      "3. **A log of events.** Events appended to a file as JSON lines, read back past a damaged line, and counted by kind.",
      "4. **A training report.** A report saved as JSON and loaded back, with the whole-number keys and the pair that JSON changes put right.",
    ].join("\n"),
    "Set aside about an hour and forty minutes. Your programs save as you write, so you can leave and come back. Each part shows the tests it must pass, and **Run tests** runs them as often as you like. Every run starts in an empty folder of its own, and each test writes the files it needs before it calls your functions, so your functions must use the file names they are given. The tests call your functions directly, so each must have exactly the name and parameters the part asks for, and must return its answer rather than print it.",
    "**How it is marked.** When you submit, every program's tests run once more on the code you submit. A part passes when all its tests pass, and the capstone passes when every part does.",
    "**If it does not pass yet.** You see which tests failed, part by part, and you can revise and submit again, up to two times. The ideas behind a program that fell short go back into review either way, so Learn helps you make them solid.",
    "**Help.** The tutor gives hints only. It can point you to the idea that matters or suggest an approach, and it never writes any of your code.",
  ].join("\n\n"),
  parts: [
    {
      id: "readings",
      title: "Readings with gaps",
      prompt: [
        "A sensor's readings are kept in a text file, one number to a line, such as `12`, `7.5` or `-3`. Some lines are blank, and a few are mistakes, such as `five` or `12..5`. Write two functions:",
        [
          "- `read_numbers(name)` reads the file called `name` and returns a tuple of two things: a list of the numbers on its lines, as floats, in order, and how many lines were not blank but could not be read as a number. A blank line, or one of spaces only, is neither. If there is no file called `name`, the `FileNotFoundError` must reach whoever called `read_numbers`: do not catch it.",
          "- `save_numbers(name, numbers)` writes the numbers in the list `numbers` to the file called `name`, one to a line, each written as `str` writes it, replacing anything the file held before.",
        ].join("\n"),
        "Then write the file `readings.txt` holding the five lines `12`, `7.5`, an empty line, `five` and `3`, read it with `read_numbers`, and print the total of the numbers and the count of bad lines, separated by a space: `22.5 1`.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "readings.py",
        starterCode: `def read_numbers(name):
    return [], 0


def save_numbers(name, numbers):
    pass
`,
        tests: `def make(name, text):
    with open(name, "w") as f:
        f.write(text)


def test_reads_numbers():
    make("a.txt", "1\\n2.5\\n-4\\n")
    expect_equal(read_numbers("a.txt"), ([1.0, 2.5, -4.0], 0))


def test_blank_and_bad_lines():
    make("b.txt", "\\n  \\n7\\nseven\\n1..2\\n8\\n")
    expect_equal(read_numbers("b.txt"), ([7.0, 8.0], 2))


def test_a_missing_file_is_not_caught():
    with expect_raises(FileNotFoundError):
        read_numbers("nowhere.txt")


def test_save_then_read_back():
    make("c.txt", "old line\\n")
    save_numbers("c.txt", [3.5, 10, -1])
    with open("c.txt") as f:
        expect_equal(f.read(), "3.5\\n10\\n-1\\n")
    expect_equal(read_numbers("c.txt"), ([3.5, 10.0, -1.0], 0))


def test_line():
    expect_equal(output(), "22.5 1\\n")
`,
        concepts: ["py.files-read", "py.files-write", "py.try-except", "py.bad-lines", "py.propagation"],
      },
      solution: `def read_numbers(name):
    numbers = []
    bad = 0
    with open(name) as f:
        for line in f:
            text = line.strip()
            if text == "":
                continue
            try:
                numbers.append(float(text))
            except ValueError:
                bad += 1
    return numbers, bad


def save_numbers(name, numbers):
    with open(name, "w") as f:
        for number in numbers:
            f.write(str(number) + "\\n")


with open("readings.txt", "w") as f:
    f.write("12\\n7.5\\n\\nfive\\n3\\n")
numbers, bad = read_numbers("readings.txt")
print(sum(numbers), bad)
`,
    },
    {
      id: "orders",
      title: "Checking orders",
      prompt: [
        "Orders arrive as lines of text, each an item, a quantity and a price, separated by commas, such as `tea,3,2.50`. Write two functions:",
        [
          '- `parse_order(line)` returns a tuple of the item, with spaces round it stripped, the quantity as an int and the price as a float, so `parse_order("tea,3,2.50")` is `("tea", 3, 2.5)`. When the line is wrong it raises a `ValueError` whose message says what is wrong, exactly as follows, checked in this order: `expected 3 fields, got 2` (with the number of fields the line has) when it does not have three; `bad quantity: x` (with the quantity as written, stripped) when the quantity is not a whole number of 1 or more; and `bad price: x` (with the price as written, stripped) when the price is not a number or is below 0.',
          "- `load_orders(lines)` takes a list of lines and returns a tuple of two lists: the orders `parse_order` made from the good lines, in order, and, for each bad line, a pair of its line number, counting from 1, and the message of its error. It must not stop at a bad line, and must catch only `ValueError`.",
        ].join("\n"),
        'Then print what `load_orders(["tea,3,2.50", "cake,two,4", "jam,1"])` gives:',
        "```\n([('tea', 3, 2.5)], [(2, 'bad quantity: two'), (3, 'expected 3 fields, got 2')])\n```",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "orders.py",
        starterCode: `def parse_order(line):
    return ("", 0, 0.0)


def load_orders(lines):
    return [], []
`,
        tests: `def message(line):
    try:
        parse_order(line)
    except ValueError as problem:
        return str(problem)
    return "no error"


def test_good_lines():
    expect_equal(parse_order("tea,3,2.50"), ("tea", 3, 2.5))
    expect_equal(parse_order(" big cake ,12, 0"), ("big cake", 12, 0.0))


def test_each_message():
    expect_equal(message("tea,3"), "expected 3 fields, got 2")
    expect_equal(message("a,1,2,3"), "expected 3 fields, got 4")
    expect_equal(message("tea,0,2"), "bad quantity: 0")
    expect_equal(message("tea, 2.5 ,2"), "bad quantity: 2.5")
    expect_equal(message("tea,1,free"), "bad price: free")
    expect_equal(message("tea,1,-2"), "bad price: -2")


def test_load_goes_on_past_bad_lines():
    lines = ["a,1,1", "b,x,1", "c,2,2", "d"]
    expect_equal(load_orders(lines), ([("a", 1, 1.0), ("c", 2, 2.0)], [(2, "bad quantity: x"), (4, "expected 3 fields, got 1")]))
    expect_equal(load_orders([]), ([], []))


def test_only_value_errors_are_caught():
    with expect_raises(AttributeError):
        load_orders([None])


def test_line():
    expect_equal(output(), "([('tea', 3, 2.5)], [(2, 'bad quantity: two'), (3, 'expected 3 fields, got 2')])\\n")
`,
        concepts: ["py.raise", "py.propagation", "py.try-except", "py.else-finally", "py.parse-lines", "py.bad-lines"],
      },
      solution: `def parse_order(line):
    fields = line.split(",")
    if len(fields) != 3:
        raise ValueError(f"expected 3 fields, got {len(fields)}")
    item, quantity, price = [field.strip() for field in fields]
    try:
        count = int(quantity)
    except ValueError:
        raise ValueError(f"bad quantity: {quantity}")
    if count < 1:
        raise ValueError(f"bad quantity: {quantity}")
    try:
        cost = float(price)
    except ValueError:
        raise ValueError(f"bad price: {price}")
    if cost < 0:
        raise ValueError(f"bad price: {price}")
    return item, count, cost


def load_orders(lines):
    orders = []
    problems = []
    for number, line in enumerate(lines, 1):
        try:
            order = parse_order(line)
        except ValueError as problem:
            problems.append((number, str(problem)))
        else:
            orders.append(order)
    return orders, problems


print(load_orders(["tea,3,2.50", "cake,two,4", "jam,1"]))
`,
    },
    {
      id: "log",
      title: "A log of events",
      prompt: [
        'A long training run keeps a log of events in a file, one JSON object to a line, each with a `kind` such as `"start"`, `"step"` or `"stop"`. Write three functions:',
        [
          "- `append_event(name, event)` adds the dictionary `event` to the end of the file called `name` as one line of JSON, keeping what the file already holds, and making the file if there is none.",
          "- `read_events(name)` returns a list of the dictionaries in the file, in order. A line that is blank or not valid JSON, such as one cut short when the run stopped, is passed over. If there is no file yet, it returns an empty list.",
          "- `count_kinds(events)` returns a dictionary from each `kind` to how many of the events have it, in the order the kinds first come.",
        ].join("\n"),
        'Then append `{"kind": "start"}`, `{"kind": "step", "loss": 2.5}` and `{"kind": "step", "loss": 1.75}` to `run.jsonl`, and print the counts of the events read back: `{\'start\': 1, \'step\': 2}`.',
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "log.py",
        starterCode: `import json


def append_event(name, event):
    pass


def read_events(name):
    return []


def count_kinds(events):
    return {}
`,
        tests: `import json


def test_append_keeps_what_is_there():
    append_event("t.jsonl", {"kind": "start", "lr": 0.1})
    append_event("t.jsonl", {"kind": "stop"})
    with open("t.jsonl") as f:
        lines = f.read().splitlines()
    expect_equal(len(lines), 2)
    expect_equal(json.loads(lines[0]), {"kind": "start", "lr": 0.1})


def test_read_back_in_order():
    append_event("r.jsonl", {"kind": "step", "loss": 3})
    append_event("r.jsonl", {"kind": "step", "loss": 2})
    expect_equal(read_events("r.jsonl"), [{"kind": "step", "loss": 3}, {"kind": "step", "loss": 2}])


def test_damaged_lines_are_passed_over():
    with open("d.jsonl", "w") as f:
        f.write('{"kind": "start"}\\n\\n{"kind": "st\\n{"kind": "stop"}\\n')
    expect_equal(read_events("d.jsonl"), [{"kind": "start"}, {"kind": "stop"}])


def test_no_file_yet():
    expect_equal(read_events("missing.jsonl"), [])


def test_count_kinds():
    events = [{"kind": "b"}, {"kind": "a", "x": 1}, {"kind": "b"}]
    expect_equal(count_kinds(events), {"b": 2, "a": 1})
    expect_equal(list(count_kinds(events)), ["b", "a"])
    expect_equal(count_kinds([]), {})


def test_line():
    expect_equal(output(), "{'start': 1, 'step': 2}\\n")
`,
        concepts: ["py.json-lines", "py.json", "py.files-write", "py.files-read", "py.try-except", "py.bad-lines"],
      },
      solution: `import json


def append_event(name, event):
    with open(name, "a") as f:
        f.write(json.dumps(event) + "\\n")


def read_events(name):
    try:
        with open(name) as f:
            lines = f.read().splitlines()
    except FileNotFoundError:
        return []
    events = []
    for line in lines:
        try:
            events.append(json.loads(line))
        except json.JSONDecodeError:
            continue
    return events


def count_kinds(events):
    counts = {}
    for event in events:
        counts[event["kind"]] = counts.get(event["kind"], 0) + 1
    return counts


append_event("run.jsonl", {"kind": "start"})
append_event("run.jsonl", {"kind": "step", "loss": 2.5})
append_event("run.jsonl", {"kind": "step", "loss": 1.75})
print(count_kinds(read_events("run.jsonl")))
`,
    },
    {
      id: "report",
      title: "A training report",
      prompt: [
        "At the end of a run, a report is kept as a dictionary such as this one, with a name, the loss after each epoch keyed by the epoch's number, and the best epoch with its loss as a tuple:",
        '```\n{"name": "tiny", "losses": {1: 2.5, 2: 1.9, 3: 2.1}, "best": (2, 1.9)}\n```',
        "JSON has no tuples and no whole-number keys, so `json` turns the tuple into a list and the keys into strings. Write three functions:",
        [
          "- `best_epoch(losses)` returns a tuple of the epoch with the lowest loss in the dictionary `losses`, and that loss; the first such epoch on a tie. An empty dictionary raises a `ValueError` with the message `no losses`.",
          "- `save_report(name, report)` writes the report to the file called `name` as JSON, with `json.dump`.",
          "- `load_report(name)` reads the file back with `json.load` and returns the report as it was saved: the keys of `losses` as ints again, and `best` as a tuple again.",
        ].join("\n"),
        "Then build the report above from its losses, with `best_epoch`, save it to `report.json`, load it back, and print whether the loaded report equals the one you saved: `True`.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "report.py",
        starterCode: `import json


def best_epoch(losses):
    return (0, 0.0)


def save_report(name, report):
    pass


def load_report(name):
    return {}
`,
        tests: `import json


def test_best_epoch():
    expect_equal(best_epoch({1: 2.5, 2: 1.9, 3: 2.1}), (2, 1.9))
    expect_equal(best_epoch({5: 1.0, 7: 1.0}), (5, 1.0))
    try:
        best_epoch({})
    except ValueError as problem:
        expect_equal(str(problem), "no losses")
    else:
        expect_equal("no error", "ValueError")


def test_saved_as_json():
    save_report("s.json", {"name": "x", "losses": {1: 0.5}, "best": (1, 0.5)})
    with open("s.json") as f:
        expect_equal(json.load(f), {"name": "x", "losses": {"1": 0.5}, "best": [1, 0.5]})


def test_comes_back_as_it_went_in():
    report = {"name": "big", "losses": {1: 3.0, 2: 2.0, 10: 1.5}, "best": (10, 1.5)}
    save_report("b.json", report)
    loaded = load_report("b.json")
    expect_equal(loaded, report)
    expect_equal(type(loaded["best"]), tuple)
    expect_equal(sorted(loaded["losses"]), [1, 2, 10])


def test_line():
    expect_equal(output(), "True\\n")
`,
        concepts: ["py.json", "py.files-write", "py.files-read", "py.raise"],
      },
      solution: `import json


def best_epoch(losses):
    if len(losses) == 0:
        raise ValueError("no losses")
    best = None
    for epoch, loss in losses.items():
        if best is None or loss < best[1]:
            best = (epoch, loss)
    return best


def save_report(name, report):
    with open(name, "w") as f:
        json.dump(report, f)


def load_report(name):
    with open(name) as f:
        report = json.load(f)
    report["losses"] = {int(epoch): loss for epoch, loss in report["losses"].items()}
    report["best"] = tuple(report["best"])
    return report


losses = {1: 2.5, 2: 1.9, 3: 2.1}
report = {"name": "tiny", "losses": losses, "best": best_epoch(losses)}
save_report("report.json", report)
print(load_report("report.json") == report)
`,
    },
  ],
};
