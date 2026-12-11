import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-packages",
  title: "Modules, packages and environments",
  dek: "How import finds a file, runs it once and keeps it, what from ... import binds, and how a folder of modules becomes a package with relative imports and python3 -m. Then how each project keeps its own installed libraries: virtual environments, pip and version specifiers, and the pyproject.toml that says what a project needs.",
  minutes: 50,
  teaches: [
    {
      id: "py.modules-packages",
      title: 'Modules and packages: the import system and __name__ == "__main__"',
    },
    {
      id: "py.environments",
      title: "Virtual environments, pip and pyproject.toml",
    },
  ],
  requires: ["py.imports", "py.argparse", "py.shell-paths", "py.shell-files", "py.dicts", "py.string-methods"],
  revisits: ["py.custom-exceptions", "py.context-managers", "py.type-hints", "py.static-checking", "py.shell-streams"],
  links: [
    {
      type: "formalises",
      from: "py.imports",
      to: "py.modules-packages",
      note: "An import finds a file on sys.path, runs it once in a namespace of its own, keeps the module in sys.modules, and binds a name to it.",
    },
    {
      type: "applies",
      from: "py.modules-packages",
      to: "py.environments",
      note: "An environment works by changing where import looks: its python searches its own site-packages, not the system's.",
    },
  ],
  tries: [
    {
      id: "pk-try-modules",
      fileName: "modules.py",
      code: 'import sys\nimport math\nimport math as m\n\nprint(type(math).__name__, math.__name__)\nprint(m is math, "math" in sys.modules)\nprint(math.__file__ if hasattr(math, "__file__") else "built into Python")\nprint(__name__)\n',
    },
    {
      id: "pk-try-toml",
      fileName: "project.py",
      code: 'import tomllib\n\ntext = """\n[project]\nname = "shop"\nversion = "0.3.1"\nrequires-python = ">=3.12"\ndependencies = ["requests>=2.31,<3", "rich~=13.7"]\n\n[project.optional-dependencies]\ntest = ["pytest>=8", "mypy"]\n"""\n\ndata = tomllib.loads(text)\nproject = data["project"]\nprint(project["name"], project["version"])\nfor need in project["dependencies"]:\n    print(" needs", need)\nprint(project["optional-dependencies"])\n',
    },
  ],
});
