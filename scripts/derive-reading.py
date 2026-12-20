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

A bug is also a program to fix, and a program with inputs (a name it sets
to a value written out at the top, such as n = 15) is tried on other values
of them too (tries_for), so that a fix that only fits the one input fails.

Every question it keeps is checked again by the bank's tests
(tests/unit/bank.test.ts), which run each option in real Python.
"""

import ast
import contextlib
import copy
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


def first_assignments(tree):
    """Each name's first assignment at the top of the program, as the harness's run_with finds it."""
    found = {}
    for node in tree.body:
        if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name):
            found.setdefault(node.targets[0].id, node)
        elif isinstance(node, ast.AnnAssign) and node.value is not None and isinstance(node.target, ast.Name):
            found.setdefault(node.target.id, node)
    return found


def run_with(code, inputs):
    """
    How the program ends and what it prints with each named input set to
    another value, as the harness's run_with runs it for a question's tests.
    """
    tree = ast.parse(code)
    first = first_assignments(tree)
    for name in inputs:
        node = first[name]
        given = ast.Subscript(
            value=ast.Name(id="__bedrock_inputs__", ctx=ast.Load()),
            slice=ast.Constant(value=name),
            ctx=ast.Load(),
        )
        node.value = ast.copy_location(given, node.value)
    ast.fix_missing_locations(tree)
    out = io.StringIO()
    saved = sys.stdout
    began = time.monotonic()
    # Always a folder of its own: a program may write a file however it likes, with other inputs too.
    folder = tempfile.mkdtemp(prefix="derive-")
    home = os.getcwd()
    os.chdir(folder)
    status = "ok"
    signal.setitimer(signal.ITIMER_REAL, SECONDS)
    try:
        with contextlib.redirect_stdout(out):
            namespace = {"__name__": "__main__", "__bedrock_inputs__": copy.deepcopy(inputs)}
            exec(compile(tree, "prog.py", "exec"), namespace)
    except Forever:
        status = "forever"
    except BaseException as error:  # noqa: BLE001 - every way a program can stop
        status = type(error).__name__
    finally:
        signal.setitimer(signal.ITIMER_REAL, 0)
        sys.stdout = saved
        if status != "ok" and time.monotonic() - began > 2 * SECONDS:
            status = "unstoppable"
        os.chdir(home)
        shutil.rmtree(folder, ignore_errors=True)
    return status, out.getvalue()


def inputs_of(code, row):
    """
    The program's inputs, as the bank's checks find them: a name its first
    top-level assignment gives a value written out, not empty, which the
    program reads and leaves as it is. Not one on the line with the bug,
    which the fix puts right.
    """
    tree = ast.parse(code)
    namespace = {"__name__": "__main__"}
    saved = sys.stdout
    folder = tempfile.mkdtemp(prefix="derive-")
    home = os.getcwd()
    os.chdir(folder)
    signal.setitimer(signal.ITIMER_REAL, SECONDS)
    try:
        with contextlib.redirect_stdout(io.StringIO()):
            exec(compile(code, "prog.py", "exec"), namespace)
    except BaseException:  # noqa: BLE001 - a program that does not run has no inputs to try
        return {}
    finally:
        signal.setitimer(signal.ITIMER_REAL, 0)
        sys.stdout = saved
        os.chdir(home)
        shutil.rmtree(folder, ignore_errors=True)
    reads = {n.id for n in ast.walk(tree) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Load)}
    found = {}
    for name, node in first_assignments(tree).items():
        if node.lineno == row or name not in reads:
            continue
        try:
            value = ast.literal_eval(node.value)
        except (ValueError, SyntaxError, TypeError, MemoryError, RecursionError):
            continue
        # An empty list, text or the like is where the program keeps its work, not an input.
        if isinstance(value, (str, list, tuple, dict, set)) and not value:
            continue
        if namespace.get(name) == value and type(namespace.get(name)) is type(value):
            found[name] = value
    return found


def written_back(value):
    """Whether a value written out with repr reads back as itself."""
    try:
        back = ast.literal_eval(repr(value))
    except (ValueError, SyntaxError, TypeError, MemoryError, RecursionError):
        return False
    return type(back) is type(value) and back == value


def variants(value, rng):
    """Other values of the same kind for an input: near numbers, other orders, a piece more or less."""
    kind = type(value)
    out = []
    if kind is bool:
        out = [not value]
    elif kind is int:
        out = [value + 1, value - 1, value + 2, value * 2, value // 2, value + 7, value * 3 + 1, -value, 0, 1, 2, 3, 5, 10]
    elif kind is float:
        out = [value * 2, value / 2, value + 1.0, value - 1.0, -value, 0.5, 2.5]
    elif kind is str:
        out = [
            value[::-1],
            value.upper(),
            value.lower(),
            value.swapcase(),
            value[1:],
            value[:-1],
            value + value[:1],
            value[-1:] + value,
            "".join(rng.sample(value, len(value))),
            value.replace(" ", ""),
        ]
    elif kind in (list, tuple):
        items = list(value)
        made = [items[::-1], items[1:], items[:-1], items + items[:1], items[-1:] + items[:-1], rng.sample(items, len(items))]
        try:
            made.append(sorted(items))
        except TypeError:
            pass
        if items and all(type(x) is int for x in items):
            made += [[x * 2 for x in items], [x + 1 for x in items], [-x for x in items], items + [max(items) + 3]]
        if items and all(type(x) is str for x in items):
            made += [[x[::-1] for x in items], [x.upper() for x in items]]
        out = [kind(m) for m in made]
    elif kind is dict:
        keys = list(value)
        out = [{k: v for k, v in value.items() if k != drop} for drop in keys]
        for key in keys:
            if type(value[key]) is int:
                out.append({**value, key: value[key] + 3})
                out.append({**value, key: 0})
    seen = {repr(value)}
    kept = []
    for v in out:
        text = repr(v)
        if text not in seen and written_back(v):
            seen.add(text)
            kept.append(v)
    return kept


# Other inputs a program to fix is tried on, at most.
TRIES = 3


def tries_for(code, expected, recipe, key):
    """
    Other inputs a program to fix is tried on, with what the right program
    prints for each, as Arnav set: a fix is checked on more than the one
    input the program sets, or a wrong one-token fix that happens to print
    the same for it would pass. Chosen first to catch each such wrong fix
    (any one-token change of the program with its bug, other than the right
    one, that prints what the program should), then for outputs unlike each
    other's. Returns the inputs and their values written out, and the tries;
    a program with inputs but no other input it runs on is never set as a
    program to fix ("untried").
    """
    rng = random.Random(key)
    row = recipe["line"]
    inputs = inputs_of(code, row)
    if not inputs:
        return {}
    mutant = replaced(code, row, recipe["at"][0], recipe["at"][1], recipe["to"])
    wrong = []
    for r, start, end, text, alternatives in changeable(mutant):
        for alt in alternatives:
            other = replaced(mutant, r, start, end, alt)
            if other != code and prints_it(run(other), expected):
                wrong.append(other)
    candidates = []
    for name, value in inputs.items():
        for v in variants(value, rng):
            given = {name: v}
            result = run_with(code, given)
            if result[0] != "ok" or not short_enough(result[1]) or same(result[1], expected):
                continue
            if run_with(code, given) != result:
                continue
            caught = {i for i, w in enumerate(wrong) if not prints_it(run_with(w, given), result[1])}
            candidates.append((given, normal(result[1]), caught))
    if not candidates:
        return {"untried": 1}
    rng.shuffle(candidates)
    chosen, caught = [], set()
    while candidates and len(chosen) < TRIES:
        best = max(candidates, key=lambda c: len(c[2] - caught))
        if not best[2] - caught:
            break
        chosen.append(best)
        caught |= best[2]
        candidates.remove(best)
    # At least two, printing unlike each other: one more input often shows a rule that only fits the first.
    for c in candidates:
        if len(chosen) >= 2:
            break
        if all(c[1] != d[1] for d in chosen):
            chosen.append(c)
    return {
        "keep": {name: repr(value) for name, value in inputs.items()},
        "tries": [{"set": {n: repr(v) for n, v in given.items()}, "prints": prints} for given, prints, _ in chosen],
    }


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
                entry = {"t": base["template"], "v": base["version"], "s": base["seed"], **recipe}
                if kind == "bug":
                    # With a random of their own, so the recipes found stay as they were.
                    key = f"{seed}:{base['template']}:{base['seed']}:{recipe['line']}:{recipe['to']}"
                    entry.update(tries_for(base["code"], base["expected"], recipe, key))
                found[kind].append(entry)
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
