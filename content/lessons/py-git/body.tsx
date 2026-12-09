import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { GitStages } from "@/components/viz/lazy";

/** The command line and Git, lesson 4: Git's commits, and the objects it keeps them in. */
export default function Body() {
  return (
    <>
      <p>
        A program that worked yesterday and fails today has changed somewhere. Without a record of every version, the
        change has to be hunted for by memory; with one, it is a command away, and a bad change can be taken back. Git
        keeps that record. Most labs keep their code in Git, and a model release, a paper or a fix routinely starts as a
        commit.
      </p>

      <h2 className="text-h4">Three places for a file</h2>
      <Definition term="Repository">
        <p>
          A folder whose history Git keeps. <Code>git init</Code> makes the working directory one: Git stores everything
          in a hidden folder inside it, <Code>.git</Code>. From then on a file can be in three places: the{" "}
          <em>folder</em>, where you edit it; the <em>staging area</em>, which holds what the next commit will hold; and
          the <em>commits</em>, the snapshots taken so far.
        </p>
      </Definition>
      <Definition term="Commit">
        <p>
          A snapshot of every file in the staging area, with a message saying why, the author, the time, and the commit
          before it, its <em>parent</em>. <Code>git add file</Code> copies the file as it is at that moment into the
          staging area, and <Code>git commit -m &quot;message&quot;</Code> makes the snapshot. A file is in the next
          commit only if it was added; an edit made after <Code>git add</Code> is not, until it is added again.
        </p>
      </Definition>
      <p>
        <Code>git status --short</Code> says where things stand, a line for each file that differs. Its first letter
        compares the staging area with the last commit, and the second the folder with the staging area: <Code>A</Code>{" "}
        for added, <Code>M</Code> for modified, a space for the same. <Code>??</Code> marks a file Git does not track
        yet, and those come last. <Code>git log --oneline</Code> lists the commits, newest first. The sessions here add{" "}
        <Code>-q</Code>, for quiet, to <Code>git init</Code> and <Code>git commit</Code>, which otherwise print a
        summary of what they did.
      </p>
      <Example name="Status letters">
        <CodeBlock label="At the terminal">{`git init -q
echo "x = 1" > a.py
echo "y = 1" > b.py
git add a.py
echo "x = 2" > a.py
git status --short`}</CodeBlock>
        <CodeBlock label="Printed">{`AM a.py
?? b.py`}</CodeBlock>
        <p>
          <Code>a.py</Code> is added, and changed again since: <Code>A</Code>, then <Code>M</Code>. <Code>b.py</Code>{" "}
          was never added.
        </p>
      </Example>
      <Interactive name="The folder, the staging area and the commits">
        <p className="text-body text-ink-secondary">
          Run a session a line at a time and watch each file move from the folder to the staging area to a commit. The
          ids are the ones real Git gives these commits, made by one author at one fixed time.
        </p>
        <GitStages />
      </Interactive>
      <Slot id="gt-stages" />

      <Principle name="Commit small, working steps">
        <p>
          A commit is a point you can return to. Make one each time the project works again after a change, with a
          message that says what the change does: <Code>Fix the parser for blank lines</Code>, not <Code>stuff</Code>.
          Staging lets one commit hold one change even when the folder holds two.
        </p>
      </Principle>
      <p>
        <Code>git restore file</Code> throws away an edit in the folder, putting back the staged version.{" "}
        <Code>git restore --staged file</Code> unstages a change, putting back the last commit&rsquo;s version in the
        staging area and leaving the folder as it is. <Code>git show HEAD:file</Code> prints a file as the last commit
        holds it; <Code>HEAD</Code> names the commit you are on, and <Code>HEAD~1</Code> the one before it.{" "}
        <Code>git rev-parse name</Code> prints the full id that a name such as <Code>HEAD</Code> stands for, and{" "}
        <Code>HEAD^&#123;tree&#125;</Code> names the tree of the commit you are on.
      </p>
      <Gap>
        <p>
          <Code>git restore file</Code> cannot be undone: the edit it throws away was never committed, so Git never had
          it. Committing often is what makes everything else recoverable.
        </p>
      </Gap>
      <Slot id="gt-history" />

      <h2 className="text-h4">How Git names things</h2>
      <Definition term="Object id">
        <p>
          Git stores three kinds of object. A <em>blob</em> is a file&rsquo;s content. A <em>tree</em> is a folder: a
          list of names, each with the id of its blob or of the tree inside it. A <em>commit</em> holds the id of its
          tree, the id of its parent, the author, the time and the message. Each object&rsquo;s id is the SHA-1 hash of
          its kind, a space, its length in bytes, a zero byte, and its content: 40 hexadecimal digits, usually shortened
          to the first 7.
        </p>
      </Definition>
      <p>
        A hash function turns any amount of data into a fixed-size number, the same for the same data every time, and,
        in practice, different for different data: changing one character changes the whole id.{" "}
        <Code>git hash-object file</Code> prints the id a file would have, and <Code>git cat-file -t id</Code> and{" "}
        <Code>git cat-file -p id</Code> print an object&rsquo;s kind and content.
      </p>
      <TryIt id="gt-try-hash">
        <p>
          Python&rsquo;s <Code>hashlib</Code> has SHA-1. Run it: the same text gives the same hash twice, and a capital
          letter or one more newline gives a different hash entirely. Then add a fifth text of your own. These are plain
          SHA-1 hashes of the text alone; Git hashes a header in front of the content, which is why its id for{" "}
          <Code>hello</Code> below is a different one.
        </p>
      </TryIt>
      <Example name="One blob for equal files">
        <CodeBlock label="At the terminal">{`echo hello > a.txt
echo hello > b.txt
git hash-object a.txt b.txt`}</CodeBlock>
        <CodeBlock label="Printed">{`ce013625030ba8dba906f756967f9e9ca394464a
ce013625030ba8dba906f756967f9e9ca394464a`}</CodeBlock>
        <p>
          A blob&rsquo;s id depends only on what the file holds, not its name, so two equal files are one blob, stored
          once. Their names live in the tree.
        </p>
      </Example>
      <Slot id="gt-objects" />

      <Principle name="An id fixes the history behind it">
        <p>
          A commit&rsquo;s content includes its parent&rsquo;s id, which includes its parent&rsquo;s, and so on back to
          the first commit. Change anything in an old commit, a file or even its message, and its id changes, so the
          next commit&rsquo;s content changes, and so its id, all the way to the newest. Two people who have the same
          commit id have the same history, byte for byte.
        </p>
      </Principle>
      <Check>
        <p>
          You and a friend each start a new repository, add the same file with the same text, and commit it with the
          same message and the same name and email, a minute apart. Do your two commits have the same blob? The same
          commit id?
        </p>
        <Answer>
          <p>
            The same blob, and the same tree, since both depend only on what the files hold and what they are called.
            Different commit ids: a commit holds the time it was made, so a minute apart is different content, and a
            different hash.
          </p>
        </Answer>
      </Check>
      <Slot id="gt-commit-ids" />

      <Next>
        <NextLesson id="py-branches">
          A branch is a name for a commit that moves forward as you commit. Two branches let two lines of work go on
          side by side, and merging brings them back together.
        </NextLesson>
        <p>
          <strong className="font-medium">Hashes.</strong> Naming data by a hash of itself turns up across computing:
          caches, downloads that check what arrived, and datasets and model weights that must be exactly the ones a
          result came from.
        </p>
      </Next>
    </>
  );
}
