import "server-only";
import { amount, heredoc, lines, session, term, typedNumber, typedSession, typedWord, writes } from "@/content/ops";

const GRAPH = { concept: "ops.ci-pipelines", slot: "ci-graph" };
const STEPS = { concept: "ops.ci-pipelines", slot: "ci-steps" };
const PASS = { concept: "ops.ci-artefacts", slot: "ar-pass" };
const AFTER = { concept: "ops.ci-conditions", slot: "if-after" };

/** A workflow, or a part of one, and an expression that says what GitHub makes of it (tests/unit/support/ops.py). */
const flow = (file: string[], ops: string) => ({ code: lines(file), lang: "yaml" as const, run: { ops } });

const FOUR_JOBS = [
  "on: pull_request",
  "jobs:",
  "  lint:",
  "    steps: [{ run: ruff check . }]",
  "  test:",
  "    steps: [{ run: pytest -q }]",
  "  build:",
  "    needs: lint",
  "    steps: [{ run: python -m build }]",
  "  deploy:",
  "    needs: [test, build]",
  "    steps: [{ run: ./deploy.sh }]",
];

/** The questions written for Continuous integration, each served as written. */
export const questions = [
  // Workflows, jobs and steps.
  amount(
    { ...GRAPH, id: "ci-longest", seconds: 60 },
    "Lint takes 2 minutes, test 9, build 5 and deploy 3, and there are machines enough. How many minutes after it starts is the workflow done?",
    12,
    [19, 10, 9],
    {
      ...flow(FOUR_JOBS, 'max(finish(shown, {"lint": 2, "test": 9, "build": 5, "deploy": 3}).values())'),
      explanation:
        "Build is done at 2 + 5 = 7 and test at 9. Deploy waits for the later of the two, so it runs from 9 to 12.",
      hints: ["When is build done? When is test?", "Deploy begins when all it needs are done."],
    },
  ),
  amount(
    { ...GRAPH, id: "ci-events", seconds: 60 },
    "Four things happen in turn: someone pushes to the branch `trial`, opens a pull request from `trial` into `main`, pushes to `trial` again, and merges the pull request into `main`. How many times does this workflow start?",
    3,
    [4, 2, 1],
    {
      ...flow(
        [
          "on:",
          "  pull_request:",
          "  push:",
          "    branches: [main]",
          "jobs:",
          "  test:",
          "    steps: [{ run: pytest -q }]",
        ],
        'sum([starts(shown, "push", "trial"), starts(shown, "pull_request"), starts(shown, "pull_request") or starts(shown, "push", "trial"), starts(shown, "push", "main")])',
      ),
      explanation:
        "The first push is to a branch that the filter leaves out, and there is no pull request yet. Opening one starts it, a new commit on it starts it again, and the merge is a push to main: 3.",
      hints: [
        "Does a push to trial match the branches of the push event?",
        "What does a push do to a pull request that is open?",
      ],
    },
  ),
  session(
    { ...STEPS, id: "ci-stops", seconds: 60 },
    [
      heredoc("step.sh", ["echo building", "test -f model.bin", "echo done"].join("\n")),
      "bash -e step.sh",
      'echo "status $?"',
    ],
    "building\nstatus 1",
    ["building\ndone\nstatus 0", "building\ndone\nstatus 1", "status 1"],
    {
      explanation:
        "There is no model.bin, so test fails with status 1. With -e the shell stops there and ends with that status, which is what makes a step red.",
      hints: ["Is there a file called model.bin?", "What does -e do at the first command that fails?"],
    },
  ),
  session(
    { ...STEPS, id: "ci-pipe-hides", seconds: 60 },
    [
      heredoc("tests.sh", ['echo "2 failed"', "exit 1"].join("\n")),
      heredoc("step.sh", "bash tests.sh | tee report.txt"),
      "bash -e step.sh",
      'echo "status $?"',
      "bash -eo pipefail step.sh",
      'echo "status $?"',
    ],
    "2 failed\nstatus 0\n2 failed\nstatus 1",
    [
      "2 failed\nstatus 1\n2 failed\nstatus 1",
      "2 failed\nstatus 0\n2 failed\nstatus 0",
      "2 failed\nstatus 1\n2 failed\nstatus 0",
    ],
    {
      explanation:
        "The status of a pipe is that of its last command, tee, which succeeds: the step is green with two failures. With pipefail a failure anywhere in the pipe makes the whole of it fail.",
      hints: ["What is the exit status of a pipe?", "What does pipefail change?"],
    },
  ),
  term(
    { ...GRAPH, id: "ci-after-build", seconds: 45 },
    "Which job may be running at the same time as `build`?",
    "test",
    ["lint", "deploy", "none of them"],
    {
      ...flow(FOUR_JOBS, 'next(j for j in read(shown)["jobs"] if j not in ("build", "lint", "deploy"))'),
      explanation:
        "Build needs lint, so lint is over when it begins, and deploy needs build. No path leads from test to build or back, so those two may overlap.",
      hints: ["Which job must be over before build begins?", "Which one waits for build?"],
    },
  ),
  typedSession(
    { ...STEPS, id: "ci-each-a-shell", seconds: 110, difficulty: 0.75 },
    [
      "mkdir src",
      "echo 'x = 1' > src/app.py",
      "# Three steps of one job, each a shell of its own.",
      "bash -e -c 'cd src; export MODE=fast; ls'",
      "bash -e -c 'echo \"mode: $MODE\"; echo note > note.txt'",
      "bash -e -c 'ls'",
    ],
    "app.py\nmode:\nnote.txt\nsrc",
    {
      explanation:
        "The first step goes into src and sets MODE, and both end with its shell. So the second finds MODE empty and writes its note in the top folder. The third sees that file, since the disk is the same.",
      hints: [
        "A folder and a variable belong to a process. A file does not.",
        "In which folder does the second step begin?",
        "An unset variable prints as nothing.",
      ],
    },
  ),
  typedNumber(
    { ...GRAPH, id: "ci-one-faster", seconds: 120, difficulty: 0.75 },
    "Lint takes 2 minutes, test 9, build 5 and deploy 3. You make test three times as fast, so that it takes 3. How many minutes sooner is the workflow done?",
    2,
    {
      ...flow(
        FOUR_JOBS,
        'max(finish(shown, {"lint": 2, "test": 9, "build": 5, "deploy": 3}).values()) - max(finish(shown, {"lint": 2, "test": 3, "build": 5, "deploy": 3}).values())',
      ),
      explanation:
        "Before, test held deploy up until minute 9, and all was done at 12. Now lint and build are the longer path, 2 + 5 = 7, and all is done at 10. Six minutes were saved on one job, and two on the whole.",
      hints: ["When does deploy begin before the change?", "What does deploy wait for after it?"],
    },
  ),
  writes(
    { ...GRAPH, id: "ci-write-times", difficulty: 1 },
    "Write `times(jobs)`. `jobs` is a dict from each job's name to a pair: how many minutes it takes, and a list of the jobs it needs. With machines enough, every job begins as soon as all it needs are done. Return a dict from each name to a pair, the minute it begins and the minute it is done. Raise a `ValueError` if a job needs one that is not there, or if the needs go round in a circle.",
    {
      fileName: "times.py",
      starterCode: `def times(jobs):
    """When each job begins and is done, with machines enough."""
    done = {}
    for name, (minutes, needs) in jobs.items():
        begins = max([done[n][1] for n in needs], default=0)
        done[name] = (begins, begins + minutes)
    return done
`,
      tests: `def test_side_by_side():
    expect_equal(times({"lint": (2, []), "test": (9, [])}), {"lint": (0, 2), "test": (0, 9)})


def test_the_later_of_two():
    jobs = {"lint": (2, []), "test": (9, []), "build": (5, ["lint"]), "deploy": (3, ["test", "build"])}
    expect_equal(times(jobs), {"lint": (0, 2), "test": (0, 9), "build": (2, 7), "deploy": (9, 12)})


def test_written_in_any_order():
    jobs = {"deploy": (3, ["build"]), "build": (5, ["lint"]), "lint": (2, [])}
    expect_equal(times(jobs), {"lint": (0, 2), "build": (2, 7), "deploy": (7, 10)})


def test_no_jobs():
    expect_equal(times({}), {})


def test_a_circle():
    with expect_raises(ValueError):
        times({"a": (1, ["c"]), "b": (1, ["a"]), "c": (1, ["b"]), "d": (1, [])})
    with expect_raises(ValueError):
        times({"a": (1, ["a"])})


def test_a_job_that_is_not_there():
    with expect_raises(ValueError):
        times({"build": (5, ["lnit"])})


def test_a_wide_graph_is_quick():
    jobs = {"0": (1, [])}
    for i in range(1, 200):
        jobs[f"{i}a"] = (1, [f"{i - 1}" if i == 1 else f"{i - 1}a", "0" if i == 1 else f"{i - 1}b"])
        jobs[f"{i}b"] = (2, jobs[f"{i}a"][1])
    expect_equal(times(jobs)["199b"], (397 - 0, 399))
`,
      solution: `def times(jobs):
    """When each job begins and is done, with machines enough."""
    for minutes, needs in jobs.values():
        for need in needs:
            if need not in jobs:
                raise ValueError(f"there is no job called {need}")
    done = {}
    waiting = dict(jobs)
    while waiting:
        ready = [name for name, (_, needs) in waiting.items() if all(n in done for n in needs)]
        if not ready:
            raise ValueError("the needs go round in a circle")
        for name in ready:
            minutes, needs = waiting.pop(name)
            begins = max([done[n][1] for n in needs], default=0)
            done[name] = (begins, begins + minutes)
    return done
`,
      hints: [
        "A job can be worked out once all that it needs have been. The order of the dict tells you nothing.",
        "Go round, each time taking the jobs that are ready. If some wait and none is ready, there is a circle.",
        "A job begins at the latest end among those it needs, or at 0.",
      ],
    },
  ),
  writes(
    { ...GRAPH, id: "ci-write-starts", difficulty: 0.75 },
    'Write `starts(on, event, branch, files)`, which tells whether an event starts a workflow. `on` is a dict from each event\'s name to its filters, a dict that may be empty. `"branches"` is a list of names: if it is there, `branch` must be one of them, or match one that ends in `/**`, as `release/**` matches `release/1.4` and `release/1.4/fix`, but not `release`. `"paths"` is a list of folders and files: if it is there, at least one of the changed `files` must be named in it or lie below a folder in it that ends in `/`. When both are there, both must hold.',
    {
      fileName: "starts.py",
      starterCode: `def starts(on, event, branch, files):
    """Whether an event starts the workflow."""
    filters = on[event]
    return branch in filters["branches"] or files[0] in filters["paths"]
`,
      tests: `on = {
    "pull_request": {},
    "push": {"branches": ["main", "release/**"]},
    "schedule": {"paths": ["docs/", "setup.py"]},
    "merge_group": {"branches": ["main"], "paths": ["src/"]},
}


def test_an_event_with_no_filters():
    expect_equal(starts(on, "pull_request", "anything", []), True)


def test_an_event_that_is_not_there():
    expect_equal(starts(on, "release", "main", ["a.py"]), False)


def test_branches():
    expect_equal(starts(on, "push", "main", ["a.py"]), True)
    expect_equal(starts(on, "push", "mainline", ["a.py"]), False)
    expect_equal(starts(on, "push", "release/1.4", ["a.py"]), True)
    expect_equal(starts(on, "push", "release/1.4/fix", ["a.py"]), True)
    expect_equal(starts(on, "push", "release", ["a.py"]), False)
    expect_equal(starts(on, "push", "my/release/1.4", ["a.py"]), False)


def test_paths():
    expect_equal(starts(on, "schedule", "main", ["a.py", "docs/api/start.md"]), True)
    expect_equal(starts(on, "schedule", "main", ["setup.py"]), True)
    expect_equal(starts(on, "schedule", "main", ["src/docs/a.md", "docs.py", "src/setup.py"]), False)
    expect_equal(starts(on, "schedule", "main", []), False)


def test_both():
    expect_equal(starts(on, "merge_group", "main", ["src/a.py"]), True)
    expect_equal(starts(on, "merge_group", "main", ["docs/a.md"]), False)
    expect_equal(starts(on, "merge_group", "trial", ["src/a.py"]), False)
`,
      solution: `def matches(pattern, branch):
    if pattern.endswith("/**"):
        return branch.startswith(pattern[:-2])
    return branch == pattern


def names(entry, file):
    return file.startswith(entry) if entry.endswith("/") else file == entry


def starts(on, event, branch, files):
    """Whether an event starts the workflow."""
    if event not in on:
        return False
    filters = on[event]
    if "branches" in filters and not any(matches(p, branch) for p in filters["branches"]):
        return False
    if "paths" in filters and not any(names(e, f) for e in filters["paths"] for f in files):
        return False
    return True
`,
      hints: [
        "A filter that is not there lets everything in.",
        "Look for a reason to say no, one filter at a time.",
        "release/** leaves the slash in place when you take the stars off, and the slash matters.",
      ],
    },
  ),

  // Artefacts and outputs.
  term(
    { ...PASS, id: "ar-other-machine", seconds: 45 },
    "The job `build` writes `dist/app.whl`. The job `try` has `needs: build`, and its only step is `ls dist`. What does it find?",
    "no such folder",
    ["app.whl", "an empty folder", "the whole repository"],
    {
      accept: ["nothing", "no folder", "no dist folder", "no folder called dist", "no such file or directory"],
      explanation:
        "The two jobs run on two machines. needs makes one wait for the other, and sends nothing. The wheel has to be uploaded as an artefact and downloaded again.",
      hints: ["Do the two jobs share a disk?", "What does needs do, apart from waiting?"],
    },
  ),
  term(
    { ...PASS, id: "ar-read-output", seconds: 40 },
    "The job `build` has an output called `version`. How does the job `release`, which needs it, read it?",
    "needs.build.outputs.version",
    ["steps.build.outputs.version", "env.build.version", "build.version"],
    {
      explanation:
        "steps reaches the steps of the same job only. What another job hands over is under needs, by the job's name, then outputs and the name of the output.",
      hints: ["Is build a step of this job?", "By which word did release ask for the other job?"],
    },
  ),
  session(
    { ...PASS, id: "ar-output-file", seconds: 60 },
    [
      "export GITHUB_OUTPUT=$(pwd)/outputs.txt",
      "bash -e -c 'echo \"tag=v1.4\"'",
      'bash -e -c \'echo "size=212" >> "$GITHUB_OUTPUT"\'',
      "echo --",
      "cat outputs.txt",
    ],
    "tag=v1.4\n--\nsize=212",
    ["--\ntag=v1.4\nsize=212", "tag=v1.4\nsize=212\n--\nsize=212", "tag=v1.4\n--\ntag=v1.4\nsize=212"],
    {
      explanation:
        "The first step only prints its line, so it lands in the log and hands nothing over. The second writes to the file that GITHUB_OUTPUT names, and that is where a later job's values come from.",
      hints: ["Which of the two steps writes to the file?", "Where does the other one's line go?"],
    },
  ),
  term(
    { ...PASS, id: "ar-build-twice", seconds: 45 },
    "The job `test` builds the package and tests it. The job `release`, an hour later, checks out the same commit, builds the package again and ships that. What may be different in what it ships?",
    "its libraries",
    ["its commit", "its version number", "nothing at all"],
    {
      accept: [
        "libraries",
        "the libraries",
        "the dependencies",
        "dependencies",
        "its dependencies",
        "versions of libraries",
      ],
      explanation:
        "The code is the same commit. What the build fetches from outside, such as libraries and tools, may have had a release in that hour. Ship the file that was tested.",
      hints: [
        "What goes into a build besides the code of the commit?",
        "What can change in an hour outside your repository?",
      ],
    },
  ),
  typedSession(
    { ...PASS, id: "ar-two-machines", seconds: 120, difficulty: 0.75 },
    [
      "# Each folder stands for the machine of one job.",
      "mkdir build test store",
      "bash -e -c 'cd build; mkdir dist; echo wheel > dist/app.whl; echo log > build.log'",
      "cp -r build/dist store/wheel    # upload dist/ under the name wheel",
      "cp -r store/wheel test/dist     # download it into dist/",
      "bash -e -c 'cd test; ls; ls dist; cat build.log 2> /dev/null || echo \"no log\"'",
    ],
    "dist\napp.whl\nno log",
    {
      explanation:
        "Only what was uploaded reaches the second machine: the folder dist, with the wheel. The log stayed in the first job's own folder, and is thrown away with its machine.",
      hints: [
        "What does the second machine have before the download?",
        "Was build.log inside the folder that was uploaded?",
      ],
    },
  ),
  typedWord(
    { ...PASS, id: "ar-false-is-text", seconds: 100, difficulty: 0.75 },
    "A step of `changes` writes `docs=false`, and the job hands it on as its output `docs`. Does the job `site` run? Answer yes or no.",
    "yes",
    {
      ...flow(
        [
          "on: pull_request",
          "jobs:",
          "  changes:",
          "    outputs:",
          "      docs: ${{ steps.look.outputs.docs }}",
          "    steps: [{ id: look, run: ./look.sh }]",
          "  site:",
          "    needs: changes",
          "    if: needs.changes.outputs.docs",
          "    steps: [{ run: make site }]",
        ],
        '"yes" if results(shown, values={"needs.changes.outputs.docs": "false"})["site"] == "success" else "no"',
      ),
      explanation:
        "An output is always a text. The text “false” is not empty, so as a condition it counts as true, and the job runs. Write needs.changes.outputs.docs == 'true'.",
      hints: ["Of what type is an output?", "When does a text count as false?"],
    },
  ),
  typedNumber(
    { ...PASS, id: "ar-kept", seconds: 90 },
    "Every night a workflow uploads an artefact of 450 MB, and each is kept for 14 days. After a month of this, how many GB of artefacts are there at a time? Take 1 GB as 1,000 MB.",
    6.3,
    {
      explanation:
        "From the 14th night on, one is deleted for each that comes: 14 × 450 MB = 6,300 MB, which is 6.3 GB.",
      hints: ["How many of them exist at a time?", "Then turn MB into GB."],
      check: "14 * 450 / 1000",
    },
  ),
  typedWord(
    { ...PASS, id: "ar-same-name", seconds: 80 },
    "Two jobs of one run, `linux` and `mac`, both finish well, and then each uploads its test report as an artefact called `report`. `linux` is first. Which of the two jobs fails?",
    "mac",
    {
      explanation:
        "A name can be used once in a run. The second upload is refused, and that step's failure is the job's. Call them report-linux and report-mac.",
      hints: ["How often may one name be used in a run?", "Which upload comes second?"],
    },
  ),
  writes(
    { ...PASS, id: "ar-write-outputs", difficulty: 1 },
    "Write `read_outputs(text)`, which reads what a job's steps wrote to the file named by `GITHUB_OUTPUT` and returns a dict of texts. Most lines are `name=value`, and the value may hold more `=` signs. A value of several lines is written as `name<<WORD`, then the lines, then a line that is exactly `WORD`; those lines are joined by newlines, whatever is in them. If a name comes twice, the last one counts. Leave out blank lines between entries. Raise a `ValueError` for any other line, for an empty name, and if the closing word never comes.",
    {
      fileName: "outputs.py",
      starterCode: `def read_outputs(text):
    """The outputs that a job's steps have written, by name."""
    return dict(line.split("=") for line in text.splitlines())
`,
      tests: `def test_simple_lines():
    expect_equal(read_outputs("version=1.4\\nsize=212\\n"), {"version": "1.4", "size": "212"})


def test_more_equals_signs():
    expect_equal(read_outputs("args=--lr=0.1 --seed=1\\n"), {"args": "--lr=0.1 --seed=1"})


def test_an_empty_value():
    expect_equal(read_outputs("note=\\n"), {"note": ""})


def test_several_lines():
    text = "a=1\\nnotes<<EOF\\nFirst line\\n\\nb=2 is not an output\\nEOF\\nc=3\\n"
    expect_equal(read_outputs(text), {"a": "1", "notes": "First line\\n\\nb=2 is not an output", "c": "3"})


def test_the_closing_word_must_be_the_whole_line():
    expect_equal(read_outputs("t<<END\\nTHE END\\nEND \\nEND\\n"), {"t": "THE END\\nEND "})


def test_no_lines_between():
    expect_equal(read_outputs("t<<END\\nEND\\n"), {"t": ""})


def test_a_sign_that_opens_inside_a_value():
    expect_equal(read_outputs("cmd=cat <<EOF\\n"), {"cmd": "cat <<EOF"})


def test_the_last_one_counts():
    expect_equal(read_outputs("v=1\\nv=2\\n"), {"v": "2"})


def test_blank_lines_and_nothing():
    expect_equal(read_outputs("\\na=1\\n\\n\\nb=2\\n"), {"a": "1", "b": "2"})
    expect_equal(read_outputs(""), {})


def test_lines_that_are_wrong():
    for text in ("version 1.4\\n", "=1\\n", "<<EOF\\nx\\nEOF\\n", "t<<EOF\\nx\\n"):
        with expect_raises(ValueError):
            read_outputs(text)
`,
      solution: `def read_outputs(text):
    """The outputs that a job's steps have written, by name."""
    outputs = {}
    lines = iter(text.split("\\n"))
    for line in lines:
        if not line:
            continue
        equals, opens = line.find("="), line.find("<<")
        if equals == -1 and opens == -1:
            raise ValueError(f"not an output: {line}")
        if opens == -1 or -1 < equals < opens:
            name, value = line.split("=", 1)
        else:
            name, word = line.split("<<", 1)
            held = []
            for inner in lines:
                if inner == word:
                    break
                held.append(inner)
            else:
                raise ValueError(f"{word} never comes")
            value = "\\n".join(held)
        if not name:
            raise ValueError(f"an output with no name: {line}")
        outputs[name] = value
    return outputs
`,
      hints: [
        "Go through the lines with one iterator, so that the inner loop can use up the lines of a long value.",
        "Which comes first in the line, = or <<? That tells the two kinds apart.",
        "A for loop's else runs when the loop was not broken out of, as when the closing word never came.",
      ],
    },
  ),

  // Conditions.
  amount(
    { ...AFTER, id: "if-steps", seconds: 60 },
    "The step `Test` fails. How many of the five steps run, that one included?",
    3,
    [2, 4, 5],
    {
      ...flow(
        [
          "on: pull_request",
          "jobs:",
          "  test:",
          "    steps:",
          "      - { name: Install, run: pip install -e . }",
          "      - { name: Test, run: pytest -q }",
          "      - { name: Report, run: ./report.sh }",
          "      - { name: Save logs, run: ./save.sh, if: failure() }",
          "      - { name: Publish, run: ./publish.sh, if: github.ref == 'refs/heads/main' }",
        ],
        'len(steps(shown, "test", fails=["Test"], values={"github.ref": "refs/heads/main"})[0])',
      ),
      explanation:
        "Install and Test run. Report has no if, which means success(), so it is left out. Save logs asks for a failure and runs. Publish names no such function, so success() is put in front of its condition, and it is left out even on main.",
      hints: ["What does a step without an if ask for?", "And one whose if says nothing of success or failure?"],
    },
  ),
  term(
    { ...AFTER, id: "if-needs-failed", seconds: 40 },
    "The job `lint` fails. The job `build` has `needs: lint` and no `if`. What is the result of `build`?",
    "skipped",
    ["failure", "success", "cancelled"],
    {
      accept: ["skip", "it is skipped"],
      explanation:
        "A job without an if has success(), which is not so when one it needs has failed. It never starts, and its result is skipped, not failure.",
      hints: ["Does build start?", "Can a job that never started have failed?"],
    },
  ),
  term(
    { ...AFTER, id: "if-required-skipped", seconds: 50 },
    "The rule for `main` requires one check, `deploy-preview`, which needs `test`. The tests fail. What does the rule make of the pull request?",
    "it may land",
    ["it is blocked", "it waits", "it is closed"],
    {
      accept: ["may land", "it can land", "it can be merged", "can land", "can be merged"],
      explanation:
        "deploy-preview is skipped, since what it needs has failed, and a skipped job counts as passed. Nothing asks for test itself. Require a last job that always runs and looks at all the others.",
      hints: ["What is the result of deploy-preview?", "How does a rule count that result?"],
    },
  ),
  term(
    { ...AFTER, id: "if-which-condition", seconds: 40 },
    "A step at the end of a job deletes a database that the job made. It must run whether the tests pass or fail, and also if someone cancels the run. Which condition does it need?",
    "always()",
    ["failure()", "success()", "!cancelled()"],
    {
      accept: ["always", "if: always()"],
      explanation:
        "Only always() is true in all three cases. !cancelled() would leave the database behind after a cancelled run.",
      hints: ["Go through the three ways the job can end.", "Which condition is true in each of them?"],
    },
  ),
  typedWord(
    { ...AFTER, id: "if-may-fail", seconds: 90 },
    "The step `Next Python` fails, and all others pass. What is the result of the job: success, failure or skipped?",
    "success",
    {
      ...flow(
        [
          "on: pull_request",
          "jobs:",
          "  test:",
          "    steps:",
          "      - { name: Test, run: tox -e py314 }",
          "      - { name: Next Python, run: tox -e py315, continue-on-error: true }",
          "      - { name: Report, run: ./report.sh }",
        ],
        'steps(shown, "test", fails=["Next Python"])[1]',
      ),
      explanation:
        "The step may fail without failing the job, so Report runs after it, passes, and the job is green. The log still shows that the step failed, if anyone looks.",
      hints: ["What does the last line of that step allow?", "Does Report run?"],
    },
  ),
  typedNumber(
    { ...AFTER, id: "if-late-failure", seconds: 100 },
    "The step `Upload` fails, and no other step would. How many of the six steps run, that one included?",
    5,
    {
      ...flow(
        [
          "on: pull_request",
          "jobs:",
          "  test:",
          "    steps:",
          "      - { name: Install, run: pip install -e . }",
          "      - { name: Test, run: pytest -q }",
          "      - { name: Save logs, run: ./save.sh, if: failure() }",
          "      - { name: Upload, run: ./upload.sh }",
          "      - { name: Clean, run: ./clean.sh, if: always() }",
          "      - { name: Alert, run: ./alert.sh, if: failure() }",
        ],
        'len(steps(shown, "test", fails=["Upload"])[0])',
      ),
      explanation:
        "When Save logs has its turn nothing has failed yet, so it is left out, and it is not gone back to. Upload fails, and then Clean and Alert both run: Install, Test, Upload, Clean, Alert.",
      hints: ["A condition is looked at when the step's turn comes.", "Has anything failed by the time of Save logs?"],
    },
  ),
  typedWord(
    { ...AFTER, id: "if-who-runs", seconds: 110, difficulty: 0.75 },
    "The job `test` fails. Which one of the jobs after it still runs?",
    "alert",
    {
      ...flow(
        [
          "on: { push: { branches: [main] } }",
          "jobs:",
          "  test:",
          "    steps: [{ run: pytest -q }]",
          "  build:",
          "    needs: test",
          "    steps: [{ run: python -m build }]",
          "  deploy:",
          "    needs: build",
          "    if: github.ref == 'refs/heads/main'",
          "    steps: [{ run: ./deploy.sh }]",
          "  alert:",
          "    needs: deploy",
          "    if: failure()",
          "    steps: [{ run: ./alert.sh }]",
        ],
        '" ".join(j for j, r in results(shown, ["test"], {"github.ref": "refs/heads/main"}).items() if r == "success")',
      ),
      explanation:
        "build is skipped, and so is deploy, for its condition has success() in front of it. alert needs only deploy, which was skipped and did not fail. But failure() looks at every job before it, however far back, and test failed.",
      hints: [
        "Which conditions name a function of their own?",
        "How far back does failure() look?",
        "Does deploy run? Its condition says nothing of success.",
      ],
    },
  ),
  typedNumber(
    { ...AFTER, id: "if-count-skipped", seconds: 110 },
    "The job `build` fails. How many of the six jobs are skipped?",
    2,
    {
      ...flow(
        [
          "on: pull_request",
          "jobs:",
          "  lint:",
          "    steps: [{ run: ruff check . }]",
          "  build:",
          "    needs: lint",
          "    steps: [{ run: python -m build }]",
          "  unit:",
          "    needs: lint",
          "    steps: [{ run: pytest -q }]",
          "  browser:",
          "    needs: build",
          "    steps: [{ run: npx playwright test }]",
          "  docs:",
          "    needs: [unit, browser]",
          "    steps: [{ run: make docs }]",
          "  ready:",
          "    needs: [docs, browser]",
          "    if: always()",
          "    steps: [{ run: ./all-passed.sh }]",
        ],
        'sum(r == "skipped" for r in results(shown, ["build"]).values())',
      ),
      explanation:
        "browser needs build and is skipped. docs needs browser and is skipped with it, though unit has passed. lint and unit have nothing to do with build, and ready always runs.",
      hints: [
        "Follow the needs from build to the jobs that wait for it.",
        "Does a skipped job stop the ones that need it?",
      ],
    },
  ),
  writes(
    { ...AFTER, id: "if-write-results", difficulty: 1 },
    'Write `results(jobs, fails)`. `jobs` is a dict from each job\'s name to a dict that may have `"needs"`, a list of names, and `"if"`, which is `"success"`, `"failure"` or `"always"`, and `"success"` when it is missing. `fails` is a set of the jobs that fail if they run. Return a dict from each name to `"success"`, `"failure"` or `"skipped"`. A job\'s condition looks at all the jobs before it, however far back: those it needs, those they need, and so on. `"success"` holds when all of those have succeeded, and `"failure"` when one of them has failed. A job whose condition does not hold is skipped. The jobs may come in any order, and the needs never go round in a circle.',
    {
      fileName: "results.py",
      starterCode: `def results(jobs, fails):
    """How every job of a workflow ends."""
    ended = {}
    for name, job in jobs.items():
        if any(need in fails for need in job.get("needs", [])):
            ended[name] = "skipped"
        else:
            ended[name] = "failure" if name in fails else "success"
    return ended
`,
      tests: `line = {"lint": {}, "build": {"needs": ["lint"]}, "deploy": {"needs": ["build"]}}


def test_all_well():
    expect_equal(results(line, set()), {"lint": "success", "build": "success", "deploy": "success"})


def test_everything_after_a_failure_is_skipped():
    expect_equal(results(line, {"lint"}), {"lint": "failure", "build": "skipped", "deploy": "skipped"})


def test_a_job_that_is_skipped_does_not_fail():
    expect_equal(results(line, {"lint", "deploy"})["deploy"], "skipped")


def test_a_failure_far_back():
    jobs = dict(line, alert={"needs": ["deploy"], "if": "failure"})
    expect_equal(results(jobs, {"lint"})["alert"], "success")
    expect_equal(results(jobs, {"deploy"})["alert"], "success")
    expect_equal(results(jobs, set())["alert"], "skipped")


def test_a_failure_elsewhere_does_not_count():
    jobs = {"a": {}, "b": {}, "alert": {"needs": ["a"], "if": "failure"}}
    expect_equal(results(jobs, {"b"})["alert"], "skipped")


def test_always():
    jobs = dict(line, ready={"needs": ["deploy"], "if": "always"})
    expect_equal(results(jobs, {"lint"})["ready"], "success")
    expect_equal(results(jobs, {"lint", "ready"})["ready"], "failure")


def test_a_skip_goes_all_the_way_down():
    jobs = dict(line, clean={"needs": ["deploy"], "if": "always"}, last={"needs": ["clean"]})
    ended = results(jobs, {"lint"})
    expect_equal([ended["clean"], ended["last"]], ["success", "skipped"])
    expect_equal(results(jobs, set())["last"], "success")


def test_nothing_before_it():
    expect_equal(results({"alert": {"if": "failure"}}, set()), {"alert": "skipped"})


def test_in_any_order():
    jobs = {"deploy": {"needs": ["build"]}, "build": {"needs": ["lint"]}, "lint": {}}
    expect_equal(results(jobs, {"build"}), {"deploy": "skipped", "build": "failure", "lint": "success"})
`,
      solution: `def results(jobs, fails):
    """How every job of a workflow ends."""
    ended = {}

    def before(name):
        found = set()
        for need in jobs[name].get("needs", []):
            found |= {need} | before(need)
        return found

    def end(name):
        if name not in ended:
            earlier = [end(n) for n in before(name)]
            holds = {
                "success": all(e == "success" for e in earlier),
                "failure": "failure" in earlier,
                "always": True,
            }[jobs[name].get("if", "success")]
            ended[name] = "skipped" if not holds else "failure" if name in fails else "success"
        return ended[name]

    return {name: end(name) for name in jobs}
`,
      hints: [
        "A job's end depends on the ends of those before it, so a function that calls itself fits, with the ends kept in a dict.",
        "Write a function for all the jobs before one. Both conditions look at those.",
        "Only a job that runs can fail.",
      ],
    },
  ),
];
