"use client";

import type { PointerEvent, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRightIcon } from "@/components/ui/icons";
import { StatusTag } from "@/components/ui/status-tag";
import { useWorkbench } from "@/components/workbench/workbench";
import { useDone } from "./progress";
import { QuestionFrame } from "./question";

/**
 * A code-writing question in the flow of the lesson. From tablet width up
 * the code is written in the editor beside the lesson, which holds the
 * question last turned to; on phones the editor and output open right here.
 * The question is done when every test passes.
 */
export function CodeQuestion({
  id,
  number,
  total,
  tests,
  children,
}: {
  id: string;
  number: number;
  total: number;
  /** The tests that mark it, shown on request. */
  tests: string;
  /** The task. */
  children: ReactNode;
}) {
  const { layout, activeId, activate, inlineWork } = useWorkbench();
  const done = useDone(id) !== null;
  const active = activeId === id;
  const phone = layout === "phone";

  // A click in the question turns the editor to it; a touch that starts a
  // scroll must not. Controls act for themselves: the button below would
  // vanish between press and release, and its click would be lost.
  const onPointerDownCapture = (event: PointerEvent) => {
    if (phone || event.pointerType !== "mouse") return;
    if ((event.target as Element).closest("button, a, summary, input, textarea, select")) return;
    activate(id);
  };

  return (
    <QuestionFrame
      id={id}
      number={number}
      total={total}
      mode="Write the code"
      done={done}
      onPointerDownCapture={onPointerDownCapture}
    >
      <div className="text-body text-ink">{children}</div>

      {phone ? (
        active ? (
          inlineWork
        ) : (
          <div>
            <Button variant="secondary" onClick={() => activate(id, true)}>
              Write the code here
            </Button>
          </div>
        )
      ) : active ? (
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
      )}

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
