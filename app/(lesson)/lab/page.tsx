import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Tex, TexBlock } from "@/components/maths/tex";
import { Aside, Definition, Example, Gap, LessonHeader, Task } from "@/components/lesson/blocks";
import { Workbench } from "@/components/workbench/workbench";
import { MEAN_QUESTION } from "@/content/lab/mean";

export const metadata: Metadata = { title: "Lab" };

function Code({ children }: { children: ReactNode }) {
  return <code className="bg-raised px-1 py-0.5 font-mono text-[0.9em] text-ink">{children}</code>;
}

function Shortcut({ keys, children }: { keys: string; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[minmax(132px,auto)_1fr] gap-4 border-b border-hairline py-2 last:border-b-0">
      <span className="font-mono text-mono-label text-ink-secondary uppercase">{keys}</span>
      <span>{children}</span>
    </li>
  );
}

function Lesson() {
  return (
    <article>
      <LessonHeader
        eyebrow="Lab · Sample question · 10 min"
        title="The mean of a list"
        dek="The most common summary of a list of numbers, and your first function with tests."
      />
      <div className="lesson-body text-reading text-ink-secondary">
        <Definition term="Mean">
          <p>
            The mean of a list of numbers is their sum divided by how many numbers there are. For numbers{" "}
            <Tex>{"x_1, x_2, \\ldots, x_n"}</Tex>:
          </p>
          <TexBlock>{"\\bar{x} = \\frac{1}{n} \\sum_{i=1}^{n} x_i"}</TexBlock>
        </Definition>
        <Example>
          <p>
            The mean of 2, 4 and 9 is <Tex>{"\\frac{2 + 4 + 9}{3} = 5"}</Tex>.
          </p>
        </Example>
        <Gap>
          <p>
            An empty list has no mean: dividing by a count of zero is undefined, so the function must refuse it
            rather than return a number.
          </p>
        </Gap>
        <Task>
          <p>
            Complete <Code>mean(xs)</Code> so that it returns the mean of the numbers in <Code>xs</Code>. If{" "}
            <Code>xs</Code> is empty, raise <Code>ValueError</Code>.
          </p>
        </Task>
        <Aside label="Running your code">
          <ul className="text-small">
            <Shortcut keys="Ctrl+Enter">Run the code and see what it prints.</Shortcut>
            <Shortcut keys="Ctrl+Shift+Enter">Run the five tests that check your answer.</Shortcut>
            <Shortcut keys="Ctrl+.">Stop a run, even an endless loop.</Shortcut>
          </ul>
          <p className="text-small text-ink-faint">On a Mac, use Cmd in place of Ctrl.</p>
        </Aside>
        <details className="group border border-hairline">
          <summary className="cursor-pointer px-4 py-3 text-small text-ink transition-colors hover:bg-raised">
            See the tests
          </summary>
          <pre tabIndex={0} className="overflow-x-auto border-t border-hairline bg-code-bg px-4 py-3 font-mono text-log text-code-ink">
            {MEAN_QUESTION.tests}
          </pre>
        </details>
      </div>
    </article>
  );
}

export default function LabPage() {
  return (
    <Workbench
      id={MEAN_QUESTION.id}
      lesson={<Lesson />}
      starterCode={MEAN_QUESTION.starterCode}
      tests={MEAN_QUESTION.tests}
    />
  );
}
