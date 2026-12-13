import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "test-doubles",
  title: "Unit and integration tests",
  dek: "A test that calls the real network fails when the network does, and one that waits for the real clock takes as long as the clock. Learn what tests at each level catch, how to stand a fake or a stub in for a slow or outside thing, and how mocks and patching swap one in without changing the code, with the patch put where the code looks the name up.",
  minutes: 50,
  teaches: [
    {
      id: "test.levels",
      title:
        'Unit, integration and end-to-end tests, and what each catches: a unit test checks one function or class alone, in milliseconds, and points at the line that broke; an integration test checks real parts together, such as code with its files, a database or another module, and catches the places they disagree, such as units, formats and argument order; an end-to-end test drives the whole program as a user would and catches wiring and configuration; many unit tests, fewer integration tests and a few end-to-end ones, chosen with markers such as pytest -m "not slow"',
    },
    {
      id: "test.doubles",
      title:
        "Fakes and stubs in place of slow or outside things, passed in as arguments: a test double stands in for a real object; a dummy fills a place, a stub returns canned answers, a fake is a simple working version such as an in-memory store or a clock set by hand, and a spy records its calls; code takes its clock, its source of randomness or its client as a parameter, the real one by default, so a test can pass a double; and a contract test runs the same checks on the fake and on the real thing, so the two never drift apart",
    },
    {
      id: "test.mocks",
      title:
        "Mocks and patching, with the patch where the name is looked up: unittest.mock's Mock accepts any call and records it, with return_value, side_effect, call_count, call_args and assert_called_once_with; spec and create_autospec refuse what the real object lacks; mock.patch and pytest's monkeypatch swap an attribute for one test and put it back; a name brought in by from x import y is patched in the module that uses it, as module.y; and mocks belong at the edges, the network, the clock and randomness, never on the code under test",
    },
  ],
  requires: ["py.test-functions", "py.fixtures", "py.classes"],
  revisits: [
    "py.builtin-fixtures",
    "py.pytest-raises",
    "py.first-class",
    "py.default-args",
    "py.context-managers",
    "py.decorators",
    "py.modules-packages",
    "sys.environment",
  ],
  links: [
    {
      type: "applies",
      from: "py.first-class",
      to: "test.doubles",
      note: "Passing a clock or a client in as an argument is passing a function or an object as a value, so a test can pass its own.",
    },
    {
      type: "applies",
      from: "py.modules-packages",
      to: "test.mocks",
      note: "Where a patch must go follows from the import system: from api import fetch copies the name fetch into the importing module, and that copy is the one to swap.",
    },
    {
      type: "contrasts",
      from: "test.doubles",
      to: "test.mocks",
      note: "A stub or a fake is judged by what the code does with its answers; a mock is judged by how the code called it.",
    },
    {
      type: "applies",
      from: "py.builtin-fixtures",
      to: "test.levels",
      note: "The tmp_path fixture gives an integration test a real, empty folder of its own, so it can use the real file system and leave nothing behind.",
    },
  ],
  tries: [
    {
      id: "dl-try-clock",
      fileName: "test_limiter.py",
      code: 'class RateLimiter:\n    """Allows a call at most once every gap seconds."""\n\n    def __init__(self, gap, clock):\n        self.gap = gap\n        self.clock = clock\n        self.last = None\n\n    def allow(self):\n        now = self.clock()\n        if self.last is not None and now - self.last < self.gap:\n            return False\n        self.last = now\n        return True\n\n\nclass FakeClock:\n    def __init__(self):\n        self.now = 0.0\n\n    def __call__(self):\n        return self.now\n\n\ndef test_too_soon_then_allowed():\n    clock = FakeClock()\n    limiter = RateLimiter(0.5, clock)\n    assert limiter.allow()\n    clock.now = 0.4\n    assert not limiter.allow()\n    clock.now = 0.5\n    assert limiter.allow()\n',
    },
    {
      id: "dl-try-mock",
      fileName: "mocks.py",
      code: 'from unittest import mock\n\nsend = mock.Mock(return_value="sent")\nprint(send("hi", to="ops"))\nprint(send.call_count, send.call_args)\n\nflaky = mock.Mock(side_effect=[TimeoutError("slow"), "ok"])\nfor attempt in range(2):\n    try:\n        print(flaky())\n    except TimeoutError as error:\n        print("failed:", error)\n\nclient = mock.Mock()\nprint(client.anything.at.all(3))\n',
    },
  ],
});
