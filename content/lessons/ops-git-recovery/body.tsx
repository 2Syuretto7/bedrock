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
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { BisectHunt } from "@/components/viz/lazy";

/** Git, CI and containers, lesson 2: Finding and recovering commits. */
export default function Body() {
  return (
    <>
      <p>
        You reset one commit too far, and a day&rsquo;s work is not in the log. Your first thought is that it is gone.
        It is not. Git has written down every place you have been, and it keeps the commits for weeks.
      </p>

      <h2 className="text-h4">Where HEAD has been</h2>
      <Definition term="Reflog">
        <p>
          Git&rsquo;s record of the commits <Code>HEAD</Code> has been on. Each commit, switch, reset, merge or rebase
          adds an entry. <Code>git reflog</Code> prints it, newest first. <Code>{"HEAD@{0}"}</Code> is where you are
          now, <Code>{"HEAD@{1}"}</Code> where you were one move ago, and so on.
        </p>
      </Definition>
      <Example name="One reset too far">
        <CodeBlock label="At the terminal">{`git reset -q --hard HEAD~2
git log --format=%s
echo
git reflog --format='%gd  %gs'`}</CodeBlock>
        <CodeBlock label="Printed">{`Start

HEAD@{0}  reset: moving to HEAD~2
HEAD@{1}  commit: Train
HEAD@{2}  commit: Load data
HEAD@{3}  commit (initial): Start`}</CodeBlock>
        <p>
          The log follows parents from where you are, so it knows of one commit. The reflog follows you. The commit
          called Train is at <Code>{"HEAD@{1}"}</Code>, and its parents are in it, so with that one you have both.
        </p>
      </Example>
      <p>Once you can name a commit, you can have it back. There are three ways, for three needs.</p>
      <Table
        label="Getting it back"
        columns={["You want", "Run"]}
        rows={[
          ["everything as it was", <Code key="r">{"git reset --hard HEAD@{1}"}</Code>],
          ["the lost commits on a branch of their own", <Code key="b">{"git branch rescue HEAD@{1}"}</Code>],
          ["one lost commit on the branch you are on", <Code key="c">{"git cherry-pick HEAD@{2}"}</Code>],
        ]}
      />
      <Definition term="Cherry-pick">
        <p>
          <Code>git cherry-pick X</Code> makes a copy of the one commit <Code>X</Code> on top of the branch you are on.
          It is one step of a rebase, done by itself, and the copy has a new id for the same reason.
        </p>
      </Definition>
      <p>
        Each branch has a reflog too, and it is often the easier one to read. To <Code>HEAD</Code> a rebase is many
        moves, one for each copy. To the branch it is one. So <Code>{"git reset --hard feature@{1}"}</Code> takes back
        the whole of the last rebase of <Code>feature</Code>.
      </p>
      <Slot id="rc-reflog" />

      <h2 className="text-h4">What the reflog cannot do</h2>
      <Principle name="Commit it, and it can be found">
        <p>
          The reflog names commits. A change you never committed is in no commit, so after <Code>git reset --hard</Code>{" "}
          nothing can name it. Before you do anything you are unsure of, commit. An ugly commit can be tidied later, and
          a missing one cannot.
        </p>
      </Principle>
      <p>
        Nor does it last for ever. Every so often Git tidies its store. It drops entries for commits that no branch
        reaches once they are 30 days old, and entries for all others after 90 days. A commit with no branch and no
        entry is then deleted.
      </p>
      <Gap>
        <p>
          The reflog is yours alone. It is never pushed, and a clone begins a new one of its own. If a colleague loses a
          commit that never left their computer, only their reflog knows of it. And a CI machine, which clones afresh
          for each run, remembers nothing of the last.
        </p>
      </Gap>
      <Slot id="rc-limits" />

      <h2 className="text-h4">Which commit broke it</h2>
      <p>
        The evaluation score was right at the last release, and it is wrong now. There are 300 commits in between. You
        could read them. It is quicker to ask the history nine questions.
      </p>
      <Definition term="Bisect">
        <p>
          <Code>git bisect start HEAD v1.4</Code> names a commit that is bad and an older one that is good, in that
          order. Git checks out the commit half way between. You test it and say <Code>git bisect good</Code> or{" "}
          <Code>git bisect bad</Code>. Half of what was left is ruled out, and Git goes to the middle of the rest. When
          one commit is left it is the first bad one. <Code>git bisect reset</Code> takes you back to where you began.
        </p>
      </Definition>
      <Interactive name="The hunt for the first bad commit">
        <p className="text-body text-ink-secondary">
          Choose which of sixteen commits brought in the bug, then test your way to it. Count the tests, and try the
          culprit at either end. Then let one test tell a lie, and see where the search ends.
        </p>
        <BisectHunt />
      </Interactive>
      <TryIt id="gr-try-tests">
        <p>
          How many tests does a longer history take? Before you run it, guess the last line: a hundred times as many
          commits as the line above.
        </p>
      </TryIt>
      <Slot id="bi-halve" />

      <p>
        If a command can tell good from bad, you need not sit there.{" "}
        <Code>git bisect run pytest -q tests/test_eval.py</Code> checks out, tests and decides until it is done.
      </p>
      <Table
        label="What bisect makes of the exit status"
        columns={["Status", "This commit is"]}
        rows={[
          ["0", "good"],
          ["1 to 124, 126 and 127", "bad"],
          ["125", "skipped, since it cannot be tested: say, it does not build"],
          ["128 and above", "not judged; the whole bisect stops"],
        ]}
      />
      <Example name="A test for a slow training step">
        <CodeBlock label="check.sh">{`pip install -q -e . || exit 125
python -m bench.step --max-ms 40`}</CodeBlock>
        <p>
          A commit that does not install is not to blame for being slow, so it is skipped. The bisect then runs{" "}
          <Code>git bisect run bash check.sh</Code>. The file should not be one that is in the repository, or each
          checkout would change it.
        </p>
      </Example>
      <Principle name="What it takes for granted">
        <p>
          Every commit before the culprit passes, and every one from it on fails. If the test fails now and then for no
          reason, one wrong answer rules out the half that holds the culprit, and the search ends, very sure of itself,
          at an innocent commit. Run a doubtful test several times at each step, and check the commit that it names.
        </p>
      </Principle>
      <Slot id="bi-run" />

      <h2 className="text-h4">When did this line come, and why</h2>
      <p>
        A line says <Code>warmup = 4000</Code>, and you would like it to say something else. Someone chose that number.
        The history knows who, when, and what they wrote about it.
      </p>
      <Table
        label="Four questions"
        columns={["You ask", "Run"]}
        rows={[
          ["Which commit last changed each line?", <Code key="b">git blame train.py</Code>],
          [
            "Which commits brought this text in, or took it out?",
            <Code key="s">git log -S &apos;warmup = 4000&apos;</Code>,
          ],
          ["Which commits changed this file?", <Code key="p">git log -- train.py</Code>],
          ["What did the file say then?", <Code key="o">git show v1.4:train.py</Code>],
        ]}
      />
      <Definition term="git log -S">
        <p>
          Lists the commits after which the text occurs more often, or less often, in some file than before. It looks
          through every version there has been, so it finds a function that was deleted two years ago.
        </p>
      </Definition>
      <Example name="One line, three commits">
        <CodeBlock label="train.py, in three commits">{`Add training     warmup = 1000
Warm up longer   warmup = 4000
Explain warmup   warmup = 4000  # steps`}</CodeBlock>
        <p>
          <Code>git blame</Code> gives Explain warmup, the last to touch the line. <Code>git log -S 4000</Code> gives
          Warm up longer, where the number came in. The comment did not change how often 4000 occurs. For a pattern in
          any changed line, use <Code>-G</Code>: <Code>git log -G warmup</Code> lists all three.
        </p>
      </Example>
      <Slot id="hs-search" />

      <Gap>
        <p>
          Blame answers &ldquo;who touched this last&rdquo;, not &ldquo;who decided this&rdquo;. If the last to touch it
          only ran a formatter, ask again from before that commit, X: <Code>git blame X~1 -- train.py</Code>. With{" "}
          <Code>-w</Code>, blame passes over changes of white space by itself.
        </p>
      </Gap>
      <Principle name="Write for the one who asks">
        <p>
          All of this ends at a commit message. &ldquo;Fix warmup&rdquo; tells the next reader nothing. &ldquo;Warm up
          for 4,000 steps, since the loss blew up at 1,000 with batches of 4,096&rdquo; tells them when they may change
          it. That reader is often you.
        </p>
      </Principle>
      <Check>
        <p>
          A helper called <Code>clip_grads</Code> is used in a notebook, and it is nowhere in the code today. You want
          to know what it did and why it was taken out. What do you run?
        </p>
        <Answer>
          <p>
            <Code>git log -S &apos;def clip_grads&apos;</Code> names two commits: one that brought it in, and a newer
            one that took it out, whose message should say why. For the code, look at the file just before that:{" "}
            <Code>git show X~1:utils.py</Code>, where X is the newer commit.
          </p>
        </Answer>
      </Check>
      <Slot id="hs-blame" />

      <Next>
        <NextLesson id="ops-collaboration">
          So far the history was yours to mend. Next it belongs to forty people: how long a branch should live, who must
          say yes, and how <Code>main</Code> stays green when a change lands every few minutes.
        </NextLesson>
        <p>
          <strong className="font-medium">Finding regressions in training.</strong> When a loss curve gets worse between
          two releases, a lab bisects over commits with a short training run as the test. A run is noisy, so the test
          repeats it with several seeds and asks whether the difference is larger than chance.
        </p>
      </Next>
    </>
  );
}
