import type { CapstoneSpec } from "./types";

/**
 * Mini-capstone for Python 3, Conditions and loops: four short programs
 * that choose a path, repeat until done, stop or skip at the right moment,
 * and count what a loop inside a loop does, each marked by its tests.
 */
export const python3: CapstoneSpec = {
  id: "python-3",
  kind: "mini",
  title: "Loops that know when to stop",
  module: "python-3",
  closes: [
    "py.if",
    "py.elif",
    "py.while",
    "py.accumulator",
    "py.for",
    "py.range",
    "py.break-continue",
    "py.search",
    "py.nested-loops",
    "py.loop-counting",
  ],
  minutes: 75,
  dek: "Price electricity in slabs, count the months to a savings goal, read a sensor that misses readings, and find the number with the most divisors.",
  brief: [
    "This mini-capstone closes Python 3. It asks you to write, unaided, four small programs that use what the module taught: choosing a path with if, elif and else, repeating with while and for, counting with range, skipping with continue, stopping early with break, searching, and loops inside loops.",
    "There are four parts:",
    [
      "1. **A bill in slabs.** if, elif and else, inside a for loop over a range.",
      "2. **Saving up.** A while loop that cannot know in advance how long it will run, with running totals kept as it goes.",
      "3. **A sensor with gaps.** continue to skip what is missing, a running total, the best so far, and break at the first match.",
      "4. **The most divisors.** A loop inside a loop, and a count of how many times the inner one ran.",
    ].join("\n"),
    "Set aside about an hour and a quarter. Your programs save as you write, so you can leave and come back. Each part shows the tests it must pass, and **Run tests** runs them as often as you like.",
    "**How it is marked.** When you submit, every program's tests run once more on the code you submit. A part passes when all its tests pass, and the capstone passes when every part does.",
    "**If it does not pass yet.** You see which tests failed, part by part, and you can revise and submit again, up to two times. The ideas behind a program that fell short go back into review either way, so Learn helps you make them solid.",
    "**Help.** The tutor gives hints only. It can point you to the idea that matters or suggest an approach, and it never writes any of your code.",
  ].join("\n\n"),
  parts: [
    {
      id: "slabs",
      title: "A bill in slabs",
      prompt: [
        "Electricity is charged in slabs: each of the first 100 units costs `first_rate` rupees, each of the next 100 costs `second_rate`, and every unit after 200 costs `third_rate`. With a for loop over a range, go through 0, 50, 100 and so on up to 400 units, set `bill` to the bill for that many units with if, elif and else, and print one line for each:",
        "```\n0 units: Rs 0\n50 units: Rs 150\n100 units: Rs 300\n150 units: Rs 550\n200 units: Rs 800\n250 units: Rs 1200\n300 units: Rs 1600\n350 units: Rs 2000\n400 units: Rs 2400\n```",
        "Work every bill out from the three rates, so that new rates would give their own table. Name the loop variable `units`.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "slabs.py",
        starterCode: `# Rupees per unit in each slab.
first_rate = 3
second_rate = 5
third_rate = 8
`,
        tests: `def test_rates_unchanged():
    expect_equal((first_rate, second_rate, third_rate), (3, 5, 8))


def test_last_pass():
    expect_equal((units, bill), (400, 2400))


def test_table():
    expect_equal(
        output(),
        "0 units: Rs 0\\n"
        "50 units: Rs 150\\n"
        "100 units: Rs 300\\n"
        "150 units: Rs 550\\n"
        "200 units: Rs 800\\n"
        "250 units: Rs 1200\\n"
        "300 units: Rs 1600\\n"
        "350 units: Rs 2000\\n"
        "400 units: Rs 2400\\n",
    )
`,
        concepts: ["py.if", "py.elif", "py.for", "py.range"],
      },
      solution: `# Rupees per unit in each slab.
first_rate = 3
second_rate = 5
third_rate = 8

for units in range(0, 401, 50):
    if units <= 100:
        bill = units * first_rate
    elif units <= 200:
        bill = 100 * first_rate + (units - 100) * second_rate
    else:
        bill = 100 * first_rate + 100 * second_rate + (units - 200) * third_rate
    print(f"{units} units: Rs {bill}")
`,
    },
    {
      id: "saving",
      title: "Saving up",
      prompt: [
        "Priya saves `first` rupees in her first month, and each month after that she saves `rise` rupees more than the month before. With a while loop, find how many months it takes for her savings to reach at least `goal`. Keep `months`, the number of months, `total`, what she has saved by then, and `last_saving`, what she saved in the last of those months. Then print:",
        "```\nRs 21000 saved in 21 months. The last month's saving was Rs 1500.\n```",
        "Work everything out from the three amounts: different amounts should give their own line.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "saving.py",
        starterCode: `# What Priya saves, in rupees.
first = 500
rise = 50
goal = 20000
`,
        tests: `def test_amounts_unchanged():
    expect_equal((first, rise, goal), (500, 50, 20000))


def test_months_and_total():
    expect_equal((months, total), (21, 21000))


def test_last_saving():
    expect_equal(last_saving, 1500)


def test_line():
    expect_equal(output(), "Rs 21000 saved in 21 months. The last month's saving was Rs 1500.\\n")
`,
        concepts: ["py.while", "py.accumulator"],
      },
      solution: `# What Priya saves, in rupees.
first = 500
rise = 50
goal = 20000

months = 0
total = 0
saving = first
while total < goal:
    total = total + saving
    last_saving = saving
    saving = saving + rise
    months = months + 1
print(f"Rs {total} saved in {months} months. The last month's saving was Rs {last_saving}.")
`,
    },
    {
      id: "sensor",
      title: "A sensor with gaps",
      prompt: [
        "A sensor sends one digit a minute, from 1 to 9, and a `0` where it missed a reading. Go through `readings` once, skipping each `0` with continue, and set `taken` to how many real readings there were, `total` to their sum, and `highest` to the largest. Then, with a second loop that stops with break, set `first_nine` to the position of the first `9`, counting from 0, or leave it `None` if there is none. Print:",
        "```\nReadings taken: 8 of 10, total 37, highest 9\nFirst 9 at position 6\n```",
        "Work everything out from `readings`: a different string should give its own lines.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "sensor.py",
        starterCode: `# One digit a minute; 0 means the sensor missed a reading.
readings = "5307419062"
first_nine = None
`,
        tests: `def test_readings_unchanged():
    expect_equal(readings, "5307419062")


def test_counts():
    expect_equal((taken, total, highest), (8, 37, 9))


def test_first_nine():
    expect_equal(first_nine, 6)


def test_lines():
    expect_equal(output(), "Readings taken: 8 of 10, total 37, highest 9\\nFirst 9 at position 6\\n")
`,
        concepts: ["py.break-continue", "py.search", "py.accumulator", "py.for"],
      },
      solution: `# One digit a minute; 0 means the sensor missed a reading.
readings = "5307419062"
first_nine = None

taken = 0
total = 0
highest = 0
for ch in readings:
    if ch == "0":
        continue
    value = int(ch)
    taken = taken + 1
    total = total + value
    if value > highest:
        highest = value

for i in range(len(readings)):
    if readings[i] == "9":
        first_nine = i
        break
print(f"Readings taken: {taken} of {len(readings)}, total {total}, highest {highest}")
print(f"First 9 at position {first_nine}")
`,
    },
    {
      id: "divisors",
      title: "The most divisors",
      prompt: [
        "For each whole number `n` from 1 to `limit`, count its divisors with an inner loop that tries every `d` from 1 to `n`. Keep `best`, the number with the most divisors, taking the smallest when several tie, and `most`, how many it has. Count in `passes` how many times the inner loop's body runs in all. Then print:",
        "```\n60 has 12 divisors, the most of any number up to 100.\nThe inner loop ran 5050 times.\n```",
        "Work everything out from `limit`: a different limit should give its own lines.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "divisors.py",
        starterCode: `# Search every number up to here.
limit = 100
`,
        tests: `def test_limit_unchanged():
    expect_equal(limit, 100)


def test_best():
    expect_equal((best, most), (60, 12))


def test_passes():
    expect_equal(passes, 5050)


def test_lines():
    expect_equal(
        output(),
        "60 has 12 divisors, the most of any number up to 100.\\n"
        "The inner loop ran 5050 times.\\n",
    )
`,
        concepts: ["py.nested-loops", "py.loop-counting", "py.search", "py.range"],
      },
      solution: `# Search every number up to here.
limit = 100

best = 0
most = 0
passes = 0
for n in range(1, limit + 1):
    count = 0
    for d in range(1, n + 1):
        passes = passes + 1
        if n % d == 0:
            count = count + 1
    if count > most:
        best = n
        most = count
print(f"{best} has {most} divisors, the most of any number up to {limit}.")
print(f"The inner loop ran {passes} times.")
`,
    },
  ],
};
