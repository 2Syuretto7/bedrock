import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "test-logging",
  title: "Logging and flaky tests",
  dek: "A long job that fails at three in the morning can be understood only from what it wrote down as it ran, and a test that fails one run in fifty teaches everyone to ignore failures. Learn to log at the right level and in a form that can be searched, to test what is logged, and to find and fix the timing, order, shared state and randomness that make tests flaky.",
  minutes: 50,
  teaches: [
    {
      id: "test.logging",
      title:
        "Structured logging and log levels: logging.getLogger(__name__) for a logger per module, in a tree by dotted name; the levels DEBUG, INFO, WARNING, ERROR and CRITICAL, 10 to 50, and a message kept only if it reaches the effective level of the logger it is logged on, its own or, when NOTSET, its parent's, and then the level of each handler it reaches, a parent's own level never being checked; the root at WARNING when nothing is configured, and basicConfig to set it up once; handlers and formatters; arguments passed separately, formatted only if the message is kept; logger.exception for the traceback; one JSON object per line, with fields such as step and shard, so logs can be searched; libraries adding only a NullHandler; never logging secrets; and caplog to test what is logged",
    },
    {
      id: "test.flaky",
      title:
        "Flaky tests, which pass and fail on the same code: timing, from fixed sleeps and timeouts and from asserting how long something takes; order, a test that needs what another left behind, exposed by running tests alone or shuffled with pytest-randomly; shared state in globals, files, environment variables and caches, kept apart with tmp_path and monkeypatch; randomness, from unseeded generators, string hashing that changes the order of a set between runs, and nondeterministic GPU arithmetic; fixing each at its cause, with a seeded random.Random, a fake clock and waiting for a condition with a deadline; and why reruns hide flakiness, and how quickly many slightly flaky tests make a suite fail",
    },
  ],
  requires: ["test.doubles", "py.fixtures"],
  revisits: [
    "test.mocks",
    "test.mutation",
    "test.post-mortem",
    "test.leaks",
    "test.benchmarks",
    "test.microbenchmarks",
    "test.hypothesis",
    "py.builtin-fixtures",
    "py.shared-state",
    "py.hashing",
  ],
  links: [
    {
      type: "applies",
      from: "test.post-mortem",
      to: "test.logging",
      note: "Inside an except block, logger.exception writes the traceback into the log, so a crash in a job nobody watched can be read afterwards, frame by frame.",
    },
    {
      type: "applies",
      from: "test.doubles",
      to: "test.flaky",
      note: "A test that waits on a real clock or a real random generator is flaky; a fake clock and a seeded generator, passed in as doubles, make it the same every run.",
    },
    {
      type: "contrasts",
      from: "test.benchmarks",
      to: "test.flaky",
      note: "A benchmark expects timings to vary and reports their spread; a test that asserts a timing turns that same variation into failures.",
    },
  ],
  tries: [
    {
      id: "lg-try-levels",
      fileName: "levels.py",
      code: 'import logging\nimport sys\n\nlogging.basicConfig(stream=sys.stdout, format="%(levelname)-8s %(name)s: %(message)s", force=True)\nlog = logging.getLogger("train")\n\nlog.debug("batch shapes checked")\nlog.info("epoch 1 started")\nlog.warning("grad norm 47.2, clipping")\n\nlog.setLevel(logging.DEBUG)\nlog.debug("now debug messages are kept by train")\nlogging.getLogger().handlers[0].setLevel(logging.INFO)\nlog.debug("but the root\'s handler drops this one")\nlog.info("and keeps this one")\n',
    },
    {
      id: "lg-try-flaky",
      fileName: "flaky.py",
      code: 'import random\n\n\ndef sample_batch(items, k, rng=random):\n    return rng.sample(items, k)\n\n\nitems = list(range(100))\nprint("unseeded:", [sample_batch(items, 3) for _ in range(3)])\n\nrng = random.Random(1234)\nfirst = sample_batch(items, 3, rng)\nrng = random.Random(1234)\nprint("seeded, twice:", first, sample_batch(items, 3, rng))\n',
    },
  ],
});
