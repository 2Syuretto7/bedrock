import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, shell, short, slow, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { strRepr } from "@/lib/viz/python";

const lines = (xs: string[]) => xs.join("\n") + "\n";
/** Lines of a terminal session that write a file: every line up to END goes into it. */
const file = (path: string, body: string[]) => [`cat > ${path} <<'END'`, ...body, "END"];

// ---------------------------------------------------------------------------
// Modules and packages

const PACKAGES = [
  { name: "shop", subs: ["prices", "report"] },
  { name: "stats", subs: ["load", "clean"] },
  { name: "kit", subs: ["parse", "check"] },
  { name: "notes", subs: ["store", "show"] },
  { name: "tools", subs: ["text", "dates"] },
] as const;

/**
 * A package of two modules, each printing its name as it runs, the second
 * perhaps importing the first, and the lines of main.py that import from
 * it: what they print, worked out as Python's import system does it.
 */
function packageRun(rng: Rng) {
  const pkg = rng.pick(PACKAGES);
  const [a, b] = rng.shuffle([...pkg.subs]);
  const p = pkg.name;
  const uses = rng.int(0, 1) === 1;
  const imports: Record<string, string[]> = { [p]: [], [`${p}.${a}`]: [], [`${p}.${b}`]: uses ? [`${p}.${a}`] : [] };
  const pool = [
    { line: `import ${p}`, loads: p },
    { line: `import ${p}.${a}`, loads: `${p}.${a}` },
    { line: `import ${p}.${b}`, loads: `${p}.${b}` },
    { line: `from ${p} import ${a}`, loads: `${p}.${a}` },
    { line: `from ${p}.${b} import f`, loads: `${p}.${b}` },
    { line: `from ${p}.${a} import X`, loads: `${p}.${a}` },
  ];
  const steps = rng.shuffle(pool).slice(0, 3);
  const run = (cache: boolean, init: boolean) => {
    const done = new Set<string>();
    const printed: string[] = [];
    const load = (name: string) => {
      const parts = name.split(".");
      for (let i = 1; i <= parts.length; i++) {
        const m = parts.slice(0, i).join(".");
        if (cache && done.has(m)) continue;
        done.add(m);
        if (m !== p || init) printed.push(`ran ${m}`);
        for (const other of imports[m]) load(other);
      }
    };
    for (const s of steps) load(s.loads);
    return [...printed, "done"].join("\n");
  };
  const session = lines([
    `mkdir ${p}`,
    ...file(`${p}/__init__.py`, ['print("ran", __name__)']),
    ...file(`${p}/${a}.py`, ['print("ran", __name__)', `X = ${rng.int(2, 9)}`]),
    ...file(`${p}/${b}.py`, [
      'print("ran", __name__)',
      ...(uses ? [`from .${a} import X`, "", "def f():", "    return X"] : ["", "def f():", "    return 1"]),
    ]),
    ...file("main.py", [...steps.map((s) => s.line), 'print("done")']),
    "python3 main.py",
  ]);
  return { session, right: run(true, true), noCache: run(false, true), noInit: run(true, false), p, a, b, uses };
}

/** A module run in several ways: by its path, imported, by -m, or imported by another file. */
function nameRun(rng: Rng) {
  const f = rng.pick(["tool", "report", "sizes", "clean", "convert"]);
  const g = rng.pick(["main", "app", "run"]);
  const commands = [
    { line: `python3 ${f}.py`, program: true, after: [] as string[] },
    { line: `python3 -c "import ${f}"`, program: false, after: [] },
    { line: `python3 -m ${f}`, program: true, after: [] },
    { line: `python3 -c "import ${f}, ${f}"`, program: false, after: [] },
    { line: `python3 ${g}.py`, program: false, after: [`${g} done`] },
  ];
  const chosen = rng.shuffle(commands).slice(0, rng.int(2, 3));
  const session = lines([
    ...file(`${f}.py`, ['print("in", __name__)', 'if __name__ == "__main__":', '    print("main part")']),
    ...file(`${g}.py`, [`import ${f}`, `print("${g} done")`]),
    ...chosen.map((c) => c.line),
  ]);
  /** What the commands print, right or with one of two slips: the guard always run, or __name__ always the file's name. */
  const say = (guardAlways: boolean, ownName: boolean) =>
    chosen
      .flatMap((c) => [
        `in ${c.program && !ownName ? "__main__" : f}`,
        ...(c.program || guardAlways ? ["main part"] : []),
        ...c.after,
      ])
      .join("\n");
  return { session, right: say(false, false), noGuard: say(true, false), ownName: say(false, true), f };
}

