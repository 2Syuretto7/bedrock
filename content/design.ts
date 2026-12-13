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
