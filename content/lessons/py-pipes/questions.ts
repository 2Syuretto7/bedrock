import "server-only";
import { number, program, shell } from "@/content/make";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** The questions written for Pipes and redirection, each served as written. */
export const questions = [
  // Streams, redirection and exit status.
  written({
    id: "pp-err-apart",
    concept: "py.shell-streams",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pp-redirect",
    ...shell(lines(["touch a.txt", "ls a.txt b.txt 2> err.txt"]), "a.txt", {
      explanation:
        "ls lists a.txt on standard output, which still goes to the screen. Its complaint about b.txt goes to standard error, which 2> sends into err.txt.",
      hints: ["Which stream does 2> send to the file?", "Where does standard output go here?"],
    }),
    wrong: ["a.txt\nb.txt", "b.txt", "err.txt"],
  }),
  written({
    id: "pp-list-itself",
    concept: "py.shell-streams",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "pp-redirect",
    ...shell(lines(["touch b.txt a.txt", "ls > list.txt", "cat list.txt"]), "a.txt\nb.txt\nlist.txt", {
      explanation:
        "The shell makes list.txt, empty, before ls starts, so ls finds three files and lists them all, in order, into it.",
      hints: ["When is the file for > made: before the command runs, or after?"],
    }),
  }),
  written({
    id: "pp-status-cat",
    concept: "py.shell-streams",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "pp-status",
    ...shell(lines(["cat missing.txt 2> /dev/null", "echo $?"]), "1", {
      explanation:
        "cat cannot find the file, so it fails, and its error message is thrown away. The echo prints the status of the command just before it, which for cat's failure is 1.",
      hints: ["What status does a command that succeeds hand back?"],
    }),
    wrong: ["0", "2", "-1"],
  }),
  written({
    id: "pp-and-chain",
    concept: "py.shell-streams",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pp-status",
    ...shell(lines(["mkdir a && echo made", "mkdir a 2> /dev/null && echo again", "echo done"]), "made\ndone", {
      explanation:
        "The first mkdir succeeds, so && runs its echo. The second fails, since a is already there, so its echo is skipped. The last echo runs whatever came before.",
      hints: ["Does mkdir succeed when the folder is already there?", "When does && run what comes after it?"],
    }),
    wrong: ["made\nagain\ndone", "made", "again\ndone"],
  }),
  written({
    id: "pp-wc-name",
    concept: "py.shell-streams",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "pp-redirect",
    ...shell(lines(["echo 3 > n.txt", "echo 5 >> n.txt", "wc -l < n.txt", "wc -l n.txt"]), "2\n2 n.txt", {
      explanation:
        "The file holds two lines. Given the file on standard input with <, wc has no name to print, so just 2. Given its name, it prints the count and the name.",
      hints: ["How many lines does n.txt hold?", "Which of the two wc lines knows the file's name?"],
    }),
    wrong: ["2 n.txt\n2 n.txt", "2\n2", "1\n2 n.txt"],
  }),
  written({
    id: "pp-or-chain",
    concept: "py.shell-streams",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 45,
    slot: "pp-status",
    ...shell(lines(["touch a.txt", 'cat a.txt b.txt 2> /dev/null && echo both || echo "not both"']), "not both", {
      explanation:
        "cat prints the empty a.txt, then cannot find b.txt, so it fails. && skips echo both, and || runs echo, because what ran just before it failed.",
      hints: ["Does cat succeed when one of its files is missing?", "Which echo runs after a failure?"],
    }),
  }),
  written({
    id: "pp-count-errors",
    concept: "py.shell-streams",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 45,
    slot: "pp-redirect",
    ...number("What does this session print?", 2, {
      code: lines(["touch a.txt c.txt", "ls a.txt b.txt c.txt d.txt > out.txt 2> err.txt", "wc -l < err.txt"]),
      lang: "shell",
      run: "stdout",
      explanation:
        "ls complains on standard error once for each name that is not there, b.txt and d.txt, one line each, and those lines go into err.txt: 2.",
      hints: ["Which of the four names are files?", "Which stream do the complaints go to?"],
    }),
  }),
  written({
    id: "pp-write-marks",
    concept: "py.shell-streams",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pp-status",
    ...program(
      "Define `check_marks(lines)` for a list of strings. It prints each line that is a whole number, as `str.isdigit` says, to standard output, and for every other line prints `bad line N: ` and the line to standard error, `N` counting lines from 1. It returns an exit status: `0` if every line was a number, `1` otherwise. `print(text, file=sys.stderr)` prints to standard error.",
      {
        fileName: "marks.py",
        starterCode: `import sys


def check_marks(lines):
    for line in lines:
        print(line)
    return 0
`,
        tests: `import contextlib
import io


def run(lines):
    out, err = io.StringIO(), io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
        status = check_marks(lines)
    return status, out.getvalue(), err.getvalue()


def test_all_good():
    expect_equal(run(["7", "10", "3"]), (0, "7\\n10\\n3\\n", ""))


def test_bad_lines_go_to_standard_error():
    status, out, err = run(["7", "ten", "3", ""])
    expect_equal(out, "7\\n3\\n")
    expect_equal(err, "bad line 2: ten\\nbad line 4: \\n")


def test_status_says_something_failed():
    expect_equal(run(["x"])[0], 1)
`,
      },
      `import sys


def check_marks(lines):
    status = 0
    for n, line in enumerate(lines, start=1):
        if line.isdigit():
            print(line)
        else:
            print(f"bad line {n}: {line}", file=sys.stderr)
            status = 1
    return status
`,
      [
        "enumerate(lines, start=1) gives each line with its number, counting from 1.",
        "Keep the status in a name that starts at 0 and becomes 1 at the first bad line.",
      ],
    ),
  }),
  written({
    id: "pp-write-grep",
    concept: "py.shell-streams",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pp-filters",
    ...program(
      "Define `grep(word, src, dst)` that works as `grep word` does in a pipe: it reads the stream `src` line by line, writes to the stream `dst` every line that has `word` in it, as it is, and returns how many lines it wrote. A stream is read with `for line in src:` and written with `dst.write(line)`; each line keeps its newline.",
      {
        fileName: "filters.py",
        starterCode: `def grep(word, src, dst):
    dst.write(src.read())
    return 0
`,
        tests: `import io


def run(word, text):
    out = io.StringIO()
    kept = grep(word, io.StringIO(text), out)
    return kept, out.getvalue()


def test_keeps_matching_lines():
    expect_equal(run("map", "asha /map\\nravi /lessons\\nmeera /map\\n"), (2, "asha /map\\nmeera /map\\n"))


def test_nothing_matches():
    expect_equal(run("x", "a\\nb\\n"), (0, ""))


def test_word_inside_a_line():
    expect_equal(run("err", "ok\\nerror: disk\\nterrible\\n"), (2, "error: disk\\nterrible\\n"))
`,
      },
      `def grep(word, src, dst):
    kept = 0
    for line in src:
        if word in line:
            dst.write(line)
            kept += 1
    return kept
`,
      ["Read src a line at a time with a for loop.", "Write a line only if word is in it, and count it as you do."],
    ),
  }),

  // Pipes and filters.
  written({
    id: "pp-uniq-c",
    concept: "py.shell-pipes",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pp-filters",
    ...shell(
      lines(["printf '%s\\n' pear apple pear > fruit.txt", "sort fruit.txt | uniq -c"]),
      "      1 apple\n      2 pear",
      {
        explanation:
          "sort puts the two pears next to each other, after apple. uniq -c then prints each run once with its length in front, right-aligned in seven places.",
        hints: ["What order does sort leave the lines in?", "What does -c add to each line uniq prints?"],
      },
    ),
    wrong: ["      2 pear\n      1 apple", "1 apple\n2 pear", "      1 pear\n      1 apple\n      1 pear"],
  }),
  written({
    id: "pp-uniq-adjacent",
    concept: "py.shell-pipes",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pp-filters",
    ...shell(lines(["printf '%s\\n' a b a > f.txt", "uniq f.txt | wc -l"]), "3", {
      explanation:
        "uniq only merges equal lines that sit next to each other. The two a lines have b between them, so all 3 lines are kept.",
      hints: ["Are the two a lines next to each other?"],
    }),
    wrong: ["2", "1", "4"],
  }),
  written({
    id: "pp-sort-text",
    concept: "py.shell-pipes",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pp-filters",
    ...shell(lines(["printf '%s\\n' 10 9 100 > n.txt", "sort n.txt | head -n 1"]), "10", {
      explanation:
        "Without -n, sort compares lines character by character, so 1 comes before 9, and 10, which is shorter, before 100. The first line is 10.",
      hints: ["Does sort read these lines as numbers or as text?"],
    }),
    wrong: ["9", "100", "1"],
  }),
  written({
    id: "pp-sort-n",
    concept: "py.shell-pipes",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pp-pipelines",
    ...shell(lines(["printf '%s\\n' 10 9 100 > n.txt", "sort -n n.txt | tail -n 1"]), "100", {
      explanation: "sort -n orders the lines as numbers, 9, 10, 100, and tail -n 1 keeps the last: 100.",
      hints: ["What order does -n give?", "Which line does tail -n 1 keep?"],
    }),
    wrong: ["9", "10", "1"],
  }),
  written({
    id: "pp-cut-uniq",
    concept: "py.shell-pipes",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "pp-filters",
    ...shell(lines(["printf '%s\\n' a,1 b,2 a,3 > t.csv", "cut -d , -f 1 t.csv | sort | uniq"]), "a\nb", {
      explanation:
        "cut keeps the first field of each line: a, b, a. sort puts the two a lines together, and uniq keeps one of each.",
      hints: ["What does -f 1 keep of a,1?", "What does uniq do with the sorted lines?"],
    }),
    wrong: ["a\nb\na", "1\n2\n3", "a\na\nb"],
  }),
  written({
    id: "pp-who-scored",
    concept: "py.shell-pipes",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "pp-pipelines",
    ...number("What does this session print?", 3, {
      code: lines([
        `printf '%s\\n' "asha 3" "ravi 5" "asha 2" "meera 5" > scores.txt`,
        "cut -d ' ' -f 1 scores.txt | sort | uniq | wc -l",
      ]),
      lang: "shell",
      run: "stdout",
      explanation:
        "cut keeps the names, asha, ravi, asha, meera. Sorted, the two asha lines sit together, and uniq keeps one of each: asha, meera and ravi. wc -l counts 3.",
      hints: ["What does cut keep of each line?", "How many different names are there?"],
    }),
  }),
  written({
    id: "pp-third-largest",
    concept: "py.shell-pipes",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 50,
    slot: "pp-pipelines",
    ...shell(lines(["printf '%s\\n' c a d b e > f.txt", "sort -r f.txt | head -n 3 | tail -n 1"]), "c", {
      explanation: "sort -r gives e, d, c, b, a. head -n 3 keeps e, d and c, and tail -n 1 keeps the last of those: c.",
      hints: ["Write out the lines after sort -r.", "head then tail picks out one line."],
    }),
  }),
  written({
    id: "pp-write-uniq",
    concept: "py.shell-pipes",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pp-filters",
    ...program(
      "Define `uniq_count(lines)` that does what `uniq -c` does to a list of strings: it returns a list of pairs `(n, line)`, one for each run of equal lines next to each other, in order, with `n` the length of the run. Equal lines that are not next to each other make separate runs.",
      {
        fileName: "filters.py",
        starterCode: `def uniq_count(lines):
    return [(1, line) for line in lines]
`,
        tests: `def test_runs():
    expect_equal(uniq_count(["a", "a", "b", "b", "b"]), [(2, "a"), (3, "b")])


def test_only_neighbours_merge():
    expect_equal(uniq_count(["a", "b", "a"]), [(1, "a"), (1, "b"), (1, "a")])


def test_empty():
    expect_equal(uniq_count([]), [])


def test_one_long_run():
    expect_equal(uniq_count(["x"] * 4), [(4, "x")])
`,
      },
      `def uniq_count(lines):
    runs = []
    for line in lines:
        if runs and runs[-1][1] == line:
            runs[-1] = (runs[-1][0] + 1, line)
        else:
            runs.append((1, line))
    return runs
`,
      [
        "Walk through the lines, keeping the list of runs so far.",
        "A line equal to the last run's line makes that run one longer; any other line starts a new run.",
      ],
    ),
  }),
  written({
    id: "pp-write-top",
    concept: "py.shell-pipes",
    mode: "reasoning",
    difficulty: 1,
    slot: "pp-pipelines",
    ...program(
      "Define `top(lines, n)` that answers the question `sort | uniq -c | sort -rn | head -n` answers, but with ties in alphabetical order, where `sort -rn` puts them in reverse: it returns the `n` most common lines in the list `lines`, as pairs `(count, line)`, the most common first, and lines with the same count in alphabetical order. If there are fewer than `n` different lines, it returns them all.",
      {
        fileName: "filters.py",
        starterCode: `def top(lines, n):
    return [(1, line) for line in lines[:n]]
`,
        tests: `def test_most_common_first():
    names = ["asha", "kabir", "asha", "meera", "asha", "kabir"]
    expect_equal(top(names, 2), [(3, "asha"), (2, "kabir")])


def test_ties_in_alphabetical_order():
    expect_equal(top(["b", "a", "c", "b", "a"], 3), [(2, "a"), (2, "b"), (1, "c")])


def test_fewer_than_n():
    expect_equal(top(["x", "x"], 5), [(2, "x")])
`,
      },
      `def top(lines, n):
    counts = {}
    for line in lines:
        counts[line] = counts.get(line, 0) + 1
    pairs = sorted((-count, line) for line, count in counts.items())
    return [(-negative, line) for negative, line in pairs[:n]]
`,
      [
        "Count each line with a dictionary first.",
        "Tuples sort by their first item, then by their second. Sorting pairs (-count, line) puts the most common first, and ties in alphabetical order.",
      ],
    ),
  }),
];
