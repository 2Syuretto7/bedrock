import "server-only";
import { commentCount, complexityOf } from "@/content/design";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const SHADOW = lines([
  "scores = [7, 3, 9]",
  "max = 10",
  "",
  "for s in scores:",
  "    if s > max:",
  "        max = s",
  "",
  "best = max(scores)",
  "print(best)",
]);

const SHADOWS = lines([
  "list = [3, 1, 2]",
  "total = 0",
  "sum = 0",
  "for item in list:",
  "    sum += item",
  "input = 'scores.txt'",
  "values = sorted(list)",
  "id = 42",
]);

const LIARS = lines([
  "def is_empty(queue):",
  "    return len(queue) == 0",
  "",
  "",
  "def get_total(cart):",
  "    total = sum(cart.values())",
  "    cart.clear()",
  "    return total",
  "",
  "",
  "def count_words(text):",
  "    return len(text.split())",
  "",
  "",
  "def save_rows(path, rows):",
  '    with open(path, "w") as f:',
  '        f.write("\\n".join(rows))',
]);

const GRADE = lines([
  "def grade(score, late):",
  "    if score < 0 or score > 100:",
  "        raise ValueError(score)",
  "    if late:",
  "        score -= 10",
  "    if score >= 90:",
  '        return "A"',
  "    elif score >= 75:",
  '        return "B"',
  "    elif score >= 50:",
  '        return "C"',
  '    return "F"',
]);

const LOADER = lines([
  "class Loader:",
  "    def __init__(self, batches):",
  "        self._batches = list(batches)",
  "",
  "    def next_batch(self):",
  "        if self._batches:",
  "            return self._batches.pop(0)",
  "        return None",
  "",
  "",
  "loader = Loader([[1, 2], [3], [4, 5, 6], [7]])",
  "seen = []",
  "while loader.next_batch():",
  "    seen.append(loader.next_batch())",
]);

const FLAGS = lines([
  "def export(rows, path, sep, as_json):",
  "    if as_json:",
  "        import json",
  '        with open(path, "w") as f:',
  "            json.dump(rows, f)",
  "    else:",
  '        with open(path, "w") as f:',
  "            for row in rows:",
  '                f.write(sep.join(row) + "\\n")',
]);

const TOP = lines([
  "def top(scores):",
  "    scores.sort(reverse=True)",
  "    return scores[0]",
  "",
  "",
  "scores = [4, 9, 2]",
  "print(top(scores), scores[0], scores[-1])",
]);

const WHY = lines([
  "def resume(run, shards):",
  "    # Get the step.",
  "    step = run.step",
  "    # Sorted, so a resumed run sees the examples it would have seen anyway.",
  "    order = sorted(shards)",
  "    # Loop over the shards.",
  "    for shard in order:",
  "        # Add the shard.",
  "        run.queue(shard)",
  "    return step",
]);

const DOC = lines([
  "def mean(xs):",
  "    # Return the mean of a list of numbers.",
  "    return sum(xs) / len(xs)",
  "",
  "",
  "print(mean.__doc__)",
]);

const TOKENS = lines([
  "url = 'https://example.com/#top'  # the landing page",
  "# Each rule is a line of '#' characters.",
  'rule = "#" * 20',
  "tag = '#ml'",
  "count = 3  # three tries",
  'print(f"{count} # tries")',
]);

const BACKOFF = lines([
  "def backoff(attempt):",
  "    # Wait 1 second after the first failure, doubling each time, at most 30 seconds.",
  "    return min(2 ** attempt, 60)",
  "",
  "",
  "waits = [backoff(a) for a in range(1, 8)]",
]);

