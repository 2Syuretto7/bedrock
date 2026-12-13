import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "test-coverage",
  title: "Coverage, mutants and fuzzing",
  dek: "A suite that passes says nothing about the code it never ran, or the bugs it would never notice. Learn to measure which lines and branches the tests reach with coverage.py, to plant every small bug a tool can make and count how many the tests catch, and to let a fuzzer, steered by coverage, hunt for the inputs that crash a parser.",
  minutes: 50,
  teaches: [
    {
      id: "test.coverage",
      title:
        "Line and branch coverage with coverage.py: coverage run -m pytest, then coverage report -m, whose Stmts, Miss, Cover and Missing columns say which lines never ran; --branch, which also counts each way an if can go and lists a way never taken as an arc such as 3->5; the def line, run when a file is imported; --fail-under to fail CI below a number, and # pragma: no cover; and what coverage misses: a line run is not a line checked, so a test with no assert covers as much as a good one, and a case nobody wrote code for has no line to be missed",
    },
    {
      id: "test.mutation",
      title:
        "Mutation testing at scale: a tool such as mutmut makes every small change a set of operators allows, < to <=, + to -, a constant one out, a return of None, and runs the tests on each mutant; a mutant is killed when a test fails and survives otherwise; the mutation score, killed over the mutants that can be killed; equivalent mutants, which behave exactly as the original on every input, so no test can kill them; surviving mutants as a list of missing asserts and boundary cases; and the cost, a run of the suite for each mutant, cut by running only the tests that cover the changed line",
    },
    {
      id: "test.fuzzing",
      title:
        "Fuzzing: running a program on a stream of generated inputs to find the ones that crash it; blind random inputs, which almost never get past a check on three particular bytes; coverage-guided fuzzers such as libFuzzer, AFL++ and Atheris, which keep a corpus of inputs, mutate them, and keep each mutant that reaches code no earlier input reached, so a check on three bytes takes hundreds of tries rather than millions; a fuzz target, a function from bytes; sanitisers, which turn a silent memory bug into a crash a fuzzer can see; and asserts or a round trip inside the target, so a wrong answer crashes too",
    },
  ],
  requires: ["test.levels", "test.properties", "py.mutants"],
  revisits: [
    "test.hypothesis",
    "test.doubles",
    "py.elif",
    "py.edge-cases",
    "sys.bytes",
    "sys.memory-bugs",
    "sys.sanitisers",
    "cpp.build-flags",
  ],
  links: [
    {
      type: "formalises",
      from: "py.mutants",
      to: "test.mutation",
      note: "Mutation testing plants every small bug a set of operators can make, rather than a few chosen by hand, and turns the share the tests catch into a score.",
    },
    {
      type: "contrasts",
      from: "test.coverage",
      to: "test.mutation",
      note: "Coverage says which lines ran; mutation testing says whether a test would notice if a line were wrong, which a test with no assert never would.",
    },
    {
      type: "applies",
      from: "test.coverage",
      to: "test.fuzzing",
      note: "A coverage-guided fuzzer keeps each input that reaches a line or branch no earlier input reached, and mutates it further, so coverage steers the search.",
    },
    {
      type: "applies",
      from: "sys.sanitisers",
      to: "test.fuzzing",
      note: "A fuzzer sees only crashes, and AddressSanitizer turns a silent write past the end of an array into one.",
    },
  ],
  tries: [
    {
      id: "mut-try-boundary",
      fileName: "mutants.py",
      code: 'def can_vote(age):\n    return age >= 18\n\n\ndef mutant(age):\n    return age > 18\n\n\nfor name, f in [("original", can_vote), ("mutant", mutant)]:\n    try:\n        assert f(30) is True\n        assert f(10) is False\n        print(name, "passes every test")\n    except AssertionError:\n        print(name, "is killed")\n',
    },
    {
      id: "fz-try-blind",
      fileName: "blind.py",
      code: 'import random\n\n\ndef read_record(data):\n    """A record: one byte giving the name\'s length, the name, then a one-byte age."""\n    size = data[0]\n    name = data[1 : 1 + size].decode("ascii")\n    age = data[1 + size]\n    return name, age\n\n\nrng = random.Random(1)\ncrashes = {}\nfor attempt in range(2000):\n    data = bytes(rng.randrange(256) for _ in range(rng.randint(0, 6)))\n    try:\n        read_record(data)\n    except Exception as error:\n        crashes.setdefault(type(error).__name__, data)\nfor name, data in crashes.items():\n    print(name, data)\n',
    },
  ],
});
