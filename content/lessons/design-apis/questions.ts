import "server-only";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const SAVE = lines([
  "def save(model, *, path, overwrite=False):",
  '    return f"saved {model} to {path}"',
  "",
  "",
  'print(save("net", "out.pt"))',
]);

const CLAMP = lines(["def clamp(x, /, low, high):", "    return max(low, min(x, high))"]);

const LOOKUP = lines([
  "def lookup(table, key):",
  "    if key in table:",
  "        return table[key]",
  "    return False",
  "",
  "",
  'prices = {"tea": 0, "coffee": 3}',
  'for item in ["tea", "coffee", "cake"]:',
  "    price = lookup(prices, item)",
  '    print(item, "free" if not price else price)',
]);

const FILES = lines([
  'files = {"a.txt": "hello", "b.txt": "bye"}',
  "",
  "",
  "def copy(src, dst):",
  "    files[dst] = files[src]",
  "",
  "",
  "def move(dst, src):",
  "    files[dst] = files.pop(src)",
  "",
  "",
  'copy("a.txt", "c.txt")',
  'move("b.txt", "a.txt")',
  "print(files)",
]);

const DEPRECATED = lines([
  "import warnings",
  "",
  "",
  "def tokenize(text):",
  "    return text.split()",
  "",
  "",
  "def split_words(text):",
  '    warnings.warn("split_words is deprecated, use tokenize", DeprecationWarning, stacklevel=2)',
  "    return tokenize(text)",
  "",
  "",
  "with warnings.catch_warnings(record=True) as caught:",
  '    warnings.simplefilter("always")',
  '    words = split_words("a b c")',
  "",
  "print(len(words), caught[0].category.__name__, caught[0].lineno)",
]);

