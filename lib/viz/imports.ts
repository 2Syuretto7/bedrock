/**
 * The import system, as the lesson on modules and packages shows it: a small
 * package, the import lines of a program that uses it, and what each line
 * runs, loads and names. Checked against real Python in
 * tests/unit/viz-imports.test.ts.
 */

/** The package: three files in a folder called shop, each saying when it runs. */
export const PACKAGE_FILES: readonly { path: string; lines: readonly string[] }[] = [
  { path: "shop/__init__.py", lines: ['print("run shop/__init__.py")'] },
  {
    path: "shop/prices.py",
    lines: [
      'print("run shop/prices.py")',
      "TAX = 0.18",
      "",
      "def with_tax(price):",
      "    return round(price * (1 + TAX), 2)",
    ],
  },
  {
    path: "shop/report.py",
    lines: [
      'print("run shop/report.py")',
      "from .prices import with_tax",
      "",
      "def line(name, price):",
      '    return f"{name}: {with_tax(price)}"',
      "",
      'if __name__ == "__main__":',
      '    print(line("tea", 10))',
    ],
  },
];

/** The lines of main.py, beside the folder shop, run one at a time. */
export const IMPORT_STEPS = [
  "import shop",
  "import shop.prices",
  "from shop.report import line",
  "from shop import prices as p",
  "import shop.report",
] as const;

/** A name in main.py's namespace and what it names. */
export type Binding = { name: string; names: string };
export type ImportState = { printed: string[]; modules: string[]; names: Binding[] };

/** What each module imports when it runs. */
const IMPORTS: Record<string, string[]> = { shop: [], "shop.prices": [], "shop.report": ["shop.prices"] };
const fileOf = (dotted: string) => (dotted === "shop" ? "shop/__init__.py" : `${dotted.replace(".", "/")}.py`);

/** What the first `done` lines of main.py have printed, loaded into sys.modules, and named. */
export function importsAfter(done: number): ImportState {
  const printed: string[] = [];
  const modules: string[] = [];
  const names = new Map<string, string>();
  const load = (name: string) => {
    const parts = name.split(".");
    for (let i = 1; i <= parts.length; i++) {
      const loading = parts.slice(0, i).join(".");
      if (modules.includes(loading)) continue;
      // A module is in sys.modules from the moment it starts to run.
      modules.push(loading);
      printed.push(`run ${fileOf(loading)}`);
      for (const other of IMPORTS[loading]) load(other);
    }
  };
  for (const step of IMPORT_STEPS.slice(0, done)) {
    const from = /^from (\S+) import (\w+)(?: as (\w+))?$/.exec(step);
    if (from) {
      const [, source, name, alias] = from;
      const sub = `${source}.${name}`;
      load(sub in IMPORTS ? sub : source);
      names.set(alias ?? name, sub in IMPORTS ? `module ${sub}` : `function ${name}, from ${source}`);
    } else {
      const imported = step.slice("import ".length);
      load(imported);
      names.set(imported.split(".")[0], "module shop");
    }
  }
  return {
    printed,
    modules: [...modules].sort(),
    names: [...names].map(([name, what]) => ({ name, names: what })),
  };
}

/** Two ways to run shop/report.py as a program, from the folder that holds shop. */
export const RUN_REPORT = ["python3 -m shop.report", "python3 shop/report.py"] as const;
export type RunReport = (typeof RUN_REPORT)[number];

/** What each way prints: its output, then the last line of any error. */
export const REPORT_RUNS: Record<RunReport, { printed: string; why: string }> = {
  "python3 -m shop.report": {
    printed: "run shop/__init__.py\nrun shop/report.py\nrun shop/prices.py\ntea: 11.8",
    why: '-m runs the module by its dotted name: Python imports the package shop first, then runs report.py with __name__ set to "__main__", so the guarded line runs, and .prices is found inside shop.',
  },
  "python3 shop/report.py": {
    printed: "run shop/report.py\nImportError: attempted relative import with no known parent package",
    why: "Run by its path, report.py is a lone script, not part of a package, so the dot in from .prices has nothing to be relative to.",
  },
};