// ---------------------------------------------------------------------------
// Environments

const PROJECTS = ["numpy", "requests", "rich", "pandas", "httpx", "pydantic"];

/** A version specifier and five versions, at least one of them allowed. */
function specifierCase(rng: Rng) {
  const major = rng.int(1, 9);
  const minor = rng.int(3, 20);
  const patch = () => rng.int(0, 9);
  const v = (...parts: number[]) => parts.join(".");
  const kind = rng.pick(["range", "compatible", "wildcard", "compatible-patch"] as const);
  const p = rng.int(1, 5);
  const c =
    kind === "range"
      ? {
          spec: `>=${major}.${minor},<${major + 1}`,
          versions: [
            v(major, minor - 1, patch()),
            v(major, minor - 2, 0),
            v(major, minor, patch()),
            v(major, minor + rng.int(1, 5), patch()),
            v(major, minor + 7, 0),
            v(major + 1, 0, 0),
            v(major + 1, rng.int(1, 4), patch()),
          ],
          why: `at least ${major}.${minor} and below ${major + 1}`,
        }
      : kind === "compatible"
        ? {
            spec: `~=${major}.${minor}`,
            versions: [
              v(major, minor - rng.int(1, 2), patch()),
              v(major, minor, patch()),
              v(major, minor + rng.int(1, 9), 0),
              v(major, minor + 12, 1),
              v(major + 1, 0, 0),
              v(major + 1, minor, patch()),
              v(major - 1, minor + 3, 0),
            ],
            why: `at least ${major}.${minor} and still ${major}.anything`,
          }
        : kind === "wildcard"
          ? {
              spec: `==${major}.${minor}.*`,
              versions: [
                v(major, minor, 0),
                v(major, minor, rng.int(1, 12)),
                v(major, minor, 20 + patch()),
                v(major, minor + 1, 0),
                v(major, minor * 10, 1),
                v(major + 1, minor, 0),
                v(major, minor - 1, 9),
              ],
              why: `${major}.${minor} with any last number`,
            }
          : {
              spec: `~=${major}.${minor}.${p}`,
              versions: [
                v(major, minor, p - 1),
                v(major, minor, p),
                v(major, minor, p + rng.int(1, 9)),
                v(major, minor, p + 10),
                v(major, minor + 1, 0),
                v(major + 1, 0, 0),
                v(major, minor - 1, p + 1),
              ],
              why: `at least ${major}.${minor}.${p} and still ${major}.${minor}.anything`,
            };
  // Five of the seven, at least one of them allowed, so that both the count and the newest vary.
  const allowedOnes = c.versions.filter((x) => allows(c.spec, x));
  const keep = rng.pick(allowedOnes);
  const others = rng.shuffle(c.versions.filter((x) => x !== keep)).slice(0, 4);
  return { ...c, versions: rng.shuffle([keep, ...others]) };
}

const numeric = (version: string) => version.split(".").map(Number);
const compare = (x: string, y: string) => {
  const [a, b] = [numeric(x), numeric(y)];
  for (let i = 0; i < Math.max(a.length, b.length); i++)
    if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) - (b[i] ?? 0);
  return 0;
};
/** Whether a version is allowed, worked out here only to write the question; the bank's tests check it with packaging, as pip does. */
function allows(spec: string, version: string): boolean {
  return spec.split(",").every((part) => {
    const m = /^(>=|<|~=|==)(.+)$/.exec(part)!;
    const [, op, target] = m;
    if (op === ">=") return compare(version, target) >= 0;
    if (op === "<") return compare(version, target) < 0;
    if (op === "==") {
      const prefix = target.replace(/\.\*$/, "").split(".");
      return prefix.every((n, i) => numeric(version)[i] === Number(n));
    }
    const parts = target.split(".");
    const kept = parts.slice(0, -1);
    return compare(version, target) >= 0 && kept.every((n, i) => numeric(version)[i] === Number(n));
  });
}
const packagingCheck = (spec: string, versions: string[]) =>
  `[v for v in ${JSON.stringify(versions)} if __import__("packaging.specifiers", fromlist=["x"]).SpecifierSet(${JSON.stringify(spec)}).contains(v)]`;
