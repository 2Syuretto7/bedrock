import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { BranchGraph } from "@/components/viz/lazy";

/** The command line and Git, lesson 5: branches, merging and conflicts. */
export default function Body() {
  return (
    <>
      <p>
        A fix is needed now, but a half-finished feature sits in the folder. Committing the feature breaks the project;
        throwing it away loses a day. Branches let both go on at once: the feature on a line of commits of its own, the
        fix on the main line, each leaving the other alone until they are joined.
      </p>

      <h2 className="text-h4">Branches</h2>
      <Definition term="Branch">
        <p>
          A name for a commit. The first branch is called <Code>main</Code> here; older setups call it{" "}
          <Code>master</Code>. When you commit, the new commit&rsquo;s parent is the commit the current branch names,
          and the branch moves forward to the new commit; every other branch stays where it was. <Code>HEAD</Code> says
          which branch is current. Since a branch is only a name for an id, making one costs nothing.
        </p>
      </Definition>
      <p>
        <Code>git branch name</Code> makes a branch at the commit you are on, and <Code>git switch name</Code> moves to
        it: HEAD moves, and the folder and staging area are made to match that branch&rsquo;s commit, so a file
        committed only on another branch leaves the folder. <Code>git switch -c name</Code> does both at once.{" "}
        <Code>git branch</Code> on its own lists the branches, with <Code>*</Code> by the current one, and{" "}
        <Code>git branch --show-current</Code> prints only the current one&rsquo;s name.{" "}
        <Code>git log --oneline name</Code> lists the commits a branch can reach, newest first,{" "}
        <Code>git rev-list --count name</Code> counts them, and <Code>git rev-parse name</Code> prints the id a branch
        names. As before, the sessions here add <Code>-q</Code> to <Code>git switch</Code> and <Code>git merge</Code> to
        keep them quiet.
      </p>
      <Example name="Two branches, two lines of work">
        <CodeBlock label="At the terminal">{`git init -q
echo 1 > a.txt
git add a.txt
git commit -q -m "One"
git switch -q -c feature
echo 2 > b.txt
git add b.txt
git commit -q -m "Two"
git switch -q main
ls
git branch`}</CodeBlock>
        <CodeBlock label="Printed">{`a.txt
  feature
* main`}</CodeBlock>
        <p>
          The commit <Code>Two</Code> is on <Code>feature</Code> only. Back on <Code>main</Code>, which still names{" "}
          <Code>One</Code>, the folder holds just <Code>a.txt</Code>.
        </p>
      </Example>
      <Slot id="br-branches" />
      <Gap>
        <p>
          Switch branches with nothing left uncommitted. Git refuses a switch that would overwrite an uncommitted edit,
          and an edit it can carry across comes with you to the other branch, where it is easy to commit by mistake.
          Commit it, or restore it, first.
        </p>
      </Gap>
      <Slot id="br-switch" />

      <h2 className="text-h4">Merging</h2>
      <Definition term="Merge">
        <p>
          <Code>git merge other</Code> brings the commits of the branch <Code>other</Code> into the current branch. If
          the current branch has nothing that <Code>other</Code> lacks, it is a <em>fast-forward</em>: the name moves
          forward to <Code>other</Code>&rsquo;s commit, and no commit is made. If both have commits the other lacks, Git
          makes a <em>merge commit</em> with two parents, the current commit first, holding the changes of both sides
          since their <em>merge base</em>, the last commit they share.
        </p>
      </Definition>
      <Interactive name="Branches and merges, a line at a time">
        <p className="text-body text-ink-secondary">
          Each session makes branches, commits on them and merges them back. Watch which name moves with each commit,
          and when a merge makes a commit with two parents and when it only moves a name.
        </p>
        <BranchGraph />
      </Interactive>
      <Slot id="br-merge" />

      <Principle name="A merge works line by line from the merge base">
        <p>
          For each file, Git compares both sides with the merge base. A part only one side changed takes that
          side&rsquo;s version; a part neither changed stays; a part both changed the same way takes that. A part both
          sides changed differently, or where the two sides&rsquo; changes touch, is a <em>conflict</em>: Git stops,
          marks the file <Code>UU</Code> in <Code>git status --short</Code>, and writes both versions into it between
          markers.
        </p>
      </Principle>
      <CodeBlock label="notes.txt, in conflict">{`<<<<<<< HEAD
meet at 10
=======
meet at 11
>>>>>>> feature`}</CodeBlock>
      <p>
        Above <Code>=======</Code> is the current branch&rsquo;s version, below it the other&rsquo;s. To settle it, edit
        the file to what it should say, with the markers gone, then <Code>git add</Code> it and <Code>git commit</Code>{" "}
        to finish the merge. <Code>git merge --abort</Code> goes back to before the merge instead. Even with{" "}
        <Code>-q</Code>, a merge that has to combine changes inside one file prints <Code>Auto-merging</Code> and the
        file&rsquo;s name, and a conflict prints what went wrong, so the sessions here send what it prints to{" "}
        <Code>/dev/null</Code>.
      </p>
      <Check>
        <p>
          A file has three lines, the first <Code>meet at 10</Code>. On <Code>main</Code> you change it to{" "}
          <Code>meet at 11</Code>; on <Code>feature</Code> someone makes exactly the same change. Does merging{" "}
          <Code>feature</Code> into <Code>main</Code> conflict?
        </p>
        <Answer>
          <p>
            No. Both sides changed the line the same way, so the merge takes that version. A conflict needs the two
            sides to want different things in the same place.
          </p>
        </Answer>
      </Check>
      <Slot id="br-conflict" />
      <TryIt id="br-try-ancestors">
        <p>
          A history as a dictionary from each commit to its parents, with <Code>e</Code> a merge commit. Run it: the
          walk prints every commit <Code>e</Code> can reach, but <Code>b</Code> and <Code>a</Code> twice, once through
          each parent. Change it to print each commit once, by keeping a set of those already seen.
        </p>
      </TryIt>

      <Next>
        <NextLesson id="log-statements">
          The maths module on logic starts here: the exact meanings of not, and, or, if and if and only if, and truth
          tables that settle a sentence in every case at once.
        </NextLesson>
        <p>
          <strong className="font-medium">Working with others.</strong> A repository can be copied whole, and copies can
          send each other branches: <Code>git push</Code> and <Code>git pull</Code>. Reviewing a branch before it is
          merged into <Code>main</Code> is how labs routinely ship code.
        </p>
        <p>
          <strong className="font-medium">The mini-capstone.</strong> The command line and Git end in four programs: a
          counting tool with a proper command line, a small shell over folders, a store that names content by its hash,
          and a simpler form of the merge base and three-way merge that Git runs on every merge.
        </p>
      </Next>
    </>
  );
}
