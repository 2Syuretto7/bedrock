import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Principle,
  Table,
} from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { JobGraph } from "@/components/viz/lazy";

/** Git, CI and containers, lesson 4: Continuous integration. */
export default function Body() {
  return (
    <>
      <p>
        &ldquo;It works on my machine&rdquo; is usually true. Your machine has a file you forgot to add, a library you
        installed in March, and a variable set in a terminal you never closed. Continuous integration asks another
        machine, one that has nothing but the repository, and asks it about every change.
      </p>

      <h2 className="text-h4">The file that says what to run</h2>
      <Definition term="Continuous integration">
        <p>
          Everyone&rsquo;s work is merged into <Code>main</Code> often, and each change is built and tested by a machine
          before it lands. The file that says how is kept in the repository, so it is reviewed and versioned like the
          rest.
        </p>
      </Definition>
      <Example name="A workflow for GitHub Actions">
        <CodeBlock label=".github/workflows/ci.yml">{`on:
  pull_request:
  push:
    branches: [main]

jobs:
  lint:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v6
      - run: ruff check .

  test:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v6
      - run: pip install -e .
      - run: pytest -q

  package:
    needs: [lint, test]
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v6
      - run: python -m build`}</CodeBlock>
        <p>
          <Code>on</Code> lists the events that start it: here, a new commit on any pull request, and a push to{" "}
          <Code>main</Code>. There are three jobs. Lint and test begin at once, each on a machine of its own. Package
          waits for both.
        </p>
      </Example>
      <Table
        label="From the outside in"
        columns={["Part", "What it is"]}
        rows={[
          ["Workflow", "the file, started by an event"],
          ["Job", "steps that share one machine, which is new for each run and thrown away after it"],
          ["Step", "a command (run), or a ready-made action (uses)"],
          ["needs", "the jobs that must pass before this one begins"],
        ]}
      />
      <Principle name="Needs make a graph">
        <p>
          An arrow from each job to those that need it gives a directed graph. Jobs with no arrow between them, even
          through others, may run at the same time. A cycle could never begin, so a workflow that has one is refused.
          The whole thing takes as long as its longest path, and not as long as the sum of its jobs.
        </p>
      </Principle>
      <Slot id="ci-graph" />

      <h2 className="text-h4">What makes a step fail</h2>
      <p>
        An exit status that is not 0, and nothing else. A step fails, the steps after it are left out, and the job has
        failed. A script that prints ERROR in red and ends with 0 has passed.
      </p>
      <p>
        Each <Code>run</Code> is a shell of its own, begun in the top folder of the repository. So a <Code>cd</Code> or
        an <Code>export</Code> in one is forgotten in the next. Files stay, since the machine is the same.
      </p>
      <p>
        That shell is <Code>bash -e</Code>, which stops at the first command that fails. It has a hole.
      </p>
      <Example name="The test that could not fail">
        <CodeBlock label="A step">{`- run: pytest -q | tee report.txt`}</CodeBlock>
        <p>
          The exit status of a pipe is that of its last command. <Code>tee</Code> always succeeds, so this step is green
          whatever the tests say. Add <Code>set -o pipefail</Code>, or say <Code>shell: bash</Code> on the step, for
          which GitHub turns it on, and a failure anywhere in the pipe counts.
        </p>
      </Example>
      <Gap>
        <p>
          A check that has never failed may be one that cannot. When you add one, break the code on purpose, see it go
          red, and put the code right again.
        </p>
      </Gap>
      <Slot id="ci-steps" />

      <h2 className="text-h4">From one job to the next</h2>
      <Definition term="Artefact">
        <p>
          A file or folder that a job hands over to be kept. One job uploads it under a name, and another, on another
          machine, downloads it by that name. You can fetch it too, to look at a report or a screenshot. A name can be
          used once in a run, so jobs that each upload a report need a name each.
        </p>
      </Definition>
      <Example name="Build once">
        <CodeBlock label="Two jobs of a workflow">{`build:
  runs-on: ubuntu-24.04
  outputs:
    version: \${{ steps.v.outputs.version }}
  steps:
    - uses: actions/checkout@v6
    - run: python -m build --wheel
    - id: v
      run: echo "version=$(cat VERSION)" >> "$GITHUB_OUTPUT"
    - uses: actions/upload-artifact@v5
      with: { name: wheel, path: dist/ }

try:
  needs: build
  runs-on: ubuntu-24.04
  steps:
    - uses: actions/download-artifact@v5
      with: { name: wheel, path: dist/ }
    - run: pip install dist/*.whl
    - run: python -c "import lab; print('\${{ needs.build.outputs.version }}')"`}</CodeBlock>
        <p>
          The second job never checks out the code. It has the wheel and nothing else, as a user would, so a file that
          was left out of the wheel is missed here and not by them.
        </p>
      </Example>
      <Principle name="Test the thing you ship">
        <p>
          Build once, then hand the same file to every job that tests it and to the one that releases it. Built a second
          time, it may hold a library that came out in the meantime, and what you ship is something nobody tested.
        </p>
      </Principle>
      <p>
        An <strong className="font-medium">output</strong> is for a small text, such as a version or a yes or no. A step
        writes <Code>name=value</Code> into the file that <Code>GITHUB_OUTPUT</Code> names. The job lists it under{" "}
        <Code>outputs</Code>, and a job that needs it reads <Code>needs.build.outputs.version</Code>. Every output is a
        text, so <Code>false</Code> is five letters, and must be compared with <Code>&apos;false&apos;</Code>.
      </p>
      <Slot id="ar-pass" />

      <h2 className="text-h4">When something has failed</h2>
      <p>
        A step or a job may have an <Code>if</Code>. One without it has <Code>if: success()</Code>. That single fact
        explains the rest: after a failure nothing runs, unless it says otherwise.
      </p>
      <Table
        label="Conditions on how things went"
        columns={["Condition", "True when"]}
        rows={[
          [<Code key="s">success()</Code>, "nothing before has failed or, among jobs, been skipped"],
          [<Code key="f">failure()</Code>, "something before has failed"],
          [<Code key="a">always()</Code>, "always, even if the run was cancelled"],
          [<Code key="c">!cancelled()</Code>, "whatever failed, unless someone stopped the run"],
        ]}
      />
      <p>
        Among jobs, &ldquo;before&rdquo; means every job on the way back: those it needs, those they need, and so on. So
        one skip runs down the whole chain.
      </p>
      <p>
        A condition that names none of these has <Code>success()</Code> put in front of it.{" "}
        <Code>if: github.ref == &apos;refs/heads/main&apos;</Code> still means only if all went well.
      </p>
      <Interactive name="When a job fails">
        <p className="text-body text-ink-secondary">
          Choose a job to fail, and see which of the others still run. Change the last job&rsquo;s condition, and look
          at what the branch&rsquo;s rule sees when it asks for that job.
        </p>
        <JobGraph />
      </Interactive>
      <Gap>
        <p>
          A skipped job counts as passed for a branch&rsquo;s rule. Require the last job of the graph alone, let an
          earlier one fail, and the last is skipped, and the pull request may land.
        </p>
      </Gap>
      <Example name="One job that speaks for all">
        <CodeBlock label="The last job of ci.yml">{`ready:
  needs: [lint, test, package]
  if: always()
  runs-on: ubuntu-24.04
  steps:
    - run: exit 1
      if: contains(needs.*.result, 'failure') || contains(needs.*.result, 'cancelled')`}</CodeBlock>
        <p>
          It always runs, and it fails if any of the others failed or was stopped. Require <Code>ready</Code> and
          nothing else. Then you may add, split and rename jobs without touching the rule.
        </p>
      </Example>
      <p>
        One more tool is for a step whose failure should not matter. With <Code>continue-on-error: true</Code> the step
        may fail and the job goes on and passes. Use it for a trial of next year&rsquo;s Python, say. A flaky test needs
        mending, not this.
      </p>
      <Check>
        <p>
          The tests fail about once a week in a way no one can repeat. You would like the logs of just those runs. What
          do you add to the job, and where?
        </p>
        <Answer>
          <p>
            A step after the tests that uploads the logs as an artefact, with <Code>if: failure()</Code>. Without the
            condition it would be left out in the very runs it is for. The job still fails, since a later step that
            passes does not undo an earlier failure.
          </p>
        </Answer>
      </Check>
      <Slot id="if-after" />

      <Next>
        <NextLesson id="ops-ci-speed">
          Checks that take an hour get skipped, batched and resented. Next you make them fast: the same job over many
          versions at once, work kept from the last run, and a test suite cut into pieces.
        </NextLesson>
        <p>
          <strong className="font-medium">Evaluation as a check.</strong> At a lab a change to a model or a prompt
          starts a workflow too. It runs an evaluation, uploads every answer as an artefact, and fails if the score
          falls by more than chance allows.
        </p>
      </Next>
    </>
  );
}
