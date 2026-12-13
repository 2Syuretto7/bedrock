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
import { Code } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { ReviewPasses } from "@/components/viz/lazy";

/** Software design and code review, lesson 7: reviewing a change, and writing one to be reviewed. */
export default function Body() {
  return (
    <>
      <p>
        A code review is a second person reading a change before it joins the codebase. It catches bugs the author could
        not see, spreads knowledge of the code across the team, and keeps the design from drifting one shortcut at a
        time. It also costs a colleague&rsquo;s attention, so both sides of it are skills: reading a change well, and
        writing one that is quick to read well.
      </p>

      <h2 className="text-h4">Reviewing a change</h2>
      <Definition term="Diff">
        <p>
          The lines a change removes, marked <Code>-</Code>, and adds, marked <Code>+</Code>, with a few unchanged lines
          around each for context. A reviewer reads the diff, but thinks about the whole program it lands in.
        </p>
      </Definition>
      <TryIt id="rv-try-diff">
        <p>
          Run it to see the diff a reviewer reads, in the unified format Git uses. Then change the message in{" "}
          <Code>new</Code>, or delete the last line of <Code>old</Code>, and read the diff again.
        </p>
      </TryIt>
      <Principle name="Correctness, then design, then style">
        <p>
          Read the description and the tests first, so you know what the change claims. Then ask, in this order: is it
          right, on empty and boundary inputs, on errors, and would its tests fail without it? Does it fit the codebase,
          and is it the simplest thing that works? And only then: are the names and comments clear? A formatter, not a
          reviewer, settles indentation and quotes. The order matters because each pass can undo the next: a style
          comment on a line that a correctness comment rewrites is wasted.
        </p>
      </Principle>
      <p>The visual below reads one small pull request in the three passes. Choose each pass in turn.</p>
      <Interactive name="Three review passes">
        <p className="text-body text-ink-secondary">
          Lines a pass comments on are shown in full and the rest faint; the first is marked.
        </p>
        <ReviewPasses />
      </Interactive>
      <Gap>
        <p>
          A test that passes before the fix as well as after it tests nothing about the fix. When a change fixes a bug,
          check that its test fails on the code as it was, by reading it against the old code or by running it there.
        </p>
      </Gap>
      <Slot id="rv-order" />

      <Principle name="Comments that say why, and how much">
        <p>
          A good comment is specific, gives its reason, and says how much it matters: <em>blocking</em> for what must
          change before merging, a <em>question</em> where you may have misread, and <em>nit</em> for taste that should
          not hold anything up. It is about the code, never the person: &ldquo;this loop skips the last item&rdquo;, not
          &ldquo;you forgot the last item&rdquo;. Approve when the change leaves the code better than it was, not when
          it is as you would have written it.
        </p>
      </Principle>
      <Table
        label="Three comments on the same line"
        columns={["Comment", "Why it helps, or does not"]}
        rows={[
          ["This is wrong.", "says neither what nor why"],
          ["Use reverse=True.", "an order, with no reason, so nothing is learnt"],
          [
            "Blocking: sorted is ascending, so this keeps the k lowest scores. reverse=True?",
            "the problem, its effect and a fix, marked as blocking",
          ],
        ]}
      />
      <Principle name="Small reviews find more">
        <p>
          Studies of review at scale agree: past a few hundred changed lines, about 400, and an hour of reading,
          reviewers find markedly fewer defects per line. Large changes get skimmed and approved. The cure is on the
          author&rsquo;s side.
        </p>
      </Principle>
      <Slot id="rv-comments" />

      <h2 className="text-h4">Writing a change to be reviewed</h2>
      <Principle name="Small, about one thing, described and tested">
        <p>
          A pull request does one thing: a bug fix, a refactoring and a dependency upgrade are three. Its title says
          what changes, &ldquo;Handle an empty batch in collate&rdquo;, not &ldquo;Fix bug&rdquo;. Its description says
          why, which the diff cannot show, then what changed, how it was tested, and where the reviewer should look
          hardest. Its tests come with it. Its commits tell the story in steps a reader can follow and a bisect can
          split. And its author reads the diff first, as a reviewer would, before asking anyone else to.
        </p>
      </Principle>
      <Example name="A description">
        <p>
          <strong className="font-medium">Handle an empty batch in collate.</strong> The last batch of an epoch can be
          empty when the dataset size is a multiple of the batch size, and collate raised IndexError on it, ending the
          run (issue 214). It now returns an empty batch, which the training loop already skips. Tested with a new unit
          test on an empty list, and a run of one epoch on a dataset of 64 with a batch size of 32. Worth a careful
          look: the shapes of the empty tensors.
        </p>
      </Example>
      <Check>
        <p>
          Your pull request adds a data loader, and while writing it you renamed a helper used in twelve files and
          upgraded a library to get a bug fix. It is 1,400 lines. How would you split it?
        </p>
        <Answer>
          <p>
            Three pull requests: the library upgrade on its own, the rename on its own, as a pure refactoring a reviewer
            can check changes nothing, and then the loader with its tests, now a few hundred lines that a reviewer can
            read properly.
          </p>
        </Answer>
      </Check>
      <Slot id="pr-small" />

      <Gap>
        <p>
          A flaky test, one that fails at random on code that has not changed, will sooner or later fail on your pull
          request. Rerunning until it passes gets your change in, and teaches everyone that red means nothing. Fix it if
          it is yours to fix; otherwise quarantine it, so it no longer blocks merging, and file an issue with the
          failure, so it is fixed rather than forgotten.
        </p>
      </Gap>
      <Slot id="pr-flaky" />

      <Next>
        <NextLesson id="design-docs">
          Documentation: docstrings that state a function&rsquo;s contract, READMEs that get a newcomer running, and the
          design documents and decision records that say why the code is the way it is.
        </NextLesson>
        <p>
          <strong className="font-medium">Review at a lab.</strong> Every change to shared training code, evaluation
          code or a model&rsquo;s configuration is reviewed before it lands, because a silent bug there corrupts every
          experiment that follows it. Researchers review each other&rsquo;s experiments in the same spirit: what does
          this claim, and would the evidence look any different if it were false?
        </p>
      </Next>
    </>
  );
}
