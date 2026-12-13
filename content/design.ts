/**
 * Helpers for the questions of Software design and code review: programs
 * that show a module, a graph of imports or a piece of code, and Python
 * expressions that the bank's tests evaluate after a question's code has
 * run (`run: { value }` in content/make.ts), so each answer is checked
 * against real Python: what an import really brings in, how far a change
 * really reaches, how many paths a function really has. Server and test
 * code only reads them; nothing here holds an answer.
 */

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** A program that makes a module `name` from its source, in memory, so that the lines after it can import it. */
export function asModule(name: string, source: string[], after: string[]): string {
  return lines([
    "import sys",
    "import types",
    "",
    "source = '''",
    ...source,
    "'''",
    `${name} = types.ModuleType("${name}")`,
    `exec(source, ${name}.__dict__)`,
    `sys.modules["${name}"] = ${name}`,
    "",
    ...after,
  ]);
}

/** How many names `from <name> import *` brings into a fresh namespace, as real Python does it. */
export const starCount = (name: string) =>
  `len([k for k in (lambda d: (exec("from ${name} import *", d), d)[1])({}) if k != "__builtins__"])`;

/** A graph of imports, as a dictionary from each module to the modules it imports. */
export type Imports = Record<string, string[]>;

/** The graph as a Python dictionary, one module a line, for a question to show. */
export function importsCode(graph: Imports): string {
  return lines([
    "imports = {",
    ...Object.entries(graph).map(([m, to]) => `    "${m}": [${to.map((t) => `"${t}"`).join(", ")}],`),
    "}",
  ]);
}

const REACH = `def _reach(start):
    seen, todo = set(), list(imports[start])
    while todo:
        m = todo.pop()
        if m not in seen:
            seen.add(m)
            todo.extend(imports.get(m, []))
    return seen
`;

/** In Python, after `imports` is defined: how many other modules `start` depends on, directly or through others. */
export const dependsCount = (start: string) =>
  `[exec(${JSON.stringify(REACH)}, globals()), len(_reach(${JSON.stringify(start)}) - {${JSON.stringify(start)}})][1]`;

/** In Python: how many other modules depend on `target`, directly or through others. */
export const dependentsCount = (target: string) =>
  `[exec(${JSON.stringify(REACH)}, globals()), sum(1 for m in imports if m != ${JSON.stringify(target)} and ${JSON.stringify(target)} in _reach(m))][1]`;

/** In Python: how many modules lie on a cycle of imports, so that they depend on themselves. */
export const onCycleCount = () =>
  `[exec(${JSON.stringify(REACH)}, globals()), sum(1 for m in imports if m in _reach(m))][1]`;

/** The modules `start` depends on, worked out here as Python does it above. */
export function reach(graph: Imports, start: string): Set<string> {
  const seen = new Set<string>();
  const todo = [...(graph[start] ?? [])];
  while (todo.length > 0) {
    const m = todo.pop()!;
    if (!seen.has(m)) {
      seen.add(m);
      todo.push(...(graph[m] ?? []));
    }
  }
  return seen;
}

const COMPLEXITY = `import ast as _ast


def _complexity(source, name):
    tree = _ast.parse(source)
    fn = next(n for n in _ast.walk(tree) if isinstance(n, _ast.FunctionDef) and n.name == name)
    count = 1
    for node in _ast.walk(fn):
        if isinstance(node, (_ast.If, _ast.For, _ast.While, _ast.IfExp, _ast.ExceptHandler)):
            count += 1
        elif isinstance(node, _ast.BoolOp):
            count += len(node.values) - 1
    return count
`;

/** In Python: the cyclomatic complexity of function `name` in `code`, counted with ast as the lesson counts it. */
export const complexityOf = (code: string, name: string) =>
  `[exec(${JSON.stringify(COMPLEXITY)}, globals()), _complexity(${JSON.stringify(code)}, ${JSON.stringify(name)})][1]`;

/** In Python: how many comments Python's tokenizer finds in `code`. */
export const commentCount = (code: string) =>
  `len([t for t in __import__("tokenize").generate_tokens(__import__("io").StringIO(${JSON.stringify(code)}).readline) if t.type == __import__("tokenize").COMMENT])`;

const PEP8 = `import ast as _ast
import re as _re


def _pep8_breaks(source):
    breaks = 0
    for node in _ast.walk(_ast.parse(source)):
        if isinstance(node, _ast.ClassDef) and not _re.fullmatch(r"_?[A-Z][A-Za-z0-9]*", node.name):
            breaks += 1
        if isinstance(node, _ast.FunctionDef) and not _re.fullmatch(r"_?[a-z][a-z0-9_]*", node.name):
            breaks += 1
    return breaks
`;

/** In Python: how many class and function names in `code` break PEP 8's cases. */
export const pep8Breaks = (code: string) =>
  `[exec(${JSON.stringify(PEP8)}, globals()), _pep8_breaks(${JSON.stringify(code)})][1]`;

/** In Python: what PEP 8's conventions say a name marks, worked out from the name alone. */
export const pep8Kind = (name: string) =>
  `(lambda n: "special to Python" if n.startswith("__") and n.endswith("__") else "mangled in a class" if n.startswith("__") else "an internal name" if n.startswith("_") else "avoids a keyword" if n.endswith("_") and __import__("keyword").iskeyword(n[:-1]) else "a constant" if n.isupper() else "a class" if n[0].isupper() else "a function or variable")(${JSON.stringify(name)})`;

const SMELLS = `import ast as _ast


def _function(source, name):
    return next(n for n in _ast.walk(_ast.parse(source)) if isinstance(n, _ast.FunctionDef) and n.name == name)


def _magic(source, name):
    found = set()
    for node in _ast.walk(_function(source, name)):
        if isinstance(node, _ast.Constant) and type(node.value) in (int, float) and node.value not in (0, 1):
            found.add(node.value)
    return len(found)


def _most_read(source, name):
    fn = _function(source, name)
    params = {a.arg for a in fn.args.args}
    counts = {}
    for node in _ast.walk(fn):
        if isinstance(node, _ast.Attribute) and isinstance(node.value, _ast.Name) and node.value.id in params:
            counts[node.value.id] = counts.get(node.value.id, 0) + 1
    return max(counts, key=counts.get)
`;

/** In Python: how many different numbers, other than 0 and 1, appear as literals in the function `name` in `code`. */
export const magicCount = (code: string, name: string) =>
  `[exec(${JSON.stringify(SMELLS)}, globals()), _magic(${JSON.stringify(code)}, ${JSON.stringify(name)})][1]`;

/** In Python: the parameter whose attributes the function `name` in `code` reads most often. */
export const mostRead = (code: string, name: string) =>
  `[exec(${JSON.stringify(SMELLS)}, globals()), _most_read(${JSON.stringify(code)}, ${JSON.stringify(name)})][1]`;

const SEMVER = `def _semver_after(version, changes):
    major, minor, patch = (int(p) for p in version.split("."))
    for change in changes:
        if change == "fix":
            patch += 1
        elif change == "add":
            minor, patch = minor + 1, 0
        else:
            major, minor, patch = major + 1, 0, 0
    return f"{major}.{minor}.{patch}"
`;

/** In Python: the version after releases of each kind of change ("fix", "add" or "break") in turn, from `version`, which is 1.0.0 or later. */
export const semverAfter = (version: string, changes: string[]) =>
  `[exec(${JSON.stringify(SEMVER)}, globals()), _semver_after(${JSON.stringify(version)}, ${JSON.stringify(changes)})][1]`;
