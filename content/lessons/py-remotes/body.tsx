import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { RemoteSync } from "@/components/viz/lazy";

/** The command line and Git, lesson 6: remotes, and pull requests. */
export default function Body() {
  return (
    <>
      <p>
        So far each repository has lived in one folder on one machine. Work at a lab is shared: the repository lives on
        a hosting service such as GitHub, everyone has a full copy of their own, and work travels between the copies as
        commits. Git moves commits between copies with four commands, and the hosting service adds one idea on top, the
        pull request, which is how a change gets reviewed before it reaches <Code>main</Code>.
      </p>

      <h2 className="text-h4">Remotes</h2>
      <Definition term="Remote">
        <p>
          Another repository that this one knows by a short name, usually <Code>origin</Code>: on a server by its URL,
          or in another folder by its path. Git copies commits between the two only when you ask it to.
        </p>
      </Definition>
      <p>
        To share a project, make an empty repository on the hosting service, name it with{" "}
        <Code>git remote add origin URL</Code>, and send your branch with <Code>git push -u origin main</Code>. To start
        from a shared one, <Code>git clone URL folder</Code> copies every commit into a new folder, names the source{" "}
        <Code>origin</Code>, and checks out its <Code>main</Code>. The sessions here make the shared copy themselves,
        with <Code>git init --bare hub.git</Code>: a <em>bare</em> repository holds the history alone, with no folder of
        files to work in, which is how a hosting service keeps one. They move between copies with <Code>cd</Code>, and
        some use <Code>git commit -a</Code>, which stages every change to a file Git already tracks before it commits.
      </p>
      <Example name="Share a project, then clone it">
        <CodeBlock label="At the terminal">{`git init -q --bare hub.git
git init -q me
cd me
echo 1 > a.txt
git add a.txt
git commit -q -m "One"
git remote add origin ../hub.git
git push -q -u origin main
cd ..
git clone -q hub.git you
cd you
ls
git branch -a`}</CodeBlock>
        <CodeBlock label="Printed">{`a.txt
* main
  remotes/origin/HEAD -> origin/main
  remotes/origin/main`}</CodeBlock>
        <p>
          The clone in <Code>you</Code> holds every commit <Code>me</Code> pushed, and its own <Code>main</Code>. After
          it, <Code>git branch -a</Code> lists <Code>remotes/origin/main</Code>, a remote-tracking branch, and{" "}
          <Code>origin/HEAD</Code>, which records that <Code>main</Code> was the branch the clone was made from.{" "}
          <Code>me</Code>, which was not cloned, records it the first time it fetches.
        </p>
      </Example>
      <Definition term="Remote-tracking branch">
        <p>
          A name such as <Code>origin/main</Code>, kept in your repository, for where the remote&rsquo;s{" "}
          <Code>main</Code> was the last time this repository heard from it: when it cloned, fetched, pulled or pushed.
          You never commit on it, and it never moves by itself. A branch&rsquo;s <em>upstream</em> is the
          remote-tracking branch it follows: a clone&rsquo;s <Code>main</Code> follows <Code>origin/main</Code>, and{" "}
          <Code>push -u</Code> sets one.
        </p>
      </Definition>
      <p>
        <Code>git status -sb</Code> starts with a line comparing the current branch with its upstream.{" "}
        <Code>## main...origin/main [ahead 2, behind 1]</Code> says that <Code>main</Code> has two commits{" "}
        <Code>origin/main</Code> lacks, and <Code>origin/main</Code> has one that <Code>main</Code> lacks; with neither,
        the brackets are left out. <Code>git rev-list --count origin/main..main</Code> counts the first number, and{" "}
        <Code>main..origin/main</Code> the second.
      </p>
      <Slot id="rm-clone" />

      <h2 className="text-h4">Fetch, pull and push</h2>
      <p>
        <Code>git fetch</Code> downloads the commits this repository lacks and moves every remote-tracking branch to
        where the remote&rsquo;s branch is now. Your own branches and files stay exactly as they were, so a fetch is
        always safe; it only brings your picture of the remote up to date.
      </p>
      <p>
        <Code>git pull</Code> is a fetch, then a merge of the upstream into the current branch, by the rules of{" "}
        <Code>git merge</Code>: a fast-forward when your branch has nothing new, and a merge commit when both sides do.
        In the second case Git stops and asks how to join them; <Code>git pull --no-rebase</Code> asks for the merge
        commit. (<Code>--rebase</Code> instead copies your commits onto the end of the remote&rsquo;s, which this lesson
        leaves aside.)
      </p>
      <p>
        <Code>git push</Code> sends the commits the remote lacks and moves the remote&rsquo;s branch to your commit, but
        only when that is a fast-forward for it. If the remote&rsquo;s branch has a commit yours lacks, the push is
        turned away: moving the branch would lose that commit. Fetch it, merge it, and push again.
      </p>
      <Interactive name="Remotes, a line at a time">
        <p className="text-body text-ink-secondary">
          Each session runs across three repositories: the shared one, <Code>hub.git</Code>, and two people&rsquo;s
          clones. Watch which repository each line changes, when a remote-tracking branch falls out of date, and what
          fetch, pull and push each move.
        </p>
        <RemoteSync />
      </Interactive>
      <Slot id="rm-sync" />
      <Principle name="origin/main is only as fresh as your last fetch">
        <p>
          <Code>## main...origin/main</Code> means level with the remote as you last heard from it, not as it is now.
          Someone may have pushed since. Fetch before you judge where you stand, and pull before you push.
        </p>
      </Principle>
      <Gap>
        <p>
          <Code>git push --force</Code> moves the remote&rsquo;s branch to your commit even when that loses commits
          someone else pushed. Never use it on a shared branch: fetch and merge instead. A push that is turned away
          writes its reasons to standard error and fails with a non-zero exit status, so{" "}
          <Code>git push -q 2&gt; /dev/null || echo &quot;turned away&quot;</Code> prints <Code>turned away</Code>.
          Sessions here send those reasons to <Code>/dev/null</Code> where they are not the point.
        </p>
      </Gap>
      <Check>
        <p>
          You fetch, and <Code>git status -sb</Code> says <Code>[behind 3]</Code>. You have made no commits of your own.
          What does <Code>git pull</Code> do?
        </p>
        <Answer>
          <p>
            A fast-forward. Your <Code>main</Code> has nothing <Code>origin/main</Code> lacks, so it moves forward to{" "}
            <Code>origin/main</Code>&rsquo;s commit: the three commits&rsquo; files arrive, no merge commit is made, and
            the status line has no brackets.
          </p>
        </Answer>
      </Check>
      <TryIt id="rm-try-fetch">
        <p>
          A fetch as dictionaries: the remote&rsquo;s branches, and this repository&rsquo;s remote-tracking ones. Run
          it, then change it to print a line for each remote-tracking branch the fetch moved or made, much as{" "}
          <Code>git fetch</Code> reports them: <Code>origin/main: c1 to c3</Code>, and <Code>origin/feature: new</Code>{" "}
          for one it had not seen before.
        </p>
      </TryIt>

      <h2 className="text-h4">Pull requests</h2>
      <Definition term="Pull request">
        <p>
          A request, made on the hosting service rather than in Git, to merge one branch into another: usually a feature
          branch you pushed into <Code>main</Code>. It shows the branch&rsquo;s commits that <Code>main</Code> lacks and
          the changes they make, colleagues comment on its lines, and the checks CI runs on its newest commit must pass
          before anyone merges it. Each push to the branch adds its new commits to the request.
        </p>
      </Definition>
      <p>
        The commits a request shows are <Code>git log --oneline main..feature</Code>. Its changes are{" "}
        <Code>git diff main...feature</Code>, with three dots: that compares <Code>feature</Code> with the merge base,
        the commit where the two split, so it shows the branch&rsquo;s own changes even after <Code>main</Code> has
        moved on. Two dots compare the two branches&rsquo; newest commits, and would show <Code>main</Code>&rsquo;s new
        work as if the branch undid it. <Code>--name-only</Code> lists just the files.
      </p>
      <Example name="A pull request, start to finish">
        <CodeBlock label="At the terminal">{`git init -q --bare hub.git
git init -q me
cd me
echo 1 > a.txt
git add a.txt
git commit -q -m "One"
git remote add origin ../hub.git
git push -q -u origin main
git switch -q -c feature
echo test > test.py
git add test.py
git commit -q -m "Add a test"
git push -q -u origin feature
cd ..
git clone -q hub.git you
cd you
git merge -q --no-ff -m "Merge pull request" origin/feature
git push -q
cd ../me
git switch -q main
git pull -q
ls
git branch -q -d feature`}</CodeBlock>
        <CodeBlock label="Printed">{`a.txt
test.py`}</CodeBlock>
        <p>
          <Code>me</Code> pushes <Code>feature</Code> and opens the request. The merge, made here in <Code>you</Code>,
          stands for the hosting service&rsquo;s merge button. Back in <Code>me</Code>, a pull brings the merged{" "}
          <Code>main</Code>, and the branch, its work now in <Code>main</Code>, is deleted.
        </p>
      </Example>
      <p>
        The merge button does what <Code>git merge --no-ff</Code> does: a merge commit with two parents even when{" "}
        <Code>main</Code> could simply move forward, so the history shows where the work came in.{" "}
        <em>Squash and merge</em> does what <Code>git merge --squash</Code> and then <Code>git commit</Code> do: one new
        commit, with <Code>main</Code>&rsquo;s commit as its only parent, holding all the branch&rsquo;s changes.{" "}
        <Code>main</Code> then reads as one commit for each request, but the branch&rsquo;s own commits never join it,
        so Git does not count the branch as merged: <Code>git branch -d</Code> refuses to delete it, and the service
        deletes it for you. (<Code>git merge --squash</Code> prints a line even with <Code>-q</Code>, so sessions send
        it to <Code>/dev/null</Code>.)
      </p>
      <Slot id="pr-open" />

      <h2 className="text-h4">Keeping a pull request up to date</h2>
      <p>
        While a request waits for review, <Code>main</Code> moves on. When the branch now conflicts with{" "}
        <Code>main</Code>, or its checks should run against the newest <Code>main</Code>, bring <Code>main</Code> into
        the branch: fetch, merge <Code>origin/main</Code> into it, settle any conflict there, on your branch rather than
        on <Code>main</Code>, and push.
      </p>
      <CodeBlock label="On the branch">{`git fetch -q
git rev-list --count feature..origin/main
git merge -q -m "Update from main" origin/main
git rev-list --count feature..origin/main
git push -q`}</CodeBlock>
      <p>
        The first count is how many commits <Code>main</Code> has that the branch lacks; after the merge it is{" "}
        <Code>0</Code>. The request then has one more commit, the merge, but its changes are still the branch&rsquo;s
        own: the merge base is now <Code>main</Code>&rsquo;s newest commit, so the three-dot comparison starts from
        there.
      </p>
      <Check>
        <p>Two reviewers ask for a change to your pull request. Do you open a new pull request with the fix?</p>
        <Answer>
          <p>
            No. Commit the fix on the same branch and push it. The request gains the new commit, its checks run again on
            it, and the reviewers see the change where they asked for it.
          </p>
        </Answer>
      </Check>
      <Slot id="pr-update" />

      <Next>
        <NextLesson id="log-statements">
          The maths module on logic starts here: the exact meanings of not, and, or, if and if and only if, and truth
          tables that settle a sentence in every case at once.
        </NextLesson>
        <p>
          <strong className="font-medium">Review.</strong> At a lab, nearly every change reaches <Code>main</Code> as a
          pull request: read by a colleague, checked by CI, and merged only when both are satisfied. Reading other
          people&rsquo;s changes closely is a skill of its own, and the habit of small requests makes it possible.
        </p>
        <p>
          <strong className="font-medium">The mini-capstone.</strong> The command line and Git end in five programs: a
          counting tool with a proper command line, a small shell over folders, a store that names content by its hash,
          a simpler form of the three-way merge Git runs on every merge, and the checks a push and a pull request run
          before they move a branch.
        </p>
      </Next>
    </>
  );
}
