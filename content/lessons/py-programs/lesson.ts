import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-programs",
  title: "Whole programs and Python's toolbox",
  dek: "Python comes with thousands of ready-made tools. Use the built-in functions you will need every day, import more from the standard library, and put this whole module together into complete programs.",
  minutes: 55,
  teaches: [
    { id: "py.builtins", title: "Built-in functions: abs, round, min and max" },
    {
      id: "py.imports",
      title: "Importing a module from the standard library: math",
    },
    {
      id: "py.bases",
      title:
        "Binary and hex in Python: bin, hex, int with a base, and padded formats",
    },
  ],
  requires: ["py.f-strings", "py.variables", "py.operators"],
  revisits: [
    "py.tracebacks",
    "py.error-types",
    "py.debugging",
    "num.absolute-value",
    "num.gcd",
    "num.prime-factorisation",
    "num.hex",
    "num.modular",
  ],
  tries: [
    {
      id: "pp-try-math",
      fileName: "toolbox.py",
      code: "import math\n\nprint(math.sqrt(2))\nprint(math.pi)\nprint(math.gcd(1920, 1080))\nprint(math.floor(2.7), math.ceil(2.1))\n",
    },
  ],
});
