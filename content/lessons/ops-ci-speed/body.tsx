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
import { CacheSearch, TestShards } from "@/components/viz/lazy";

/** Git, CI and containers, lesson 5: Fast CI. */
export default function Body() {
  return (
    <>
      <p>
        Twenty people push five times a day, and the checks take 40 minutes. Nobody sits and watches. They start
        something else, come back an hour later to a missing comma, and have forgotten what they were doing. Bring the
        40 minutes down to 8 and they wait, mend it and merge. It is a different way of working.
      </p>

      <h2 className="text-h4">One job, many versions</h2>
      <p>
        A library should work on three versions of Python and two systems. That is one job to write, and six to run.
      </p>
      <Definition term="Matrix">
        <p>
          Lists of values given to a job, which then runs once for every combination of them, all at the same time.
          Inside the job <Code>matrix.python</Code> is the value of that run.
        </p>
      </Definition>
      <Example name="Two lists, and two changes to them">
        <CodeBlock label="A part of ci.yml">{`test:
  strategy:
    fail-fast: false
    matrix:
      python: ["3.12", "3.13", "3.14"]
      os: [ubuntu-24.04, macos-15]
      exclude:
        - { python: "3.12", os: macos-15 }
      include:
        - { python: "3.14", os: ubuntu-24.04, coverage: yes }
        - { python: "3.15", os: ubuntu-24.04 }
  runs-on: \${{ matrix.os }}
  steps:
    - uses: actions/checkout@v6
    - uses: actions/setup-python@v6
      with: { python-version: "\${{ matrix.python }}" }
    - run: pytest -q`}</CodeBlock>
        <p>
          3 × 2 is 6, and <Code>exclude</Code> takes one away. The first line of <Code>include</Code> fits a combination
          that is there, and only gives it one more value. The second fits none, so it becomes a combination of its own.
          That is 5 + 1 = 6 runs.
        </p>
      </Example>
      <Principle name="Add, or join">
        <p>
          An <Code>include</Code> entry is joined to every combination of the lists that it does not contradict. Only if
          there is no such combination does it make a new one.
        </p>
      </Principle>
      <p>
        If one run of a matrix fails, GitHub cancels those still going. That saves machines, and hides whether the
        failure is in one version or all. <Code>fail-fast: false</Code> lets them all finish.
      </p>
      <Gap>
        <p>
          Lists multiply. Three systems, four versions and two databases make 24 runs of everything, for each push. Ask
          of each value what it has ever caught. The newest and the oldest version on each pull request, and all of them
          each night, will find nearly as much.
        </p>
      </Gap>
      <Slot id="mx-product" />

      <h2 className="text-h4">Keeping what has not changed</h2>
      <p>
        Every job begins on an empty machine, and most begin by fetching the same 2 GB of packages as yesterday. A cache
        keeps a folder from one run to the next.
      </p>
      <Example name="Packages, kept by what decides them">
        <CodeBlock label="A step before the install">{`- uses: actions/cache@v5
  with:
    path: ~/.cache/uv
    key: uv-linux-3.14-\${{ hashFiles('uv.lock') }}
    restore-keys: |
      uv-linux-3.14-`}</CodeBlock>
        <p>
          <Code>hashFiles</Code> gives a hash of the file. While the lockfile stays the same the key does, and the
          folder comes back as it was. Change one line of it and the key is new.
        </p>
      </Example>
      <Principle name="Everything that decides the files goes into the key">
        <p>
          Packages depend on the system, the version of Python and the lockfile, so all three are in the key. Leave out
          the version, and a job on 3.14 gets packages that were built for 3.13. Put in something that does not matter,
          such as the commit&rsquo;s id, and there is never a hit.
        </p>
      </Principle>
      <Table
        label="How a cache is looked for"
        columns={["Found", "What happens"]}
        rows={[
          ["the key itself", "the folder is used as it is, and not saved again, for a saved cache never changes"],
          [
            "only a restore key",
            "the newest cache that begins with it is used, brought up to date, and saved under the new key",
          ],
          ["nothing", "everything is fetched, and saved under the key"],
        ]}
      />
      <p>
        A run looks among the caches of its own branch first, and then among those of <Code>main</Code>. It never sees
        those of another branch beside it. So a cache that <Code>main</Code> saves serves everyone, and the first push
        of a new branch is already quick.
      </p>
      <Interactive name="Which cache comes back">
        <p className="text-body text-ink-secondary">
          Choose a branch, a lockfile and the restore keys, and follow the search. Find a run that gets an exact hit,
          one that gets something close, and one that gets nothing.
        </p>
        <CacheSearch />
      </Interactive>
      <Gap>
        <p>
          A cache is not a place to keep things. It is deleted when nobody has used it for a week, or when the
          repository has more than its share, 10 GB unless you pay for more. A job has to pass with an empty cache, only
          later. What a later job must have is an artefact.
        </p>
      </Gap>
      <Slot id="cc-key" />

      <h2 className="text-h4">Where the time goes</h2>
      <Principle name="Only the longest path counts">
        <p>
          The wait is as long as the longest path through the jobs. Halve a job that is not on it and nobody will
          notice. Draw the jobs against a clock, look for the one that everything waits for, and begin there. When it is
          no longer the longest, look again.
        </p>
      </Principle>
      <Definition term="Shard">
        <p>
          One part of a test suite, run on a machine of its own beside the others. A suite cut into four shards needs
          four machines, and each has to be set up.
        </p>
      </Definition>
      <p>
        With a setup of <Code>s</Code> minutes the wait is <Code>s</Code> plus the slowest shard. If the tests take{" "}
        <Code>t</Code> minutes and are split evenly into <Code>n</Code>, that is <Code>s + t / n</Code>. More shards
        help less and less, and never bring it below <Code>s</Code>, nor below the longest single test. The machines are
        paid for <Code>n · s + t</Code> minutes.
      </p>
      <Interactive name="Cutting a test suite">
        <p className="text-body text-ink-secondary">
          Twelve test files take from one minute to nine. Split them by number, and then by time, and watch the slowest
          shard. Add machines until another one saves nothing.
        </p>
        <TestShards />
      </Interactive>
      <p>
        To split by time, keep how long each file took in the last run. Go through them from the longest to the
        shortest, and give each to the shard that has least so far. It is a greedy rule and not always the best, but it
        is close.
      </p>
      <Table
        label="Four more habits"
        columns={["Habit", "Why"]}
        rows={[
          ["Put the cheap checks first", "a formatter that fails in 20 seconds saves the 8 minutes after it"],
          ["Cancel the run of a commit that has been replaced", "nobody will read its result"],
          ["Bring the setup down", "every job pays for it, so use the cache or a ready-made image"],
          ["Leave out what a change cannot affect", "a change to the documentation cannot break the trainer"],
        ]}
      />
      <Gap>
        <p>
          The last habit is the risky one, since it trusts a list of what affects what, and the list may be wrong. So
          run everything in the merge queue, or on <Code>main</Code> each night. And remember what a required check does
          when its whole workflow is left out: it waits for ever.
        </p>
      </Gap>
      <Check>
        <p>
          A workflow has lint, 1 minute; unit tests, 6; and browser tests, 14, all side by side. Someone spends a week
          and brings the unit tests down to 2 minutes. What has the team gained? What would you have done?
        </p>
        <Answer>
          <p>
            Nothing that anyone will feel: the browser tests still take 14 minutes, and everything waits for them. Cut
            those into three shards, and the wait is their setup and a third of the rest. Only then may the unit tests
            be the longest.
          </p>
        </Answer>
      </Check>
      <Slot id="sp-shards" />

      <Next>
        <NextLesson id="ops-images">
          Every job began by making a machine ready. Next you make one ready once, write down how, and give it a name,
          so that CI, your laptop and a cluster all start from the same files.
        </NextLesson>
        <p>
          <strong className="font-medium">Builds that remember everything.</strong> Tools such as Bazel give each step
          of a build a key made of all its inputs, and share the results between everyone in the company. A change to
          one file then builds and tests only what that file can reach, and the rest is a hit.
        </p>
      </Next>
    </>
  );
}
