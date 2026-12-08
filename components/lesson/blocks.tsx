import type { ReactNode } from "react";
import { AlertIcon } from "@/components/ui/icons";
import { Eyebrow } from "@/components/ui/eyebrow";

/*
 * The building blocks of a lesson, as in Axiom. Each is framed by hairline
 * rules above and below with a mono label, never a filled card (the frame
 * and its spacing are `.lesson-frame` in app/globals.css). Definitions,
 * principles, theorems and the task carry an accent rule and the rigour;
 * pictures carry the intuition; "Watch for" names the usual mistake; "Try
 * it" asks a question to answer before reading on, its answer folded away;
 * and every lesson ends with "Where this goes".
 */

type Tone = "plain" | "accent" | "warning";

const toneRule: Record<Tone, string> = {
  plain: "",
  accent: "border-t-accent-500",
  warning: "border-t-warning",
};

function Block({
  label,
  name,
  tone = "plain",
  labelledBy,
  children,
}: {
  label: string;
  name?: string;
  tone?: Tone;
  labelledBy?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={labelledBy} className={`lesson-frame ${toneRule[tone]}`.trim()}>
      <p
        id={labelledBy}
        data-part="block-label"
        className={`flex items-center gap-2 font-mono text-mono-label uppercase ${
          tone === "warning" ? "text-warning" : "text-ink-faint"
        }`}
      >
        {tone === "warning" ? <AlertIcon className="shrink-0" /> : null}
        <span>{label}</span>
        {name ? <span className="text-ink-secondary normal-case">· {name}</span> : null}
      </p>
      <div className="mt-3 flex flex-col gap-5">{children}</div>
    </section>
  );
}

export function Definition({ term, children }: { term: string; children: ReactNode }) {
  return (
    <Block label="Definition" name={term} tone="accent">
      {children}
    </Block>
  );
}

/** A rule the lesson works by, stated once and plainly. */
export function Principle({ name, children }: { name?: string; children: ReactNode }) {
  return (
    <Block label="Principle" name={name} tone="accent">
      {children}
    </Block>
  );
}

/** A claim that is proved, usually in a Proof just after it. */
export function Theorem({ name, children }: { name?: string; children: ReactNode }) {
  return (
    <Block label="Theorem" name={name} tone="accent">
      {children}
    </Block>
  );
}

/** The argument for the theorem before it, closed by the end-of-proof mark. */
export function Proof({ children }: { children: ReactNode }) {
  return (
    <Block label="Proof">
      {children}
      <p data-part="proof-end" className="text-right text-ink-faint">
        <span aria-hidden="true">∎</span>
        <span className="sr-only">End of proof</span>
      </p>
    </Block>
  );
}

/**
 * A quick question to answer before reading on, with nothing to mark: put
 * its answer in an Answer inside it. It is not a practice question, so it
 * never repeats one from the lesson's bank.
 */
export function Check({ children }: { children: ReactNode }) {
  return <Block label="Try it">{children}</Block>;
}

/** The answer to a Check, folded away until the learner asks for it. */
export function Answer({ children }: { children: ReactNode }) {
  return (
    <details data-part="answer" className="group">
      <summary className="cursor-pointer list-none font-mono text-mono-label text-link uppercase [&::-webkit-details-marker]:hidden">
        <span className="group-open:hidden">Show answer</span>
        <span className="hidden group-open:inline">Hide answer</span>
      </summary>
      <div className="mt-3 flex flex-col gap-5 text-ink-secondary">{children}</div>
    </details>
  );
}

/** What the lesson makes possible next: names the ideas it opens, one paragraph each. */
export function Next({ children }: { children: ReactNode }) {
  return <Block label="Where this goes">{children}</Block>;
}

export function Example({ name, children }: { name?: string; children: ReactNode }) {
  return (
    <Block label="Example" name={name}>
      {children}
    </Block>
  );
}

/** A concrete picture to hold the idea in. */
export function Picture({ children }: { children: ReactNode }) {
  return <Block label="Picture it">{children}</Block>;
}

/**
 * A table that may be wider than a phone. It scrolls sideways on its own,
 * and takes focus so the keyboard can scroll it too. Beside a block, the
 * block's rule is the one between them (`.lesson-table` in app/globals.css).
 */
export function WideTable({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className="lesson-table overflow-x-auto">
      {children}
    </div>
  );
}

/** A plain table: a row of headings, then rows of cells. Wider than a phone, it scrolls on its own. */
export function Table({ label, columns, rows }: { label: string; columns: string[]; rows: ReactNode[][] }) {
  return (
    <WideTable label={label}>
      <table className="w-full border-y border-hairline text-left">
        <thead>
          <tr className="border-b border-hairline">
            {columns.map((heading) => (
              <th
                key={heading}
                scope="col"
                className="py-2 pr-4 font-mono text-mono-label font-normal text-ink-faint uppercase"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r} className="border-b border-hairline last:border-b-0">
              {row.map((cell, c) => (
                <td key={c} className="py-2 pr-4 align-top text-small text-ink">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </WideTable>
  );
}

/** A mistake that catches almost everyone. */
export function Gap({ children }: { children: ReactNode }) {
  return (
    <Block label="Watch for" tone="warning">
      {children}
    </Block>
  );
}

/** What the learner builds in the workbench beside the lesson. */
export function Task({ children }: { children: ReactNode }) {
  return (
    <Block label="Your task" tone="accent" labelledBy="lesson-task">
      {children}
    </Block>
  );
}

/** A visualisation built for the lesson, to play with. */
export function Interactive({ name, children }: { name: string; children: ReactNode }) {
  return (
    <Block label="Interactive" name={name}>
      <div data-interactive={name} className="flex flex-col gap-5">
        {children}
      </div>
    </Block>
  );
}

/** A block with a label of its own, such as "Running your code". */
export function Aside({ label, children }: { label: string; children: ReactNode }) {
  return <Block label={label}>{children}</Block>;
}

/**
 * The lesson's heading, as in Axiom: a mono eyebrow, the title, a lead line
 * saying what the lesson gives you, then anything else that belongs above
 * the text (such as how many questions it holds), closed by a hairline.
 */
export function LessonHeader({
  eyebrow,
  title,
  dek,
  children,
}: {
  eyebrow: ReactNode;
  title: string;
  dek: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="border-b border-hairline pb-10">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1 className="mt-4 text-h3 text-ink sm:text-h3-lg">{title}</h1>
      <p data-part="lead" className="mt-4 text-lead text-ink-secondary">
        {dek}
      </p>
      {children}
    </header>
  );
}
