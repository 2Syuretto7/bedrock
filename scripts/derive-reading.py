"""
Derives reading questions from the bank's "what does this print" programs,
in real Python, for content/reading.ts. Run by `npm run derive:reading`
(tests/derive/reading.derive.ts), which passes the programs in and writes
what comes back to content/reading/recipes.json.

For each program it looks for three kinds of question that running the
program as shown cannot answer:

- a bug to find: one token changed (an operator, a comparison, a number, a
  method or a keyword) so that the program still runs to the end but prints
  something else. Kept only when three other lines can be named beside it
  that no single change of the same kinds puts right, so that the line with
  the bug is the only fair answer.
- a gap to fill: one token taken out and offered among three others of its
  kind, each of which makes the program print something else.
- a number to find: a whole number taken out, which no other whole number
  from -10 to 60 can replace and leave the output as it is.

Every question it keeps is checked again by the bank's tests
(tests/unit/bank.test.ts), which run each option in real Python.
"""

import ast
import contextlib
import io
import json
import os
import multiprocessing
import random
import re
import shutil
import signal
import sys
import tempfile
import time
import tokenize
import warnings

warnings.simplefilter("ignore", SyntaxWarning)

# Long enough for any question's program, which runs in a millisecond or two: a program still going is looping forever.
SECONDS = 0.25
NUMBER_FROM, NUMBER_TO = -10, 60
MAX_LINES = 12
MAX_CHARS = 400


class Forever(BaseException):
    pass


def on_alarm(signum, frame):
    raise Forever()


signal.signal(signal.SIGALRM, on_alarm)


def run(code):
    """
    How the program ends, "ok", "forever" or an error's name, and what it
    prints; or "unstoppable" when it went on past its time inside C, as
    list(product("abc", repeat=60)) does, where no time limit can stop it
    until memory runs out. The bank's checks run such a program too, with
    no cap on memory, so a question must never ask them to.
    """
    out = io.StringIO()
    saved = sys.stdout
    began = time.monotonic()
    # Only a program that touches files needs a folder of its own.
    folder = tempfile.mkdtemp(prefix="derive-") if "open(" in code or "os." in code else None
    home = os.getcwd()
    if folder:
        os.chdir(folder)
    status = "ok"
    signal.setitimer(signal.ITIMER_REAL, SECONDS)
    try:
        with contextlib.redirect_stdout(out):
            exec(compile(code, "prog.py", "exec"), {"__name__": "__main__"})
    except Forever:
        status = "forever"
    except BaseException as error:  # noqa: BLE001 - every way a program can stop
        status = type(error).__name__
    finally:
        signal.setitimer(signal.ITIMER_REAL, 0)
        # The alarm can go off inside redirect_stdout's own exit, before it puts standard output back.
        sys.stdout = saved
        if status != "ok" and time.monotonic() - began > 2 * SECONDS:
            status = "unstoppable"
        if folder:
            os.chdir(home)
            shutil.rmtree(folder, ignore_errors=True)
    return status, out.getvalue()


def normal(text):
    return "\n".join(line.rstrip(" \t") for line in text.replace("\r\n", "\n").split("\n")).strip("\n")


def short_enough(text):
    t = normal(text)
    return t != "" and t.count("\n") < MAX_LINES and len(t) <= MAX_CHARS


# Kinds of token, and what each can be changed to: a bug changes a token to
# one of its kind, and a gap offers others of its kind.
KINDS = [
    ["<", "<=", ">", ">=", "==", "!="],
    ["+", "-", "*", "//", "%"],
    ["+=", "-=", "*="],
    ["and", "or"],
    ["True", "False"],
    ["upper", "lower"],
    ["min", "max"],
    ["break", "continue"],
    ["append", "remove"],
    ["keys", "values"],
]
KIND_OF = {}
for kind in KINDS:
    for token in kind:
        KIND_OF.setdefault(token, kind)


def number_alternatives(value):
    near = [value + 1, value - 1, value + 2, value - 2, value * 2, value + 10, 0, 1]
    return [str(v) for v in dict.fromkeys(near) if v != value and v >= 0]