/** The questions written for API design, each served as written. */
export const questions = [
  // Small and hard to misuse.
  written({
    id: "ap-keyword-only",
    concept: "design.api-design",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ap-small",
    prompt: "In `def resize(image, *, width, height):`, how must a caller pass `width` and `height`?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "by keyword",
      accept: ["as keywords", "by name", "keyword", "keyword arguments", "as keyword arguments", "by keyword only"],
    },
    wrong: ["by position", "either way", "as a tuple"],
    explanation:
      "Everything after a bare * is keyword-only: resize(img, width=64, height=48). A call that passes them by position raises TypeError, so no caller can mix the two up.",
    hints: ["What does the bare * mark?", "Parameters after it must be named."],
  }),
  written({
    id: "ap-positional-only",
    concept: "design.api-design",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ap-small",
    prompt: "Which parameter of `clamp` can never be passed by keyword?",
    question: { kind: "word", code: CLAMP },
    key: { kind: "word", expected: "x" },
    wrong: ["low", "high", "none of them"],
    explanation:
      "Parameters before the / are positional-only, so clamp(x=5, low=0, high=10) raises TypeError. The library may then rename x without breaking anyone.",
    hints: ["What does the / mark?", "It is the parameter before it."],
  }),
  written({
    id: "ap-type-error",
    concept: "design.api-design",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ap-small",
    prompt: "Which error stops this program?",
    question: { kind: "word", code: SAVE },
    key: { kind: "word", expected: "TypeError" },
    run: "error",
    wrong: ["ValueError", "SyntaxError", "NameError"],
    explanation:
      "path is keyword-only, so the string passed by position has nowhere to go: save() takes 1 positional argument but 2 were given, a TypeError. The fix is save('net', path='out.pt').",
    hints: ["How many parameters can be filled by position?", "What kind of error is a bad call?"],
  }),
  written({
    id: "ap-defaults",
    concept: "design.api-design",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ap-small",
    prompt: "What lets the common case of a library's function be a single short call, with no options at all?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "sensible defaults",
      accept: ["defaults", "default arguments", "good defaults", "default values"],
    },
    wrong: ["keyword-only arguments", "positional-only arguments", "type hints"],
    explanation:
      "Defaults that suit most callers make the options invisible until they are needed: open(path) reads text with no other argument.",
    hints: ["What does a parameter fall back on when it is not passed?", "Most callers want the same thing."],
  }),
  written({
    id: "ap-enum",
    concept: "design.api-design",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ap-misuse",
    prompt:
      'A parameter `mode` takes `"train"`, `"eval"` or `"test"`. A caller passes `"Train"`, and nothing complains. What should `mode` be instead, so that a wrong mode fails at once?',
    question: { kind: "word" },
    key: { kind: "word", expected: "an Enum", accept: ["enum", "an enumeration", "enum member", "a Mode enum"] },
    wrong: ["a bool", "an int", "a dict"],
    explanation:
      "An Enum has a fixed set of members, so Mode.TRAIN cannot be misspelt without an AttributeError, and a string turned into a member at the boundary, Mode('Train'), raises ValueError at once.",
    hints: ["A fixed set of named choices.", "It comes from the enum module."],
  }),
  written({
    id: "ap-one-type",
    concept: "design.api-design",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ap-misuse",
    prompt: "What does this program print?",
    question: { kind: "output", code: LOOKUP },
    key: { kind: "output", expected: "tea free\ncoffee 3\ncake free" },
    wrong: ["tea 0\ncoffee 3\ncake free", "tea free\ncoffee 3\ncake False", "tea 0\ncoffee 3\ncake False"],
    explanation:
      "lookup answers False for a missing key, and a real price of 0 is false too, so tea and cake look alike: both free. An answer of one type, or a KeyError, or None checked with is None, would keep them apart.",
    hints: ["Is 0 true or false?", "What does lookup return for cake?"],
  }),
  written({
    id: "ap-arg-order",
    concept: "design.api-design",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "ap-misuse",
    prompt:
      "`copy` takes the source first and `move` the destination first. The writer of the second call meant to move `b.txt` onto `a.txt`, reading `move` as they read `copy`. What does the program print?",
    question: { kind: "output", code: FILES },
    key: { kind: "output", expected: "{'b.txt': 'hello', 'c.txt': 'hello'}" },
    explanation:
      "move's first parameter is the destination, so move('b.txt', 'a.txt') moves a.txt onto b.txt: a.txt is popped, and b.txt's 'bye' is overwritten with 'hello'. The writer meant the opposite, and the file they meant to keep is gone. Two functions of one library should take their arguments in the same order.",
    hints: ["Which parameter does 'b.txt' land in?", "pop removes a.txt; then b.txt is overwritten."],
  }),
  written({
    id: "ap-chunk",
    concept: "design.api-design",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "ap-misuse",
    prompt: [
      "Write `chunk(text, size, *, overlap=0, strip=True)`, which cuts `text` into pieces of `size` characters for a retrieval index.",
      "Each piece starts `size - overlap` characters after the one before, and the last stops at the end of the text, so it may be shorter; a piece that reaches the end is the last. With `strip`, each piece is stripped of spaces at either end and empty pieces are dropped. The empty text gives no pieces.",
      "Check the arguments at the boundary: `size` must be a whole number of at least 1, and `overlap` must be from 0 to `size - 1`; otherwise raise `ValueError` with a message that names the argument.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "chunking.py",
      starterCode:
        "def chunk(text, size, overlap, strip):\n    return [text[i:i + size] for i in range(0, len(text), size)]\n",
      tests: `def test_plain_pieces():
    expect_equal(chunk("abcdefgh", 3), ["abc", "def", "gh"])
    expect_equal(chunk("", 3), [])


def test_overlap():
    expect_equal(chunk("abcdefgh", 4, overlap=2), ["abcd", "cdef", "efgh"])


def test_strip():
    expect_equal(chunk("ab  cd", 2), ["ab", "cd"])
    expect_equal(chunk("ab  cd", 2, strip=False), ["ab", "  ", "cd"])


def test_options_are_keyword_only():
    with expect_raises(TypeError):
        chunk("abcdef", 2, 1)


def message(call):
    try:
        call()
    except ValueError as err:
        return str(err)
    return ""


def test_bad_arguments_are_named():
    expect_equal("size" in message(lambda: chunk("abc", 0)), True, "size 0 is refused, by name")
    expect_equal("size" in message(lambda: chunk("abc", 2.5)), True, "size 2.5 is refused, by name")
    expect_equal("overlap" in message(lambda: chunk("abc", 2, overlap=2)), True, "overlap 2 is refused, by name")
    expect_equal("overlap" in message(lambda: chunk("abc", 2, overlap=-1)), True, "overlap -1 is refused, by name")
`,
    },
    solution: `def chunk(text, size, *, overlap=0, strip=True):
    if not isinstance(size, int) or size < 1:
        raise ValueError(f"size must be a whole number of at least 1, got {size!r}")
    if not 0 <= overlap < size:
        raise ValueError(f"overlap must be from 0 to {size - 1}, got {overlap!r}")
    pieces = []
    start = 0
    while start < len(text):
        piece = text[start:start + size]
        if strip:
            piece = piece.strip()
        if piece:
            pieces.append(piece)
        if start + size >= len(text):
            break
        start += size - overlap
    return pieces
`,
    hints: [
      "Put a bare * after size, and give overlap and strip their defaults.",
      "Check size first, since the check on overlap uses it.",
      "Stop once a piece reaches the end, or overlapping pieces would repeat the tail.",
    ],
  }),
  written({
    id: "ap-precision",
    concept: "design.api-design",
    mode: "reasoning",
    difficulty: 1,
    slot: "ap-misuse",
    prompt: [
      'Write an Enum `Precision` with members `FP32`, `BF16` and `FP16`, whose values are `"fp32"`, `"bf16"` and `"fp16"`.',
      "Write `bytes_per_param(precision)`, which takes a member or its string value and returns 4 for fp32 and 2 for the other two. An unknown string raises `ValueError`, whose message lists the allowed values, in the order the members are defined, separated by commas and a space. Then write `memory_gb(params, precision)`, the gigabytes, at 10 ** 9 bytes each, that `params` parameters take.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "precision.py",
      starterCode: 'def bytes_per_param(precision):\n    if precision == "fp32":\n        return 4\n    return 2\n',
      tests: `def test_members():
    expect_equal([p.value for p in Precision], ["fp32", "bf16", "fp16"])
    expect_equal(Precision("bf16") is Precision.BF16, True)


def test_bytes_from_a_member_or_a_string():
    expect_equal(bytes_per_param(Precision.FP32), 4)
    expect_equal(bytes_per_param("bf16"), 2)
    expect_equal(bytes_per_param(Precision.FP16), 2)


def test_an_unknown_precision_lists_the_allowed_ones():
    message = ""
    try:
        bytes_per_param("fp8")
    except ValueError as err:
        message = str(err)
    expect_equal("fp32, bf16, fp16" in message, True, "the error lists fp32, bf16, fp16")


def test_memory():
    expect_close(memory_gb(7 * 10**9, "bf16"), 14.0)
    expect_close(memory_gb(10**9, Precision.FP32), 4.0)
`,
    },
    solution: `from enum import Enum


class Precision(Enum):
    FP32 = "fp32"
    BF16 = "bf16"
    FP16 = "fp16"


BYTES = {Precision.FP32: 4, Precision.BF16: 2, Precision.FP16: 2}


def bytes_per_param(precision):
    if not isinstance(precision, Precision):
        try:
            precision = Precision(precision)
        except ValueError:
            allowed = ", ".join(p.value for p in Precision)
            raise ValueError(f"unknown precision {precision!r}, use one of {allowed}") from None
    return BYTES[precision]


def memory_gb(params, precision):
    return params * bytes_per_param(precision) / 10**9
`,
    hints: [
      "Precision('bf16') looks a member up by its value, and raises ValueError for an unknown one.",
      "Iterating over Precision gives its members in the order they were defined.",
      "Turn a string into a member first, then look its size up in one place.",
    ],
  }),

  // Versioning.
  written({
    id: "vr-major",
    concept: "design.versioning",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "vr-semver",
    prompt:
      "A library at version 2.7.3 removes a function. By semantic versioning, what is the version of the release that removes it?",
    question: { kind: "word" },
    key: { kind: "word", expected: "3.0.0" },
    wrong: ["2.8.0", "2.7.4", "3.7.3"],
    explanation:
      "Removing a function breaks any caller that used it, so the major number goes up, and the numbers after it reset to 0: 3.0.0.",
    hints: ["Could an existing caller notice?", "The numbers after the one that goes up reset to 0."],
  }),
  written({
    id: "vr-minor",
    concept: "design.versioning",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "vr-semver",
    prompt: "Version 1.4.2 of a library adds a new function and changes nothing else. What is its next version?",
    question: { kind: "word" },
    key: { kind: "word", expected: "1.5.0" },
    wrong: ["1.4.3", "2.0.0", "1.5.2"],
    explanation:
      "Something added that every existing call survives is a minor release, and the patch number resets: 1.5.0.",
    hints: ["Does any existing call notice?", "The patch number resets."],
  }),
  written({
    id: "vr-patch",
    concept: "design.versioning",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "vr-semver",
    prompt: "Version 0.9.1 fixes a crash and adds nothing. What is its next version?",
    question: { kind: "word" },
    key: { kind: "word", expected: "0.9.2" },
    wrong: ["0.10.0", "1.0.0", "0.9.1.1"],
    explanation:
      "A fix that adds nothing is a patch: 0.9.2. Version numbers are not decimals, so after 0.9 the minor goes to 10, not to 1.0.",
    hints: ["Which of the three numbers is for fixes?", "Nothing is added."],
  }),
  written({
    id: "vr-constraint",
    concept: "design.versioning",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "vr-semver",
    prompt:
      "A project needs version 1.4 of a library or later, but must not get its next major version. Which requirement says so?",
    question: { kind: "word" },
    key: { kind: "word", expected: ">=1.4,<2", accept: [">=1.4, <2", ">= 1.4, < 2", "~=1.4", "~= 1.4"] },
    wrong: ["==1.4", ">=1.4", "<2"],
    explanation:
      ">=1.4,<2 takes every fix and addition from 1.4 on, which semantic versioning promises are safe, and stops before 2.0, which may break it. ~=1.4 means the same.",
    hints: ["It needs a lower bound and an upper one.", "The upper bound is the next major version."],
  }),
  written({
    id: "vr-category",
    concept: "design.versioning",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "vr-deprecate",
    prompt:
      "Which category of warning does a library pass to `warnings.warn` when a caller uses a name that a later version will remove?",
    question: { kind: "word" },
    key: { kind: "word", expected: "DeprecationWarning" },
    wrong: ["RuntimeWarning", "UserWarning", "SyntaxWarning"],
    explanation:
      "DeprecationWarning says that something still works but is on its way out. Test runners show it, so callers see it in their test runs, before the next major release removes the name.",
    hints: ["The name is deprecated.", "It ends in Warning."],
  }),
  written({
    id: "vr-stacklevel",
    concept: "design.versioning",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "vr-deprecate",
    prompt:
      "A deprecated function calls `warnings.warn(message, DeprecationWarning, stacklevel=2)`. Which line does the warning point at?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "the caller's line",
      accept: ["the caller", "the line that called it", "the calling line", "caller", "the call"],
    },
    wrong: ["the library's line", "the warnings module", "the top of the program"],
    explanation:
      "stacklevel=1, the default, points at the line that calls warn, inside the library, which the caller cannot change. stacklevel=2 points one frame out, at the caller's own line, the one that needs changing.",
    hints: ["Level 1 is the line that calls warn.", "Each level goes one call further out."],
  }),
  written({
    id: "vr-warning-line",
    concept: "design.versioning",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "vr-deprecate",
    prompt: "What does this program print?",
    question: { kind: "output", code: DEPRECATED },
    key: { kind: "output", expected: "3 DeprecationWarning 15" },
    explanation:
      "The old name still works, giving 3 words, and the warning is recorded rather than printed. stacklevel=2 makes it point one call out from warn, at line 15, where split_words was called, not at line 9 inside the library.",
    hints: ["Which line calls split_words?", "stacklevel=2 skips the function that calls warn."],
  }),
  written({
    id: "vr-rename-param",
    concept: "design.versioning",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "vr-deprecate",
    prompt: [
      "Version 1.x of `tokenize(text, lower=True)` names its option `lower`, but it uses `casefold`, so 1.6 renames it. Change `tokenize` so that `casefold` is the new name, in the same place, while a call that passes `lower=` by keyword still works for now, raising a `DeprecationWarning` that points at the caller's line.",
      "A call that passes both raises `TypeError`. Every call that worked before must give the same answer.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "tokens.py",
      starterCode:
        "import warnings\n\n\ndef tokenize(text, lower=True):\n    if lower:\n        text = text.casefold()\n    return text.split()\n",
      tests: `import warnings


def calls(call):
    with warnings.catch_warnings(record=True) as caught:
        warnings.simplefilter("always")
        result = call()
    return result, [w for w in caught if issubclass(w.category, DeprecationWarning)]


def test_old_calls_give_the_same_answers():
    expect_equal(tokenize("Hello World"), ["hello", "world"])
    expect_equal(tokenize("Hello World", False), ["Hello", "World"])


def test_the_new_name_warns_nothing():
    result, warned = calls(lambda: tokenize("Straße Ok", casefold=False))
    expect_equal((result, warned), (["Straße", "Ok"], []))
    expect_equal(tokenize("Straße Ok", casefold=True), ["strasse", "ok"])


def test_the_old_name_works_and_warns_at_the_caller():
    result, warned = calls(lambda: tokenize("Hi There", lower=False))
    expect_equal(result, ["Hi", "There"])
    expect_equal(len(warned), 1, "one DeprecationWarning")
    expect_equal(warned[0].filename, "tests.py", "the warning points at the caller's line")


def test_both_names_at_once():
    with expect_raises(TypeError):
        tokenize("Hi", casefold=True, lower=True)
`,
    },
    solution: `import warnings


def tokenize(text, casefold=None, *, lower=None):
    if lower is not None:
        if casefold is not None:
            raise TypeError("pass casefold alone, not lower as well")
        warnings.warn("lower is deprecated, use casefold", DeprecationWarning, stacklevel=2)
        casefold = lower
    if casefold is None:
        casefold = True
    if casefold:
        text = text.casefold()
    return text.split()
`,
    hints: [
      "Give both a default of None, so that you can tell which the caller passed.",
      "lower can be keyword-only: before 1.6, a call that passed it by position now fills casefold, which means the same.",
      "stacklevel=2 makes the warning name the caller's file and line.",
    ],
  }),
  written({
    id: "vr-bump",
    concept: "design.versioning",
    mode: "reasoning",
    difficulty: 1,
    slot: "vr-semver",
    prompt: [
      'Write `bump(version, change)`, which returns the next version, as a string, after a release of one kind of change: `"fix"`, `"add"` or `"break"`. The numbers after the one that goes up reset to 0.',
      "While the major number is 0, a breaking change raises the minor number instead, as nothing at 0 is promised. A version that is not three whole numbers joined by dots, or an unknown change, raises `ValueError`.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "semver.py",
      starterCode: 'def bump(version, change):\n    major, minor, patch = version.split(".")\n    return version\n',
      tests: `def test_each_kind_of_change():
    expect_equal(bump("1.4.2", "fix"), "1.4.3")
    expect_equal(bump("1.4.2", "add"), "1.5.0")
    expect_equal(bump("1.4.2", "break"), "2.0.0")


def test_numbers_are_not_decimals():
    expect_equal(bump("0.9.9", "fix"), "0.9.10")
    expect_equal(bump("2.9.1", "add"), "2.10.0")


def test_before_1_0_a_break_raises_the_minor():
    expect_equal(bump("0.3.7", "break"), "0.4.0")
    expect_equal(bump("0.3.7", "add"), "0.4.0")


def test_bad_input():
    for version, change in [("1.4", "fix"), ("1.4.x", "fix"), ("1.4.2", "feature"), ("1.4.2.0", "add")]:
        with expect_raises(ValueError):
            bump(version, change)
`,
    },
    solution: `def bump(version, change):
    parts = version.split(".")
    if len(parts) != 3 or not all(part.isdigit() for part in parts):
        raise ValueError(f"not a version: {version!r}")
    major, minor, patch = (int(part) for part in parts)
    if change == "fix":
        patch += 1
    elif change == "add" or (change == "break" and major == 0):
        minor, patch = minor + 1, 0
    elif change == "break":
        major, minor, patch = major + 1, 0, 0
    else:
        raise ValueError(f"unknown change: {change!r}")
    return f"{major}.{minor}.{patch}"
`,
    hints: [
      "Turn each part into an int before adding, so 9 + 1 is 10.",
      "str.isdigit() checks a part is a whole number.",
      "Handle the break at 0 alongside add, since both raise the minor number.",
    ],
  }),
];
