import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Context managers and exceptions, each served as written. */
export const questions = [
  // Context managers.
  written({
    id: "cm-order",
    concept: "py.context-managers",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "cm-with",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Tag:
    def __init__(self, name):
        self.name = name

    def __enter__(self):
        print("open", self.name)
        return self.name.upper()

    def __exit__(self, kind, value, tb):
        print("close", self.name)

with Tag("p") as t:
    print("inside", t)
print("done")
`,
    },
    key: { kind: "output", expected: "open p\ninside P\nclose p\ndone" },
    wrong: ["open p\ninside p\nclose p\ndone", "inside P\nopen p\nclose p\ndone", "open p\ninside P\ndone\nclose p"],
    explanation:
      'The with statement calls __enter__ first, and binds what it returns, "P", to t. The body runs, then __exit__, and only then the line after the with.',
    hints: ["What does as t hold?", "When does __exit__ run?"],
  }),
  written({
    id: "cm-exit-on-error",
    concept: "py.context-managers",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cm-with",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Tag:
    def __init__(self, name):
        self.name = name

    def __enter__(self):
        print("open", self.name)
        return self

    def __exit__(self, kind, value, tb):
        print("close", self.name, kind.__name__ if kind else None)

try:
    with Tag("p"):
        print("inside")
        1 / 0
        print("never")
except ZeroDivisionError:
    print("caught")
`,
    },
    key: { kind: "output", expected: "open p\ninside\nclose p ZeroDivisionError\ncaught" },
    wrong: [
      "open p\ninside\ncaught",
      "open p\ninside\nclose p None\ncaught",
      "open p\ninside\ncaught\nclose p ZeroDivisionError",
    ],
    explanation:
      "The error stops the body, but __exit__ still runs, and is told the error's kind. It returns None, which lets the error go on to the except outside.",
    hints: [
      "Does __exit__ run when the body fails?",
      "What does __exit__ return, and what does that mean for the error?",
    ],
  }),
  written({
    id: "cm-swallow",
    concept: "py.context-managers",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "cm-with",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Quiet:
    def __enter__(self):
        return self

    def __exit__(self, kind, value, tb):
        return kind is KeyError

for key in ["a", "b"]:
    with Quiet():
        print({"a": 1}[key])
    print("after", key)
`,
    },
    key: { kind: "output", expected: "1\nafter a\nafter b" },
    wrong: ["1\nafter a", "1\nafter a\nNone\nafter b", "1\nafter a\nKeyError\nafter b"],
    explanation:
      'For "a" the body prints 1. For "b" the lookup raises KeyError before print runs; __exit__ returns True for a KeyError, which swallows it, so the loop carries on.',
    hints: ["What does __exit__ return when the body raises KeyError?", 'Does anything print for "b" inside the with?'],
  }),
  written({
    id: "cm-generator",
    concept: "py.context-managers",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cm-with",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from contextlib import contextmanager

@contextmanager
def section(name):
    print("start", name)
    try:
        yield name * 2
    finally:
        print("end", name)

with section("ab") as s:
    print(s)
`,
    },
    key: { kind: "output", expected: "start ab\nabab\nend ab" },
    wrong: ["start ab\nab\nend ab", "start ab\nend ab\nabab", "abab\nstart ab\nend ab"],
    explanation:
      'The generator runs up to its yield as the with begins, and the value yielded, "abab", is bound to s. After the body, it carries on from the yield, through the finally.',
    hints: ["What does the yield hand to as s?", "When does the code after the yield run?"],
  }),
  written({
    id: "cm-closed-file",
    concept: "py.context-managers",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "cm-with",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `with open("notes.txt", "w") as f:
    f.write("hi")
print(f.closed)
f.write("again")
`,
    },
    key: { kind: "word", expected: "ValueError" },
    wrong: ["OSError", "AttributeError", "NameError"],
    explanation:
      "The name f still exists after the with, but the file's __exit__ has closed it, so print shows True and the second write stops with ValueError: I/O operation on closed file.",
    hints: ["What does a file's __exit__ do?", "Does the name f vanish after the with?"],
    run: "error",
  }),
  written({
    id: "cm-no-finally",
    concept: "py.context-managers",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "cm-with",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from contextlib import contextmanager

@contextmanager
def section(name):
    print("start", name)
    yield
    print("end", name)

try:
    with section("x"):
        raise ValueError("bad")
except ValueError:
    print("caught")
`,
    },
    key: { kind: "output", expected: "start x\ncaught" },
    explanation:
      'An error in the body is raised inside the generator, at its yield. With no try and finally round the yield, the line after it never runs, so "end x" is never printed, and the error goes on to the except outside.',
    hints: ["Where does the body's error appear inside the generator?", "What would make the last line run anyway?"],
  }),
  written({
    id: "cm-log",
    concept: "py.context-managers",
    mode: "reasoning",
    difficulty: 1.5,
    seconds: 90,
    slot: "cm-with",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `from contextlib import contextmanager, suppress

log = []

@contextmanager
def noted(name):
    log.append(name)
    try:
        yield
    finally:
        log.append("/" + name)

for x in [4, 0, 2, 0]:
    with suppress(ZeroDivisionError), noted(str(x)):
        log.append(8 // x)
n = len(log)
`,
    },
    key: { kind: "number", value: 10 },
    explanation:
      "Each pass adds the name and, through the finally, the closing name, so 2 entries for each of the 4 values: 8. The answer 8 // x is added only for 4 and 2; for 0 the division fails first, noted still closes, and suppress, the outer manager, swallows the error. 8 + 2 = 10.",
    hints: ["What does noted add on every pass, error or not?", "For which values does 8 // x get appended?"],
    run: { value: "n" },
  }),
  written({
    id: "cm-write-temporary",
    concept: "py.context-managers",
    mode: "reasoning",
    difficulty: 1,
    slot: "cm-write",
    prompt:
      'Write a context manager `temporary(d, key, value)`, with `@contextmanager` from contextlib or as a class, that sets `d[key]` to `value` for the body of a with, and afterwards puts the dictionary back as it was, even when the body raises: the old value back if the key had one, or the key removed if it had none. Then, with `settings = {"mode": "slow"}`, print `settings["mode"]` inside `with temporary(settings, "mode", "fast"):` and `settings` after it.',
    question: {
      kind: "code",
      fileName: "temporary.py",
      starterCode: `from contextlib import contextmanager
`,
      tests: `def test_restores_old_value():
    d = {"a": 1}
    with temporary(d, "a", 2):
        expect_equal(d["a"], 2)
    expect_equal(d, {"a": 1})


def test_removes_new_key():
    d = {}
    with temporary(d, "b", 5):
        expect_equal(d, {"b": 5})
    expect_equal(d, {})


def test_restores_after_an_error():
    d = {"a": 1}
    with expect_raises(KeyError):
        with temporary(d, "a", 9):
            d["missing"]
    expect_equal(d, {"a": 1})


def test_program():
    expect_equal(output(), "fast\\n{'mode': 'slow'}\\n")
`,
    },
    solution: `from contextlib import contextmanager


@contextmanager
def temporary(d, key, value):
    had = key in d
    old = d.get(key)
    d[key] = value
    try:
        yield d
    finally:
        if had:
            d[key] = old
        else:
            del d[key]


settings = {"mode": "slow"}
with temporary(settings, "mode", "fast"):
    print(settings["mode"])
print(settings)
`,
    hints: [
      "Remember whether the key was there, and its old value, before changing it.",
      "Put the yield inside try, and the putting back inside finally.",
    ],
  }),

  // Exceptions of your own.
  written({
    id: "ce-family",
    concept: "py.custom-exceptions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ce-errors",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class AppError(Exception):
    pass

class NotFound(AppError):
    pass

try:
    raise NotFound("no such user")
except AppError as e:
    print(type(e).__name__, e, isinstance(e, Exception))
`,
    },
    key: { kind: "output", expected: "NotFound no such user True" },
    wrong: ["AppError no such user True", "NotFound NotFound True", "NotFound no such user False"],
    explanation:
      "except AppError catches any subclass of it, NotFound included, and e is the NotFound itself. Printing an exception shows its message, and every exception class here is built on Exception.",
    hints: ["Does except AppError catch a NotFound?", "What does printing an exception show?"],
  }),
  written({
    id: "ce-first-match",
    concept: "py.custom-exceptions",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ce-errors",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class AppError(Exception):
    pass

class NotFound(AppError):
    pass

def find():
    raise NotFound("x")

try:
    find()
except AppError:
    print("app")
except NotFound:
    print("not found")
`,
    },
    key: { kind: "output", expected: "app" },
    wrong: ["not found", "app\nnot found", "x"],
    explanation:
      "Python tries the except clauses in order and runs the first that matches. A NotFound is an AppError, so the first clause catches it, and the second can never run. Put the more specific class first.",
    hints: ["Which clause does Python try first?", "Is a NotFound an AppError?"],
  }),
  written({
    id: "ce-fields",
    concept: "py.custom-exceptions",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ce-errors",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class HttpError(Exception):
    def __init__(self, code, message):
        super().__init__(f"{code}: {message}")
        self.code = code

try:
    raise HttpError(404, "missing")
except HttpError as e:
    print(e, e.code + 1)
`,
    },
    key: { kind: "output", expected: "404: missing 405" },
    wrong: ["missing 405", "404: missing 4041", "(404, 'missing') 405"],
    explanation:
      'The message passed to Exception\'s __init__ through super() is what printing the error shows, "404: missing". code is kept as an int attribute, so e.code + 1 is 405.',
    hints: ["What message reaches Exception's __init__?", "Is code a number or a string?"],
  }),
  written({
    id: "ce-from",
    concept: "py.custom-exceptions",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ce-errors",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class ConfigError(Exception):
    pass

def port(text):
    try:
        return int(text)
    except ValueError as e:
        raise ConfigError(f"bad port {text!r}") from e

try:
    port("80a")
except ConfigError as e:
    print(e, type(e.__cause__).__name__)
`,
    },
    key: { kind: "output", expected: "bad port '80a' ValueError" },
    wrong: ["bad port 80a ValueError", "bad port '80a' None", "bad port '80a' ConfigError"],
    explanation:
      "raise ... from e keeps the original error as the new one's __cause__, here the ValueError that int raised. !r writes the text with its quotes.",
    hints: ["What does from e set on the new error?", "What does !r do to a string?"],
  }),
  written({
    id: "ce-uncaught",
    concept: "py.custom-exceptions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ce-errors",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `class AppError(Exception):
    pass

class NotFound(AppError):
    pass

try:
    raise NotFound("page")
except ValueError:
    print("value")
`,
    },
    key: { kind: "word", expected: "NotFound" },
    wrong: ["AppError", "ValueError", "Exception"],
    explanation:
      "A NotFound is not a ValueError, so the except does not match and the error goes on uncaught. The traceback names its own class: NotFound: page.",
    hints: ["Is NotFound a kind of ValueError?", "Which name does a traceback show, the class or its parent?"],
    run: "error",
  }),
  written({
    id: "ce-retries",
    concept: "py.custom-exceptions",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "ce-errors",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `class Transient(Exception):
    pass

class Fatal(Exception):
    pass

calls = 0

def fetch():
    global calls
    calls += 1
    if calls < 3:
        raise Transient()
    if calls == 4:
        raise Fatal()
    return calls

results = []
for _ in range(5):
    try:
        results.append(fetch())
    except Transient:
        results.append(0)
    except Fatal:
        break
n = sum(results) * 10 + len(results)
`,
    },
    key: { kind: "number", value: 33 },
    explanation:
      "Calls 1 and 2 raise Transient, so 0 is appended twice. Call 3 returns 3. Call 4 raises Fatal, which breaks the loop. results is [0, 0, 3]: 3 × 10 + 3 = 33.",
    hints: ["Follow calls through each pass of the loop.", "What does the except Fatal clause do to the loop?"],
    run: { value: "n" },
  }),
  written({
    id: "ce-context",
    concept: "py.custom-exceptions",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "ce-errors",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `try:
    try:
        {}["k"]
    except KeyError:
        raise ValueError("bad")
except ValueError as e:
    print(type(e.__context__).__name__, e.__cause__, e.__suppress_context__)
`,
    },
    key: { kind: "output", expected: "KeyError None False" },
    explanation:
      "Raising inside an except keeps the error being handled as the new one's __context__, the KeyError, even without from. Only from sets __cause__, so it is None, and __suppress_context__ stays False, so a traceback would show both.",
    hints: ["What is the error being handled when ValueError is raised?", "Which attribute does from set?"],
  }),
  written({
    id: "ce-write-validation",
    concept: "py.custom-exceptions",
    mode: "reasoning",
    difficulty: 1,
    slot: "cm-write",
    prompt:
      'Write an exception class `ValidationError`, built on `ValueError`, made as `ValidationError(field, message)`: it keeps `field` as an attribute, and its message, as printed, is the field, a colon and a space, and the message. Then write `parse_age(text)`, which returns `int(text)`, raises `ValidationError("age", "not a number")` from the ValueError when `int` fails, and raises `ValidationError("age", "out of range")` for an age below 0 or above 150. Then print what `parse_age("42")` returns, and the message of the error that `parse_age("x")` raises.',
    question: {
      kind: "code",
      fileName: "validation.py",
      starterCode: `class ValidationError(ValueError):
    pass
`,
      tests: `def test_parses():
    expect_equal(parse_age("0"), 0)
    expect_equal(parse_age("150"), 150)


def test_not_a_number():
    with expect_raises(ValidationError):
        parse_age("ten")
    try:
        parse_age("ten")
    except ValidationError as e:
        expect_equal(e.field, "age")
        expect_equal(str(e), "age: not a number")
        expect_equal(type(e.__cause__).__name__, "ValueError")


def test_range():
    with expect_raises(ValueError):
        parse_age("-1")
    try:
        parse_age("151")
    except ValidationError as e:
        expect_equal(str(e), "age: out of range")


def test_program():
    expect_equal(output(), "42\\nage: not a number\\n")
`,
    },
    solution: `class ValidationError(ValueError):
    def __init__(self, field, message):
        super().__init__(f"{field}: {message}")
        self.field = field


def parse_age(text):
    try:
        age = int(text)
    except ValueError as e:
        raise ValidationError("age", "not a number") from e
    if not 0 <= age <= 150:
        raise ValidationError("age", "out of range")
    return age


print(parse_age("42"))
try:
    parse_age("x")
except ValidationError as e:
    print(e)
`,
    hints: [
      "Pass the whole message to ValueError's __init__ with super(), then keep field.",
      "Catch the ValueError from int, and raise the new error from it.",
    ],
  }),
];