/** The questions written for Readable code, each served as written. */
export const questions = [
  // Names.
  written({
    id: "rd-capwords",
    concept: "design.naming",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "rd-naming",
    prompt: "How does PEP 8 write the name of a class, such as one that counts tokens?",
    question: { kind: "word" },
    key: { kind: "word", expected: "CapWords", accept: ["PascalCase", "CamelCase", "TokenCounter"] },
    wrong: ["snake_case", "UPPER_CASE", "lowercase"],
    explanation:
      "Classes are written in CapWords, each word starting with a capital: TokenCounter. snake_case is for functions and variables, and UPPER_CASE for constants.",
    hints: ["The class is TokenCounter, not token_counter.", "Each word starts with a capital, with no underscores."],
  }),
  written({
    id: "rd-question-name",
    concept: "design.naming",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "rd-naming",
    prompt: "A function returns whether a batch has any labels. Which name suits it best?",
    question: { kind: "word" },
    key: { kind: "word", expected: "has_labels" },
    wrong: ["labels", "check_labels", "get_labels"],
    explanation:
      "A function returning a boolean reads as a question: if has_labels(batch). labels and get_labels sound as if they return the labels, and check_labels as if it might raise.",
    hints: ["Read it after if: if ____(batch):", "A boolean name reads as a question."],
  }),
  written({
    id: "rd-unit-name",
    concept: "design.naming",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "rd-naming",
    prompt:
      "`timeout = 30` is set in one file, and in another a function adds it to a time in milliseconds. Which name for it would have stopped the mix-up?",
    question: { kind: "word" },
    key: { kind: "word", expected: "timeout_seconds", accept: ["timeout_s", "timeout_secs"] },
    wrong: ["timeout_value", "default_timeout", "t"],
    explanation:
      "A number with a unit carries the unit in its name. timeout_seconds added to a time in milliseconds looks wrong on the page; timeout_value and default_timeout say nothing about the unit.",
    hints: ["What does the number 30 measure?", "Put the unit into the name."],
  }),
  written({
    id: "rd-side-effect",
    concept: "design.naming",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "rd-naming",
    prompt:
      "`get_score(user)` returns the user's score, and also writes the time of their last visit to the database. What does its name hide?",
    question: { kind: "word" },
    key: { kind: "word", expected: "a side effect", accept: ["side effect", "side effects", "the side effect"] },
    wrong: ["its return type", "an exception", "its arguments"],
    explanation:
      "get_ promises a question with no change, yet the function writes to the database: a side effect. A caller who logs a score twice records two visits. Split it, or name it for both.",
    hints: ["What does get_ promise a caller?", "What else happens when it is called?"],
  }),
  written({
    id: "rd-keyword-underscore",
    concept: "design.naming",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "rd-naming",
    prompt: "Why does PEP 8 suggest a parameter be named `class_`, with an underscore at the end?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "to avoid a keyword",
      accept: ["avoid a keyword", "class is a keyword", "avoids a keyword", "keyword clash"],
    },
    wrong: ["to mark it private", "to have it mangled", "to mark a constant"],
    explanation:
      "class is a keyword, so it cannot be a name; a trailing underscore keeps the word without the clash. A leading underscore marks a private name, and two leading ones have it mangled.",
    hints: ["Could a parameter be called class?", "The underscore is at the end, not the start."],
  }),
  written({
    id: "rd-shadow-error",
    concept: "design.naming",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "rd-naming",
    prompt: "Which error stops this program?",
    question: { kind: "word", code: SHADOW },
    key: { kind: "word", expected: "TypeError" },
    run: "error",
    wrong: ["NameError", "ValueError", "AttributeError"],
    explanation:
      "max = 10 makes max a number for the rest of the module, hiding the built-in function. No score beats 10, so max is still 10 after the loop, and max(scores) calls the number 10: an int is not callable, so TypeError.",
    hints: ["What is max after the loop?", "Can a number be called like a function?"],
  }),
  written({
    id: "rd-liar",
    concept: "design.naming",
    mode: "reasoning",
    difficulty: 0,
    seconds: 50,
    slot: "rd-naming",
    prompt: "One of these functions does something its name does not say. Which one?",
    question: { kind: "word", code: LIARS },
    key: { kind: "word", expected: "get_total" },
    explanation:
      "get_total also empties the cart it was given, so a caller who asks for the total twice gets 0 the second time. The other three do what their names say.",
    hints: ["Which function changes something it was given?", "Which name promises only a question?"],
  }),
  written({
    id: "rd-shadow-count",
    concept: "design.naming",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "rd-naming",
    prompt:
      "This program assigns six names: `list`, `total`, `sum`, `input`, `values` and `id`. How many of them hide one of Python's built-ins?",
    question: { kind: "number", code: SHADOWS },
    key: { kind: "number", value: 4 },
    run: {
      value: `len([n for n in ["list", "total", "sum", "input", "values", "id"] if hasattr(__import__("builtins"), n)])`,
    },
    explanation:
      "list, sum, input and id are all built-ins, and each assignment hides one for the rest of the module: 4. total and values are ordinary names. sorted(list) still works here only because list now holds a list.",
    hints: [
      "Which of the six can you call in Python without defining them?",
      "len, sum, max, input and id are built in.",
    ],
  }),
  written({
    id: "rd-describe-name",
    concept: "design.naming",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "rd-naming",
    prompt: [
      "Write `describe_name(name)`, which says what PEP 8's conventions mark a name as, checking in this order:",
      '- `"special"`: starts and ends with two underscores, such as `__len__`;\n- `"mangled"`: starts with two underscores otherwise, such as `__secret`;\n- `"internal"`: starts with one underscore, such as `_cache`;\n- `"keyword"`: ends with one underscore and, without it, is a Python keyword, such as `class_` (the `keyword` module has `iskeyword`);\n- `"constant"`: has letters and all of them are capitals, such as `MAX_LEN` or `V2`;\n- `"class"`: starts with a capital, such as `TokenCounter`;\n- `"function or variable"`: anything else, such as `load_batch`.',
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "names.py",
      starterCode: 'def describe_name(name):\n    return "function or variable"\n',
      tests: `def test_dunders_and_mangled():
    expect_equal(describe_name("__len__"), "special")
    expect_equal(describe_name("__init__"), "special")
    expect_equal(describe_name("__secret"), "mangled")


def test_internal():
    expect_equal(describe_name("_cache"), "internal")
    expect_equal(describe_name("_MAX"), "internal")


def test_keyword_clash():
    expect_equal(describe_name("class_"), "keyword")
    expect_equal(describe_name("lambda_"), "keyword")
    expect_equal(describe_name("total_"), "function or variable")


def test_constants_and_classes():
    expect_equal(describe_name("MAX_LEN"), "constant")
    expect_equal(describe_name("V2"), "constant")
    expect_equal(describe_name("TokenCounter"), "class")
    expect_equal(describe_name("HTTPServer"), "class")


def test_plain_names():
    expect_equal(describe_name("load_batch"), "function or variable")
    expect_equal(describe_name("x"), "function or variable")
`,
    },
    solution: `import keyword


def describe_name(name):
    if name.startswith("__") and name.endswith("__"):
        return "special"
    if name.startswith("__"):
        return "mangled"
    if name.startswith("_"):
        return "internal"
    if name.endswith("_") and keyword.iskeyword(name[:-1]):
        return "keyword"
    if name.isupper():
        return "constant"
    if name[0].isupper():
        return "class"
    return "function or variable"
`,
    hints: [
      "Check the underscores first, longest first.",
      "str.isupper() is True when there are letters and every one is a capital.",
      "HTTPServer has lower-case letters, so it is not a constant.",
    ],
  }),
  written({
    id: "rd-to-snake",
    concept: "design.naming",
    mode: "reasoning",
    difficulty: 1,
    slot: "rd-naming",
    prompt: [
      "A codebase is moving from camelCase names to PEP 8's snake_case. Write `to_snake(name)`, which renames one identifier.",
      "A new word starts at a capital that follows a lower-case letter or a digit (`loadBatch` gives `load_batch`), and at the last capital of a run of capitals that is followed by a lower-case letter (`HTTPServer` gives `http_server`). Everything is lower-cased, and a name already in snake_case is left as it is.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "snake.py",
      starterCode: "def to_snake(name):\n    return name.lower()\n",
      tests: `def test_camel_case():
    expect_equal(to_snake("loadBatch"), "load_batch")
    expect_equal(to_snake("maxSeqLen"), "max_seq_len")


def test_cap_words():
    expect_equal(to_snake("TokenCounter"), "token_counter")


def test_runs_of_capitals():
    expect_equal(to_snake("HTTPServer"), "http_server")
    expect_equal(to_snake("parseURLList"), "parse_url_list")
    expect_equal(to_snake("useGPU"), "use_gpu")


def test_digits():
    expect_equal(to_snake("layer2Norm"), "layer2_norm")


def test_already_snake():
    expect_equal(to_snake("load_batch"), "load_batch")
    expect_equal(to_snake("x"), "x")
`,
    },
    solution: `def to_snake(name):
    out = []
    for i, ch in enumerate(name):
        if ch.isupper() and i > 0:
            before = name[i - 1]
            after = name[i + 1] if i + 1 < len(name) else ""
            if before.islower() or before.isdigit() or (before.isupper() and after.islower()):
                out.append("_")
        out.append(ch.lower())
    return "".join(out)
`,
    hints: [
      "Walk the name a character at a time, looking at the characters either side of each capital.",
      "In HTTPServer, the S starts a new word because the letter after it is lower case.",
      "A capital at the very start never gets an underscore before it.",
    ],
  }),

  // Functions with one job.
  written({
    id: "rd-flag-argument",
    concept: "design.functions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "rd-functions",
    prompt: "A boolean parameter that makes one function do one of two different jobs: what is it called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "flag argument", accept: ["a flag argument", "flag", "boolean flag"] },
    wrong: ["guard clause", "keyword argument", "default argument"],
    explanation:
      "A flag argument switches a function between two jobs, so it is two functions sharing a name. Split it into two, each named for its job.",
    hints: ["It flags which job to do.", "It is a boolean argument."],
  }),
  written({
    id: "rd-which-flag",
    concept: "design.functions",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "rd-functions",
    prompt: "Which parameter of `export` is a flag argument, making it two functions in one?",
    question: { kind: "word", code: FLAGS },
    key: { kind: "word", expected: "as_json" },
    wrong: ["sep", "path", "rows"],
    explanation:
      "as_json picks between two separate jobs, writing JSON or writing separated lines, which share nothing but the path. Two functions, export_json and export_lines, would each need only their own parameters: sep is used by one of them only.",
    hints: ["Which parameter decides between two branches that share nothing?", "It is a boolean."],
  }),
  written({
    id: "rd-cqs-name",
    concept: "design.functions",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "rd-functions",
    prompt: "A function either changes something or answers a question, never both. What is this principle called?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "command-query separation",
      accept: ["command query separation", "CQS"],
    },
    wrong: ["single responsibility", "separation of concerns", "dependency inversion"],
    explanation:
      "Command-query separation: a command changes state and returns nothing useful, a query returns an answer and changes nothing, so a query can be asked twice safely.",
    hints: ["Its two halves are a command and a query.", "Three words."],
  }),
  written({
    id: "rd-query-sorts",
    concept: "design.functions",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "rd-functions",
    prompt: "What does this program print?",
    question: { kind: "output", code: TOP },
    key: { kind: "output", expected: "9 9 2" },
    wrong: ["9 4 2", "9 4 9", "4 4 2"],
    explanation:
      "top asks a question but sorts the caller's own list as it answers, so scores is [9, 4, 2] afterwards: 9, then 9 and 2. Asking a query should never change what it was asked about.",
    hints: ["Does sort make a new list?", "What is scores after top has run?"],
  }),
  written({
    id: "rd-double-call",
    concept: "design.functions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "rd-functions",
    prompt: "How many batches end up in `seen`?",
    question: { kind: "number", code: LOADER },
    key: { kind: "number", value: 2 },
    run: { value: "len(seen)" },
    explanation:
      "next_batch is both a command and a query: it removes a batch and returns it. The loop's condition takes [1, 2] and the body takes [3]; the condition takes [4, 5, 6] and the body [7]; the condition gets None and stops. seen holds 2 batches, and the other 2 were thrown away by the test.",
    hints: ["How many times is next_batch called each time round the loop?", "Every call removes a batch."],
  }),
  written({
    id: "rd-guard-name",
    concept: "design.functions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "rd-complexity",
    prompt:
      "An `if` at the top of a function deals with an odd case and returns at once, so that the main path is not nested. What is it called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "guard clause", accept: ["a guard clause", "guard", "guard clauses"] },
    wrong: ["flag argument", "else clause", "base case"],
    explanation:
      "A guard clause guards the main path: each odd case leaves first, so what follows runs unnested. A base case is the guard of a recursive function only.",
    hints: ["It guards the rest of the function.", "Two words, the second clause."],
  }),
  written({
    id: "rd-grade-complexity",
    concept: "design.functions",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "rd-complexity",
    prompt:
      "Cyclomatic complexity is one, plus one for each `if`, `elif`, `for`, `while` and `except`, each conditional expression, and each `and` and `or`. What is the complexity of `grade`?",
    question: { kind: "number", code: GRADE },
    key: { kind: "number", value: 7 },
    run: { value: complexityOf(GRADE, "grade") },
    wrong: ["6", "5", "8"],
    explanation:
      "The first if, the or inside it, if late, if score >= 90 and the two elifs are 6 decisions, and the function itself counts one more: 7.",
    hints: ["Count every if and elif.", "The or in the first condition is a decision too."],
  }),
  written({
    id: "rd-split-report",
    concept: "design.functions",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "rd-complexity",
    prompt: [
      "`report` does three jobs at three levels. Split it into three functions with one job each, and keep `report` as the function that uses them, so it gives the same results.",
      '`parse_line(line)` returns a `(name, score)` pair, the score an `int`, or `None` if the line has no comma or its score is not a whole number. `is_passing(score)` says whether a score is 40 or more. `summary(scores)` takes a list of `(name, score)` pairs and returns `"<passed> of <total> passed"`. Each is tested on its own.',
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "report.py",
      starterCode: `def report(lines):
    good = []
    for line in lines:
        if "," in line:
            name, _, text = line.partition(",")
            text = text.strip()
            if text.lstrip("-").isdigit():
                good.append((name.strip(), int(text)))
    passed = 0
    for name, score in good:
        if score >= 40:
            passed += 1
    return f"{passed} of {len(good)} passed"
`,
      tests: `def test_parse_line():
    expect_equal(parse_line("asha, 72"), ("asha", 72))
    expect_equal(parse_line("ravi,-5"), ("ravi", -5))
    expect_equal(parse_line("no comma here"), None)
    expect_equal(parse_line("meena, absent"), None)


def test_is_passing():
    expect_equal(is_passing(40), True)
    expect_equal(is_passing(39), False)


def test_summary():
    expect_equal(summary([("a", 50), ("b", 10)]), "1 of 2 passed")
    expect_equal(summary([]), "0 of 0 passed")


def test_report_is_unchanged():
    lines = ["asha, 72", "bad line", "ravi, 31", "meena, absent", "dev, 40"]
    expect_equal(report(lines), "2 of 3 passed")
`,
    },
    solution: `def parse_line(line):
    if "," not in line:
        return None
    name, _, text = line.partition(",")
    text = text.strip()
    if not text.lstrip("-").isdigit():
        return None
    return name.strip(), int(text)


def is_passing(score):
    return score >= 40


def summary(scores):
    passed = sum(1 for _, score in scores if is_passing(score))
    return f"{passed} of {len(scores)} passed"


def report(lines):
    parsed = [parse_line(line) for line in lines]
    return summary([p for p in parsed if p is not None])
`,
    hints: [
      "Move each part of the old loop into its own function first, then rewrite report to call them.",
      "parse_line can use guard clauses: return None for each bad case first.",
      "summary can use is_passing, so the pass mark lives in one place.",
    ],
  }),
  written({
    id: "rd-complexity-tool",
    concept: "design.functions",
    mode: "reasoning",
    difficulty: 1,
    slot: "rd-complexity",
    prompt: [
      "Write `complexity(source)`, which takes the source of a module and returns a dictionary from the name of each function defined at its top level to its cyclomatic complexity.",
      "Count one, plus one for each `if` (an `elif` is an `if` inside the `else`), `for`, `while`, `except` handler and conditional expression inside the function, and for each `and` and `or`: a chain such as `a and b and c` adds two. The `ast` module's `parse`, `walk` and node classes such as `ast.If`, `ast.ExceptHandler`, `ast.IfExp` and `ast.BoolOp` do the reading.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "complexity.py",
      starterCode: "import ast\n\n\ndef complexity(source):\n    return {}\n",
      tests: `def test_straight_line():
    expect_equal(complexity("def f(x):\\n    return x + 1\\n"), {"f": 1})


def test_ifs_and_elifs():
    source = "def g(x):\\n    if x > 0:\\n        return 1\\n    elif x < 0:\\n        return -1\\n    else:\\n        return 0\\n"
    expect_equal(complexity(source), {"g": 3})


def test_loops_and_handlers():
    source = (
        "def h(xs):\\n"
        "    total = 0\\n"
        "    for x in xs:\\n"
        "        try:\\n"
        "            total += int(x)\\n"
        "        except ValueError:\\n"
        "            pass\\n"
        "    while total > 10:\\n"
        "        total -= 10\\n"
        "    return total\\n"
    )
    expect_equal(complexity(source), {"h": 4})


def test_boolean_chains_and_conditional_expressions():
    source = "def k(a, b, c):\\n    if a and b and c or a:\\n        return 1\\n    return 2 if b else 3\\n"
    expect_equal(complexity(source), {"k": 6})


def test_several_functions():
    source = "def a():\\n    return 1\\n\\n\\ndef b(x):\\n    return x or 0\\n"
    expect_equal(complexity(source), {"a": 1, "b": 2})
`,
    },
    solution: `import ast


def complexity(source):
    result = {}
    for node in ast.parse(source).body:
        if not isinstance(node, ast.FunctionDef):
            continue
        count = 1
        for inner in ast.walk(node):
            if isinstance(inner, (ast.If, ast.For, ast.While, ast.IfExp, ast.ExceptHandler)):
                count += 1
            elif isinstance(inner, ast.BoolOp):
                count += len(inner.values) - 1
        result[node.name] = count
    return result
`,
    hints: [
      "ast.parse(source).body is the list of top-level statements; keep the ast.FunctionDef ones.",
      "ast.walk(node) visits every node inside the function.",
      "A BoolOp holds all the values of a chain: a and b and c has three values and two decisions.",
    ],
  }),

  // Comments.
  written({
    id: "rd-why-line",
    concept: "design.comments",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "rd-comments",
    prompt: "Only one of these comments says something the code does not. On which line is it?",
    question: { kind: "number", code: WHY },
    key: { kind: "number", value: 4 },
    wrong: ["2", "6", "8"],
    explanation:
      "Line 4 says why the shards are sorted, which no reader could guess, and stops someone removing sorted. Lines 2, 6 and 8 repeat what the line below them already says.",
    hints: ["Which comment would you miss if it were deleted?", "Three of them say what; one says why."],
  }),
  written({
    id: "rd-commented-out",
    concept: "design.comments",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "rd-comments",
    prompt:
      "A function has twelve lines of old code commented out below it, from a version that is in the project's Git history. What should be done with them?",
    question: { kind: "word" },
    key: { kind: "word", expected: "delete them", accept: ["delete", "remove them", "remove", "delete it"] },
    wrong: ["keep them", "add a TODO", "move them to a file"],
    explanation:
      "Git keeps every old version, so the lines are never lost. Left in place, they are read, misunderstood and kept for years by people afraid to delete them.",
    hints: ["Where else does the old version live?", "Would anyone dare remove them later?"],
  }),
  written({
    id: "rd-named-constant",
    concept: "design.comments",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "rd-comments",
    prompt:
      "`if elapsed > 86400:  # one day in seconds`. What should take the place of the number, so that the comment can go?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "a named constant",
      accept: ["named constant", "a constant", "constant", "SECONDS_PER_DAY"],
    },
    wrong: ["a docstring", "a longer comment", "a default argument"],
    explanation:
      "SECONDS_PER_DAY says what the comment said, and goes everywhere the number is used, where the comment stays on one line.",
    hints: ["A name can say what the comment says.", "PEP 8 writes it in UPPER_CASE."],
  }),
  written({
    id: "rd-kept",
    concept: "design.comments",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "rd-comments",
    prompt:
      "A function begins with a comment, and another begins with a string literal on its own line. Which of the two does Python keep, so the program can read it as it runs?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "the string",
      accept: ["string", "the string literal", "docstring", "the docstring"],
    },
    wrong: ["the comment", "both", "neither"],
    explanation:
      "A string literal as a function's first statement is its docstring, kept as __doc__. A comment is dropped by the tokenizer as Python reads the file.",
    hints: ["What is __doc__ made from?", "Does a comment survive the tokenizer?"],
  }),
  written({
    id: "rd-doc-none",
    concept: "design.comments",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "rd-comments",
    prompt: "What does this program print?",
    question: { kind: "output", code: DOC },
    key: { kind: "output", expected: "None" },
    wrong: ["Return the mean of a list of numbers.", "# Return the mean of a list of numbers.", "mean"],
    explanation:
      "The comment is dropped as Python reads the file, so mean has no docstring and __doc__ is None. Written as a string literal on its own line, it would have been kept.",
    hints: ["Is a comment a statement?", "What is __doc__ when there is no docstring?"],
  }),
  written({
    id: "rd-token-count",
    concept: "design.comments",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "rd-comments",
    prompt: "How many comments does Python's tokenizer find in this code?",
    question: { kind: "number", code: TOKENS },
    key: { kind: "number", value: 3 },
    run: { value: commentCount(TOKENS) },
    wrong: ["6", "7", "2"],
    explanation:
      "A # starts a comment only outside a string. The comments are the landing page note, the whole line about rules, and three tries: 3. The # in the URL, the rule, the tag and the f-string are all inside strings.",
    hints: ["Is each # inside quotes or not?", "An f-string's text is a string too."],
  }),
  written({
    id: "rd-stale",
    concept: "design.comments",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "rd-comments",
    prompt: "The comment has gone stale. What is `sum(waits)`?",
    question: { kind: "number", code: BACKOFF },
    key: { kind: "number", value: 182 },
    run: { value: "sum(waits)" },
    explanation:
      "Trust the code, not the comment. Attempts 1 to 7 wait 2, 4, 8, 16 and 32 seconds, then 64 and 128 are capped at 60: 2 + 4 + 8 + 16 + 32 + 60 + 60 = 182. Believing the comment gives 1 + 2 + 4 + 8 + 16 + 30 + 30 = 91.",
    hints: ["Work from the return line alone.", "What is 2 ** 1, and when does the cap of 60 start to bite?"],
  }),
  written({
    id: "rd-named-refactor",
    concept: "design.comments",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "rd-comments",
    prompt: [
      "Replace the comments in this program with names, so that each comment can be deleted and the program does the same.",
      "Define `SECONDS_PER_MINUTE`, `SECONDS_PER_HOUR` and `SECONDS_PER_DAY` as constants, write `is_stale(age_seconds)` for the check that the first comment explains, and have `describe_age` use them. The tests check the names and the results.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "ages.py",
      starterCode: `def describe_age(age):
    # age is in seconds; more than 3 days old means the cache entry is stale
    if age > 3 * 86400:
        return "stale"
    # under an hour: show minutes
    if age < 3600:
        return f"{age // 60} min"
    # otherwise whole hours
    return f"{age // 3600} h"
`,
      tests: `def test_constants():
    expect_equal(SECONDS_PER_MINUTE, 60)
    expect_equal(SECONDS_PER_HOUR, 3600)
    expect_equal(SECONDS_PER_DAY, 86400)


def test_is_stale():
    expect_equal(is_stale(3 * 86400), False)
    expect_equal(is_stale(3 * 86400 + 1), True)


def test_describe_age_unchanged():
    expect_equal(describe_age(59), "0 min")
    expect_equal(describe_age(600), "10 min")
    expect_equal(describe_age(7200), "2 h")
    expect_equal(describe_age(4 * 86400), "stale")


def test_no_comments_left():
    import inspect
    source = inspect.getsource(describe_age)
    expect_equal("#" in source, False, "describe_age still has a comment")
`,
    },
    solution: `SECONDS_PER_MINUTE = 60
SECONDS_PER_HOUR = 60 * SECONDS_PER_MINUTE
SECONDS_PER_DAY = 24 * SECONDS_PER_HOUR
STALE_AFTER_DAYS = 3


def is_stale(age_seconds):
    return age_seconds > STALE_AFTER_DAYS * SECONDS_PER_DAY


def describe_age(age_seconds):
    if is_stale(age_seconds):
        return "stale"
    if age_seconds < SECONDS_PER_HOUR:
        return f"{age_seconds // SECONDS_PER_MINUTE} min"
    return f"{age_seconds // SECONDS_PER_HOUR} h"
`,
    hints: [
      "Each number in the program becomes a name: 60, 3600 and 86400.",
      "The first comment explains a check; a function named for it says the same.",
      "Rename age to say its unit, and the first comment's other half is gone too.",
    ],
  }),
  written({
    id: "rd-commented-code",
    concept: "design.comments",
    mode: "reasoning",
    difficulty: 1,
    slot: "rd-comments",
    prompt: [
      "Write a small linter: `commented_out_code(source)` returns the line numbers, counting from 1, of comments that are commented-out code.",
      'Use the `tokenize` module to find the comments, so that a `#` inside a string is never taken for one. A comment is commented-out code when its text, with the `#` and any spaces after it removed, is not empty, compiles as Python with `compile(text, "<comment>", "exec")`, and is not a single word such as `TODO` or `done`.',
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "lint.py",
      starterCode: "import io\nimport tokenize\n\n\ndef commented_out_code(source):\n    return []\n",
      tests: `SOURCE = '''x = 1
# x = 2
# Why: the API counts from 1, not 0.
label = "# print(x)"
y = x + 1  # print(y)
#
# TODO
# for i in range(3):
'''


def test_finds_code():
    expect_equal(commented_out_code(SOURCE), [2, 5])


def test_prose_is_not_code():
    expect_equal(commented_out_code("# Check the shapes match before stacking.\\n"), [])


def test_single_words_are_not_code():
    expect_equal(commented_out_code("# done\\n# TODO\\n"), [])


def test_strings_are_not_comments():
    expect_equal(commented_out_code('s = "# total = 0"\\n'), [])


def test_calls_and_assignments():
    expect_equal(commented_out_code("# model.train()\\n# lr = 0.1\\n"), [1, 2])
`,
    },
    solution: `import io
import tokenize


def commented_out_code(source):
    found = []
    for token in tokenize.generate_tokens(io.StringIO(source).readline):
        if token.type != tokenize.COMMENT:
            continue
        text = token.string.lstrip("#").strip()
        if not text or text.isidentifier():
            continue
        try:
            compile(text, "<comment>", "exec")
        except SyntaxError:
            continue
        found.append(token.start[0])
    return found
`,
    hints: [
      "tokenize.generate_tokens(io.StringIO(source).readline) gives every token; keep those of type tokenize.COMMENT.",
      "token.start[0] is the token's line number.",
      "A single word is a valid identifier, and compiles too, so rule it out first.",
    ],
  }),
];
