"""
What GitHub and Python's installers make of the files they read, written from
their documentation, so that the questions on a workflow, CODEOWNERS, a cache
or a lockfile are worked out a second time and not only by their generators.
None of these can be run here for real, as Git and Docker are: a workflow runs
on GitHub alone. Each function names the rule it follows.

Used by tests/unit/bank.test.ts and the visuals' tests, never by the app.
"""

import itertools
import re

import yaml


class _Loader(yaml.SafeLoader):
    """YAML 1.2 as GitHub reads it: `on` is a key, and not the truth value YAML 1.1 made of it."""


_Loader.yaml_implicit_resolvers = {
    first: [(tag, pattern) for tag, pattern in rules if tag != "tag:yaml.org,2002:bool"]
    for first, rules in yaml.SafeLoader.yaml_implicit_resolvers.items()
}
_Loader.add_implicit_resolver("tag:yaml.org,2002:bool", re.compile(r"^(?:true|false)$"), list("tf"))


def read(text):
    return yaml.load(text, _Loader)


def _list(value):
    return [] if value is None else value if isinstance(value, list) else [value]


# Matrices.


def expand(matrix):
    """
    The combinations a matrix makes: every one of its lists' values, less
    those an `exclude` entry matches in all it names, then each `include`
    entry, added to every original combination it contradicts in nothing, or
    made a combination of its own when there is none.
    """
    axes = {k: v for k, v in (matrix or {}).items() if k not in ("include", "exclude")}
    if not matrix:
        return [{}]
    original = [dict(zip(axes, values)) for values in itertools.product(*axes.values())] if axes else []
    original = [
        c for c in original if not any(all(c.get(k) == v for k, v in e.items()) for e in matrix.get("exclude", []))
    ]
    made = [dict(c) for c in original]
    alone = []
    for entry in matrix.get("include", []):
        fits = [m for c, m in zip(original, made) if all(c.get(k, v) == v for k, v in entry.items())]
        for m in fits:
            m.update(entry)
        if not fits:
            alone.append(dict(entry))
    return made + alone


def names(job_id, job):
    """The names of a job's runs, as the checks list shows them: test (3.13, linux)."""
    matrix = (job.get("strategy") or {}).get("matrix")
    if not matrix:
        return [job_id]
    return [f"{job_id} ({', '.join(str(v) for v in c.values())})" for c in expand(matrix)]


def jobs(text):
    """Every job a workflow starts, a matrix's written out."""
    return [name for job_id, job in read(text)["jobs"].items() for name in names(job_id, job)]


# Events.


def _glob(pattern):
    """GitHub's filter patterns: * stops at a slash, ** does not."""
    out = ""
    i = 0
    while i < len(pattern):
        if pattern.startswith("**", i):
            out += ".*"
            i += 2
        elif pattern[i] == "*":
            out += "[^/]*"
            i += 1
        else:
            out += re.escape(pattern[i])
            i += 1
    return re.compile(out + r"\Z")


def _any(patterns, text):
    """Whether a list of patterns takes a text: the last that matches decides, and ! takes it back."""
    taken = False
    for p in patterns:
        if p.startswith("!"):
            taken = taken and not _glob(p[1:]).match(text)
        elif _glob(p).match(text):
            taken = True
    return taken


def starts(text, event, branch="main", files=("app.py",)):
    """Whether an event starts the workflow. For a pull request, `branch` is the one it would merge into."""
    on = read(text)["on"]
    if isinstance(on, str):
        return event == on
    if isinstance(on, list):
        return event in on
    if event not in on:
        return False
    rules = on[event] or {}
    if "branches" in rules and not _any(_list(rules["branches"]), branch):
        return False
    if "branches-ignore" in rules and _any(_list(rules["branches-ignore"]), branch):
        return False
    if "paths" in rules and not any(_any(_list(rules["paths"]), f) for f in files):
        return False
    if "paths-ignore" in rules and all(_any(_list(rules["paths-ignore"]), f) for f in files):
        return False
    return True


# Conditions, results and times.


def _condition(expression, status, values):
    """An `if`, true or false: without a status function of its own it means success() and what it says."""
    text = "" if expression is None else str(expression).strip()
    text = re.sub(r"^\$\{\{(.*)\}\}$", r"\1", text).strip()
    own = re.search(r"\b(success|failure|always|cancelled)\(\)", text)
    if not text:
        text = "success()"
    elif not own:
        text = f"success() && ({text})"
    text = re.sub(r"!(?!=)", " not ", text).replace("&&", " and ").replace("||", " or ")
    text = re.sub(r"\b(?:github|needs|steps|matrix|inputs)(?:\.[\w-]+)+", lambda m: repr(values.get(m[0], "")), text)
    text = re.sub(r"\btrue\b", "True", re.sub(r"\bfalse\b", "False", text))
    return bool(eval(text, {"__builtins__": {}}, {name: (lambda v=v: v) for name, v in status.items()}))


