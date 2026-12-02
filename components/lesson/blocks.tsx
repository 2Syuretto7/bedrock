import type { ReactNode } from "react";
import { AlertIcon } from "@/components/ui/icons";
import { Eyebrow } from "@/components/ui/eyebrow";

/*
 * The building blocks of a lesson, as in Axiom. Each is framed by hairline
 * rules above and below with a mono label, never a filled card (the frame
 * and its spacing are `.lesson-frame` in app/globals.css). Definitions and
 * the task carry an accent rule; "Watch for" names the usual mistake.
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
        {tone === "warning" ? <AlertIcon size={14} className="shrink-0" /> : null}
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
 * and takes focus so the keyboard can scroll it too.
 */
export function WideTable({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className="overflow-x-auto">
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
              <th key={heading} scope="col" className="py-2 pr-4 font-mono text-mono-label font-normal text-ink-faint uppercase">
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