const VERSION = `__import__("packaging.version", fromlist=["x"]).Version`;

const templates: Generator[] = [
  // Modules and packages.
  quick({
    id: "py.modules-packages.runs",
    concept: "py.modules-packages",
    slot: "mp-packages",
    seconds: 60,
    make(rng) {
      const r = packageRun(rng);
      const item = shell(r.session, r.right, {
        explanation: `Importing a module inside ${r.p} runs ${r.p}/__init__.py first, and each module runs once: an import of one already run finds it in sys.modules and runs nothing.${
          r.uses ? ` ${r.b}.py imports .${r.a} as it runs, so ${r.a} runs then, if it has not already.` : ""
        }`,
        hints: ["What runs before any module inside the package?", "Does a module that has run once run again?"],
      });
      return {
        ...item,
        wrong: mistakes(r.right, [
          r.noCache,
          r.noInit,
          r.right
            .split("\n")
            .filter((l) => l !== `ran ${r.p}`)
            .join("\n"),
        ]),
      };
    },
  }),
  quick({
    id: "py.modules-packages.binding",
    concept: "py.modules-packages",
    slot: "mp-modules",
    seconds: 50,
    make(rng) {
      const m = rng.pick(["config", "limits", "sizes", "rates"]);
      const name = rng.pick(["RATE", "LIMIT", "SIZE", "STEP"]);
      const [v1, v2] = rng.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2);
      const onModule = rng.int(0, 1) === 1;
      const session = lines([
        ...file(`${m}.py`, [`${name} = ${v1}`, "", "def get():", `    return ${name}`]),
        ...file("main.py", [
          `import ${m}`,
          `from ${m} import ${name}`,
          onModule ? `${m}.${name} = ${v2}` : `${name} = ${v2}`,
          `print(${name}, ${m}.${name}, ${m}.get())`,
        ]),
        "python3 main.py",
      ]);
      const right = onModule ? `${v1} ${v2} ${v2}` : `${v2} ${v1} ${v1}`;
      const item = shell(session, right, {
        explanation: onModule
          ? `${m}.${name} = ${v2} changes the module's own name, which get reads. The ${name} that from ... import gave main still names ${v1}.`
          : `${name} = ${v2} changes main's own name only. The module's ${name}, which get reads, still names ${v1}.`,
        hints: [`Which namespace does the third line of main.py change?`, `Where does get look up ${name}?`],
      });
      return {
        ...item,
        wrong: mistakes(right, [
          `${v2} ${v2} ${v2}`,
          `${v1} ${v1} ${v1}`,
          onModule ? `${v1} ${v2} ${v1}` : `${v2} ${v1} ${v2}`,
          `${v2} ${v1} ${v2}`,
        ]),
      };
    },
  }),
  quick({
    id: "py.modules-packages.name",
    concept: "py.modules-packages",
    slot: "mp-modules",
    seconds: 55,
    make(rng) {
      const r = nameRun(rng);
      const item = shell(r.session, r.right, {
        explanation: `${r.f}.py's __name__ is "__main__" when it is the program, run by its path or with -m, and ${r.f} when it is imported. Only as the program does the guarded line run, and a module imported twice in one run runs once.`,
        hints: ["In which commands is the file itself the program?", "What is __name__ in a module that was imported?"],
      });
      return { ...item, wrong: mistakes(r.right, [r.noGuard, r.ownName]) };
    },
  }),
  slow({
    id: "py.modules-packages.write",
    concept: "py.modules-packages",
    slot: "pk-write",
    make(rng) {
      const pkg = rng.pick(PACKAGES);
      const sub = rng.pick(["data", "io", "core", "web"]);
      const mod = rng.pick(pkg.subs);
      if (rng.int(0, 1) === 0) {
        const paths = [`${pkg.name}/${sub}/${mod}.py`, `${pkg.name}/${sub}/__init__.py`];
        const use = `print(${paths.map((p) => `module_name(${strRepr(p)})`).join(", ")})`;
        return program(
          `Write \`module_name(path)\`, which turns the path of a file in a project, with \`/\` between folders, into the dotted name Python imports it by: \`shop/prices.py\` is \`shop.prices\`, a package's \`__init__.py\` is the package itself, so \`shop/data/__init__.py\` is \`shop.data\`, and \`main.py\` is \`main\`. Then run \`${use}\`.`,
          {
            fileName: "names.py",
            starterCode: "def module_name(path):\n    return path\n",
            tests: `def test_modules():\n    expect_equal(module_name("shop/prices.py"), "shop.prices")\n    expect_equal(module_name("main.py"), "main")\n    expect_equal(module_name("a/b/c/d.py"), "a.b.c.d")\n\n\ndef test_packages():\n    expect_equal(module_name("shop/__init__.py"), "shop")\n    expect_equal(module_name("shop/data/__init__.py"), "shop.data")\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(`${pkg.name}.${sub}.${mod} ${pkg.name}.${sub}\n`)})\n`,
          },
          `def module_name(path):\n    parts = path.removesuffix(".py").split("/")\n    if parts[-1] == "__init__":\n        parts.pop()\n    return ".".join(parts)\n\n\n${use}\n`,
          ["Take .py off the end, then split on /.", "A last part of __init__ names the package, so drop it."],
        );
      }
      const examples = rng
        .shuffle([
          { name: `.${mod}`, package: `${pkg.name}.${sub}` },
          { name: `..${mod}`, package: `${pkg.name}.${sub}` },
          { name: `.`, package: pkg.name },
          { name: `..${sub}.${mod}`, package: `${pkg.name}.web` },
        ])
        .slice(0, 2);
      const resolve = (name: string, pack: string) => {
        const dots = name.length - name.replace(/^\.+/, "").length;
        const parts = pack.split(".");
        const base = parts.slice(0, parts.length - dots + 1);
        const rest = name.slice(dots);
        return [...base, ...(rest ? [rest] : [])].join(".");
      };
      const use = `print(${examples.map((e) => `absolute(${strRepr(e.name)}, ${strRepr(e.package)})`).join(", ")})`;
      return program(
        `A relative import names a module from the package it is in: in package \`shop.data\`, \`.load\` is \`shop.data.load\`, \`..prices\` is \`shop.prices\`, one dot for the package itself and one more for each step up, and \`.\` alone is the package. Write \`absolute(name, package)\`, which gives the full name, and raises ImportError when the dots go above the top package. Then run \`${use}\`.`,
        {
          fileName: "relative.py",
          starterCode: "def absolute(name, package):\n    return package + name\n",
          tests: `import importlib.util


def test_same_as_python():
    for name, package in [(".load", "shop.data"), ("..prices", "shop.data"), (".", "shop"), ("...a.b", "x.y.z"), ("..", "x.y")]:
        expect_equal(absolute(name, package), importlib.util.resolve_name(name, package))


def test_too_far():
    with expect_raises(ImportError):
        absolute("...prices", "shop.data")


def test_program():
    expect_equal(output(), ${strRepr(examples.map((e) => resolve(e.name, e.package)).join(" ") + "\n")})
`,
        },
        `def absolute(name, package):\n    dots = len(name) - len(name.lstrip("."))\n    parts = package.split(".")\n    if dots > len(parts):\n        raise ImportError("beyond the top package")\n    base = parts[: len(parts) - dots + 1]\n    rest = name[dots:]\n    return ".".join(base + [rest] if rest else base)\n\n\n${use}\n`,
        [
          "Count the dots first: one means the package itself.",
          "Each further dot drops one part from the end of the package's name.",
        ],
      );
    },
  }),

  // Environments.
  quick({
    id: "py.environments.newest",
    concept: "py.environments",
    slot: "env-pins",
    seconds: 50,
    make(rng) {
      const c = specifierCase(rng);
      const project = rng.pick(PROJECTS);
      const versions = c.versions;
      const ok = versions.filter((v) => allows(c.spec, v)).sort(compare);
      const right = ok.at(-1)!;
      const item = word(
        `A project needs \`${project}${c.spec}\`. Versions ${versions.slice(0, -1).join(", ")} and ${versions.at(-1)} are published. Which does pip install?`,
        right,
        {
          check: `max(${packagingCheck(c.spec, versions)}, key=${VERSION})`,
          explanation: `${c.spec} allows ${c.why}: ${ok.join(" and ")}. pip installs the newest of those, ${right}.`,
          hints: [
            "Which of the versions does the specifier allow?",
            "Of those, which is newest, comparing each number as a number?",
          ],
        },
      );
      return { ...item, wrong: mistakes(right, [...versions].sort(compare).reverse()) };
    },
  }),
  quick({
    id: "py.environments.count",
    concept: "py.environments",
    slot: "env-pins",
    seconds: 55,
    make(rng) {
      const c = specifierCase(rng);
      const project = rng.pick(PROJECTS);
      const versions = c.versions;
      const count = versions.filter((v) => allows(c.spec, v)).length;
      const item = number(
        `How many of these versions does \`${project}${c.spec}\` allow: ${versions.slice(0, -1).join(", ")} and ${versions.at(-1)}?`,
        count,
        {
          check: `len(${packagingCheck(c.spec, versions)})`,
          explanation: `${c.spec} allows ${c.why}, which ${count === 1 ? "is one" : `are ${count}`} of these: ${versions.filter((v) => allows(c.spec, v)).join(", ")}.`,
          hints: [
            "Say in words what the specifier allows.",
            "Check each version against it, comparing numbers as numbers.",
          ],
        },
      );
      return { ...item, wrong: mistakes(String(count), [String(count + 1), String(count - 1), "5", "1", "4"]) };
    },
  }),
  short({
    id: "py.environments.order",
    concept: "py.environments",
    slot: "env-pins",
    seconds: 75,
    make(rng) {
      const major = rng.int(0, 4);
      const small = rng.int(3, 9);
      const big = rng.int(10, 29);
      const versions = rng.shuffle([
        `${major}.${small}.${rng.int(0, 9)}`,
        `${major}.${big}.${rng.int(0, 9)}`,
        `${major}.${rng.int(1, small - 1)}.${rng.int(10, 30)}`,
      ]);
      const asText = [...versions].sort().at(-1)!;
      const asNumbers = [...versions].sort(compare).at(-1)!;
      return output(
        lines([
          "def as_numbers(version):",
          '    return tuple(int(part) for part in version.split("."))',
          "",
          `versions = [${versions.map((v) => strRepr(v)).join(", ")}]`,
          "print(max(versions), max(versions, key=as_numbers))",
        ]),
        `${asText} ${asNumbers}`,
        {
          explanation: `As text, versions compare character by character, so ${asText} is largest. As tuples of numbers, as pip compares them, ${asNumbers} is newest.`,
          hints: ["How does max compare two strings?", `Which is larger as a number, ${small} or ${big}?`],
        },
      );
    },
  }),
  slow({
    id: "py.environments.write",
    concept: "py.environments",
    slot: "pk-write",
    make(rng) {
      const kind = rng.pick(["pinned", "newer", "bump"] as const);
      if (kind === "pinned") {
        const pins = rng
          .shuffle([
            ["Requests", "2.32.3"],
            ["rich", "13.7.1"],
            ["numpy", `1.26.${rng.int(0, 4)}`],
            ["PyYAML", "6.0.2"],
            ["tqdm", `4.66.${rng.int(1, 6)}`],
          ])
          .slice(0, 4);
        const asked = rng.pick(pins);
        const freeze = ["# made by pip freeze", ...pins.map(([n, v]) => `${n}==${v}`), ""].join("\n");
        const use = `print(pinned(FREEZE)[${strRepr(asked[0].toLowerCase())}], len(pinned(FREEZE)))`;
        return program(
          `\`pip freeze\` prints one line for each installed package, \`name==version\`. Write \`pinned(text)\`, which reads such text and returns a dictionary from each package's name, in small letters, to its version, skipping blank lines and lines that start with \`#\`. Then run \`${use}\`.`,
          {
            fileName: "pins.py",
            starterCode: `FREEZE = """${freeze}"""\n\n\ndef pinned(text):\n    return {}\n`,
            tests: `def test_pins():\n    expect_equal(pinned("a==1.0\\nB==2.1.3\\n"), {"a": "1.0", "b": "2.1.3"})\n\n\ndef test_skips():\n    expect_equal(pinned("# note\\n\\nc==3\\n   \\n"), {"c": "3"})\n    expect_equal(pinned(""), {})\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(`${asked[1]} ${pins.length}\n`)})\n`,
          },
          `FREEZE = """${freeze}"""\n\n\ndef pinned(text):\n    pins = {}\n    for line in text.splitlines():\n        line = line.strip()\n        if not line or line.startswith("#"):\n            continue\n        name, version = line.split("==")\n        pins[name.lower()] = version\n    return pins\n\n\n${use}\n`,
          ["Go through the text a line at a time, stripped of spaces.", 'split("==") gives the name and the version.'],
        );
      }
      if (kind === "newer") {
        const a = `${rng.int(1, 3)}.${rng.int(2, 9)}`;
        const b = `${a.split(".")[0]}.${rng.int(10, 19)}.${rng.int(0, 3)}`;
        const [x, y] = rng.shuffle([a, b]);
        const use = `print(newer(${strRepr(x)}, ${strRepr(y)}), newer("2.0", "2.0.0"))`;
        return program(
          `Write \`newer(a, b)\`, which returns the newer of two version strings, comparing their parts as numbers from the left, with a missing part counting as 0, so \`"1.10"\` is newer than \`"1.9.5"\`. When they are the same version, return \`a\`. Then run \`${use}\`.`,
          {
            fileName: "newer.py",
            starterCode: "def newer(a, b):\n    return max(a, b)\n",
            tests: `def test_numbers():\n    expect_equal(newer("1.10", "1.9.5"), "1.10")\n    expect_equal(newer("0.9", "0.10.1"), "0.10.1")\n\n\ndef test_equal():\n    expect_equal(newer("2.0", "2.0.0"), "2.0")\n    expect_equal(newer("3", "3.0"), "3")\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(`${b} 2.0\n`)})\n`,
          },
          `def parts(version, size):\n    numbers = [int(p) for p in version.split(".")]\n    return numbers + [0] * (size - len(numbers))\n\n\ndef newer(a, b):\n    size = max(a.count("."), b.count(".")) + 1\n    return b if parts(b, size) > parts(a, size) else a\n\n\n${use}\n`,
          ["Turn each version into a list of numbers of the same length.", "Lists compare item by item from the left."],
        );
      }
      const version = `${rng.int(0, 4)}.${rng.int(0, 12)}.${rng.int(0, 9)}`;
      const part = rng.pick(["major", "minor", "patch"] as const);
      const [M, m, p] = version.split(".").map(Number);
      const bumped = part === "major" ? `${M + 1}.0.0` : part === "minor" ? `${M}.${m + 1}.0` : `${M}.${m}.${p + 1}`;
      const use = `print(bump(${strRepr(version)}, ${strRepr(part)}))`;
      return program(
        `A version \`major.minor.patch\` grows its patch for a fix, its minor for a feature, and its major for a change that can break code written for it; every part after the one that grows goes back to 0. Write \`bump(version, part)\`, with part one of \`"major"\`, \`"minor"\` and \`"patch"\`, and raise ValueError for any other part. Then run \`${use}\`.`,
        {
          fileName: "bump.py",
          starterCode: "def bump(version, part):\n    return version\n",
          tests: `def test_parts():\n    expect_equal(bump("1.4.2", "patch"), "1.4.3")\n    expect_equal(bump("1.4.2", "minor"), "1.5.0")\n    expect_equal(bump("1.4.2", "major"), "2.0.0")\n    expect_equal(bump("0.9.9", "minor"), "0.10.0")\n\n\ndef test_unknown():\n    with expect_raises(ValueError):\n        bump("1.0.0", "huge")\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(bumped + "\n")})\n`,
        },
        `def bump(version, part):\n    names = ["major", "minor", "patch"]\n    if part not in names:\n        raise ValueError(f"unknown part {part!r}")\n    numbers = [int(n) for n in version.split(".")]\n    at = names.index(part)\n    numbers[at] += 1\n    for i in range(at + 1, 3):\n        numbers[i] = 0\n    return ".".join(str(n) for n in numbers)\n\n\n${use}\n`,
        ["Split the version into three numbers.", "Add one to the part named, then set every part after it to 0."],
      );
    },
  }),
];

export const generators = generated(templates);