def results(text, fails=(), values=None):
    """
    How each job of a workflow ends: success, failure or skipped. `fails`
    names the jobs whose work fails if they run. A job waits for all it
    needs; success() is that every job before it, however far back,
    succeeded, so a skip runs all the way down a chain, and failure() that
    one of them failed.
    """
    spec = read(text)["jobs"]
    ended = {}
    values = dict(values or {})

    def before(job_id):
        found = set()
        for need in _list(spec[job_id].get("needs")):
            found |= {need} | before(need)
        return found

    def end(job_id):
        if job_id in ended:
            return ended[job_id]
        job = spec[job_id]
        for need in _list(job.get("needs")):
            values[f"needs.{need}.result"] = end(need)
        earlier = [end(j) for j in before(job_id)]
        status = {
            "success": all(r == "success" for r in earlier),
            "failure": "failure" in earlier,
            "always": True,
            "cancelled": False,
        }
        if not _condition(job.get("if"), status, values):
            ended[job_id] = "skipped"
        else:
            ended[job_id] = "failure" if job_id in fails and not job.get("continue-on-error") else "success"
        return ended[job_id]

    return {job_id: end(job_id) for job_id in spec}


def steps(text, job_id, fails=(), values=None):
    """
    The steps of a job that run, by name, and how the job ends. After a
    step fails the rest are left out, unless their `if` asks about it; one
    that may fail, with continue-on-error, does not count as failed.
    """
    ran, failed = [], False
    for step in read(text)["jobs"][job_id]["steps"]:
        name = step.get("name") or step.get("run") or step.get("uses")
        status = {"success": not failed, "failure": failed, "always": True, "cancelled": False}
        if not _condition(step.get("if"), status, dict(values or {})):
            continue
        ran.append(name)
        if name in fails and not step.get("continue-on-error"):
            failed = True
    return ran, "failure" if failed else "success"


def finish(text, minutes, machines=None):
    """
    When each job is done, in minutes from the start: a job starts once all
    it needs are done, and, with a number of machines, once one is free.
    `minutes` gives each job's time; a matrix's runs each take their job's.
    """
    spec = read(text)["jobs"]
    waiting = [(job_id, name) for job_id, job in spec.items() for name in names(job_id, job)]
    done, running, now = {}, [], 0
    while waiting or running:
        for job_id, name in list(waiting):
            needs = _list(spec[job_id].get("needs"))
            ready = all(n in done and done[n] <= now for need in needs for n in names(need, spec[need]))
            if ready and (machines is None or len(running) < machines):
                waiting.remove((job_id, name))
                time = minutes[name] if name in minutes else minutes[job_id]
                running.append((now + time, name))
        now = min(running)[0]
        for ends, name in [r for r in running if r[0] == now]:
            done[name] = ends
            running.remove((ends, name))
    return done


def restored(saved, key, restore_keys=(), branch="main", default="main"):
    """
    The cache a run gets, and whether it is its own key's: the key itself on
    the run's branch, then the newest whose name begins with the key, then
    with each restore key in turn; then the same among the default branch's.
    `saved` lists (key, branch) from the oldest to the newest.
    """
    for place in dict.fromkeys([branch, default]):
        here = [k for k, b in reversed(saved) if b == place]
        if key in here:
            return key, True
        for start in [key, *restore_keys]:
            for k in here:
                if k.startswith(start):
                    return k, False
    return None, False


# Code owners.


def _owns(pattern, path):
    """
    gitignore's patterns, as CODEOWNERS has them: a slash at the start or in
    the middle ties one to the top of the repository, one at its end means a
    folder and all in it, and a last part of * means what is right in the
    folder and nothing deeper.
    """
    tied = "/" in pattern.rstrip("/")
    folder = pattern.endswith("/")
    body = pattern.strip("/")
    out = ""
    i = 0
    while i < len(body):
        if body.startswith("**/", i):
            out += "(?:.*/)?"
            i += 3
        elif body.startswith("**", i):
            out += ".*"
            i += 2
        elif body[i] == "*":
            out += "[^/]*"
            i += 1
        else:
            out += re.escape(body[i])
            i += 1
    if folder:
        end = "/.*"
    elif tied and body.endswith("/*"):
        end = ""
    else:
        end = "(?:/.*)?"
    return re.match(("" if tied else "(?:.*/)?") + out + end + r"\Z", path) is not None