def number_roles(code):
    """
    What each whole number in the program does, by (line, column): "logic"
    when it is part of how the program works (an operand, a bound, an
    index, a base case's value, a count starting at 0 or 1), and "data" when
    it is a value the program works on (an item of a list, a dictionary's
    value, an argument), which changing makes another program, not a bug.
    """
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return {}
    lines = code.split("\n")
    parents = {child: parent for parent in ast.walk(tree) for child in ast.iter_child_nodes(parent)}
    roles = {}
    for node in ast.walk(tree):
        if not (isinstance(node, ast.Constant) and type(node.value) is int):
            continue
        at = node
        parent = parents.get(at)
        while isinstance(parent, ast.UnaryOp):
            at, parent = parent, parents.get(parent)
        if isinstance(parent, (ast.BinOp, ast.Compare, ast.AugAssign, ast.Slice, ast.Subscript, ast.Return)):
            role = "logic"
        elif isinstance(parent, ast.Call) and isinstance(parent.func, ast.Name) and parent.func.id in ("range", "round"):
            role = "logic"
        elif isinstance(parent, (ast.Assign, ast.AnnAssign)) and node.value in (0, 1):
            role = "logic"
        else:
            role = "data"
        # ast counts columns in bytes of UTF-8, tokenize in characters.
        line = lines[node.lineno - 1]
        column = len(line.encode()[: node.col_offset].decode(errors="ignore"))
        roles[(node.lineno, column)] = role
    return roles


def changeable(code):
    """Tokens a bug or a gap may change, each as (line, start, end, text, alternatives)."""
    try:
        tokens = list(tokenize.generate_tokens(io.StringIO(code).readline))
    except (tokenize.TokenError, SyntaxError, IndentationError):
        return []
    found = []
    for index, tok in enumerate(tokens):
        (row, start), (end_row, end) = tok.start, tok.end
        if row != end_row:
            continue
        text = tok.string
        alternatives = None
        if tok.type == tokenize.NUMBER and text.isdigit() and (text == "0" or not text.startswith("0")):
            value = int(text)
            if value <= 1000:
                alternatives = number_alternatives(value)
        elif tok.type == tokenize.OP and text in KIND_OF:
            alternatives = [t for t in KIND_OF[text] if t != text]
        elif tok.type == tokenize.NAME and text in KIND_OF:
            # A method name only after a dot; True, False, keywords and builtins as they stand.
            before = tokens[index - 1].string if index > 0 else ""
            if text in ("upper", "lower", "append", "remove", "keys", "values") and before != ".":
                continue
            alternatives = [t for t in KIND_OF[text] if t != text]
        if alternatives:
            found.append((row, start, end, text, alternatives))
        # Two bugs of data structures: "not in" for "in", and a stack's pop() for a queue's pop(0), and back.
        if tok.type == tokenize.NAME and text == "not" and index + 1 < len(tokens) and tokens[index + 1].string == "in":
            nxt = tokens[index + 1]
            if nxt.start[0] == row:
                found.append((row, start, nxt.end[1], code.split("\n")[row - 1][start : nxt.end[1]], ["in"]))
        if tok.type == tokenize.NAME and text == "pop" and index > 0 and tokens[index - 1].string == ".":
            after = [t.string for t in tokens[index + 1 : index + 4]]
            close = tokens[index + 2] if after[:2] == ["(", ")"] else tokens[index + 3] if after == ["(", "0", ")"] else None
            if close is not None and close.end[0] == row:
                span = code.split("\n")[row - 1][end : close.end[1]]
                found.append((row, end, close.end[1], span, ["(0)" if span == "()" else "()"]))
    return found


def replaced(code, row, start, end, text):
    lines = code.split("\n")
    line = lines[row - 1]
    lines[row - 1] = line[:start] + text + line[end:]
    return "\n".join(lines)


def same(a, b):
    return normal(a) == normal(b)


def prints_it(result, expected):
    status, printed = result
    return status == "ok" and same(printed, expected)


def fixable(code, row, expected):
    """Can one change of a token on this line make the program print what it should?"""
    for r, start, end, text, alternatives in changeable(code):
        if r != row:
            continue
        for alt in alternatives:
            if prints_it(run(replaced(code, r, start, end, alt)), expected):
                return True
    return False


def bugs(code, expected, rng):
    lines = code.split("\n")
    roles = number_roles(code)
    # A bug changes how the program works, never the values it works on.
    candidates = [c for c in changeable(code) if not c[3].isdigit() or roles.get((c[0], c[1])) == "logic"]
    rng.shuffle(candidates)
    for row, start, end, text, alternatives in candidates:
        for alt in rng.sample(alternatives, len(alternatives)):
            mutant = replaced(code, row, start, end, alt)
            status, does = run(mutant)
            if status != "ok" or same(does, expected) or not short_enough(does):
                continue
            # Another line that one change puts right would be a fair answer too: offer only lines that none does.
            # Options are the lines as the program with its bug has them, each different from the rest.
            shown = [line.strip() for line in mutant.split("\n")]
            if shown.count(shown[row - 1]) != 1:
                continue
            others = []
            choices = [
                n
                for n in range(1, len(lines) + 1)
                if n != row and shown[n - 1] and not shown[n - 1].startswith("#") and shown.count(shown[n - 1]) == 1
            ]
            rng.shuffle(choices)
            for n in choices:
                if len(others) == 3:
                    break
                if not fixable(mutant, n, expected):
                    others.append(n)
            if len(others) < 3:
                continue
            yield {"line": row, "at": [start, end], "from": text, "to": alt, "does": normal(does), "others": others}
            break


