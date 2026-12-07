import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-fixtures",
  title: "What a test starts with",
  dek: "Give each test a fresh start with a fixture, which pytest makes again for every test that names it, and tidies up after with yield; tell an error in a fixture from a failing test; and use two fixtures pytest brings, tmp_path for an empty folder and capsys for what code prints.",
  minutes: 50,
  teaches: [
    {
      id: "py.fixtures",
      title:
        "Fixtures: a function marked @pytest.fixture, run afresh for each test that names it as a parameter, with the code after a yield run once the test is over",
    },
    {
      id: "py.builtin-fixtures",
      title:
        "pytest's own fixtures: tmp_path, an empty folder for each test to write files in, and capsys, whose readouterr().out is what the code printed",
    },
  ],
  requires: ["py.test-functions", "py.shared-state", "py.files-write", "py.files-read"],
  revisits: [
    "py.parametrize",
    "py.pytest-report",
    "py.aliasing",
    "py.list-methods",
    "py.else-finally",
    "py.print",
    "py.return",
    "py.dicts",
  ],
  links: [
    {
      type: "applies",
      from: "py.shared-state",
      to: "py.fixtures",
      note: "A list made at the top of a test file is one list for every test, so what one test adds is there for the next; a fixture makes a fresh one for each test, so no test depends on another.",
    },
    {
      type: "applies",
      from: "py.else-finally",
      to: "py.fixtures",
      note: "The code after a fixture's yield runs once the test is over, whether it passed or failed, as a finally block runs whether or not the try went well.",
    },
    {
      type: "applies",
      from: "py.files-write",
      to: "py.builtin-fixtures",
      note: "The fixture tmp_path gives each test an empty folder of its own, so a test can write and read real files without touching any file it should not, or another test's.",
    },
  ],
  tries: [
    {
      id: "fx-try-log",
      fileName: "test_log.py",
      code: 'def log(path, message):\n    with open(path, "w") as f:\n        f.write(message + "\\n")\n\n\ndef test_one_message(tmp_path):\n    path = tmp_path / "log.txt"\n    log(path, "started")\n    with open(path) as f:\n        assert f.read() == "started\\n"\n\n\ndef test_two_messages(tmp_path):\n    path = tmp_path / "log.txt"\n    log(path, "started")\n    log(path, "stopped")\n    with open(path) as f:\n        assert f.read() == "started\\nstopped\\n"\n',
    },
  ],
});
