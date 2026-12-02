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
  questions: [
    {
      id: "pp-recall",
      kind: "number",
      code: "seconds = 3725\nhours = seconds // 3600\nminutes = seconds % 3600 // 60\nprint(hours, minutes, secs)\n",
    },
    {
      id: "pp-builtins",
      kind: "output",
      code: "print(abs(-7), abs(3 - 10))\nprint(max(3, 9, 4), min(3, 9, 4))\nprint(round(3.14159, 2))\n",
    },
    {
      id: "pp-round",
      kind: "choice",
      options: ["`3 4`", "`2 4`", "`2 3`", "`3 3`"],
      code: "print(round(2.5), round(3.5))\n",
    },
    {
      id: "pp-import-error",
      kind: "choice",
      options: [
        "It prints `4.0`",
        "It prints `4`",
        "It stops with `NameError`",
        "It stops with `ValueError`",
      ],
      code: "print(math.sqrt(16))\n",
    },
    {
      id: "pp-gcd",
      kind: "output",
      code: "import math\n\nprint(2 ** 3 * 3 ** 2 * 5)\nprint(math.gcd(360, 84))\n",
    },
    {
      id: "pp-ceil",
      kind: "number",
      code: "import math\n\nexamples = 1000\nbatch_size = 64\nbatches = math.ceil(examples / batch_size)\n",
    },
    {
      id: "pp-bases",
      kind: "output",
      code: 'print(hex(255))\nprint(bin(10))\nprint(int("ff", 16))\nprint(f"{5:08b}")\n',
    },
    {
      id: "pp-wrap",
      kind: "number",
      code: "start = 22\nhours = 7\nfinish = (start + hours) % 24\n",
    },
    {
      id: "pp-fix-import",
      kind: "code",
      fileName: "root.py",
      starterCode: '# Should print: 1.4142\nprint(f"{sqrt(2):.4f}")\n',
      tests: `def test_one_line():
    expect_equal(output().count("\\n"), 1)


def test_root():
    expect_equal(output(), "1.4142\\n")
`,
    },
    {
      id: "pp-write-ratio",
      kind: "code",
      fileName: "ratio.py",
      starterCode:
        "# A 4K screen. Print its shape in simplest form, like 16:9.\nwidth = 3840\nheight = 2160\n",
      tests: `def test_sides_unchanged():
    expect_equal((width, height), (3840, 2160))


def test_ratio_parts():
    expect_equal((a, b), (16, 9))


def test_line():
    expect_equal(output(), "16:9\\n")
`,
    },
    {
      id: "pp-write-circle",
      kind: "code",
      fileName: "circle.py",
      starterCode:
        "# A circle of radius 3. Work out its area, then print it to 2 places.\nradius = 3\n",
      tests: `import math


def test_area():
    expect_close(area, math.pi * 9)


def test_line():
    expect_equal(output(), "Area: 28.27\\n")
`,
    },
    {
      id: "pp-write-finish",
      kind: "code",
      fileName: "finish.py",
      starterCode:
        "# A training run starts at 22:45 and takes 400 minutes.\nstart_hour = 22\nstart_minute = 45\nrun_minutes = 400\n",
      tests: `def test_finish_time():
    expect_equal((finish_hour, finish_minute), (5, 25))


def test_line():
    expect_equal(output(), "Finishes at 05:25\\n")
`,
    },
  ],
});
