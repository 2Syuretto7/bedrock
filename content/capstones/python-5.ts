import type { CapstoneSpec } from "./types";

/**
 * Mini-capstone for Lists, dictionaries and strings: four small
 * programs on text and tables, each tested by calling its functions
 * directly. They split and join text, count with a dictionary, change a
 * list in place or return a new one, parse rows into tuples, and step a
 * grid of lists without letting its rows share.
 */
export const python5: CapstoneSpec = {
  id: "python-5",
  kind: "mini",
  title: "Text, tables and grids",
  module: "python-5",
  closes: [
    "py.lists",
    "py.list-loops",
    "py.list-methods",
    "py.aliasing",
    "py.split-join",
    "py.comprehensions",
    "py.dicts",
    "py.dict-loops",
    "py.tuples",
    "py.nested",
  ],
  minutes: 100,
  dek: "Count the words of a sentence, curve a list of marks without spoiling it, read a table of marks into tuples and averages, and step Conway's Game of Life on a grid of lists.",
  brief: [
    "This mini-capstone closes the Lists, dictionaries and strings module. It asks you to write, unaided, four small programs that use what the module taught: lists and the loops that build them, changing a list where it stands or returning a new one, split and join, comprehensions, dictionaries and the loops over them, tuples, and lists inside lists.",
    "There are four parts:",
    [
      "1. **Counting words.** Text split into words, counted in a dictionary, and the commonest word returned as a pair.",
      "2. **Curving the marks.** One function that returns a new list and one that changes its list where it stands.",
      "3. **A table of marks.** Rows of text read into tuples, then averages and a column worked out from them.",
      "4. **The Game of Life.** A grid of lists, its neighbours counted, and the next generation built row by row.",
    ].join("\n"),
    "Set aside about an hour and three quarters. Your programs save as you write, so you can leave and come back. Each part shows the tests it must pass, and **Run tests** runs them as often as you like. The tests call your functions directly, so each function must have exactly the name and parameters the part asks for, and must return its answer rather than print it.",
    "**How it is marked.** When you submit, every program's tests run once more on the code you submit. A part passes when all its tests pass, and the capstone passes when every part does.",
    "**If it does not pass yet.** You see which tests failed, part by part, and you can revise and submit again, up to two times. The ideas behind a program that fell short go back into review either way, so Learn helps you make them solid.",
    "**Help.** The tutor gives hints only. It can point you to the idea that matters or suggest an approach, and it never writes any of your code.",
  ].join("\n\n"),
  parts: [
    {
      id: "words",
      title: "Counting words",
      prompt: [
        "The text in this part holds only letters and spaces. Write three functions:",
        [
          '- `words(text)` returns the list of the words of `text`, each in small letters, so `words("The  cat")` is `["the", "cat"]`.',
          "- `counts(text)` returns a dictionary from each word of `text`, in small letters, to how many times it comes, with the words in the order they first come. Use `words`.",
          "- `most_common(table)` takes a dictionary like the one `counts` returns and returns a tuple of the word with the largest count and that count. On a tie, it returns the word that comes first in the dictionary. An empty dictionary gives `(None, 0)`.",
        ].join("\n"),
        'Then, for the sentence `"The cat and the hat and the bat sat on the mat"`, print the commonest word and its count, unpacked from the tuple, as `the 4`.',
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "words.py",
        starterCode: `def words(text):
    return []


def counts(text):
    return {}


def most_common(table):
    return (None, 0)
`,
        tests: `def test_words():
    expect_equal(words("The  cat"), ["the", "cat"])
    expect_equal(words("  A b C "), ["a", "b", "c"])
    expect_equal(words(""), [])


def test_counts():
    expect_equal(counts("to be Or not to be"), {"to": 2, "be": 2, "or": 1, "not": 1})
    expect_equal(list(counts("b a b")), ["b", "a"])
    expect_equal(counts(""), {})


def test_most_common():
    expect_equal(most_common({"x": 1, "y": 3, "z": 2}), ("y", 3))
    expect_equal(most_common({"p": 2, "q": 2}), ("p", 2))
    expect_equal(most_common({}), (None, 0))


def test_line():
    expect_equal(output(), "the 4\\n")
`,
        concepts: ["py.split-join", "py.dicts", "py.dict-loops", "py.tuples"],
      },
      solution: `def words(text):
    return text.lower().split()


def counts(text):
    table = {}
    for word in words(text):
        table[word] = table.get(word, 0) + 1
    return table


def most_common(table):
    best = None
    best_count = 0
    for word, count in table.items():
        if count > best_count:
            best = word
            best_count = count
    return best, best_count


word, count = most_common(counts("The cat and the hat and the bat sat on the mat"))
print(word, count)
`,
    },
    {
      id: "marks",
      title: "Curving the marks",
      prompt: [
        "Write two functions on a list of marks, one that leaves its list alone and one that changes it:",
        [
          "- `curved(marks, bonus, top=100)` returns a new list with `bonus` added to each mark, but never more than `top`. It must leave `marks` itself unchanged.",
          "- `drop_lowest(marks)` takes the lowest mark out of the list `marks` where it stands, the first of them if two are equal, and returns nothing. An empty list is left as it is.",
        ].join("\n"),
        "Then set `marks = [62, 48, 91, 75]`, print `curved(marks, 10)`, call `drop_lowest(marks)`, and print `marks`:",
        "```\n[72, 58, 100, 85]\n[62, 91, 75]\n```",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "marks.py",
        starterCode: `def curved(marks, bonus, top=100):
    return marks


def drop_lowest(marks):
    pass
`,
        tests: `def test_curved():
    expect_equal(curved([50, 95], 10), [60, 100])
    expect_equal(curved([50, 95], 10, top=99), [60, 99])
    expect_equal(curved([], 5), [])


def test_curved_leaves_its_list_alone():
    marks = [40, 99]
    curved(marks, 5)
    expect_equal(marks, [40, 99])


def test_drop_lowest_changes_its_list():
    marks = [70, 45, 80, 45]
    expect_equal(drop_lowest(marks), None)
    expect_equal(marks, [70, 80, 45])
    empty = []
    drop_lowest(empty)
    expect_equal(empty, [])


def test_lines():
    expect_equal(output(), "[72, 58, 100, 85]\\n[62, 91, 75]\\n")
`,
        concepts: ["py.list-methods", "py.aliasing", "py.comprehensions", "py.lists", "py.list-loops"],
      },
      solution: `def curved(marks, bonus, top=100):
    return [min(mark + bonus, top) for mark in marks]


def drop_lowest(marks):
    if len(marks) > 0:
        marks.remove(min(marks))


marks = [62, 48, 91, 75]
print(curved(marks, 10))
drop_lowest(marks)
print(marks)
`,
    },
    {
      id: "table",
      title: "A table of marks",
      prompt: [
        "A table of marks arrives as text, one pupil to a line, with a name and three marks separated by commas:",
        "```\nAsha,72,85,90\nRavi,64,70,58\nMeera,88,92,79\n```",
        "Write three functions:",
        [
          '- `parse(text)` returns a list with one tuple for each line, holding the name and a list of the marks as whole numbers, so the line `Ravi,64,70,58` gives `("Ravi", [64, 70, 58])`.',
          "- `averages(rows)` takes a list like the one `parse` returns and returns a dictionary from each name to the average of that pupil's marks, rounded to 1 decimal place with `round`.",
          "- `column(rows, i)` returns a list of mark number `i`, counting from 0, from every row, in order.",
        ].join("\n"),
        "Then hold the table above in one string, with `\\n` between its lines, and print what the functions make of it:",
        '```\ntext = "Asha,72,85,90\\nRavi,64,70,58\\nMeera,88,92,79"\nprint(averages(parse(text)))\nprint(column(parse(text), 0))\n```',
        "It prints:",
        "```\n{'Asha': 82.3, 'Ravi': 64.0, 'Meera': 86.3}\n[72, 64, 88]\n```",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "table.py",
        starterCode: `def parse(text):
    return []


def averages(rows):
    return {}


def column(rows, i):
    return []
`,
        tests: `def test_parse():
    expect_equal(parse("Ravi,64,70,58"), [("Ravi", [64, 70, 58])])
    expect_equal(parse("A,1,2\\nB,3,4"), [("A", [1, 2]), ("B", [3, 4])])


def test_averages():
    expect_equal(averages([("A", [1, 2]), ("B", [3, 4, 6])]), {"A": 1.5, "B": 4.3})
    expect_equal(averages([]), {})


def test_column():
    rows = [("A", [1, 2]), ("B", [3, 4])]
    expect_equal(column(rows, 1), [2, 4])
    expect_equal(column([], 0), [])


def test_lines():
    expect_equal(output(), "{'Asha': 82.3, 'Ravi': 64.0, 'Meera': 86.3}\\n[72, 64, 88]\\n")
`,
        concepts: ["py.split-join", "py.tuples", "py.nested", "py.dicts", "py.comprehensions"],
      },
      solution: `def parse(text):
    rows = []
    for line in text.split("\\n"):
        parts = line.split(",")
        rows.append((parts[0], [int(p) for p in parts[1:]]))
    return rows


def averages(rows):
    result = {}
    for name, marks in rows:
        result[name] = round(sum(marks) / len(marks), 1)
    return result


def column(rows, i):
    return [marks[i] for name, marks in rows]


text = "Asha,72,85,90\\nRavi,64,70,58\\nMeera,88,92,79"
print(averages(parse(text)))
print(column(parse(text), 0))
`,
    },
    {
      id: "life",
      title: "The Game of Life",
      prompt: [
        "In John Conway's Game of Life, a grid of cells is each alive, 1, or dead, 0. Each cell has up to eight neighbours: the cells beside it across, up and down, and on the diagonals. Cells beyond the edge of the grid count as dead. The next generation is worked out for every cell at once:",
        [
          "- a live cell with 2 or 3 live neighbours stays alive;",
          "- a dead cell with exactly 3 live neighbours comes alive;",
          "- every other cell is dead in the next generation.",
        ].join("\n"),
        "The grid is a list of rows, each a list of 0s and 1s, and it need not be square. Write two functions:",
        [
          "- `neighbours(grid, r, c)` returns how many of the neighbours of the cell `grid[r][c]`, in row `r` and column `c`, are alive.",
          "- `step(grid)` returns the next generation as a new grid, each row a list of its own, and leaves `grid` unchanged.",
        ].join("\n"),
        "Then step this grid, a line of three live cells standing upright, and print each row of the result as its digits joined together:",
        "```\nblinker = [\n    [0, 0, 0, 0, 0],\n    [0, 0, 1, 0, 0],\n    [0, 0, 1, 0, 0],\n    [0, 0, 1, 0, 0],\n    [0, 0, 0, 0, 0],\n]\n```",
        "The line lies down: the output is `00000`, `00000`, `01110`, `00000` and `00000`, one to a line.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "life.py",
        starterCode: `def neighbours(grid, r, c):
    return 0


def step(grid):
    return grid
`,
        tests: `BLINKER = [[0, 1, 0], [0, 1, 0], [0, 1, 0]]
BLOCK = [[0, 0, 0, 0], [0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0]]


def test_neighbours():
    expect_equal(neighbours(BLINKER, 1, 0), 3)
    expect_equal(neighbours(BLINKER, 1, 1), 2)
    expect_equal(neighbours(BLINKER, 0, 0), 2)
    expect_equal(neighbours(BLOCK, 0, 0), 1)


def test_step():
    expect_equal(step(BLINKER), [[0, 0, 0], [1, 1, 1], [0, 0, 0]])
    expect_equal(step(step(BLINKER)), BLINKER)
    expect_equal(step(BLOCK), BLOCK)


def test_not_square():
    expect_equal(neighbours([[1, 1, 1]], 0, 1), 2)
    expect_equal(step([[1, 1, 1]]), [[0, 1, 0]])
    expect_equal(step([[1], [1], [1]]), [[0], [1], [0]])


def test_leaves_the_grid_alone():
    grid = [[0, 1, 0], [0, 1, 0], [0, 1, 0]]
    step(grid)
    expect_equal(grid, [[0, 1, 0], [0, 1, 0], [0, 1, 0]])


def test_rows_of_their_own():
    after = step([[0, 0], [0, 0]])
    after[0][0] = 1
    expect_equal(after[1][0], 0)


def test_lines():
    expect_equal(output(), "00000\\n00000\\n01110\\n00000\\n00000\\n")
`,
        concepts: ["py.nested", "py.aliasing", "py.list-loops", "py.comprehensions"],
      },
      solution: `def neighbours(grid, r, c):
    count = 0
    for dr in [-1, 0, 1]:
        for dc in [-1, 0, 1]:
            if dr == 0 and dc == 0:
                continue
            rr = r + dr
            cc = c + dc
            if 0 <= rr < len(grid) and 0 <= cc < len(grid[0]):
                count = count + grid[rr][cc]
    return count


def step(grid):
    new = []
    for r in range(len(grid)):
        row = []
        for c in range(len(grid[0])):
            n = neighbours(grid, r, c)
            if grid[r][c] == 1 and (n == 2 or n == 3):
                row.append(1)
            elif grid[r][c] == 0 and n == 3:
                row.append(1)
            else:
                row.append(0)
        new.append(row)
    return new


blinker = [
    [0, 0, 0, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 0, 0, 0],
]
for row in step(blinker):
    print("".join([str(v) for v in row]))
`,
    },
  ],
};
