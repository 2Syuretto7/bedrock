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
import { RewriteHistory } from "@/components/viz/lazy";

/** Git, CI and containers, lesson 1: Rewriting history. */
export default function Body() {
  return (
    <>
      <p>
        You have worked on a branch for two days. It has nine commits, and four of them say &ldquo;fix&rdquo;,
        &ldquo;fix again&rdquo;, &ldquo;oops&rdquo; and &ldquo;now it works&rdquo;. Meanwhile <Code>main</Code> has
        moved on. Nobody wants to review that, and in a year nobody will learn anything from it. Git lets you write the
        history again before you show it.
      </p>

      <h2 className="text-h4">Rebase: the same work on a newer base</h2>
      <p>
        You know one way to bring <Code>main</Code> into a branch: merge it, which makes a commit with two parents. A
        rebase does it without one.
      </p>
      <Definition term="Rebase">
        <p>
          <Code>git rebase main</Code>, run on your branch, finds the commits your branch has and <Code>main</Code>{" "}
          lacks. Oldest first, it makes a copy of each on top of <Code>main</Code>. Then it moves the branch to the last
          copy.
        </p>
      </Definition>
      <Example name="Two commits, moved">
        <CodeBlock label="Before">{`Start --- Add CI              main
     \\
      Load data --- Train     feature`}</CodeBlock>
        <CodeBlock label="After git rebase main, on feature">{`Start --- Add CI              main
              \\
               Load data --- Train     feature`}</CodeBlock>
        <p>
          The history is now a straight line, and reads as if you had begun today. Merging <Code>feature</Code> into{" "}
          <Code>main</Code> will be a fast-forward.
        </p>
      </Example>
      <Principle name="A copy is another commit">
        <p>
          A commit&rsquo;s id is a hash of its files, its message and its parent. The first copy has another parent, so
          it has another id. The second copy&rsquo;s parent is the first copy, so it has another id as well, and so on
          to the end. The change is the same and the commits are new. The old ones are still in the store, though no
          branch reaches them.
        </p>
      </Principle>
      <TryIt id="gh-try-ids">
        <p>
          Three changes, on one base and then on another. Every id differs, though the changes do not. Now change only
          the last of the three. How many ids change this time?
        </p>
      </TryIt>
      <p>
        Many sessions here make commits with <Code>--allow-empty</Code>, which lets a commit hold no change, for when
        only the history matters. <Code>git log --format=%s</Code> prints each commit&rsquo;s message and nothing else,
        newest first.
      </p>
      <Interactive name="History, written again">
        <p className="text-body text-ink-secondary">
          Step through a rebase, a fixup, a reset and a revert. After each command, look at which commits have a new id,
          and which are left with no branch that reaches them. One of the four leaves every old commit where it was.
        </p>
        <RewriteHistory />
      </Interactive>
      <Slot id="rb-copy" />

      <h2 className="text-h4">When it stops, and when others are looking</h2>
      <p>
        Each copy is made by applying one commit&rsquo;s change to the files below it, so a conflict comes one commit at
        a time. Git stops at that commit. Settle the files, <Code>git add</Code> them and run{" "}
        <Code>git rebase --continue</Code>, or go back to where you began with <Code>git rebase --abort</Code>. A commit
        whose change <Code>main</Code> has already is left out.
      </p>
      <Principle name="Rebase what is yours alone">
        <p>
          A rebase replaces commits. Anyone who has the old ones and builds on them now has a history that has parted
          from yours, and when they merge, each change is there twice. So rebase a branch that only you work on, and
          never <Code>main</Code>.
        </p>
      </Principle>
      <p>
        If your branch is on the server already, as it is once you have opened a pull request, a plain push is turned
        away after a rebase, since the server&rsquo;s branch cannot move forward to the new commits. You do mean to
        replace them, so you must say so. <Code>git push --force</Code> replaces whatever is there.{" "}
        <Code>git push --force-with-lease</Code> replaces it only if it is still what you last saw, as your{" "}
        <Code>origin/feature</Code> has it. If a colleague has pushed a commit there since, it refuses, and their work
        is safe.
      </p>
      <Gap>
        <p>
          The lease compares with your remote-tracking branch. Fetch, and it now holds your colleague&rsquo;s commit,
          whether you have looked at it or not. The lease is then no protection. After a fetch, look at{" "}
          <Code>git log feature..origin/feature</Code> before you force anything.
        </p>
      </Gap>
      <Slot id="rb-shared" />

      <h2 className="text-h4">Folding a correction in</h2>
      <Definition term="Amend">
        <p>
          <Code>git commit --amend</Code> replaces the last commit with a new one that has the staged changes as well.
          With <Code>--no-edit</Code> it keeps the message, and with <Code>-m</Code> it takes another. The old commit is
          gone from the branch, so its id is too.
        </p>
      </Definition>
      <p>
        That mends the last commit. The mistake is more often three commits back. Then make a commit that says which one
        it corrects, and let a rebase put it there.
      </p>
      <Example name="A fixup, two commits back">
        <CodeBlock label="At the terminal">{`git log --format=%s main..
git commit -q -a --fixup HEAD~1
echo
git log --format=%s main..
echo
git rebase -q --autosquash main
git log --format=%s main..`}</CodeBlock>
        <CodeBlock label="Printed">{`Train
Load data

fixup! Load data
Train
Load data

Train
Load data`}</CodeBlock>
        <p>
          The commit is named after the one it corrects. <Code>--autosquash</Code> moves it to just after that one and
          joins the two. <Code>Load data</Code> now holds the correction, and nobody need know that there was a mistake.
        </p>
      </Example>
      <Slot id="fx-amend" />

      <p>
        For anything more, <Code>git rebase -i main</Code> opens your commits in an editor as a list, and does what you
        make of it. It is called an interactive rebase.
      </p>
      <Table
        label="A line for each commit"
        columns={["Word", "The commit is"]}
        rows={[
          [<Code key="p">pick</Code>, "kept as it is"],
          [<Code key="r">reword</Code>, "kept, with another message"],
          [<Code key="s">squash</Code>, "joined to the one above it, and both messages kept to edit"],
          [<Code key="f">fixup</Code>, "joined to the one above it, and its own message dropped"],
          [<Code key="d">drop</Code>, "left out"],
        ]}
      />
      <Gap>
        <p>
          The list runs from the oldest commit to the newest, the other way round from <Code>git log</Code>. So
          &ldquo;the one above it&rdquo; is the commit made before it. You may change the order of the lines too, and
          the commits are made again in that order.
        </p>
      </Gap>
      <Principle name="What to aim for">
        <p>
          Each commit does one thing, says why, and leaves the tests passing. Renaming a function in forty files is one
          commit. Changing what it does is the next. A reviewer reads the first in a minute and gives the second an
          hour. If your team squashes each pull request into one commit as it lands, <Code>main</Code> will not show any
          of this, but your reviewer still will read it.
        </p>
      </Principle>
      <Slot id="fx-squash" />

      <h2 className="text-h4">Taking a commit back</h2>
      <Definition term="Reset">
        <p>
          <Code>git reset HEAD~2</Code> moves the branch two commits back. The commits after that point are no longer in
          its history. What becomes of their changes is for you to say.
        </p>
      </Definition>
      <Table
        label="git reset, three ways"
        columns={["", "Staged", "In your files"]}
        rows={[
          [<Code key="s">--soft</Code>, "their changes are kept, staged", "kept"],
          [<Code key="m">--mixed</Code>, "nothing is staged", "kept; this is what you get if you do not say"],
          [<Code key="h">--hard</Code>, "nothing is staged", "gone, with every change you had not committed"],
        ]}
      />
      <p>
        So <Code>git reset --soft HEAD~3</Code>, then one <Code>git commit</Code>, makes the last three commits into
        one.
      </p>
      <Slot id="un-reset" />

      <Definition term="Revert">
        <p>
          <Code>git revert X</Code> makes a new commit that does the opposite of <Code>X</Code>: it takes out the lines{" "}
          <Code>X</Code> put in, and puts back those it took out. <Code>X</Code> stays in the history, and so does all
          that came after it.
        </p>
      </Definition>
      <Principle name="Reset in private, revert in public">
        <p>
          A bad commit is on <Code>main</Code>, and forty people have pulled it. Reset <Code>main</Code>, and the next
          of them to push brings the commit back. Revert it, and everyone gets the cure with their next pull. The
          history says what was tried and why it was taken out, which is worth keeping too.
        </p>
      </Principle>
      <Check>
        <p>
          A release went wrong an hour ago because of a commit that is four back on <Code>main</Code>. Three good
          commits have landed since. What do you run, and what does <Code>main</Code> look like afterwards?
        </p>
        <Answer>
          <p>
            <Code>git revert HEAD~3</Code>, in a pull request as for any change. <Code>main</Code> has one commit more.
            The three good ones are untouched, and only what the bad one did is undone. If a later commit changed the
            same lines, Git stops for you to settle it.
          </p>
        </Answer>
      </Check>
      <Slot id="un-revert" />

      <Next>
        <NextLesson id="ops-git-recovery">
          Commits that no branch reaches are not gone yet. Next you get them back, find the one commit in a thousand
          that broke something, and ask a line of code when it came to be there.
        </NextLesson>
        <p>
          <strong className="font-medium">Stacks of changes.</strong> At a lab a large change is often sent as several
          small pull requests, each built on the one before. When the first is changed in review, the others are rebased
          onto it, one after another. Tools do that for you, and it is this lesson that they do.
        </p>
      </Next>
    </>
  );
}
