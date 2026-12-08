import { pytestCatches } from "@/content/make";
import type { CapstoneSpec } from "./types";

const TICKET = `def ticket_price(age):
    if age < 5:
        return 0
    if age < 16:
        return 50
    if age < 60:
        return 100
    return 60`;

const SPLIT = `def split_bill(total, people):
    if people < 1:
        raise ValueError("people must be at least 1")
    return total / people`;

const LEDGER = `import pytest


class Ledger:
    def __init__(self):
        self.items = []

    def add(self, name, amount):
        self.items.append((name, amount))

    def total(self):
        return sum(amount for name, amount in self.items)

    def save(self, path):
        with open(path, "w") as f:
            for name, amount in self.items:
                f.write(f"{name},{amount}\\n")

    def report(self):
        print(f"{len(self.items)} items, total {self.total()}")


def load(path):
    ledger = Ledger()
    with open(path) as f:
        for line in f:
            name, amount = line.strip().split(",")
            ledger.add(name, int(amount))
    return ledger`;

const FEE_TESTS = `def test_on_time():
    assert fee(0) == 0


def test_first_week():
    assert fee(3) == 30


def test_after_a_week():
    assert fee(12) == 170


def test_capped():
    assert fee(40) == 300`;

/**
 * Mini-capstone for Testing with pytest: four test files. Each
 * part is marked by running the learner's tests with pytest, on the right
 * code and on versions with a bug planted in them, which the tests must
 * catch, as the module's code questions are.
 */
