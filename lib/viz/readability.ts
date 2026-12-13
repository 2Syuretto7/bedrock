/**
 * Readable code, worked out for its visual: one function written three
 * ways, nested, with guard clauses, and split into smaller functions, each
 * with its cyclomatic complexity, how deep its deepest line sits, and what
 * it gives on the same five inputs. tests/unit/viz-design.test.ts counts
 * the decisions with Python's ast and runs every version on every input in
 * real Python. Pure, and safe to send to the browser.
 */

export const SHAPES = ["nested", "guard clauses", "split in two"] as const;
export type Shape = (typeof SHAPES)[number];

/** Each version of batch_size: the same behaviour, a different shape. */
export function shapeLines(shape: Shape): string[] {
  switch (shape) {
    case "nested":
      return [
        "def batch_size(free_gb, model_gb, example_mb):",
        "    if free_gb > 0:",
        "        if model_gb < free_gb:",
        "            if example_mb > 0:",
        "                spare_mb = (free_gb - model_gb) * 1024",
        "                return int(spare_mb // example_mb)",
        "            else:",
        '                raise ValueError("example_mb must be positive")',
        "        else:",
        "            return 0",
        "    else:",
        '        raise ValueError("no free memory")',
      ];
    case "guard clauses":
      return [
        "def batch_size(free_gb, model_gb, example_mb):",
        "    if free_gb <= 0:",
        '        raise ValueError("no free memory")',
        "    if model_gb >= free_gb:",
        "        return 0",
        "    if example_mb <= 0:",
        '        raise ValueError("example_mb must be positive")',
        "    spare_mb = (free_gb - model_gb) * 1024",
        "    return int(spare_mb // example_mb)",
      ];
    case "split in two":
      return [
        "def spare_mb(free_gb, model_gb):",
        "    if free_gb <= 0:",
        '        raise ValueError("no free memory")',
        "    return max(free_gb - model_gb, 0) * 1024",
        "",
        "",
        "def batch_size(free_gb, model_gb, example_mb):",
        "    spare = spare_mb(free_gb, model_gb)",
        "    if spare == 0:",
        "        return 0",
        "    if example_mb <= 0:",
        '        raise ValueError("example_mb must be positive")',
        "    return int(spare // example_mb)",
      ];
  }
}

/** Each function's cyclomatic complexity: one, plus one for each if, elif, for, while, except, conditional expression, and and or. */
export const COMPLEXITY: Record<Shape, { name: string; complexity: number }[]> = {
  nested: [{ name: "batch_size", complexity: 4 }],
  "guard clauses": [{ name: "batch_size", complexity: 4 }],
  "split in two": [
    { name: "spare_mb", complexity: 2 },
    { name: "batch_size", complexity: 3 },
  ],
};

/** How many levels below the def line the most indented line sits. */
export const DEPTH: Record<Shape, number> = { nested: 4, "guard clauses": 2, "split in two": 2 };

/** The same five calls for every version. */
export const BATCH_CALLS = [
  "batch_size(16, 4, 256)",
  "batch_size(8, 8, 100)",
  "batch_size(0, 1, 10)",
  "batch_size(12, 2, 0)",
  "batch_size(24, 6, 300)",
];

/** What each call gives, the same for every version: the error's last line when it raises. */
export const BATCH_RESULTS = ["48", "0", "ValueError: no free memory", "ValueError: example_mb must be positive", "61"];

/** The lines that print each call's result, or its error, so a run shows them all. */
export const BATCH_PRINTER = [
  "for call in CALLS:",
  "    try:",
  "        print(eval(call))",
  "    except ValueError as error:",
  '        print("ValueError:", error)',
];