def trivial_number(code, row, text, expected):
    """A number the output shows as it is: the gap would be read off the output, not worked out."""
    return text in re.findall(r"\d+", normal(expected))


def gaps(code, expected, rng):
    candidates = changeable(code)
    rng.shuffle(candidates)
    for row, start, end, text, alternatives in candidates:
        if text.isdigit() and trivial_number(code, row, text, expected):
            continue
        # Options that run and print something else first; one that stops with an error only to make up three.
        runs, stops = [], []
        for alt in rng.sample(alternatives, len(alternatives)):
            result = run(replaced(code, row, start, end, alt))
            # An option no time limit can stop would take the bank's checks down with it.
            if prints_it(result, expected) or result[0] == "unstoppable":
                continue
            (runs if result[0] == "ok" else stops).append(alt)
        wrong = (runs + stops)[:3]
        if len(wrong) == 3 and len(runs) >= 2:
            yield {"line": row, "at": [start, end], "from": text, "wrong": wrong}


def numbers(code, expected, rng):
    candidates = [c for c in changeable(code) if c[3].isdigit()]
    rng.shuffle(candidates)
    for row, start, end, text, _ in candidates:
        value = int(text)
        if value > NUMBER_TO or trivial_number(code, row, text, expected):
            continue
        unique = True
        # Nearest first: a number that also works is most often a neighbour.
        for other in sorted(range(NUMBER_FROM, NUMBER_TO + 1), key=lambda o: abs(o - value)):
            if other == value:
                continue
            result = run(replaced(code, row, start, end, str(other)))
            # A number no time limit can stop, as repeat=60 in product, would take the bank's
            # checks down with it, since they try every number in the gap.
            if prints_it(result, expected) or result[0] == "unstoppable":
                unique = False
                break
        if unique:
            yield {"line": row, "at": [start, end], "from": text}


def derive(task):
    (lesson, concept), bases, limit, seed = task
    rng = random.Random(f"{seed}:{lesson}:{concept}")
    usable = []
    for base in bases:
        first, second = run(base["code"]), run(base["code"])
        if first != second or not prints_it(first, base["expected"]):
            continue
        usable.append(base)
    # Programs dealt round-robin from the idea's templates, so that its questions spread over them.
    by_template = {}
    for base in usable:
        by_template.setdefault(base["template"], []).append(base)
    queues = [rng.sample(q, len(q)) for q in by_template.values()]
    rng.shuffle(queues)
    order = []
    while any(queues):
        for q in queues:
            if q:
                order.append(q.pop())
    found = {"bug": [], "gap": [], "number": []}
    makers = {"bug": bugs, "gap": gaps, "number": numbers}
    for base in order:
        for kind, maker in makers.items():
            if len(found[kind]) >= limit:
                continue
            # One of each kind from a program at most.
            for recipe in maker(base["code"], base["expected"], rng):
                found[kind].append({"t": base["template"], "v": base["version"], "s": base["seed"], **recipe})
                break
        if all(len(v) >= limit for v in found.values()):
            break
    counts = " ".join(f"{k}={len(v)}" for k, v in found.items())
    print(f"{lesson} {concept}: {len(usable)} programs, {counts}", file=sys.stderr, flush=True)
    return lesson, concept, found


# Memory each worker may take. A changed program can fill memory inside C,
# as list(count()) does, where the time limit cannot stop it; capped, it stops
# with MemoryError instead of being killed by the system, which would leave
# the pool waiting for it for ever.
MEMORY = 1 << 30


def cap_memory():
    try:
        import resource

        resource.setrlimit(resource.RLIMIT_AS, (MEMORY, MEMORY))
    except (ImportError, ValueError, OSError):
        pass


def main():
    job = json.load(open(sys.argv[1]))
    by_idea = {}
    for base in job["bases"]:
        by_idea.setdefault((base["lesson"], base["concept"]), []).append(base)
    tasks = [(key, bases, job["limit"], job.get("seed", 1)) for key, bases in sorted(by_idea.items())]
    out = {}
    with multiprocessing.Pool(max(1, (os.cpu_count() or 2) - 1), initializer=cap_memory) as pool:
        for lesson, concept, found in pool.imap_unordered(derive, tasks):
            out.setdefault(lesson, {})[concept] = found
    json.dump(out, open(sys.argv[2], "w"))


if __name__ == "__main__":
    main()