def owners(text, path):
    """Who owns a path: the owners on the last line whose pattern matches it, and no others."""
    found = []
    for line in text.splitlines():
        words = line.split("#")[0].split()
        if words and _owns(words[0], path):
            found = words[1:]
    return found


# Protected branches and merge queues.


def reviews(events, dismiss=False):
    """
    Who approves a pull request and who holds it up, after a list of lines
    such as "Ravi approves", "Ravi asks for changes" and "Asha pushes a
    commit": a reviewer's last word counts, and a push takes back approvals,
    though no request for changes, where the rules dismiss stale ones.
    """
    said = {}
    for line in events.splitlines():
        who, does = line.split(" ", 1)
        if does == "approves":
            said[who] = "approves"
        elif does == "asks for changes":
            said[who] = "holds"
        elif does.startswith("pushes") and dismiss:
            said = {w: s for w, s in said.items() if s == "holds"}
    return [w for w in said if said[w] == "approves"], [w for w in said if said[w] == "holds"]


def unmet(log, required):
    """The required checks that have not passed on the newest commit. Each line of the log is a commit, a check and its result."""
    lines = [line.split() for line in log.splitlines()]
    newest = lines[-1][0]
    passed = {check for commit, check, result in lines if commit == newest and result == "passed"}
    return [check for check in required if check not in passed]


def queue(waiting, bad, minutes):
    """
    A merge queue: each change is tested on main with all those ahead of it,
    at the same time. When a round is done, changes land from the front
    until one fails, which is taken out, and those behind it are tested
    again without it. `bad` says whether a list of changes fails together.
    Gives when each is out of the queue, those removed, and the number of
    test runs started.
    """
    out, removed, landed, runs, now = {}, [], [], 0, 0
    waiting = list(waiting)
    while waiting:
        now += minutes
        runs += len(waiting)
        while waiting:
            change = waiting.pop(0)
            out[change] = now
            if bad(landed + [change]):
                removed.append(change)
                break
            landed.append(change)
    return out, removed, runs


# Versions.


def fits(version, wanted):
    """Whether a version is in a range, by Python's own rules (the packaging library pip uses)."""
    from packaging.specifiers import SpecifierSet

    return SpecifierSet(wanted).contains(version, prereleases=False)


def newest(versions, wanted):
    """The newest of some versions that a range takes, or none."""
    from packaging.version import Version

    fit = [v for v in versions if fits(v, wanted)]
    return max(fit, key=Version) if fit else None


def index(text):
    """
    A table of versions as `resolutions` takes it, read from lines such as
    `trainer 2.0 needs arrays>=2 and tokens<4`.
    """
    found = {}
    for line in filter(None, text.splitlines()):
        what, _, needs = line.partition(" needs ")
        name, version = what.split()
        asks = [re.fullmatch(r"([a-z-]+)(.+)", need).groups() for need in needs.split(" and ") if need]
        found.setdefault(name, {})[version] = dict(asks)
    return found


def resolutions(index, wanted):
    """
    Every set of versions that suits all who ask, found by trying them all.
    `index` gives, for each package, its versions and what each asks for;
    `wanted` is what the project asks for. Packages nobody asks for are left
    out. The first is the one that keeps the newest versions, taking the
    packages in the order they are first asked for.
    """
    from packaging.version import Version

    def solve(chosen, asked):
        for name, ranges in asked.items():
            if name in chosen:
                continue
            for v in sorted(index[name], key=Version, reverse=True):
                if not all(fits(v, r) for r in ranges):
                    continue
                more = {k: list(r) for k, r in asked.items()}
                for need, r in index[name][v].items():
                    more.setdefault(need, []).append(r)
                now = {**chosen, name: v}
                if all(fits(now[k], r) for k, rs in more.items() if k in now for r in rs):
                    yield from solve(now, more)
            return
        yield chosen

    return list(solve({}, {k: [r] for k, r in wanted.items()}))


def locking(command, shown, wanted):
    """
    The version a lockfile has after a command of uv, or that is installed by
    it. `shown` has a line `locked 0.27.2` and one `released 0.28.1` for each
    release. A version that is locked and still fits is kept, unless the
    package is named with --upgrade-package.
    """
    lines = [line.split() for line in shown.splitlines()]
    [locked] = [version for word, version in lines if word == "locked"]
    released = [version for word, version in lines if word == "released"]
    if "--upgrade-package" in command or not fits(locked, wanted):
        return newest(released, wanted)
    return locked
