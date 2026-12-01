import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Tex, TexBlock } from "@/components/maths/tex";
import { Workbench } from "@/components/workbench/workbench";
import { MEAN_QUESTION } from "@/content/lab/mean";

export const metadata: Metadata = { title: "Lab" };

function Code({ children }: { children: ReactNode }) {
  return <code className="bg-raised px-1 py-0.5 font-mono text-small text-ink">{children}</code>;
}

function Shortcut({ keys, children }: { keys: string; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[minmax(120px,auto)_1fr] gap-4 border-b border-hairline py-2">
      <span className="font-mono text-mono-label text-ink-secondary uppercase">{keys}</span>
      <span>{children}</span>
    </li>
  );
}

function Lesson() {
  return (
    <article className="flex flex-col gap-6 text-body text-ink-secondary">
      <header className="flex flex-col gap-2">
        <p className="font-mono text-mono-label text-ink-faint uppercase">Lab · Sample question</p>
        <h1 className="text-h3-lg text-ink">The mean of a list</h1>
      </header>
      <p>
        The mean of a list of numbers is their sum divided by how many numbers there are. For numbers{" "}
        <Tex>{"x_1, x_2, \\ldots, x_n"}</Tex>:
      </p>
      <TexBlock>{"\\bar{x} = \\frac{1}{n} \\sum_{i=1}^{n} x_i"}</TexBlock>
      <p>
        So the mean of 2, 4 and 9 is <Tex>{"\\frac{2 + 4 + 9}{3} = 5"}</Tex>.
      </p>
      <section aria-labelledby="task" className="flex flex-col gap-3">
        <h2 id="task" className="text-h5 text-ink">
          Your task
        </h2>
        <p>
          Complete <Code>mean(xs)</Code> so that it returns the mean of the numbers in <Code>xs</Code>. If{" "}
          <Code>xs</Code> is empty, raise <Code>ValueError</Code>, because an empty list has no mean.
        </p>
      </section>
      <section aria-labelledby="keys" className="flex flex-col gap-3">
        <h2 id="keys" className="text-h5 text-ink">
          Running your code
        </h2>
        <ul className="border-t border-hairline text-small">
          <Shortcut keys="Ctrl+Enter">Run the code and see what it prints.</Shortcut>
          <Shortcut keys="Ctrl+Shift+Enter">Run the five tests that check your answer.</Shortcut>
          <Shortcut keys="Ctrl+.">Stop a run, even an endless loop.</Shortcut>
        </ul>
        <p className="text-small text-ink-faint">On a Mac, use Cmd in place of Ctrl.</p>
      </section>
      <details className="group border border-hairline">
        <summary className="cursor-pointer px-4 py-3 text-small text-ink transition-colors hover:bg-raised">
          See the tests
        </summary>
        <pre tabIndex={0} className="overflow-x-auto border-t border-hairline bg-code-bg px-4 py-3 font-mono text-log text-code-ink">
          {MEAN_QUESTION.tests}
        </pre>
      </details>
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
