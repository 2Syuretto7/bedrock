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
import { MergeQueue } from "@/components/viz/lazy";

/** Git, CI and containers, lesson 3: Working together in Git. */
export default function Body() {
  return (
    <>
      <p>
        On a team of forty, a change lands on <Code>main</Code> every few minutes. Each author ran the tests. Each
        change was reviewed. And twice a week <Code>main</Code> is broken, forty people stop, and nobody did anything
        wrong. This lesson is about the rules that end that.
      </p>

      <h2 className="text-h4">Short branches</h2>
      <Definition term="Trunk-based development">
        <p>
          Everyone works from one branch, <Code>main</Code>, the trunk. A change gets a branch of its own, small enough
          to be reviewed and merged in a day or two, and then the branch is deleted. <Code>main</Code> is always fit to
          release.
        </p>
      </Definition>
      <p>
        The other way is to give each large feature a branch for as long as it takes. It feels safe, and the cost comes
        at the end. All that time <Code>main</Code> moves, the two drift apart, and the merge has weeks of both to
        settle at once. Worse, others build on a <Code>main</Code> that does not have your work, and find out how it
        clashes with theirs on the last day.
      </p>
      <Definition term="Feature flag">
        <p>
          A condition in the code that keeps unfinished work switched off. The code is on <Code>main</Code>, compiled,
          tested and kept up to date by everyone, and no user sees it. When it is ready the flag is turned on, for one
          user in a hundred at first. If it goes wrong, turning it off takes a second and no release.
        </p>
      </Definition>
      <p>
        Some teams must look after a version that is out already. They cut a release branch from <Code>main</Code>, such
        as <Code>release-1.4</Code>, and add only fixes to it. A fix goes to <Code>main</Code> first and is then
        cherry-picked onto the release branch. Do it the other way round, forget the second step, and the bug is back in
        1.5.
      </p>
      <Table
        label="Three ways to land a pull request"
        columns={["Way", "What main gains"]}
        rows={[
          ["Merge commit", "the branch's commits, and a commit with two parents that joins them"],
          ["Squash", "one new commit with all of the branch's changes"],
          ["Rebase", "a copy of each of the branch's commits, in a straight line"],
        ]}
      />
      <Gap>
        <p>
          After a squash, <Code>main</Code> has the branch&rsquo;s changes but none of its commits. Git compares
          commits, so it says that the branch is not merged, and <Code>git branch -d</Code> refuses to delete it. If you
          go on working on the old branch, its old commits come up again in the next pull request. Start a new one from{" "}
          <Code>main</Code>.
        </p>
      </Gap>
      <Slot id="br-short" />

      <h2 className="text-h4">Rules that main keeps</h2>
      <p>
        &ldquo;We never push to <Code>main</Code>&rdquo; is a habit, and habits fail at six on a Friday. A server such
        as GitHub can hold a branch to rules, and refuse whatever breaks them.
      </p>
      <Table
        label="Rules for a protected branch"
        columns={["Rule", "What it stops"]}
        rows={[
          ["Changes come by pull request", "a push straight to main"],
          ["No force pushes, no deletion", "a history that others have being replaced"],
          ["So many approvals, and no request for changes left open", "code that only its author has read"],
          ["A new commit takes old approvals back", "a yes to one version letting in another"],
          ["Named checks must pass", "code that fails its tests"],
          ["The branch must be up to date with main", "code that was tested on a main that is gone"],
        ]}
      />
      <Principle name="A check belongs to a commit">
        <p>
          A check is a result for one commit, named by its id. Push another commit, and that one has no results yet. So
          what counts is always the newest commit of the pull request, and it does not matter how green the one before
          it was.
        </p>
      </Principle>
      <p>
        A required check is asked for by name, and it has to report. Suppose the tests of the documentation run only
        when something in <Code>docs/</Code> changes, and their check is required. A pull request that changes only code
        never starts them. No result is not a pass: the pull request waits, and will wait for ever. A job that starts
        and is then left out by a condition inside the workflow does report, as passed. The same happens when someone
        renames a job and not the rule.
      </p>
      <Slot id="bp-rules" />

      <h2 className="text-h4">Who must say yes</h2>
      <Definition term="CODEOWNERS">
        <p>
          A file in the repository in which each line gives a path pattern and then the people or teams who own what it
          matches. When a pull request changes such a file, they are asked to review it. If the rules of the branch say
          so, it cannot land until one of the owners of each changed file has approved.
        </p>
      </Definition>
      <Example name="Four lines">
        <CodeBlock label="CODEOWNERS">{`*              @lab/core
*.md           @lab/writers
/infra/        @lab/platform
/infra/costs/  @priya @lab/finance`}</CodeBlock>
        <p>
          <Code>train.py</Code> belongs to core. <Code>infra/main.tf</Code> matches the first line and the third, and
          the last that matches decides, so it belongs to platform alone. <Code>infra/README.md</Code> matches three,
          and again the third is the last of them: writers have no say. For <Code>infra/costs/caps.yml</Code> either
          Priya or someone in finance will do.
        </p>
      </Example>
      <Table
        label="Patterns"
        columns={["Pattern", "Matches"]}
        rows={[
          [<Code key="1">*</Code>, "every file"],
          [<Code key="2">*.sql</Code>, "files ending in .sql, in any folder"],
          [<Code key="3">/docs/</Code>, "everything below the folder docs at the top, and no other docs"],
          [<Code key="4">docs/</Code>, "everything below any folder called docs"],
          [<Code key="5">docs/*</Code>, "what is right inside docs at the top, and nothing deeper"],
        ]}
      />
      <Gap>
        <p>
          Lines do not add up. A line for <Code>*.md</Code> at the bottom takes every such file away from whoever had it
          above. And a pattern with no owner after it means that nobody has to approve those files, which is sometimes
          just what you want for a file that a machine writes.
        </p>
      </Gap>
      <p>
        The file that counts is the one on the branch you merge into. So a pull request cannot make its author the owner
        of what it changes.
      </p>
      <Slot id="co-owners" />

      <h2 className="text-h4">Green, green, and red together</h2>
      <p>
        Asha renames <Code>load</Code> to <Code>load_rows</Code> and changes every call. Ravi, on a branch from the same
        morning, adds one more call to <Code>load</Code>. Both pass. They touch different files, so there is no
        conflict, and both are merged. Now <Code>main</Code> calls a function that does not exist.
      </p>
      <p>
        Each was tested on a <Code>main</Code> without the other. Git settles text, and knows nothing of what it means.
        One cure is the last rule of the table: a branch must be up to date with <Code>main</Code> before it lands. It
        is safe, and it is slow. Each merge makes every other pull request out of date, and with checks of 20 minutes
        only three can land in an hour, while people press &ldquo;Update branch&rdquo; in turn.
      </p>
      <Definition term="Merge queue">
        <p>
          You no longer merge: you put the pull request in the queue. The queue makes a temporary branch of{" "}
          <Code>main</Code>, all the changes ahead of yours, and yours, and runs the checks on that. If they pass and
          everything ahead has landed, yours lands. If they fail, yours is taken out, and those behind it are built and
          tested again without it.
        </p>
      </Definition>
      <Interactive name="Five changes in a queue">
        <p className="text-body text-ink-secondary">
          Choose which changes break something, and step through the rounds. Compare the time with updating one branch
          at a time. Then have C break only together with A, and see which of the two is sent back.
        </p>
        <MergeQueue />
      </Interactive>
      <p>
        The tests of all the changes in the queue run at the same time, on the bet that those ahead will pass. When the
        bet is right, five land in the time of one. When it is lost, only the changes behind the failure pay.
      </p>
      <Gap>
        <p>
          The checks must run for the queue too. On GitHub its temporary branches raise an event of their own,{" "}
          <Code>merge_group</Code>. A workflow that listens only for <Code>pull_request</Code> never starts there, the
          required check never reports, and nothing lands.
        </p>
      </Gap>
      <Check>
        <p>
          A team turns on a merge queue. A week later someone bisects a slow test over 200 commits of <Code>main</Code>,
          and it goes smoothly, with none to skip. Last year it was hopeless. What has the queue to do with it?
        </p>
        <Answer>
          <p>
            Every commit on <Code>main</Code> has now passed the checks as it stands there, with all that came before
            it. So each one builds and can be tested, and a failure means the thing you are looking for. Before, some of
            the commits were broken for reasons of their own.
          </p>
        </Answer>
      </Check>
      <Slot id="mq-queue" />

      <Next>
        <NextLesson id="ops-ci">
          The checks have been a word so far. Next you write them: a file that says what to run, when, in which order,
          and what still runs when something fails.
        </NextLesson>
        <p>
          <strong className="font-medium">One repository for everything.</strong> Some labs keep all their code in one
          repository, with thousands of changes a day. Then a queue runs only the tests a change can affect, and puts
          changes that cannot affect one another in separate lines.
        </p>
      </Next>
    </>
  );
}
