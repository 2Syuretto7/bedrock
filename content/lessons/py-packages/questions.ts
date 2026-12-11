import "server-only";
import { number, output, shell, word } from "@/content/make";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";
/** Lines of a terminal session that write a file: every line up to END goes into it. */
const file = (path: string, body: string[]) => [`cat > ${path} <<'END'`, ...body, "END"];
/** A Python expression for the versions a specifier allows, worked out by packaging, as pip does. */
const allowed = (spec: string, versions: string[]) =>
  `[v for v in ${JSON.stringify(versions)} if __import__("packaging.specifiers", fromlist=["x"]).SpecifierSet(${JSON.stringify(spec)}).contains(v)]`;

/** The questions written for Modules, packages and environments, each served as written. */
export const questions = [
  // Modules and packages.
  written({
    id: "mp-once",
    concept: "py.modules-packages",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "mp-packages",
    ...shell(
      lines([
        "mkdir shop",
        ...file("shop/__init__.py", ['print("loading shop")']),
        ...file("shop/prices.py", ['print("loading prices")', "TAX = 18"]),
        ...file("main.py", [
          "import shop.prices",
          "import shop.prices",
          "from shop import prices",
          "print(prices.TAX)",
        ]),
        "python3 main.py",
      ]),
      "loading shop\nloading prices\n18",
      {
        explanation:
          "Importing shop.prices runs the package's __init__.py first, then prices.py, each once. The second import and the from line find both in sys.modules and run nothing.",
        hints: ["What runs before a module inside a package?", "Does a second import of the same module run it again?"],
      },
    ),
    wrong: [
      "loading prices\n18",
      "loading shop\nloading prices\nloading shop\nloading prices\n18",
      "loading shop\nloading prices\nloading prices\n18",
    ],
  }),
  written({
    id: "mp-name",
    concept: "py.modules-packages",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "mp-modules",
    ...shell(
      lines([
        ...file("tool.py", [
          'print("name is", __name__)',
          'if __name__ == "__main__":',
          '    print("run as a program")',
        ]),
        "python3 tool.py",
        'python3 -c "import tool"',
      ]),
      "name is __main__\nrun as a program\nname is tool",
      {
        explanation:
          'Run as the program, the file\'s __name__ is "__main__", so the guarded line runs. Imported, its __name__ is its module name, tool, and the guarded line is skipped.',
        hints: ["What is __name__ in the file Python was asked to run?", "What is it in a module that was imported?"],
      },
    ),
    wrong: [
      "name is tool\nrun as a program\nname is tool",
      "name is __main__\nrun as a program\nname is __main__\nrun as a program",
      "name is __main__\nrun as a program",
    ],
  }),
  written({
    id: "mp-from",
    concept: "py.modules-packages",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "mp-modules",
    ...shell(
      lines([
        ...file("config.py", ["RATE = 1"]),
        ...file("main.py", ["import config", "from config import RATE", "config.RATE = 5", "print(RATE, config.RATE)"]),
        "python3 main.py",
      ]),
      "1 5",
      {
        explanation:
          "from config import RATE gives main a name of its own for the value RATE had then, 1. config.RATE = 5 changes the module's name, which RATE in main does not follow.",
        hints: ["What does from ... import make in main?", "Which name does config.RATE = 5 change?"],
      },
    ),
    wrong: ["5 5", "1 1", "5 1"],
  }),
  written({
    id: "mp-shared",
    concept: "py.modules-packages",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "mp-modules",
    ...shell(
      lines([
        ...file("settings.py", ["debug = False"]),
        ...file("switch.py", ["import settings", "settings.debug = True"]),
        ...file("main.py", ["import settings", "import switch", "print(settings.debug)"]),
        "python3 main.py",
      ]),
      "True",
      {
        explanation:
          "A module runs once, and every import of it gets the same module object from sys.modules. switch changes that one object, so main sees the change.",
        hints: ["How many settings modules are there once both have imported it?"],
      },
    ),
    wrong: ["False", "None", "debug"],
  }),
  written({
    id: "mp-sys-modules",
    concept: "py.modules-packages",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mp-modules",
    ...output(
      `import sys
import math
import math as m

print(m is math, sys.modules["math"] is math, m.__name__)
`,
      "True True math",
      {
        explanation:
          "import math as m finds math already in sys.modules and names the same module object m. A module keeps its own name, math, whatever name it is imported under.",
        hints: ["Does the second import make a new module?", "Does as change the module's own __name__?"],
      },
    ),
    wrong: ["False True math", "True False math", "True True m"],
  }),
  written({
    id: "mp-relative",
    concept: "py.modules-packages",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "mp-packages",
    ...shell(
      lines([
        "mkdir shop",
        "touch shop/__init__.py",
        ...file("shop/prices.py", ["TAX = 18"]),
        ...file("shop/report.py", ["from .prices import TAX", 'print("tax", TAX)']),
        "python3 -m shop.report",
        "python3 shop/report.py 2>/dev/null || echo failed",
      ]),
      "tax 18\nfailed",
      {
        explanation:
          "-m runs report as shop.report, a module of the package, so .prices means shop.prices. Run by its path, report.py has no package, and the relative import stops with an ImportError, so echo prints failed.",
        hints: [
          "What does the dot in from .prices need to be relative to?",
          "Which of the two runs knows report.py is part of shop?",
        ],
      },
    ),
  }),
  written({
    id: "mp-module-object",
    concept: "py.modules-packages",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "mp-modules",
    ...output(
      `import types

shop = types.ModuleType("shop")
exec("TAX = 18\\ndef with_tax(p):\\n    return p + p * TAX // 100", vars(shop))
print(shop.__name__, shop.with_tax(200), "TAX" in vars(shop))
`,
      "shop 236 True",
      {
        explanation:
          "A module is an object with a namespace, and running code in that namespace is what import does to a file. TAX and with_tax become the module's attributes, and 200 + 200 * 18 // 100 is 236.",
        hints: ["Where do the names the exec defines end up?", "Work out 200 * 18 // 100 first."],
      },
    ),
  }),
  written({
    id: "mp-star",
    concept: "py.modules-packages",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "mp-modules",
    ...shell(
      lines([
        ...file("shapes.py", [
          '__all__ = ["area"]',
          "PI = 3.14",
          "def area(r):",
          "    return PI * r * r",
          "def _check(r):",
          "    return r >= 0",
        ]),
        ...file("main.py", ["from shapes import *", "print(area(1))", 'print("PI" in dir(), "_check" in dir())']),
        "python3 main.py",
      ]),
      "3.14\nFalse False",
      {
        explanation:
          "With __all__ set, from shapes import * takes only the names it lists: area. area still reads PI from its own module, so area(1) is 3.14, but main has neither PI nor _check.",
        hints: ["What does __all__ decide?", "Where does area look up PI?"],
      },
    ),
  }),
  written({
    id: "mp-write-loader",
    concept: "py.modules-packages",
    mode: "reasoning",
    difficulty: 1,
    slot: "pk-write",
    prompt:
      "Python's import keeps each module it has run in `sys.modules`, and runs a file only the first time it is asked for. Write `load(name, source)`, a small model of that. The first time a name is asked for, make a module with `types.ModuleType(name)`, put it in the dictionary `LOADED` under its name, run the source in its namespace with `exec(source, vars(module))`, and return it. After that, return the module kept, running nothing. Then load the same module twice and print its `COUNT` and whether the two are the same object.",
    question: {
      kind: "code",
      fileName: "loader.py",
      starterCode: `import types

LOADED = {}


def load(name, source):
    pass
`,
      tests: `def test_runs_once():
    LOADED.clear()
    first = load("counter", "COUNT = 3\\n")
    second = load("counter", "COUNT = 99\\n")
    expect_equal(first is second, True)
    expect_equal(second.COUNT, 3)


def test_module():
    LOADED.clear()
    m = load("geometry", "def double(x):\\n    return 2 * x\\n")
    expect_equal(m.__name__, "geometry")
    expect_equal(m.double(4), 8)
    expect_equal(LOADED["geometry"] is m, True)


def test_not_main():
    LOADED.clear()
    m = load("tool", 'ran = False\\nif __name__ == "__main__":\\n    ran = True\\n')
    expect_equal(m.ran, False)


def test_program():
    expect_equal(output(), "running\\n3 True\\n")
`,
    },
    solution: `import types

LOADED = {}


def load(name, source):
    if name in LOADED:
        return LOADED[name]
    module = types.ModuleType(name)
    LOADED[name] = module
    exec(source, vars(module))
    return module


code = 'print("running")\\nCOUNT = 3\\n'
a = load("counter", code)
b = load("counter", code)
print(a.COUNT, a is b)
`,
    hints: [
      "Look in LOADED first, and return what is there.",
      "A module made with types.ModuleType(name) already has __name__ set to name.",
    ],
  }),

  // Environments.
  written({
    id: "env-prefix",
    concept: "py.environments",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "env-envs",
    ...shell(
      lines([
        "python3 -m venv --without-pip .venv",
        '.venv/bin/python -c "import sys; print(sys.prefix == sys.base_prefix)"',
        'python3 -c "import sys; print(sys.prefix == sys.base_prefix)"',
      ]),
      "False\nTrue",
      {
        explanation:
          "Inside an environment, sys.prefix is the environment's folder and sys.base_prefix the Python it was made from, so they differ. python3 itself runs outside any environment, where the two are the same.",
        hints: ["Which python belongs to the environment?", "What does sys.prefix point at in each?"],
      },
      "python3 here runs outside any virtual environment. What does this session print?",
    ),
    wrong: ["True\nTrue", "False\nFalse", "True\nFalse"],
  }),
  written({
    id: "env-activate",
    concept: "py.environments",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "env-envs",
    ...shell(
      lines([
        "python3 -m venv --without-pip .venv",
        "source .venv/bin/activate",
        'basename "$VIRTUAL_ENV"',
        'python -c "import sys, os; print(os.path.basename(sys.prefix))"',
        "deactivate",
        'echo "[$VIRTUAL_ENV]"',
      ]),
      ".venv\n.venv\n[]",
      {
        explanation:
          "Activating sets VIRTUAL_ENV to the environment's folder and puts its bin first on PATH, so python is the environment's own. deactivate undoes both, leaving VIRTUAL_ENV empty.",
        hints: ["Which python does the shell find once .venv/bin is first on PATH?", "What does deactivate undo?"],
      },
    ),
    wrong: [".venv\n.venv\n[.venv]", ".venv\nusr\n[]", "bin\n.venv\n[]"],
  }),
  written({
    id: "env-missing",
    concept: "py.environments",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "env-envs",
    ...shell(
      lines([
        "python3 -m venv --without-pip .venv",
        '.venv/bin/python -c "import pytest" 2>/dev/null && echo found || echo missing',
      ]),
      "missing",
      {
        explanation:
          "A new environment has its own empty site-packages and does not see what was installed for python3 outside it, so import pytest fails and echo prints missing.",
        hints: ["Where does an environment's python look for installed packages?"],
      },
      "pytest is installed for python3, outside any environment. What does this session print?",
    ),
    wrong: ["found", "pytest", "found\nmissing"],
  }),
  written({
    id: "env-newest",
    concept: "py.environments",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "env-pins",
    ...word(
      "A project needs `numpy>=1.26,<2`. Versions 1.25.2, 1.26.4, 2.0.0 and 2.1.3 are published. Which does pip install?",
      "1.26.4",
      {
        check: `max(${allowed(">=1.26,<2", ["1.25.2", "1.26.4", "2.0.0", "2.1.3"])}, key=__import__("packaging.version", fromlist=["x"]).Version)`,
        explanation:
          "The comma means both: at least 1.26 and below 2. Only 1.26.4 is both, and pip installs the newest version allowed.",
        hints: ["Which versions are at least 1.26?", "Which of those are below 2?"],
      },
    ),
    wrong: ["2.1.3", "2.0.0", "1.25.2"],
  }),
  written({
    id: "env-compatible",
    concept: "py.environments",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "env-pins",
    ...number("How many of these versions does `requests~=2.31` allow: 2.30.0, 2.31.0, 2.32.3, 2.40.1 and 3.0.0?", 3, {
      check: `len(${allowed("~=2.31", ["2.30.0", "2.31.0", "2.32.3", "2.40.1", "3.0.0"])})`,
      explanation:
        "~=2.31 means at least 2.31 and still 2.anything: 2.31.0, 2.32.3 and 2.40.1. 2.30.0 is too old and 3.0.0 a new major version.",
      hints: ["~=2.31 keeps the first number and lets the last one written grow.", "Is 3.0.0 still a 2?"],
    }),
    wrong: ["1", "2", "4"],
  }),
  written({
    id: "env-pyproject",
    concept: "py.environments",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "env-pins",
    ...output(
      `import tomllib

text = """
[project]
name = "shop"
dependencies = ["requests>=2.31", "rich~=13.7"]

[project.optional-dependencies]
test = ["pytest>=8", "mypy"]

[project.scripts]
shop = "shop.cli:main"
"""
project = tomllib.loads(text)["project"]
print(len(project["dependencies"]), sorted(project["optional-dependencies"]), project["scripts"]["shop"])
`,
      "2 ['test'] shop.cli:main",
      {
        explanation:
          "tomllib turns the file into dictionaries: [project.optional-dependencies] is a table inside project, with one key, test. The project needs two packages to run, and the script shop calls main in shop/cli.py.",
        hints: ["Which table does [project.optional-dependencies] sit inside?", "Which keys does that table have?"],
      },
    ),
    wrong: ["4 ['test'] shop.cli:main", "2 ['mypy', 'pytest'] shop.cli:main", "2 ['test'] main"],
  }),
  written({
    id: "env-compatible-patch",
    concept: "py.environments",
    mode: "reasoning",
    difficulty: 1,
    seconds: 60,
    slot: "env-pins",
    ...number("How many of these versions does `rich~=13.7.1` allow: 13.7.0, 13.7.1, 13.7.9, 13.8.0 and 14.0.0?", 2, {
      check: `len(${allowed("~=13.7.1", ["13.7.0", "13.7.1", "13.7.9", "13.8.0", "14.0.0"])})`,
      explanation:
        "~= lets only the last number written grow: ~=13.7.1 means at least 13.7.1 and still 13.7.anything. That is 13.7.1 and 13.7.9.",
      hints: ["Which number may grow in 13.7.1?", "Is 13.8.0 still 13.7.anything?"],
    }),
  }),
  written({
    id: "env-version-order",
    concept: "py.environments",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "env-pins",
    ...output(
      `versions = ["1.10.0", "1.9.2", "1.2.10"]
print(max(versions))
print(max(versions, key=lambda v: tuple(int(p) for p in v.split("."))))
`,
      "1.9.2\n1.10.0",
      {
        explanation:
          'As text, versions compare letter by letter, and "9" comes after "1", so 1.9.2 wins. As tuples of numbers, (1, 10, 0) is the largest, which is how pip compares them.',
        hints: ["How does max compare two strings?", "Which is larger as numbers, 10 or 9?"],
      },
    ),
  }),
  written({
    id: "env-write-names",
    concept: "py.environments",
    mode: "reasoning",
    difficulty: 1,
    slot: "pk-write",
    prompt:
      'Write `requirement_names(text)`, which reads the text of a pyproject.toml with `tomllib.loads` and returns the sorted list of every package the project names, in `dependencies` and in every list of `optional-dependencies`, each once and in small letters. A package\'s name is everything before the first character that is not a letter, a digit, `.`, `_` or `-`, so `"Requests[socks]>=2.31"` names `requests`. A project with neither list names nothing. Then print the names for the file in `TEXT`.',
    question: {
      kind: "code",
      fileName: "names.py",
      starterCode: `import tomllib

TEXT = """
[project]
name = "shop"
dependencies = ["Requests[socks]>=2.31", "rich~=13.7"]

[project.optional-dependencies]
test = ["pytest>=8", "rich"]
docs = ["mkdocs==1.6.1"]
"""


def requirement_names(text):
    return []
`,
      tests: `def test_names():
    text = '[project]\\nname = "x"\\ndependencies = ["NumPy>=1.26,<2", "tqdm"]\\n'
    expect_equal(requirement_names(text), ["numpy", "tqdm"])


def test_optional_and_once():
    text = '[project]\\nname = "x"\\ndependencies = ["a_b.c-d ; python_version < \\'3.13\\'"]\\n[project.optional-dependencies]\\ndev = ["A_B.C-D", "zz!=1"]\\n'
    expect_equal(requirement_names(text), ["a_b.c-d", "zz"])


def test_nothing():
    expect_equal(requirement_names('[project]\\nname = "x"\\n'), [])


def test_program():
    expect_equal(output(), "['mkdocs', 'pytest', 'requests', 'rich']\\n")
`,
    },
    solution: `import tomllib

TEXT = """
[project]
name = "shop"
dependencies = ["Requests[socks]>=2.31", "rich~=13.7"]

[project.optional-dependencies]
test = ["pytest>=8", "rich"]
docs = ["mkdocs==1.6.1"]
"""


def package_name(requirement):
    name = ""
    for ch in requirement:
        if not (ch.isalnum() or ch in "._-"):
            break
        name += ch
    return name.lower()


def requirement_names(text):
    project = tomllib.loads(text)["project"]
    wanted = list(project.get("dependencies", []))
    for extra in project.get("optional-dependencies", {}).values():
        wanted += extra
    return sorted({package_name(r) for r in wanted})


print(requirement_names(TEXT))
`,
    hints: [
      "tomllib.loads gives dictionaries; the lists are under the key project.",
      "Collect every requirement first, then cut each at its first character that cannot be in a name.",
    ],
  }),
];