export const python8: CapstoneSpec = {
  id: "python-8",
  kind: "mini",
  title: "Tests that catch bugs",
  module: "python-8",
  closes: [
    "py.test-functions",
    "py.pytest-report",
    "py.pytest-raises",
    "py.pytest-approx",
    "py.parametrize",
    "py.test-cases",
    "py.fixtures",
    "py.builtin-fixtures",
    "py.tdd",
    "py.mutants",
  ],
  minutes: 100,
  dek: "Test ticket prices at every boundary with one parametrized test, pin down an error and a sum of floats, give every test a fresh ledger with a file and a printout to check, and work out a fine from tests written first, then catch the mutant they let through.",
  brief: [
    "This mini-capstone closes the Testing with pytest module. It asks you to do, unaided, what the module taught: write test functions that pytest finds and runs, read its report, check that code raises the right error and that floats are close enough, write many cases as one parametrized test, chosen at the boundaries where bugs hide, give each test what it needs with fixtures, tmp_path and capsys among them, write code to tests written first, and judge tests by the planted bugs they catch.",
    "There are four parts:",
    [
      "1. **Ticket prices.** One parametrized test, with cases at every boundary, that catches each wrong version of a price list.",
      "2. **Splitting a bill.** A test that an error is raised, with its message, and a test of a sum of floats that exact equality gets wrong.",
      "3. **A fresh ledger.** A fixture that gives every test a ledger of its own, and tests that save it to a file and read what it prints.",
      "4. **Tests first.** A fine worked out from tests that were written before it, and a test of your own that catches a mutant they let through.",
    ].join("\n"),
    "Set aside about an hour and forty minutes. Your files save as you write, so you can leave and come back. Each part is a test file: **Run tests** runs it with pytest, shows pytest's report, and then checks your tests the way the part describes, by running them on versions of the code with a bug planted in each. A good test passes on the right code and fails on a wrong one. Keep the names the part gives you, as the checks look for them.",
    "**How it is marked.** When you submit, every file's checks run once more on the code you submit. A part passes when all its checks pass, and the capstone passes when every part does.",
    "**If it does not pass yet.** You see which checks failed, part by part, and you can revise and submit again, up to two times. The ideas behind a part that fell short go back into review either way, so Learn helps you make them solid.",
    "**Help.** The tutor gives hints only. It can point you to the idea that matters or suggest an approach, and it never writes any of your code.",
  ].join("\n\n"),
  parts: [
    {
      id: "tickets",
      title: "Ticket prices",
      prompt: [
        "A museum charges by age: under 5 go free, 5 to 15 pay 50 rupees, 16 to 59 pay 100, and 60 and over pay 60. The file holds `ticket_price(age)`, which gets this right. Below it, write one test function marked `@pytest.mark.parametrize` that checks `ticket_price` on at least 8 ages, each with the price it should give.",
        "Choose the ages so that your test passes on this `ticket_price` and fails on each of these wrong versions: one that lets 5-year-olds in free, one that charges 15-year-olds the full fare, one that gives the lower fare only from 61, one that charges children 40 rupees, and one that charges those 60 and over the full fare. Leave `ticket_price` as it is.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "test_tickets.py",
        starterCode: `import pytest


${TICKET}


# Write your parametrized test below.
`,
        tests: pytestCatches(
          "ticket_price",
          TICKET,
          [
            {
              why: "lets 5-year-olds in free",
              code: TICKET.replace("if age < 5:", "if age <= 5:"),
            },
            {
              why: "charges 15-year-olds the full fare",
              code: TICKET.replace("if age < 16:", "if age < 15:"),
            },
            {
              why: "gives the lower fare only from 61",
              code: TICKET.replace("if age < 60:", "if age <= 60:"),
            },
            {
              why: "charges children 40",
              code: TICKET.replace("return 50", "return 40"),
            },
            {
              why: "charges those 60 and over the full fare",
              code: TICKET.replace(/return 60$/, "return 100"),
            },
          ],
          8,
          { parametrized: true },
        ),
        concepts: ["py.parametrize", "py.test-cases", "py.test-functions"],
      },
      solution: `import pytest


${TICKET}


@pytest.mark.parametrize(
    "age, price",
    [
        (0, 0),
        (4, 0),
        (5, 50),
        (15, 50),
        (16, 100),
        (59, 100),
        (60, 60),
        (90, 60),
    ],
)
def test_ticket_price(age, price):
    assert ticket_price(age) == price
`,
    },
    {
      id: "bill",
      title: "Splitting a bill",
      prompt: [
        "`split_bill(total, people)` shares a bill equally. With fewer than 1 person it raises a `ValueError` whose message says the people must be at least 1. Below it, write:",
        [
          "- `test_three_ways`, which checks that splitting 0.3 between 3 people gives 0.1. Exact equality fails here, as `0.3 / 3` is not exactly 0.1 in floats, so compare in the way the module taught.",
          "- `test_no_people`, which checks that splitting 10 between 0 people raises a `ValueError` whose message contains `at least 1`.",
          "- at least one more test of your own.",
        ].join("\n"),
        "Your tests must pass on this `split_bill`, and catch a version that divides by zero instead of raising, one that raises a `ValueError` with another message, and one whose answers are a paisa out. Leave `split_bill` as it is.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "test_bill.py",
        starterCode: `import pytest


${SPLIT}


# Write your tests below.
`,
        tests: `${pytestCatches("split_bill", SPLIT, [
          {
            why: "divides by zero instead of raising ValueError",
            code: `def split_bill(total, people):
    return total / people`,
          },
          {
            why: "raises ValueError with another message",
            code: SPLIT.replace('"people must be at least 1"', '"no one to pay"'),
          },
          {
            why: "is a paisa out",
            code: SPLIT.replace("return total / people", "return total / people + 0.01"),
          },
        ])}

def test_the_two_named_tests_are_there_and_pass():
    outcomes = run_pytest(show=False)
    for name in ["test_three_ways", "test_no_people"]:
        expect_equal(outcomes.get(name), "passed", f"{name} is there, and passes")
`,
        concepts: ["py.pytest-raises", "py.pytest-approx", "py.pytest-report"],
      },
      solution: `import pytest


${SPLIT}


def test_three_ways():
    assert split_bill(0.3, 3) == pytest.approx(0.1)


def test_no_people():
    with pytest.raises(ValueError, match="at least 1"):
        split_bill(10, 0)


def test_two_people():
    assert split_bill(250, 2) == 125
`,
    },
    {
      id: "ledger",
      title: "A fresh ledger",
      prompt: [
        "The file holds a `Ledger` class, which keeps a list of items, each a name and an amount, and a function `load(path)` that reads a saved ledger back. Below them, write:",
        [
          '- a fixture `ledger` that gives each test a new `Ledger` with two items already added: `("tea", 5)` and `("cake", 10)`;',
          '- `test_add(ledger)`, which adds `("jam", 3)` and checks that the total is then 18;',
          "- `test_save_and_load(ledger, tmp_path)`, which saves the ledger to a file in `tmp_path`, loads it back with `load`, and checks that the items are the same;",
          "- `test_report(ledger, capsys)`, which calls `report()` and checks that it printed exactly `2 items, total 15` and a new line.",
        ].join("\n"),
        "Your tests must pass on this code whatever order they run in, and catch a `save` that leaves out the last item, a `report` that prints the total without the count, an `add` that replaces the items instead of adding to them, and a `load` that skips the first line. Leave the class and `load` as they are.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "test_ledger.py",
        starterCode: `${LEDGER}


# Write your fixture and tests below.
`,
        tests: `import inspect


class _SavesAllButTheLast(Ledger):
    def save(self, path):
        with open(path, "w") as f:
            for name, amount in self.items[:-1]:
                f.write(f"{name},{amount}\\n")


class _ReportsNoCount(Ledger):
    def report(self):
        print(f"total {self.total()}")


class _AddReplaces(Ledger):
    def add(self, name, amount):
        self.items = [(name, amount)]


def _loads_all_but_the_first(path):
    kept = load(path)
    kept.items = kept.items[1:]
    return kept


def test_the_three_tests_pass():
    outcomes = run_pytest()
    for name in ["test_add", "test_save_and_load", "test_report"]:
        expect_equal(outcomes.get(name), "passed", f"{name} is there, and passes")
    expect_equal({n: o for n, o in outcomes.items() if o != "passed"}, {})


def test_each_test_asks_for_the_ledger():
    for name in ["test_add", "test_save_and_load", "test_report"]:
        expect_equal("ledger" in inspect.signature(globals()[name]).parameters, True, f"{name} names ledger")


def test_they_ask_for_tmp_path_and_capsys():
    expect_equal("tmp_path" in inspect.signature(globals()["test_save_and_load"]).parameters, True, "test_save_and_load names tmp_path")
    expect_equal("capsys" in inspect.signature(globals()["test_report"]).parameters, True, "test_report names capsys")


def test_they_catch_a_save_that_leaves_out_the_last_item():
    outcomes = run_pytest(swap={"Ledger": _SavesAllButTheLast}, show=False)
    expect_equal(any(o != "passed" for o in outcomes.values()), True, "No test fails when save leaves out the last item")


def test_they_catch_a_report_with_no_count():
    outcomes = run_pytest(swap={"Ledger": _ReportsNoCount}, show=False)
    expect_equal(any(o != "passed" for o in outcomes.values()), True, "No test fails when report prints no count")


def test_they_catch_an_add_that_replaces():
    outcomes = run_pytest(swap={"Ledger": _AddReplaces}, show=False)
    expect_equal(any(o != "passed" for o in outcomes.values()), True, "No test fails when add replaces the items")


def test_they_catch_a_load_that_skips_the_first_line():
    outcomes = run_pytest(swap={"load": _loads_all_but_the_first}, show=False)
    expect_equal(any(o != "passed" for o in outcomes.values()), True, "No test fails when load skips the first line")
`,
        concepts: ["py.fixtures", "py.builtin-fixtures", "py.test-functions"],
      },
      solution: `${LEDGER}


@pytest.fixture
def ledger():
    fresh = Ledger()
    fresh.add("tea", 5)
    fresh.add("cake", 10)
    return fresh


def test_add(ledger):
    ledger.add("jam", 3)
    assert ledger.total() == 18


def test_save_and_load(ledger, tmp_path):
    path = tmp_path / "ledger.csv"
    ledger.save(path)
    assert load(path).items == ledger.items


def test_report(ledger, capsys):
    ledger.report()
    assert capsys.readouterr().out == "2 items, total 15\\n"
`,
    },
    {
      id: "fine",
      title: "Tests first",
      prompt: [
        "A library's fine is 10 rupees for each of the first 7 days a book is late and 20 rupees for each day after that, but never more than 300 rupees in all. The four tests in the file were written first. Write `fee(days_late)` so that they pass. Write the whole rule: **Run tests** also tries your `fee` on days the four tests do not name.",
        "Then, this version passes all four tests, yet it is wrong:",
        "```python\ndef fee(days_late):\n    if days_late > 20:\n        return 300\n    return 10 * min(days_late, 7) + 20 * max(days_late - 7, 0)\n```",
        "Add a test of your own, with a name of your choosing, that passes on your `fee` and fails on this one. Keep the four tests as they are.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "test_fine.py",
        starterCode: `def fee(days_late):
    pass


${FEE_TESTS}
`,
        tests: `def _capped_by_days(days_late):
    if days_late > 20:
        return 300
    return 10 * min(days_late, 7) + 20 * max(days_late - 7, 0)


def test_the_four_tests_are_kept_and_pass():
    outcomes = run_pytest()
    for name in ["test_on_time", "test_first_week", "test_after_a_week", "test_capped"]:
        expect_equal(outcomes.get(name), "passed", f"{name} is kept, and passes")
    expect_equal({n: o for n, o in outcomes.items() if o != "passed"}, {})


def test_there_is_a_test_of_your_own():
    outcomes = run_pytest(show=False)
    expect_equal(len(outcomes) >= 5, True, f"pytest found {len(outcomes)} tests")


def test_fee_on_days_the_tests_do_not_name():
    for days, expected in [(1, 10), (7, 70), (8, 90), (18, 290), (19, 300), (100, 300)]:
        expect_equal(fee(days), expected, f"fee({days})")


def test_they_catch_the_fee_capped_by_days():
    outcomes = run_pytest(swap={"fee": _capped_by_days}, show=False)
    expect_equal(any(o != "passed" for o in outcomes.values()), True, "No test fails on the version capped after day 20")
`,
        concepts: ["py.tdd", "py.mutants", "py.test-cases"],
      },
      solution: `def fee(days_late):
    total = 10 * min(days_late, 7) + 20 * max(days_late - 7, 0)
    return min(total, 300)


${FEE_TESTS}


def test_the_cap_starts_when_the_fine_passes_300():
    assert fee(18) == 290
    assert fee(19) == 300
`,
    },
  ],
};
