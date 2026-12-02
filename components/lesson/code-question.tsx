"use client";

import type { PointerEvent, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRightIcon } from "@/components/ui/icons";
import { StatusTag } from "@/components/ui/status-tag";
import { useWorkbench } from "@/components/workbench/workbench";
import { CodeBlock } from "./code-block";
import { useQuestion, useTryIt } from "./lesson-context";
import { useDone } from "./progress";
import { QuestionFrame } from "./question";

/**
 * A code-writing question in the flow of the lesson. From tablet width up
 * the code is written in the editor beside the lesson, which holds the
 * question last turned to; on phones the editor and output open right here.
 * The question is done when every test passes.
 */
export function CodeQuestion({ id, children }: { id: string; /** The task. */ children: ReactNode }) {
  const { spec, number, total } = useQuestion(id, ["code"]);
  const { tests } = spec;
  const { layout, activeId, activate, inlineWork } = useWorkbench();
  const done = useDone(id) !== null;
  const active = activeId === id;
  const phone = layout === "phone";

  const onPointerDownCapture = turnEditorOnClick(id, phone, activate);

  return (
    <QuestionFrame
      id={id}
      number={number}
      total={total}
      mode="Write the code"
      done={done}
      code
      onPointerDownCapture={onPointerDownCapture}
    >
      <div className="text-body text-ink">{children}</div>

      <EditorSlot id={id} phone={phone} active={active} activate={activate} inlineWork={inlineWork} phoneLabel="Write the code here" />

      <details className="group border border-hairline">
        <summary className="cursor-pointer px-4 py-3 text-small text-ink transition-colors hover:bg-raised">
          See the tests
        </summary>
        <pre
          tabIndex={0}
          className="dark overflow-x-auto border-t border-hairline bg-code-bg px-4 py-3 font-mono text-log text-code-ink"
        >
          {tests}
        </pre>
      </details>

      {done ? (
        <div>
          <StatusTag status="passed">Every test passes</StatusTag>
        </div>
      ) : null}
    </QuestionFrame>
  );
}

/**
 * A click in the block turns the editor to it; a touch that starts a scroll
 * must not. Controls act for themselves: a button that vanishes between
 * press and release would lose its click.
 */
function turnEditorOnClick(id: string, phone: boolean, activate: (id: string) => void) {
  return (event: PointerEvent) => {
    if (phone || event.pointerType !== "mouse") return;
    if ((event.target as Element).closest("button, a, summary, input, textarea, select")) return;
    activate(id);
  };
}

/** Where the editor is for this block: beside the lesson, here on a phone, or a button to bring it. */
function EditorSlot({
  id,
  phone,
  active,
  activate,
  inlineWork,
  phoneLabel,
}: {
  id: string;
  phone: boolean;
  active: boolean;
  activate: (id: string, focus?: boolean) => void;
  inlineWork: ReactNode;
  phoneLabel: string;
}) {
  if (phone) {
    return active ? (
      inlineWork
    ) : (
      <div>
        <Button variant="secondary" onClick={() => activate(id, true)}>
          {phoneLabel}
        </Button>
      </div>
    );
  }
  return active ? (
    <p data-testid="in-editor" className="flex items-center gap-2 text-small text-ink-secondary">
      <ArrowRightIcon size={16} className="shrink-0" />
      In the editor beside the lesson
    </p>
  ) : (
    <div>
      <Button variant="secondary" onClick={() => activate(id, true)}>
        Open in the editor
      </Button>
    </div>
  );
}

/**
 * Code to run and change, with nothing to mark: the lesson shows it, and
 * one press puts it in the editor. On phones the editor opens right here.
 */
export function TryIt({ id, children }: { id: string; /** What to try. */ children?: ReactNode }) {
  const spec = useTryIt(id);
  const { layout, activeId, activate, inlineWork } = useWorkbench();
  const phone = layout === "phone";
  const active = activeId === id;
  return (
    <section
      aria-label="Try it"
      data-try={id}
      className="lesson-frame flex flex-col gap-5"
      onPointerDownCapture={turnEditorOnClick(id, phone, activate)}
    >
      <p data-part="block-label" className="font-mono text-mono-label text-ink-faint uppercase">
        Try it
      </p>
      {children ? <div className="flex flex-col gap-3 text-body text-ink">{children}</div> : null}
      {phone && active ? null : <CodeBlock label={spec.fileName}>{spec.code}</CodeBlock>}
      <EditorSlot id={id} phone={phone} active={active} activate={activate} inlineWork={inlineWork} phoneLabel="Run it here" />
    </section>
  );
}
